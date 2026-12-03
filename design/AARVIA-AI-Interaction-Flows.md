# AARVIA AI Interaction Flows v1.0

**Status: In Progress**
**Phase: 2.4 | Date: December 2026**

This document defines how AARVIA's AI interacts with users — the action lifecycle, permission model, and UI patterns for every AI-driven interaction.

---

## 1. Core AI Interaction Principle

AARVIA must never:
- Execute a consequential action without explicit user approval
- Indicate that an action has been completed before it actually has
- Save, modify, or delete user data without the user's knowledge
- Claim success when an action has failed

AARVIA must always:
- Show what it intends to do before doing it
- Wait for user approval on consequential actions
- Show the actual result after execution
- Provide a clear error message if an action fails

---

## 2. AI Action Lifecycle

Every consequential AI action follows this lifecycle:

```
Step 1: UNDERSTAND
    User makes a request (text or voice)
    AI interprets intent
    AI identifies required information

Step 2: VALIDATE
    AI checks if required information is available
    If missing → AI asks for the missing information
    If available → proceed to Step 3

Step 3: PROPOSE
    AI shows the Action Approval Card (B1.9)
    Card shows: "AARVIA wants to [specific action description]"
    Card shows: exact details of what will be created/modified/deleted
    User can review before deciding

Step 4: APPROVE or CANCEL
    [User taps Approve] → proceed to Step 5
    [User taps Cancel] → action cancelled, confirmation shown in chat
    [User modifies request] → return to Step 1

Step 5: EXECUTE
    AI executes the approved action
    Loading indicator shown during execution

Step 6: RESULT
    [Success] → success message in chat, relevant UI updated
    [Failure] → error message in chat, no false success shown
    User can undo if applicable
```

---

## 3. Action Categories

### 3.1 Informational (no approval required)

These actions only retrieve or display information. No approval needed.

- Answering a question
- Explaining a concept
- Summarising a document
- Showing study progress
- Displaying career roadmap
- Generating practice questions

**UI pattern:** AI message bubble or AI Response Card. No approval card.

### 3.2 Consequential (approval required)

These actions create, modify, or delete data. Always require approval.

| Action | Approval message example |
|---|---|
| Add tasks to planner | "AARVIA wants to add 3 study tasks to your planner. Add them?" |
| Create reminders | "AARVIA wants to set a reminder for [date/time]. Set it?" |
| Save a memory | "AARVIA wants to remember: [memory content]. Save this?" |
| Create a study plan | "AARVIA wants to create a 7-day study plan for [subject]. Create it?" |
| Update career roadmap | "AARVIA wants to update your learning roadmap. Apply changes?" |
| Delete a task | "Delete '[task name]'? This cannot be undone." |
| Delete a memory | "Delete this memory? This cannot be undone." |

### 3.3 Destructive (approval + explicit confirmation)

These actions permanently delete data. Require the Confirmation Dialog (A5.4) in addition to the Action Approval Card.

- Delete account
- Delete all memories
- Delete a project

---

## 4. AI Action States

Every AI action must display one of these states clearly in the UI:

| State | Visual indicator | Description |
|---|---|---|
| Understanding | AI thinking indicator (B1.5) | AI is processing the request |
| Proposing | Action Approval Card (B1.9) | AI has proposed an action, awaiting approval |
| Approved | "Approved" badge on card, loading spinner | User approved, action executing |
| Executing | Loading spinner in chat | Action in progress |
| Completed | Success message in chat, UI updated | Action executed successfully |
| Cancelled | "Cancelled" message in chat | User declined the action |
| Failed | Error message in chat | Action failed, no false success |
| Awaiting info | AI question in chat | AI needs more information |

---

## 5. Memory Interaction Flow

Memory is the most sensitive AI feature. It requires the strictest permission model.

