import React, { useCallback, useEffect, useState } from 'react';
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
  const hasToken = Boolean(getAuthToken());
  const [route, setRoute] = useState<NavRoute>('dashboard');
  const [language, setLanguage] = useState<LanguageCode>('EN');
  const [searchQuery, setSearchQuery] = useState('');
  const [tasks, setTasks] = useState<TaskItem[]>(() => (hasToken ? [] : SAMPLE_TASKS));
  const [conversations, setConversations] = useState<ConversationThread[]>(() =>
    hasToken ? [] : SAMPLE_CONVERSATIONS
  );
  const [activeThreadId, setActiveThreadId] = useState<string>(() =>
    hasToken ? '' : SAMPLE_CONVERSATIONS[0].id
  );
  const [memories, setMemories] = useState<MemoryItem[]>(() => (hasToken ? [] : SAMPLE_MEMORIES));
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [reminders, setReminders] = useState<ReminderItem[]>(() =>
    hasToken ? [] : SAMPLE_REMINDERS
  );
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

  const hydrateAuthenticatedData = useCallback(async () => {
    if (!getAuthToken()) return;
    setTasks([]);
    setConversations([]);
    setMemories([]);
    setReminders([]);

    const [prefsRes, tasksRes, convsRes, memsRes, remsRes] = await Promise.allSettled([
      aarviaApi.getPreferences(),
      aarviaApi.listTasks(),
      aarviaApi.listConversations(),
      aarviaApi.listMemories(),
      aarviaApi.listRemindersV2(),
    ]);

    if (prefsRes.status === 'fulfilled' && prefsRes.value) {
      if (prefsRes.value.preferred_language) {
        setLanguage(prefsRes.value.preferred_language);
      }
      if (typeof prefsRes.value.memory_enabled === 'boolean') {
        setMemoryEnabled(prefsRes.value.memory_enabled);
      }
    }

    if (tasksRes.status === 'fulfilled' && Array.isArray(tasksRes.value)) {
      setTasks(
        tasksRes.value.map((t) => ({
          id: t.id,
          title: t.title,
          category: (t.category as TaskItem['category']) || 'Personal',
          dueLabel: (t as unknown as { due_label?: string }).due_label || t.dueLabel || 'Today',
          priority: (t.priority as TaskItem['priority']) || 'normal',
          completed: Boolean(t.completed),
          timeBlock: (t as unknown as { time_block?: string }).time_block || t.timeBlock || '',
        }))
      );
    }

    if (convsRes.status === 'fulfilled' && Array.isArray(convsRes.value)) {
      const threads: ConversationThread[] = convsRes.value.map((c) => ({
        id: c.id,
        title: c.title,
        group: 'Today',
        subtitle: c.created_at ? new Date(c.created_at).toLocaleDateString() : 'Recent',
        messages: [],
      }));
      setConversations(threads);
      if (threads[0]) {
        setActiveThreadId(threads[0].id);
        aarviaApi
          .getConversation(threads[0].id)
          .then((detail) => {
            setConversations((prev) =>
              prev.map((c) =>
                c.id === detail.id
                  ? {
                      ...c,
                      messages: detail.messages.map((m) => ({
                        id: m.id,
                        sender: m.sender,
                        text: m.content,
                        timestamp: new Date(m.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        }),
                      })),
                    }
                  : c
              )
            );
          })
          .catch(() => {});
      }
    }

    if (memsRes.status === 'fulfilled' && Array.isArray(memsRes.value)) {
      setMemories(memsRes.value);
    }

    if (remsRes.status === 'fulfilled' && Array.isArray(remsRes.value)) {
      setReminders(
        remsRes.value.map((r) => ({
          id: r.id,
          title: r.title,
          subtitle: r.description || 'Smart reminder',
          dueLabel: r.reminder_datetime || 'Scheduled',
          urgency: 'info',
          category: 'Task',
          approved: r.status !== 'cancelled',
        }))
      );
    }
  }, []);

  useEffect(() => {
    if (getAuthToken()) {
      void hydrateAuthenticatedData();
    }
  }, [hydrateAuthenticatedData]);

  const handleLogout = () => {
    setTasks([]);
    setConversations([]);
    setActiveThreadId('');
    setMemories([]);
    setReminders([]);
    setLanguage('EN');
    setMemoryEnabled(true);
  };

  const handleToggleTask = async (id: string) => {
    const existing = tasks.find((t) => t.id === id);
    const nextCompleted = existing ? !existing.completed : true;
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t))
    );
    if (getAuthToken()) {
      try {
        await aarviaApi.updateTask(id, { completed: nextCompleted });
      } catch {
        // Revert if backend fails
        setTasks((prev) =>
          prev.map((t) => (t.id === id ? { ...t, completed: !nextCompleted } : t))
        );
        pushToast('warning', 'Unable to update task');
      }
    }
  };

  const handleAddTask = async (
    title: string,
    category: TaskItem['category'] = 'Personal',
    timeBlock = 'Anytime',
    dueLabel = 'Today'
  ) => {
    if (getAuthToken()) {
      try {
        const created = await aarviaApi.createTask(title, {
          category,
          due_label: dueLabel,
          time_block: timeBlock,
        });
        setTasks((prev) => [
          {
            id: created.id,
            title: created.title,
            category: (created.category as TaskItem['category']) || category,
            dueLabel: (created as unknown as { due_label?: string }).due_label || dueLabel,
            priority: (created.priority as TaskItem['priority']) || 'normal',
            completed: Boolean(created.completed),
            timeBlock: (created as unknown as { time_block?: string }).time_block || timeBlock,
          },
          ...prev,
        ]);
        pushToast('success', 'Task saved');
        return;
      } catch {
        pushToast('warning', 'Unable to save task');
        return;
      }
    }
    setTasks((prev) => [
      {
        id: `t-${Date.now()}`,
        title,
        category,
        dueLabel,
        priority: 'normal',
        completed: false,
        timeBlock,
      },
      ...prev,
    ]);
    pushToast('success', 'Task added to today');
  };

  const handleDeleteTask = async (id: string) => {
    const prevTasks = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (getAuthToken()) {
      try {
        await aarviaApi.deleteTask(id);
        pushToast('info', 'Task deleted');
      } catch {
        setTasks(prevTasks);
        pushToast('warning', 'Unable to delete task');
      }
    } else {
      pushToast('info', 'Task deleted');
    }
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
    const thread = conversations.find((c) => c.id === threadId);
    const proposal = thread?.messages.find((m) => m.id === msgId)?.actionProposal;
    if (getAuthToken() && proposal?.id) {
      try {
        await aarviaApi.approveAction(proposal.id);
      } catch {
        pushToast('warning', 'Unable to approve action');
        return;
      }
    }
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
                        resultMessage: getAuthToken()
                          ? 'Approved and persisted to Study Planner'
                          : 'Approved and added to Study Planner (Demo mode)',
                      },
                    }
                  : m
              ),
            }
      )
    );
    pushToast('success', 'Action approved & added to Study Planner');
  };

  const handleCancelChatAction = async (threadId: string, msgId: string) => {
    const thread = conversations.find((c) => c.id === threadId);
    const proposal = thread?.messages.find((m) => m.id === msgId)?.actionProposal;
    if (getAuthToken() && proposal?.id) {
      try {
        await aarviaApi.cancelAction(proposal.id);
      } catch {
        // Ignore network failure on cancel fallback
      }
    }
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
          onSelectThread={(threadId) => {
            setActiveThreadId(threadId);
            const target = conversations.find((c) => c.id === threadId);
            if (getAuthToken() && target && target.messages.length === 0) {
              aarviaApi
                .getConversation(threadId)
                .then((detail) => {
                  setConversations((prev) =>
                    prev.map((c) =>
                      c.id === detail.id
                        ? {
                            ...c,
                            messages: detail.messages.map((m) => ({
                              id: m.id,
                              sender: m.sender,
                              text: m.content,
                              timestamp: new Date(m.created_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              }),
                            })),
                          }
                        : c
                    )
                  );
                })
                .catch(() => {});
            }
          }}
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
        <PersonalLifePage
          tasks={tasks}
          onToggleTask={handleToggleTask}
          onAddTask={handleAddTask}
          onDeleteTask={handleDeleteTask}
        />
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
          onLogout={handleLogout}
        />
      )}
      {route === 'auth' && (
        <AuthOnboardingPage
          onNavigate={setRoute}
          onAuthSuccess={() => void hydrateAuthenticatedData()}
        />
      )}
      {route === 'showcase' && <ComponentShowcasePage />}

      <ToastRegion
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </AppShell>
  );
};
