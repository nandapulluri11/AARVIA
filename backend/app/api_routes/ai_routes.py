from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import delete, select
from sqlalchemy.orm import Session
from app.api.dependencies import get_current_user
from app.core.database import get_db
from app.integrations.ai.provider import get_ai_provider
from app.models.entities import (
    AIActionProposalRecord,
    Conversation,
    Memory,
    Message,
    Reminder,
    Task,
    User,
)
from app.schemas.aarvia import (
    ActionProposalOut,
    ConversationCreate,
    ConversationOut,
    MessageOut,
    SendMessageRequest,
)

router = APIRouter(tags=["ai"])

ALLOWED_TOOLS = {"create_task", "create_reminder"}


def _get_owned_conversation(db: Session, conv_id: str, user_id: str) -> Conversation:
    conv = db.get(Conversation, conv_id)
    if conv is None or conv.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")
    return conv


@router.get("/conversations", response_model=list[ConversationOut])
def list_conversations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    convs = db.scalars(
        select(Conversation)
        .where(Conversation.user_id == current_user.id)
        .order_by(Conversation.updated_at.desc())
    ).all()
    return [
        ConversationOut(id=c.id, title=c.title, created_at=c.created_at, messages=[])
        for c in convs
    ]


@router.post("/conversations", response_model=ConversationOut, status_code=status.HTTP_201_CREATED)
def create_conversation(
    payload: ConversationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv = Conversation(user_id=current_user.id, title=payload.title)
    db.add(conv)
    db.commit()
    db.refresh(conv)
    return ConversationOut(id=conv.id, title=conv.title, created_at=conv.created_at, messages=[])


@router.get("/conversations/{conversation_id}", response_model=ConversationOut)
def get_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv = _get_owned_conversation(db, conversation_id, current_user.id)
    return ConversationOut(
        id=conv.id,
        title=conv.title,
        created_at=conv.created_at,
        messages=[
            MessageOut(
                id=m.id,
                sender=m.sender,
                content=m.content,
                is_mock=m.is_mock,
                created_at=m.created_at,
            )
            for m in conv.messages
        ],
    )


@router.delete("/conversations/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv = _get_owned_conversation(db, conversation_id, current_user.id)
    db.delete(conv)
    db.commit()


@router.delete("/conversations/{conversation_id}/messages", status_code=status.HTTP_204_NO_CONTENT)
def clear_conversation_messages(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv = _get_owned_conversation(db, conversation_id, current_user.id)
    db.execute(delete(Message).where(Message.conversation_id == conv.id))
    db.commit()


@router.post("/conversations/{conversation_id}/messages", response_model=MessageOut)
async def send_message(
    conversation_id: str,
    payload: SendMessageRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv = _get_owned_conversation(db, conversation_id, current_user.id)

    # Collect recent conversation history before appending the new user message
    recent_msgs = db.scalars(
        select(Message)
        .where(Message.conversation_id == conv.id)
        .order_by(Message.created_at.asc())
    ).all()
    history = [
        {"role": "assistant" if m.sender == "ai" else "user", "content": m.content}
        for m in recent_msgs[-10:]
    ]

    if conv.title == "New Conversation" and not recent_msgs:
        conv.title = payload.content[:60]

    user_msg = Message(
        conversation_id=conv.id,
        user_id=current_user.id,
        sender="user",
        content=payload.content,
        is_mock=False,
    )
    db.add(user_msg)
    db.commit()

    # Retrieve only user-approved & enabled memories if global memory is enabled
    context_summary = ""
    try:
        if current_user.preferences and current_user.preferences.memory_enabled:
            mems = db.scalars(
                select(Memory)
                .where(
                    Memory.user_id == current_user.id,
                    Memory.enabled.is_(True),
                    Memory.status == "approved",
                )
                .order_by(Memory.updated_at.desc())
                .limit(5)
            ).all()
            context_summary = "; ".join(m.content for m in mems)
    except Exception:
        # Continue safely without memory context if retrieval fails
        context_summary = ""

    lang = current_user.preferences.preferred_language if current_user.preferences else "EN"
    provider = get_ai_provider()

    try:
        ai_res = await provider.generate(payload.content, context_summary, lang, history=history)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI provider is temporarily unavailable. Please retry.",
        ) from exc

    proposal_out: ActionProposalOut | None = None
    if ai_res.proposed_tool and ai_res.proposed_tool in ALLOWED_TOOLS:
        prop = AIActionProposalRecord(
            user_id=current_user.id,
            conversation_id=conv.id,
            tool_name=ai_res.proposed_tool,
            title=ai_res.proposed_title or "Proposed Action",
            arguments_json=ai_res.proposed_args or {},
            state="pending_approval",
        )
        db.add(prop)
        db.flush()
        proposal_out = ActionProposalOut(
            id=prop.id,
            tool_name=prop.tool_name,
            title=prop.title,
            arguments=prop.arguments_json,
            state=prop.state,
        )

    ai_msg = Message(
        conversation_id=conv.id,
        user_id=current_user.id,
        sender="ai",
        content=ai_res.content,
        is_mock=ai_res.is_mock,
    )
    db.add(ai_msg)
    db.commit()
    db.refresh(ai_msg)

    return MessageOut(
        id=ai_msg.id,
        sender=ai_msg.sender,
        content=ai_msg.content,
        is_mock=ai_msg.is_mock,
        created_at=ai_msg.created_at,
        action_proposal=proposal_out,
    )


@router.post("/actions/{proposal_id}/approve", response_model=ActionProposalOut)
def approve_action(
    proposal_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    prop = db.get(AIActionProposalRecord, proposal_id)
    if prop is None or prop.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Action proposal not found")

    if prop.state == "cancelled":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Action proposal was already cancelled",
        )

    if prop.state == "completed":
        return ActionProposalOut(
            id=prop.id,
            tool_name=prop.tool_name,
            title=prop.title,
            arguments=prop.arguments_json,
            state=prop.state,
            result_message=prop.result_message,
        )

    if prop.tool_name not in ALLOWED_TOOLS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported tool")

    args = prop.arguments_json
    if prop.tool_name == "create_task":
        task = Task(
            user_id=current_user.id,
            title=str(args.get("title", prop.title))[:240],
            category=str(args.get("category", "Study"))[:32],
            due_label=str(args.get("due_label", "Today"))[:64],
            priority="normal",
        )
        db.add(task)
        prop.result_message = f"Task '{task.title}' added to your planner."
    elif prop.tool_name == "create_reminder":
        rem = Reminder(
            user_id=current_user.id,
            title=str(args.get("title", prop.title))[:200],
            due_label=str(args.get("due_label", "Upcoming"))[:64],
            approved=True,
        )
        db.add(rem)
        prop.result_message = f"Reminder '{rem.title}' saved."

    prop.state = "completed"
    db.commit()
    db.refresh(prop)

    return ActionProposalOut(
        id=prop.id,
        tool_name=prop.tool_name,
        title=prop.title,
        arguments=prop.arguments_json,
        state=prop.state,
        result_message=prop.result_message,
    )


@router.post("/actions/{proposal_id}/cancel", response_model=ActionProposalOut)
def cancel_action(
    proposal_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    prop = db.get(AIActionProposalRecord, proposal_id)
    if prop is None or prop.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Action proposal not found")
    if prop.state == "completed":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Completed action proposal cannot be cancelled",
        )
    prop.state = "cancelled"
    prop.result_message = "Cancelled by user; no changes saved."
    db.commit()
    db.refresh(prop)
    return ActionProposalOut(
        id=prop.id,
        tool_name=prop.tool_name,
        title=prop.title,
        arguments=prop.arguments_json,
        state=prop.state,
        result_message=prop.result_message,
    )
