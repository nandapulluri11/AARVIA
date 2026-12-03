import React, { useState } from 'react';
import type { ReminderItem } from '../../types/aarvia';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Toggle } from '../../components/ui/Input';

export const RemindersPage: React.FC<{
  reminders: ReminderItem[];
  onApproveReminder: (id: string) => void;
  onDismissReminder: (id: string) => void;
}> = ({ reminders, onApproveReminder, onDismissReminder }) => {
  const [filter, setFilter] = useState<'All' | ReminderItem['category']>('All');
  const [prefs, setPrefs] = useState({
    assignments: true,
    exams: true,
    digest: true,
    quietHours: true,
  });

  const visible =
    filter === 'All' ? reminders : reminders.filter((r) => r.category === filter);

  return (
    <div className="space-y-6">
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
              accentColor={
                rem.urgency === 'warning' ? 'warning' : rem.urgency === 'proposed' ? 'cyan' : 'blue'
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-white">{rem.title}</h3>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{rem.subtitle}</p>
                </div>

                {!rem.approved && rem.urgency === 'proposed' ? (
                  <div className="flex items-center gap-2">
                    <Button size="sm" onClick={() => onApproveReminder(rem.id)}>
                      Approve
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onDismissReminder(rem.id)}>
                      Dismiss
                    </Button>
                  </div>
                ) : (
                  <Badge tone={rem.urgency === 'warning' ? 'warning' : 'info'}>{rem.dueLabel}</Badge>
                )}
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
              description="24h & 2h before due"
              checked={prefs.assignments}
              onChange={(v) => setPrefs((p) => ({ ...p, assignments: v }))}
            />
            <Toggle
              label="Exam Countdowns"
              description="5d, 24h & 1h before exam"
              checked={prefs.exams}
              onChange={(v) => setPrefs((p) => ({ ...p, exams: v }))}
            />
            <Toggle
              label="Daily Planner Digest"
              description="8:00 AM summary"
              checked={prefs.digest}
              onChange={(v) => setPrefs((p) => ({ ...p, digest: v }))}
            />
            <Toggle
              label="Quiet Hours"
              description="11:00 PM – 7:00 AM"
              checked={prefs.quietHours}
              onChange={(v) => setPrefs((p) => ({ ...p, quietHours: v }))}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};
