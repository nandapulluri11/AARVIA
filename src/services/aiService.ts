import type { AIActionProposal, ChatMessage } from '../types/aarvia';

/**
 * Clean service abstraction for AI Companion & AI Tutor responses.
 * Currently uses simulated/mock responses for Phase 2.7 UI demonstration.
 * Replace with FastAPI/AI backend calls in Phase 3.
 */
export interface AIServiceClient {
  isMockMode: boolean;
  sendMessage: (prompt: string) => Promise<ChatMessage>;
  executeApprovedAction: (
    proposal: AIActionProposal
  ) => Promise<{ ok: boolean; message: string }>;
}

export const aiService: AIServiceClient = {
  isMockMode: true,

  async sendMessage(prompt: string): Promise<ChatMessage> {
    const trimmed = prompt.trim();
    const lower = trimmed.toLowerCase();

    if (lower.includes('bcnf') || lower.includes('normal')) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        timestamp: 'Just now',
        contextNote: 'Mock AI response · Grounded in DBMS syllabus',
        text: 'BCNF (Boyce-Codd Normal Form) is a stricter version of 3NF: for every non-trivial functional dependency X → Y, X must be a superkey. Example: if a student-course-instructor table has Instructor → Course where Instructor is not a candidate key, decompose it to eliminate redundancy.',
      };
    }

    if (lower.includes('plan') || lower.includes('reminder') || lower.includes('schedule')) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        timestamp: 'Just now',
        contextNote: 'Mock AI response · Proposal requires your approval',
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
      contextNote: 'Simulated AI Companion (no live backend connected yet)',
      text: `I received: "${trimmed}". In this Phase 2.7 frontend foundation, responses are simulated locally. Once the FastAPI AI backend is connected in Phase 3, I will ground answers in your live Study Hub, Career, and approved Memory data.`,
    };
  },

  async executeApprovedAction(proposal: AIActionProposal) {
    // Simulated execution after explicit user approval
    return {
      ok: true,
      message: `Approved and applied: ${proposal.title} (simulated local state)`,
    };
  },
};
