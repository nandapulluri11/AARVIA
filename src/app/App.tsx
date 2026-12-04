import React, { useState } from 'react';
import {
  SAMPLE_CONVERSATIONS,
  SAMPLE_MEMORIES,
  SAMPLE_REMINDERS,
  SAMPLE_TASKS,
} from '../data/sampleData';
import { aarviaApi } from '../services/aarviaApi';
import { aiService } from '../services/aiService';
import { getAuthToken } from '../services/apiClient';
import type {
  AIActionProposal,
  ConversationThread,
  LanguageCode,
  MemoryItem,
  NavRoute,
  ReminderItem,
  TaskItem,
} from '../types/aarvia';
import { AppShell } from '../components/layout/AppShell';
import { ToastRegion, type ToastMessage } from '../components/ui/Toast';
import { AuthOnboardingPage } from '../features/auth/AuthOnboardingPage';
import { CareerHubPage } from '../features/career/CareerHubPage';
import { AICompanionPage } from '../features/companion/AICompanionPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { MemoryPage } from '../features/memory/MemoryPage';
import { PersonalLifePage } from '../features/personal-life/PersonalLifePage';
import { ProjectsPage } from '../features/projects/ProjectsPage';
import { RemindersPage } from '../features/reminders/RemindersPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { ComponentShowcasePage } from '../features/showcase/ComponentShowcasePage';
import { StudyHubPage } from '../features/studies/StudyHubPage';
import { AITutorPage } from '../features/tutor/AITutorPage';

const ROUTE_TITLES: Record<NavRoute, string> = {
  dashboard: 'Dashboard',
  companion: 'AI Companion',
  studies: 'My Studies',
  tutor: 'AI Tutor',
  career: 'Career Hub',
  projects: 'Project Assistant',
  'personal-life': 'Personal Life Manager',
  reminders: 'Smart Reminders',
  memory: 'Personal Memory',
  settings: 'Settings & Privacy',
  auth: 'Authentication & Onboarding',
  showcase: 'UI Component Showcase',
};