```
Trigger: AI identifies something worth remembering during conversation

Step 1: AI identifies a memory candidate
    Example: User says "My internship starts on June 15"
    AI recognises this as a personal fact worth saving

Step 2: AI proposes saving the memory
    Action Approval Card shown:
    "AARVIA wants to remember: 'Internship starts June 15'. Save this?"
    Category shown: "Personal / Career"

Step 3: User decision
    [Approve] → memory saved, confirmation in chat
    [Cancel] → not saved, AI acknowledges

Step 4: Memory visible in MEM-01
    User can view, edit, or delete at any time

Step 5: AI uses memory in future responses
    AI references saved memory when relevant
    User can disable a memory from being used (MEM-06)
```

**Rules:**
- AI never saves a memory silently
- Every saved memory is visible in Memory Centre
- User can delete any memory at any time
- User can disable AI usage of any memory without deleting it
- Global memory can be turned off in Settings → Memory Preferences

---

## 6. Study Plan Generation Flow

```
Trigger: User requests a study plan, or AI proactively suggests one

Step 1: AI gathers context
    - Subject syllabus (from Study Hub)
    - Exam date (from Exam Schedule)
    - Current progress (from Syllabus Tracker)
    - User's available time (from Timetable)

Step 2: AI generates plan
    - Calculates days remaining
    - Distributes topics across available days
    - Accounts for existing commitments

Step 3: AI proposes plan
    Action Approval Card:
    "AARVIA wants to create a study plan:
    - 14 study sessions over 7 days
    - Topics: [list]
    - 2 hours per session
    Add these to your planner?"

Step 4: User approves
    Tasks created in Personal Life Manager
    Reminders set for each session
    Study Planner (STU-10) updated

Step 5: User can adjust
    Individual tasks can be rescheduled or deleted
    AI can regenerate if exam date changes
```

---

## 7. Proactive AI Suggestions

AARVIA may proactively surface suggestions on the dashboard or within modules. These are always:
- Displayed as AI Suggestion Cards (A2.11)
- Non-intrusive (never interrupt the user's current task)
- Dismissible
- Never auto-executed

**Examples:**
- "You have an exam in 5 days. Want me to create a study plan?"
- "You haven't logged a study session this week. Want to schedule one?"
- "Your internship application deadline is tomorrow. Want to review your resume?"

**Suggestion card actions:**
- Accept → triggers the relevant action flow (with approval)
- Dismiss → card removed, suggestion not shown again for 7 days

---

## 8. Voice Interaction Flow

```
Step 1: User taps voice button
    Microphone permission check
    [Not granted] → request permission
    [Denied] → show message, offer text input

Step 2: Recording
    Visual: pulsing red button, "Listening…" label
    Audio captured

Step 3: Stop recording
    [User taps stop] or [silence detected after 3 seconds]

Step 4: Processing
    Spinner shown, "Processing…" label
    Speech-to-text conversion

Step 5: Result
    [Success] → transcribed text shown in chat input
    User can edit before sending
    [Failure] → "Couldn't understand. Try again or type your message."

Step 6: Send
    Normal AI conversation flow continues
```

---

## 9. AI Unavailability Handling

When the AI service is unavailable:

- Do not show a loading spinner indefinitely
- After 10 seconds without response: show "AARVIA is taking longer than usual…"
- After 30 seconds: show "AARVIA is unavailable right now. Try again in a moment."
- Never show a fake or cached response as a real AI response
- Informational features (viewing tasks, calendar, etc.) remain fully functional
- Show a status indicator in the AI Companion header when AI is unavailable

---

## 10. AI Interaction Design Rules

1. The AI speaks in first person: "I can help you with that."
2. The AI never claims to have done something it has not done.
3. The AI never executes a consequential action without approval.
4. The AI never saves memory without the user's knowledge.
5. The AI always shows what it is about to do before doing it.
6. The AI always shows the actual result after execution.
7. The AI provides specific error messages, not generic ones.
8. The AI respects the user's language preference (English / Telugu / Hindi).
9. The AI uses the user's name when appropriate (from profile).
10. The AI never uses manipulative language or dark patterns.

---

*AARVIA — More Than AI. A Companion for Life.*
