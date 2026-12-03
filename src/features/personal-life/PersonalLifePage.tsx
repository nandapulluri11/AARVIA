import React, { useState } from 'react';
import type { TaskItem } from '../../types/aarvia';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';

export const PersonalLifePage: React.FC<{
  tasks: TaskItem[];
  onToggleTask: (id: string) => void;
}> = ({ tasks, onToggleTask }) => {
  const [habits, setHabits] = useState([
    { id: 'h1', name: 'Deep Study (45 min/day)', streak: 5, done: true },
    { id: 'h2', name: 'Coding Practice (30 min)', streak: 3, done: false },
    { id: 'h3', name: 'Sleep 7+ Hours', streak: 6, done: true },
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-white">Wednesday, 4 December 2026</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Daily planner, time blocks, habit streaks, and personal goals.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <h3 className="font-heading text-base font-semibold text-white">Daily Planner &amp; Priority Queue</h3>
          <div className="mt-4 space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--surface-elevated)] p-3.5"
              >
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggleTask(task.id)}
                    className="h-4 w-4 accent-[var(--action-primary)]"
                  />
                  <div>
                    <div className="text-xs font-semibold text-[var(--color-cyan)]">
                      {task.timeBlock ?? task.dueLabel}
                    </div>
                    <div className={`text-sm font-medium ${task.completed ? 'line-through text-[var(--text-secondary)]' : 'text-white'}`}>
                      {task.title}
                    </div>
                  </div>
                </label>
                <Badge tone={task.completed ? 'success' : task.priority === 'high' ? 'warning' : 'info'}>
                  {task.completed ? 'Completed' : task.priority === 'high' ? 'High Priority' : 'Scheduled'}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-6 lg:col-span-5">
          <Card>
            <h3 className="font-heading text-base font-semibold text-white">Daily Habits</h3>
            <div className="mt-3 space-y-2.5">
              {habits.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--surface-elevated)] p-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{h.name}</div>
                    <div className="text-xs text-[var(--status-success-fg)]">{h.streak}-day streak</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setHabits((prev) =>
                        prev.map((item) => (item.id === h.id ? { ...item, done: !item.done } : item))
                      )
                    }
                    className="cursor-pointer"
                  >
                    <Badge tone={h.done ? 'success' : 'neutral'}>{h.done ? 'Done' : 'Log Today'}</Badge>
                  </button>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="font-heading text-base font-semibold text-white">Personal Goals</h3>
            <div className="mt-3 space-y-3">
              <ProgressBar label="Achieve 8.5+ SGPA in Semester 5" value={72} showPercent />
              <ProgressBar label="Ship 2 Full Stack Portfolio Projects" value={65} showPercent tone="blue" />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
