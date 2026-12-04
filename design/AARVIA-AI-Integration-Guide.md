# AARVIA AI Integration Guide (Phase 3.5)

**Module:** `backend/app/integrations/ai/provider.py`  
**Routes:** `backend/app/api_routes/ai_routes.py`  
**Frontend Client:** `src/services/aiService.ts` + `src/services/aarviaApi.ts`

---

## 1. Provider-Independent Architecture

AARVIA routes all AI requests through a server-side `LLMProvider` interface:

```python
class LLMProvider:
    async def generate(self, prompt: str, context_summary: str, language: str) -> AIResponse: ...
```

### Implementations
1. **`MockAIProvider` (Development / No-Key Mode):**
   - Active automatically when `AI_MOCK_MODE=true` or when `AI_API_KEY` is empty (`settings.effective_ai_mock_mode`).
   - Returns responses tagged with `is_mock=True` and `[Mock AI · {language}]` prefix so UI and tests never confuse simulated output with a live LLM.
   - Detects planning/scheduling prompts (`plan`, `reminder`, `schedule`, `task`) and emits a `create_task` proposal for testing the approval workflow.
2. **`OpenAICompatibleProvider` (Production Mode):**
   - Uses `httpx.AsyncClient(timeout=20.0)` against `{AI_BASE_URL}/chat/completions`.
   - Authenticates server-side via `Authorization: Bearer {AI_API_KEY}`.
   - Injects `language` and approved `context_summary` into the system message.

---

## 2. Propose → Approve → Execute Safety Model

1. **Propose:** `POST /api/v1/conversations/{id}/messages` checks `ai_res.proposed_tool in {"create_task", "create_reminder"}`. If allowlisted, it saves an `AIActionProposalRecord` with `state="pending_approval"`—**no task or reminder is created yet**.
2. **Approve:** The user reviews the proposed action card in the UI and clicks Approve, calling `POST /api/v1/actions/{proposal_id}/approve`. The backend verifies ownership (`prop.user_id == current_user.id`), executes the allowlisted DB write, and transitions `state` to `"completed"`.
3. **Cancel:** Clicking Cancel calls `POST /api/v1/actions/{proposal_id}/cancel`, setting `state="cancelled"` with zero side effects.

---

## 3. Enabling a Live LLM Provider

Update `backend/.env` (never commit secrets):

```env
AI_MOCK_MODE=false
AI_PROVIDER=openai_compatible
AI_BASE_URL=https://api.openai.com/v1
AI_API_KEY=sk-your-server-side-key
AI_MODEL=gpt-4o-mini
AI_TEMPERATURE=0.7
AI_MAX_TOKENS=800
```

Restart the FastAPI server and verify `GET /api/v1/health` returns `"ai_mock_mode": false`.
