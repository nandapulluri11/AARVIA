import React, { useState } from 'react';
import { Bell, Check, Plus, Trash2 } from 'lucide-react';
import { aarviaApi } from '../../services/aarviaApi';
import { getAuthToken } from '../../services/apiClient';
import type { NavRoute, ReminderItem } from '../../types/aarvia';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Toggle } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Tabs } from '../../components/ui/Tabs';

interface InAppNotification {
  id: string;
  title: string;
  message: string;
  type: 'assignment' | 'exam' | 'study_session' | 'career_milestone' | 'personal_reminder' | 'system';
  isRead: boolean;
  timestamp: string;
  targetRoute?: NavRoute;
}

interface CustomReminder {
  id: string;
  title: string;
  datetime: string;
  timezone: string;
  recurrence: 'none' | 'daily' | 'weekly';
  status: 'scheduled' | 'sent' | 'cancelled';
}

export const RemindersPage: React.FC<{
  reminders: ReminderItem[];
  onApproveReminder: (id: string) => void;
  onDismissReminder: (id: string) => void;
  onNavigate?: (route: NavRoute) => void;
}> = ({ reminders, onApproveReminder, onDismissReminder, onNavigate }) => {
  const [tab, setTab] = useState('reminders');
  const [filter, setFilter] = useState<'All' | ReminderItem['category']>('All');
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');
  const [notifications, setNotifications] = useState<InAppNotification[]>([
    {
      id: 'n-1',
      title: 'Upcoming Exam: DBMS Unit Test 2',
      message: 'Scheduled in 5 days · Review normalization notes.',
      type: 'exam',
      isRead: false,
      timestamp: 'Today · 9:00 AM',
      targetRoute: 'studies',
    },
    {
      id: 'n-2',
      title: 'Career Milestone Due Soon',
      message: 'Complete React Hooks & State Management module.',
      type: 'career_milestone',
      isRead: false,
      timestamp: 'Today · 8:30 AM',
      targetRoute: 'career',
    },
  ]);

  const [customReminders, setCustomReminders] = useState<CustomReminder[]>([
    { id: 'cr-1', title: 'Revise OS Deadlocks', datetime: '2026-12-04 20:00', timezone: 'Asia/Kolkata', recurrence: 'daily', status: 'scheduled' },
  ]);

  const [createOpen, setCreateOpen] = useState(false);
  const [remTitle, setRemTitle] = useState('');
  const [remDatetime, setRemDatetime] = useState('2026-12-05T18:00');
  const [remTz, setRemTz] = useState('Asia/Kolkata');
  const [remRecurrence, setRemRecurrence] = useState<'none' | 'daily' | 'weekly'>('none');
  const [deletingRem, setDeletingRem] = useState<CustomReminder | null>(null);

  const [prefs, setPrefs] = useState({
    enabled: true,
    assignments: true,
    exams: true,
    studySessions: true,
    careerMilestones: true,
    personalReminders: true,
    leadTime: 60 as 60 | 720 | 1440,
    timezone: 'Asia/Kolkata',
    quietHours: true,
    voiceEnabled: true,
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const visible = filter === 'All' ? reminders : reminders.filter((r) => r.category === filter);
  const visibleNotifs = notifFilter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  const updatePref = (patch: Partial<typeof prefs>) => {
    setPrefs((p) => ({ ...p, ...patch }));
    if (getAuthToken()) {
      void aarviaApi.updateNotificationPreferences(patch).catch(() => {});
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-bold text-white">Reminders &amp; Notification Centre</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Timezone-aware reminders, in-app notification centre, and quiet-hours controls.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={unreadCount > 0 ? 'cyan' : 'neutral'}>{unreadCount} Unread</Badge>
          <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
            Create Reminder
          </Button>
        </div>
      </div>

      <Tabs
        ariaLabel="Reminders and Notifications sections"
        activeId={tab}
        onChange={setTab}
        tabs={[
          { id: 'reminders', label: 'Reminders' },
          { id: 'notifications', label: `Notification Centre (${unreadCount})` },
          { id: 'settings', label: 'Preferences' },
        ]}
      />

      {tab === 'reminders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['All', 'Assignment', 'Exam', 'Task'] as const).map((cat) => (
              <Button
                key={cat}
                size="sm"
                variant={filter === cat ? 'primary' : 'secondary'}
                onClick={() => setFilter(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              {visible.map((rem) => (
                <Card
                  key={rem.id}
                  accentColor={rem.urgency === 'warning' ? 'warning' : rem.urgency === 'proposed' ? 'cyan' : 'blue'}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-white">{rem.title}</h3>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{rem.subtitle}</p>
                    </div>
                    {!rem.approved && rem.urgency === 'proposed' ? (
                      <div className="flex items-center gap-2">
                        <Button size="sm" onClick={() => onApproveReminder(rem.id)}>Approve</Button>
                        <Button size="sm" variant="ghost" onClick={() => onDismissReminder(rem.id)}>Dismiss</Button>
                      </div>
                    ) : (
                      <Badge tone={rem.urgency === 'warning' ? 'warning' : 'info'}>{rem.dueLabel}</Badge>
                    )}
                  </div>
                </Card>
              ))}

              {customReminders.map((cr) => (
                <Card key={cr.id}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-white">{cr.title}</h3>
                        <Badge tone={cr.status === 'cancelled' ? 'neutral' : 'cyan'}>{cr.status}</Badge>
                        {cr.recurrence !== 'none' && <Badge tone="info">{cr.recurrence}</Badge>}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {cr.datetime} · {cr.timezone}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {cr.status === 'scheduled' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            setCustomReminders((prev) =>
                              prev.map((x) => (x.id === cr.id ? { ...x, status: 'cancelled' } : x))
                            )
                          }
                        >
                          Cancel
                        </Button>
                      )}
                      <button
                        type="button"
                        aria-label={`Delete reminder ${cr.title}`}
                        onClick={() => setDeletingRem(cr)}
                        className="rounded p-1.5 text-[var(--text-secondary)] hover:text-white cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <Card className="lg:col-span-4 h-fit">
              <h3 className="font-heading text-base font-semibold text-white">Notification Settings</h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Control how and when AARVIA alerts you.
              </p>
              <div className="mt-4 divide-y divide-[var(--border-default)]">
                <Toggle
                  label="Assignment Deadlines"
                  description="1d, 12h & 1h lead times"
                  checked={prefs.assignments}
                  onChange={(v) => updatePref({ assignments: v })}
                />
                <Toggle
                  label="Exam Countdowns"
                  description="Upcoming exam alerts"
                  checked={prefs.exams}
                  onChange={(v) => updatePref({ exams: v })}
                />
                <Toggle
                  label="Quiet Hours"
                  description="11:00 PM – 7:00 AM"
                  checked={prefs.quietHours}
                  onChange={(v) => updatePref({ quietHours: v })}
                />
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <Button size="sm" variant={notifFilter === 'all' ? 'primary' : 'secondary'} onClick={() => setNotifFilter('all')}>
                All
              </Button>
              <Button size="sm" variant={notifFilter === 'unread' ? 'primary' : 'secondary'} onClick={() => setNotifFilter('unread')}>
                Unread ({unreadCount})
              </Button>
            </div>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Check className="h-4 w-4" />}
              onClick={() => {
                if (getAuthToken()) void aarviaApi.markAllNotificationsRead().catch(() => {});
                setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
              }}
            >
              Mark All Read
            </Button>
          </div>

          {visibleNotifs.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-secondary)]">No notifications in this view.</p>
          ) : (
            <div className="space-y-2">
              {visibleNotifs.map((n) => (
                <div
                  key={n.id}
                  className={[
                    'flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border p-3',
                    n.isRead ? 'border-[var(--border-default)] bg-[var(--surface-elevated)] opacity-80' : 'border-[rgba(6,214,255,0.45)] bg-[var(--surface-card)]',
                  ].join(' ')}
                >
                  <div className="flex items-start gap-2.5">
                    <Bell className="mt-0.5 h-4 w-4 text-[var(--color-cyan)]" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white">{n.title}</span>
                        <Badge tone="info">{n.type}</Badge>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">{n.message} · {n.timestamp}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {n.targetRoute && onNavigate && (
                      <Button size="sm" variant="ghost" onClick={() => onNavigate(n.targetRoute!)}>
                        Open →
                      </Button>
                    )}
                    {!n.isRead && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          if (getAuthToken()) void aarviaApi.markNotificationRead(n.id).catch(() => {});
                          setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
                        }}
                      >
                        Mark Read
                      </Button>
                    )}
                    <button
                      type="button"
                      aria-label={`Delete notification ${n.title}`}
                      onClick={() => setNotifications((prev) => prev.filter((x) => x.id !== n.id))}
                      className="rounded p-1 text-[var(--text-secondary)] hover:text-white cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab === 'settings' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-semibold text-white">Reminder &amp; Voice Preferences</h3>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                if (getAuthToken()) void aarviaApi.resetNotificationPreferences().catch(() => {});
                setPrefs({
                  enabled: true,
                  assignments: true,
                  exams: true,
                  studySessions: true,
                  careerMilestones: true,
                  personalReminders: true,
                  leadTime: 60,
                  timezone: 'Asia/Kolkata',
                  quietHours: true,
                  voiceEnabled: true,
                });
              }}
            >
              Restore Defaults
            </Button>
          </div>
          <div className="divide-y divide-[var(--border-default)]">
            <Toggle label="Enable All Notifications" checked={prefs.enabled} onChange={(v) => updatePref({ enabled: v })} />
            <Toggle label="Study Session Reminders" checked={prefs.studySessions} onChange={(v) => updatePref({ studySessions: v })} />
            <Toggle label="Career Milestone Reminders" checked={prefs.careerMilestones} onChange={(v) => updatePref({ careerMilestones: v })} />
            <Toggle label="Voice Input & Speech in AI Tutor" checked={prefs.voiceEnabled} onChange={(v) => updatePref({ voiceEnabled: v })} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              aria-label="Default reminder lead time"
              value={prefs.leadTime}
              onChange={(e) => updatePref({ leadTime: Number(e.target.value) as 60 | 720 | 1440 })}
              className="h-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
            >
              <option value={60}>1 hour before</option>
              <option value={720}>12 hours before</option>
              <option value={1440}>1 day before</option>
            </select>
            <select
              aria-label="Preferred timezone"
              value={prefs.timezone}
              onChange={(e) => updatePref({ timezone: e.target.value })}
              className="h-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York</option>
            </select>
          </div>
        </Card>
      )}

      {/* Create Reminder Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Personal Reminder"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button
              onClick={async () => {
                if (!remTitle.trim()) return;
                let id = `cr-${Date.now()}`;
                if (getAuthToken()) {
                  try {
                    const res = (await aarviaApi.createReminderV2({
                      title: remTitle.trim(),
                      reminder_datetime: remDatetime,
                      timezone: remTz,
                      recurrence: remRecurrence,
                    })) as { id: string };
                    id = res.id;
                  } catch {
                    // Demo fallback
                  }
                }
                setCustomReminders((prev) => [
                  { id, title: remTitle.trim(), datetime: remDatetime.replace('T', ' '), timezone: remTz, recurrence: remRecurrence, status: 'scheduled' },
                  ...prev,
                ]);
                setRemTitle('');
                setCreateOpen(false);
              }}
            >
              Save Reminder
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <input
            type="text"
            aria-label="Reminder title"
            placeholder="Reminder title"
            value={remTitle}
            onChange={(e) => setRemTitle(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
          <input
            type="datetime-local"
            aria-label="Reminder date and time"
            value={remDatetime}
            onChange={(e) => setRemDatetime(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Reminder timezone"
              value={remTz}
              onChange={(e) => setRemTz(e.target.value)}
              className="h-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
            >
              <option value="Asia/Kolkata">Asia/Kolkata</option>
              <option value="UTC">UTC</option>
            </select>
            <select
              aria-label="Reminder recurrence"
              value={remRecurrence}
              onChange={(e) => setRemRecurrence(e.target.value as 'none' | 'daily' | 'weekly')}
              className="h-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
            >
              <option value="none">One-time</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
        </div>
      </Modal>

      {/* Delete Reminder Confirmation Modal */}
      <Modal
        open={Boolean(deletingRem)}
        onClose={() => setDeletingRem(null)}
        title="Delete reminder?"
        description="This permanently removes the reminder."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeletingRem(null)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deletingRem) {
                  if (getAuthToken() && !deletingRem.id.startsWith('cr-')) {
                    void aarviaApi.deleteReminder(deletingRem.id).catch(() => {});
                  }
                  setCustomReminders((prev) => prev.filter((x) => x.id !== deletingRem.id));
                  setDeletingRem(null);
                }
              }}
            >
              Delete Reminder
            </Button>
          </>
        }
      >
        <p className="text-sm text-white">{deletingRem?.title}</p>
      </Modal>
    </div>
  );
};