export const App: React.FC = () => {
  const [route, setRoute] = useState<NavRoute>('dashboard');
  const [language, setLanguage] = useState<LanguageCode>('EN');
  const [searchQuery, setSearchQuery] = useState('');
  const [tasks, setTasks] = useState<TaskItem[]>(SAMPLE_TASKS);
  const [conversations, setConversations] = useState<ConversationThread[]>(SAMPLE_CONVERSATIONS);
  const [activeThreadId, setActiveThreadId] = useState<string>(SAMPLE_CONVERSATIONS[0].id);
  const [memories, setMemories] = useState<MemoryItem[]>(SAMPLE_MEMORIES);
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [reminders, setReminders] = useState<ReminderItem[]>(SAMPLE_REMINDERS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [dashboardProposal, setDashboardProposal] = useState<AIActionProposal>({
    id: 'dash-prop-1',
    title: '5-Day DBMS Revision Plan',
    description: 'Proposed changes to your planner:',
    state: 'pending_approval',
    changes: [
      {
        id: 'dash-chg-1',
        targetModule: 'planner',
        summary: '+ Add 5 study sessions (5–9 Dec · 45 min/day)',
        details: 'Topics: 1NF–BCNF Normalization, SQL Joins, Transactions',
      },
    ],
  });

  const pushToast = (tone: ToastMessage['tone'], text: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, tone, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleAddTask = (title: string) => {
    setTasks((prev) => [
      {
        id: `t-${Date.now()}`,
        title,
        category: 'Personal',
        dueLabel: 'Today',
        priority: 'normal',
        completed: false,
      },
      ...prev,
    ]);
    pushToast('success', 'Task added to today');
  };

  const handleAskFromDashboard = async (prompt: string) => {
    setRoute('companion');
    const threadId = activeThreadId;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === threadId
          ? {
              ...c,
              messages: [
                ...c.messages,
                { id: `usr-${Date.now()}`, sender: 'user', text: prompt, timestamp: 'Just now' },
              ],
            }
          : c
      )
    );
    const reply = await aiService.sendMessage(prompt);
    setConversations((prev) =>
      prev.map((c) =>
        c.id === threadId ? { ...c, messages: [...c.messages, reply] } : c
      )
    );
  };

  const handleApproveDashboardSuggestion = async () => {
    setDashboardProposal((p) => ({ ...p, state: 'executing' }));
    const res = await aiService.executeApprovedAction(dashboardProposal);
    setDashboardProposal((p) => ({
      ...p,
      state: res.ok ? 'completed' : 'failed',
      resultMessage: res.message,
    }));
    pushToast('success', '5-day DBMS plan approved and added');
  };

  const handleApproveChatAction = async (threadId: string, msgId: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id !== threadId
          ? c
          : {
              ...c,
              messages: c.messages.map((m) =>
                m.id === msgId && m.actionProposal
                  ? {
                      ...m,
                      actionProposal: {
                        ...m.actionProposal,
                        state: 'completed',
                        resultMessage: 'Approved and added to Study Planner (simulated local state)',
                      },
                    }
                  : m
              ),
            }
      )
    );
    pushToast('success', 'Action approved & added to Study Planner');
  };

  const handleCancelChatAction = (threadId: string, msgId: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id !== threadId
          ? c
          : {
              ...c,
              messages: c.messages.map((m) =>
                m.id === msgId && m.actionProposal
                  ? { ...m, actionProposal: { ...m.actionProposal, state: 'cancelled' } }
                  : m
              ),
            }
      )
    );
    pushToast('info', 'Action cancelled — no changes saved');
  };

  const activeRemindersCount = reminders.filter((r) => r.approved).length;

  return (
    <AppShell
      activeRoute={route}
      onNavigate={setRoute}
      pageTitle={ROUTE_TITLES[route]}
      language={language}
      onLanguageChange={(lang) => {
        setLanguage(lang);
        if (getAuthToken()) {
          void aarviaApi.updatePreferences({ preferred_language: lang }).catch(() => {});
        }
        pushToast('info', `Language switched to ${lang}`);
      }}
      reminderCount={activeRemindersCount}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {route === 'dashboard' && (
        <DashboardPage
          tasks={tasks}
          onToggleTask={handleToggleTask}
          onAddTask={handleAddTask}
          onNavigate={setRoute}
          onAskCompanion={handleAskFromDashboard}
          suggestionProposal={dashboardProposal}
          onApproveSuggestion={handleApproveDashboardSuggestion}
          onDismissSuggestion={() => {
            setDashboardProposal((p) => ({ ...p, state: 'cancelled' }));
            pushToast('info', 'Suggestion dismissed');
          }}
        />
      )}

      {route === 'companion' && (
        <AICompanionPage
          conversations={conversations}
          activeThreadId={activeThreadId}
          onSelectThread={setActiveThreadId}
          onNewConversation={async () => {
            let id = `c-${Date.now()}`;
            if (getAuthToken()) {
              try {
                const created = await aarviaApi.createConversation('New Conversation');
                id = created.id;
              } catch {
                // Fall back to local thread ID if backend call fails
              }
            }
            setConversations((prev) => [
              {
                id,
                title: 'New Conversation',
                group: 'Today',
                subtitle: 'Just now',
                messages: [],
              },
              ...prev,
            ]);
            setActiveThreadId(id);
          }}
          onDeleteThread={(threadId) => {
            if (getAuthToken()) {
              void aarviaApi.deleteConversation(threadId).catch(() => {});
            }
            setConversations((prev) => {
              const remaining = prev.filter((c) => c.id !== threadId);
              if (activeThreadId === threadId && remaining[0]) {
                setActiveThreadId(remaining[0].id);
              }
              return remaining;
            });
            pushToast('info', 'Conversation deleted');
          }}
          onAppendMessage={(threadId, msg) =>
            setConversations((prev) =>
              prev.map((c) => (c.id === threadId ? { ...c, messages: [...c.messages, msg] } : c))
            )
          }
          onClearThread={(threadId) => {
            if (getAuthToken()) {
              void aarviaApi.clearConversationMessages(threadId).catch(() => {});
            }
            setConversations((prev) =>
              prev.map((c) => (c.id === threadId ? { ...c, messages: [] } : c))
            );
            pushToast('info', 'Conversation cleared');
          }}
          onApproveAction={(tId, mId) => handleApproveChatAction(tId, mId)}
          onCancelAction={(tId, mId) => handleCancelChatAction(tId, mId)}
          memoryEnabled={memoryEnabled}
          onNavigate={setRoute}
        />
      )}

      {route === 'studies' && <StudyHubPage onNavigate={setRoute} />}
      {route === 'tutor' && <AITutorPage />}
      {route === 'career' && <CareerHubPage />}
      {route === 'projects' && <ProjectsPage />}
      {route === 'personal-life' && (
        <PersonalLifePage tasks={tasks} onToggleTask={handleToggleTask} />
      )}
      {route === 'reminders' && (
        <RemindersPage
          reminders={reminders}
          onNavigate={setRoute}
          onApproveReminder={(id) => {
            setReminders((prev) =>
              prev.map((r) =>
                r.id === id ? { ...r, approved: true, urgency: 'info', dueLabel: '8 Dec · 6:00 PM' } : r
              )
            );
            pushToast('success', 'Reminder approved');
          }}
          onDismissReminder={(id) => {
            setReminders((prev) => prev.filter((r) => r.id !== id));
            pushToast('info', 'Reminder dismissed');
          }}
        />
      )}
      {route === 'memory' && (
        <MemoryPage
          memories={memories}
          memoryEnabled={memoryEnabled}
          onToggleGlobalMemory={(next) => {
            setMemoryEnabled(next);
            if (getAuthToken()) {
              void aarviaApi.updatePreferences({ memory_enabled: next }).catch(() => {});
            }
            pushToast('info', next ? 'Personal Memory enabled' : 'Personal Memory turned off');
          }}
          onToggleItem={(id) => {
            const target = memories.find((m) => m.id === id);
            if (getAuthToken() && target) {
              void (target.enabled ? aarviaApi.disableMemory(id) : aarviaApi.enableMemory(id)).catch(() => {});
            }
            setMemories((prev) =>
              prev.map((m) => (m.id === id ? { ...m, enabled: !m.enabled, status: m.enabled ? 'disabled' : 'approved' } : m))
            );
          }}
          onEditItem={(id, nextContent) => {
            if (getAuthToken()) {
              void aarviaApi.updateMemory(id, { content: nextContent }).catch(() => {});
            }
            setMemories((prev) =>
              prev.map((m) => (m.id === id ? { ...m, content: nextContent, updatedAt: 'Just now' } : m))
            );
            pushToast('success', 'Memory updated');
          }}
          onDeleteItem={(id) => {
            if (getAuthToken()) {
              void aarviaApi.deleteMemory(id).catch(() => {});
            }
            setMemories((prev) => prev.filter((m) => m.id !== id));
            pushToast('info', 'Memory deleted');
          }}
          onAddMemory={async ({ title, category, content }) => {
            let id = `mem-${Date.now()}`;
            if (getAuthToken()) {
              try {
                const created = await aarviaApi.createMemory({ title, category, content, status: 'approved' });
                id = created.id;
              } catch {
                // Keep local fallback when offline
              }
            }
            setMemories((prev) => [
              {
                id,
                title,
                category,
                content,
                savedDate: 'Just now',
                usedBy: 'All AARVIA modules',
                status: 'approved',
                source: 'user',
                enabled: true,
              },
              ...prev,
            ]);
            pushToast('success', 'Memory approved and saved');
          }}
          onApproveMemory={(id) => {
            if (getAuthToken()) {
              void aarviaApi.approveMemory(id).catch(() => {});
            }
            setMemories((prev) =>
              prev.map((m) => (m.id === id ? { ...m, status: 'approved', enabled: true } : m))
            );
            pushToast('success', 'Memory approved');
          }}
          onRejectMemory={(id) => {
            if (getAuthToken()) {
              void aarviaApi.rejectMemory(id).catch(() => {});
            }
            setMemories((prev) => prev.filter((m) => m.id !== id));
            pushToast('info', 'Proposed memory rejected');
          }}
          onClearAllMemories={() => {
            if (getAuthToken()) {
              void aarviaApi.clearAllMemories().catch(() => {});
            }
            setMemories([]);
            pushToast('info', 'All saved memories cleared');
          }}
        />
      )}
      {route === 'settings' && (
        <SettingsPage
          language={language}
          onLanguageChange={(next) => {
            setLanguage(next);
            if (getAuthToken()) {
              void aarviaApi.updatePreferences({ preferred_language: next }).catch(() => {});
            }
          }}
          memoryEnabled={memoryEnabled}
          onToggleMemory={(next) => {
            setMemoryEnabled(next);
            if (getAuthToken()) {
              void aarviaApi.updatePreferences({ memory_enabled: next }).catch(() => {});
            }
          }}
          onNavigate={setRoute}
          onNotify={(msg) => pushToast('info', msg)}
        />
      )}
      {route === 'auth' && <AuthOnboardingPage onNavigate={setRoute} />}
      {route === 'showcase' && <ComponentShowcasePage />}

      <ToastRegion
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </AppShell>
  );
};
