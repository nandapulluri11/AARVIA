import type { AIActionProposal, ChatMessage } from '../types/aarvia';
import { apiRequest, getAuthToken } from './apiClient';

/**
 * AI Companion service abstraction.
 * Uses the FastAPI backend (/api/v1/conversations & /actions) when authenticated,
 * and falls back to explicit local mock mode when unauthenticated or in demo mode.
 */
export interface AIServiceClient {
  isMockMode: boolean;
  sendMessage: (prompt: string, backendConversationId?: string) => Promise<ChatMessage>;
  executeApprovedAction: (
    proposal: AIActionProposal
  ) => Promise<{ ok: boolean; message: string }>;
}

interface BackendMessageOut {
  id: string;
  sender: 'user' | 'ai';
  content: string;
  is_mock: boolean;
  created_at: string;
  action_proposal?: {
    id: string;
    tool_name: string;
    title: string;
    arguments: Record<string, unknown>;
    state: AIActionProposal['state'];
    result_message?: string | null;
  } | null;
}

export const aiService: AIServiceClient = {
  isMockMode: import.meta.env.VITE_USE_MOCK_DATA !== 'false',

  async sendMessage(prompt: string, backendConversationId?: string): Promise<ChatMessage> {
    const trimmed = prompt.trim();

    if (getAuthToken() && backendConversationId) {
      const res = await apiRequest<BackendMessageOut>(
        `/conversations/${backendConversationId}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({ content: trimmed }),
        }
      );

      return {
        id: res.id,
        sender: res.sender,
        text: res.content,
        timestamp: 'Just now',
        contextNote: res.is_mock
          ? 'Backend Mock AI Provider (configure AI_API_KEY on server for live LLM)'
          : 'Live AI Companion via AARVIA Backend',
        actionProposal: res.action_proposal
          ? {
              id: res.action_proposal.id,
              title: res.action_proposal.title,
              description: 'Review proposed backend action before saving.',
              state: res.action_proposal.state,
              changes: [
                {
                  id: `${res.action_proposal.id}-chg`,
                  targetModule: 'planner',
                  summary: res.action_proposal.title,
                  details: JSON.stringify(res.action_proposal.arguments),
                },
              ],
            }
          : undefined,
      };
    }

    // Explicit local mock mode fallback (unauthenticated / demo preview)
    const lower = trimmed.toLowerCase();
    if (lower.includes('bcnf') || lower.includes('normal')) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        timestamp: 'Just now',
        contextNote: 'Simulated AI response (demo mode)',
        text: 'BCNF (Boyce-Codd Normal Form) is a stricter version of 3NF: for every non-trivial functional dependency X → Y, X must be a superkey.',
      };
    }

    if (lower.includes('plan') || lower.includes('reminder') || lower.includes('schedule')) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        timestamp: 'Just now',
        contextNote: 'Simulated AI response · Proposal requires your approval',
        text: `I drafted a proposed update based on "${trimmed}". Nothing has been saved yet—please review and approve below.`,
        actionProposal: {
          id: `act-${Date.now()}`,
          title: 'Proposed Study & Reminder Update',
          description: 'Mock action proposal awaiting explicit user approval.',
          state: 'pending_approval',
          changes: [
            {
              id: `chg-${Date.now()}`,
              targetModule: 'planner',
              summary: '+ Add 1 focused 45-min study block today at 8:00 PM',
              details: trimmed,
            },
          ],
        },
      };
    }

    return {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      timestamp: 'Just now',
      contextNote: 'Simulated AI Companion (connect backend & sign in for live persistence)',
      text: `I received: "${trimmed}". Currently running in local demo mode.`,
    };
  },

  async executeApprovedAction(proposal: AIActionProposal) {
    if (getAuthToken() && !proposal.id.startsWith('act-') && !proposal.id.startsWith('dash-prop-')) {
      const res = await apiRequest<{ state: string; result_message?: string }>(
        `/actions/${proposal.id}/approve`,
        { method: 'POST' }
      );
      return {
        ok: res.state === 'completed',
        message: res.result_message || 'Approved and persisted on backend.',
      };
    }

    return {
      ok: true,
      message: `Approved and applied: ${proposal.title} (simulated local state)`,
    };
  },
};
