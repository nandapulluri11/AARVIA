import React, { useState } from 'react';
import { Mic, Plus, Sparkles } from 'lucide-react';
import { SAMPLE_EXAMS, SAMPLE_STUDENT, SAMPLE_SUBJECTS } from '../../data/sampleData';
import type { AIActionProposal, NavRoute, TaskItem } from '../../types/aarvia';
import { AIActionApprovalCard } from '../../components/ai/AIActionApprovalCard';
import { AarviaLogo } from '../../components/ai/AarviaLogo';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';

export interface DashboardPageProps {
  tasks: TaskItem[];
  onToggleTask: (id: string) => void;
  onAddTask: (title: string) => void;
  onNavigate: (route: NavRoute) => void;
  onAskCompanion: (prompt: string) => void;
  suggestionProposal: AIActionProposal;
  onApproveSuggestion: () => void;
  onDismissSuggestion: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  tasks,
  onToggleTask,
  onAddTask,
  onNavigate,
  onAskCompanion,
  suggestionProposal,
  onApproveSuggestion,
  onDismissSuggestion,
}) => {
  const [promptInput, setPromptInput] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [addingTask, setAddingTask] = useState(false);

  const pendingTasksCount = tasks.filter((t) => !t.completed).length;

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAskCompanion(promptInput.trim() || 'Build a 5-day revision plan for DBMS Unit Test 2');
  };

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-white">
            Good morning, {SAMPLE_STUDENT.firstName}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Wednesday, 4 December 2026 · {SAMPLE_EXAMS.length} upcoming exams · {pendingTasksCount} tasks remaining
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setAddingTask(true)}
          >
            Add Task
          </Button>
          <Button
            variant="primary"
            leftIcon={<Sparkles className="h-4 w-4" />}
            onClick={() => onNavigate('companion')}
          >
            Ask AI Companion
          </Button>
        </div>
      </div>

      {/* AI Companion Entry Bar */}
      <Card className="border-[rgba(37,99,255,0.45)] p-3 sm:p-4">
        <form onSubmit={handlePromptSubmit} className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex items-center gap-3 flex-1">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[rgba(6,214,255,0.45)] bg-[var(--surface-elevated)]">
              <AarviaLogo compact size={22} />
            </div>
            <input
              type="text"
              aria-label="Ask AARVIA anything"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder='Ask AARVIA anything… e.g. "Build a DBMS study plan"'
              className="h-11 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3.5 text-sm text-white placeholder:text-[var(--text-placeholder)] focus:border-[var(--border-focus)] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onAskCompanion('Plan my week around upcoming exams')}
            >
              Plan my week
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onAskCompanion('Quiz me on DBMS Normalization')}
            >
              Quiz me on DBMS
            </Button>
            <Button
              size="md"
              variant="secondary"
              className="border-[rgba(6,214,255,0.45)] text-[var(--color-cyan)]"
              leftIcon={<Mic className="h-4 w-4" />}
              onClick={() => onNavigate('companion')}
              aria-label="Open voice input in AI Companion"
            >
              Voice
            </Button>
            <Button type="submit" size="md" variant="primary">
              Open Chat →
            </Button>
          </div>
        </form>
      </Card>

      {/* 4 Balanced KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <div className="text-xs font-medium text-[var(--text-secondary)]">Overall Study Progress</div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="font-heading text-3xl font-bold text-white">68%</span>
            <Badge tone="success">+6% wk</Badge>
          </div>
          <ProgressBar value={68} label="Overall study progress" className="mt-4" />
        </Card>

        <Card>
          <div className="text-xs font-medium text-[var(--text-secondary)]">Pending Assignments</div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="font-heading text-3xl font-bold text-white">4</span>
            <Badge tone="warning">2 due this wk</Badge>
          </div>
          <p className="mt-4 text-xs text-[var(--text-secondary)]">Next: DBMS Normalization (Fri)</p>
        </Card>

        <Card>
          <div className="text-xs font-medium text-[var(--text-secondary)]">Next Exam Countdown</div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="font-heading text-3xl font-bold text-white">5 Days</span>
            <Badge tone="info">3 upcoming</Badge>
          </div>
          <p className="mt-4 text-xs text-[var(--text-secondary)]">DBMS Unit Test 2 · 9 Dec</p>
        </Card>

        <Card>
          <div className="text-xs font-medium text-[var(--text-secondary)]">Career Goal Progress</div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="font-heading text-3xl font-bold text-white">42%</span>
            <Badge tone="cyan">Full Stack Dev</Badge>
          </div>
          <ProgressBar value={42} label="Career goal progress" tone="blue" className="mt-4" />
        </Card>
      </div>

      {/* Middle Row: Today's Tasks + Upcoming Exams */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <h3 className="font-heading text-base font-semibold text-white">Today&apos;s Tasks</h3>
              <Badge tone="neutral">{pendingTasksCount} remaining</Badge>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('personal-life')}
              className="text-xs font-semibold text-[var(--color-cyan)] hover:underline cursor-pointer"
            >
              View all →
            </button>
          </div>

          <ul className="mt-4 divide-y divide-[var(--border-default)]">
            {tasks.map((task) => (
              <li key={task.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <label className="flex items-center gap-3 cursor-pointer min-w-0">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggleTask(task.id)}
                    className="h-4 w-4 rounded accent-[var(--action-primary)] cursor-pointer"
                  />
                  <span
                    className={[
                      'text-sm truncate',
                      task.completed ? 'line-through text-[var(--text-secondary)] opacity-70' : 'font-medium text-white',
                    ].join(' ')}
                  >
                    {task.title}
                  </span>
                </label>
                <div className="flex items-center gap-2">
                  <Badge tone="neutral">{task.category}</Badge>
                  {task.completed ? (
                    <Badge tone="success">Completed</Badge>
                  ) : task.priority === 'high' ? (
                    <Badge tone="warning">{task.dueLabel}</Badge>
                  ) : (
                    <span className="text-xs text-[var(--text-secondary)]">{task.dueLabel}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {addingTask ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newTaskTitle.trim()) {
                  onAddTask(newTaskTitle.trim());
                  setNewTaskTitle('');
                  setAddingTask(false);
                }
              }}
              className="mt-3 flex gap-2"
            >
              <input
                type="text"
                aria-label="New task title"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Enter task for today…"
                className="h-9 flex-1 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white focus:border-[var(--border-focus)] focus:outline-none"
              />
              <Button type="submit" size="sm">
                Save
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setAddingTask(false)}>
                Cancel
              </Button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAddingTask(true)}
              className="mt-3 text-xs font-semibold text-[var(--color-cyan)] hover:underline cursor-pointer"
            >
              + Add a task for today
            </button>
          )}
        </Card>

        <Card className="lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-base font-semibold text-white">Upcoming Exams</h3>
            <button
              type="button"
              onClick={() => onNavigate('studies')}
              className="text-xs font-semibold text-[var(--color-cyan)] hover:underline cursor-pointer"
            >
              View schedule →
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {SAMPLE_EXAMS.map((exam) => (
              <div
                key={exam.id}
                className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-3.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-white">{exam.title}</div>
                  <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {exam.dateTime} · {exam.location} · {exam.readiness}% ready
                  </div>
                </div>
                <Badge tone={exam.daysLeft <= 5 ? 'warning' : exam.daysLeft <= 10 ? 'info' : 'neutral'}>
                  {exam.daysLeft} days
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Bottom Row: Subject Syllabus Progress + AARVIA Suggests */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-semibold text-white">Subject Syllabus Progress</h3>
            <button
              type="button"
              onClick={() => onNavigate('studies')}
              className="text-xs font-semibold text-[var(--color-cyan)] hover:underline cursor-pointer"
            >
              My Studies →
            </button>
          </div>
          <div className="mt-4 space-y-3.5">
            {SAMPLE_SUBJECTS.slice(0, 4).map((subj) => (
              <ProgressBar
                key={subj.id}
                label={subj.code}
                value={subj.progress}
                showPercent
                tone={subj.status === 'behind' ? 'warning' : subj.code === 'DBMS' ? 'gradient' : 'blue'}
              />
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-default)] pt-3 text-xs text-[var(--text-secondary)]">
            <span>Today&apos;s planned session: DBMS Normalization Review (45 min)</span>
            <Button size="sm" variant="secondary" onClick={() => onNavigate('studies')}>
              Open Study Hub
            </Button>
          </div>
        </Card>

        <Card accentColor="cyan">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <AarviaLogo compact size={24} />
              <h3 className="font-heading text-base font-semibold text-white">AARVIA Suggests</h3>
            </div>
            <Badge tone="neutral">Sample AI Proposal</Badge>
          </div>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Your DBMS Unit Test 2 is in 5 days (70% syllabus ready). Review proposed changes below:
          </p>
          <AIActionApprovalCard
            proposal={suggestionProposal}
            onApprove={onApproveSuggestion}
            onCancel={onDismissSuggestion}
          />
        </Card>
      </div>
    </div>
  );
};
