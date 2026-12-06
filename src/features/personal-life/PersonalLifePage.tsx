import React, { useEffect, useState } from 'react';
import { CheckSquare, Flame, Target, Plus, Trash2 } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { TaskItem } from '../../types/aarvia';
import { aarviaApi } from '../../services/aarviaApi';
import { getAuthToken } from '../../services/apiClient';

interface PersonalLifePageProps {
  tasks: TaskItem[];
  onToggleTask: (id: string) => void;
  onAddTask?: (title: string, category?: TaskItem['category'], timeBlock?: string, dueLabel?: string) => void;
  onDeleteTask?: (id: string) => void;
}

interface HabitRecord {
  id: string;
  name: string;
  streak_days: number;
  target_days: number;
  completed_count: number;
  completed_today: boolean;
  progress: number;
}

interface GoalRecord {
  id: string;
  title: string;
  status: string;
  target_date: string;
  progress: number;
}

const DEMO_HABITS: HabitRecord[] = [
  { id: 'h1', name: 'Deep Work (90 mins)', streak_days: 9, target_days: 30, completed_count: 9, completed_today: true, progress: 30 },
  { id: 'h2', name: 'LeetCode / DSA Practice', streak_days: 12, target_days: 30, completed_count: 12, completed_today: true, progress: 40 },
  { id: 'h3', name: 'Read 15 pages', streak_days: 5, target_days: 30, completed_count: 5, completed_today: false, progress: 17 },
  { id: 'h4', name: 'Evening Walk / Stretch', streak_days: 4, target_days: 30, completed_count: 4, completed_today: false, progress: 13 },
];

const DEMO_GOALS: GoalRecord[] = [
  { id: 'g1', title: 'Complete 30-day DSA Consistency Streak', status: 'active', target_date: '2026-06-01', progress: 40 },
  { id: 'g2', title: 'Maintain 8.5+ CGPA this Semester', status: 'active', target_date: '2026-07-15', progress: 84 },
];

export const PersonalLifePage: React.FC<PersonalLifePageProps> = ({
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
}) => {
  const isAuthenticated = Boolean(getAuthToken());
  const [habits, setHabits] = useState<HabitRecord[]>(() => (isAuthenticated ? [] : DEMO_HABITS));
  const [goals, setGoals] = useState<GoalRecord[]>(() => (isAuthenticated ? [] : DEMO_GOALS));
  const [loading, setLoading] = useState<boolean>(isAuthenticated);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<TaskItem['category']>('Personal');
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitTarget, setNewHabitTarget] = useState(30);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalTargetDate, setNewGoalTargetDate] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      setHabits(DEMO_HABITS);
      setGoals(DEMO_GOALS);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([aarviaApi.listHabits(), aarviaApi.listGoals()])
      .then(([habitRows, goalRows]) => {
        if (!active) return;
        setHabits(habitRows);
        setGoals(goalRows);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load personal life data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !onAddTask) return;
    onAddTask(newTaskTitle.trim(), newTaskCategory, 'Anytime', 'Today');
    setNewTaskTitle('');
  };

  const handleCreateHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim() || submitting) return;
    if (!isAuthenticated) {
      setHabits((prev) => [
        ...prev,
        {
          id: `demo-h-${Date.now()}`,
          name: newHabitName.trim(),
          streak_days: 0,
          target_days: newHabitTarget || 30,
          completed_count: 0,
          completed_today: false,
          progress: 0,
        },
      ]);
      setNewHabitName('');
      return;
    }
    try {
      setSubmitting(true);
      setError(null);
      const created = await aarviaApi.createHabit({
        name: newHabitName.trim(),
        target_days: newHabitTarget || 30,
      });
      setHabits((prev) => [...prev, created]);
      setNewHabitName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create habit.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleHabit = async (habit: HabitRecord) => {
    if (!isAuthenticated) {
      setHabits((prev) =>
        prev.map((h) => {
          if (h.id !== habit.id) return h;
          const nextDone = !h.completed_today;
          const nextCount = Math.max(0, h.completed_count + (nextDone ? 1 : -1));
          const nextStreak = Math.max(0, h.streak_days + (nextDone ? 1 : -1));
          const nextProgress = Math.min(100, Math.round((nextCount / Math.max(1, h.target_days)) * 100));
          return { ...h, completed_today: nextDone, completed_count: nextCount, streak_days: nextStreak, progress: nextProgress };
        })
      );
      return;
    }
    try {
      setError(null);
      const updated = await aarviaApi.updateHabit(habit.id, { completed_today: !habit.completed_today });
      setHabits((prev) => prev.map((h) => (h.id === habit.id ? updated : h)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update habit.');
    }
  };

  const handleDeleteHabit = async (habitId: string) => {
    if (!isAuthenticated) {
      setHabits((prev) => prev.filter((h) => h.id !== habitId));
      return;
    }
    try {
      setError(null);
      await aarviaApi.deleteHabit(habitId);
      setHabits((prev) => prev.filter((h) => h.id !== habitId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete habit.');
    }
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim() || submitting) return;
    if (!isAuthenticated) {
      setGoals((prev) => [
        ...prev,
        {
          id: `demo-g-${Date.now()}`,
          title: newGoalTitle.trim(),
          status: 'active',
          target_date: newGoalTargetDate.trim(),
          progress: 0,
        },
      ]);
      setNewGoalTitle('');
      setNewGoalTargetDate('');
      return;
    }
    try {
      setSubmitting(true);
      setError(null);
      const created = await aarviaApi.createGoal({
        title: newGoalTitle.trim(),
        target_date: newGoalTargetDate.trim(),
        progress: 0,
        status: 'in_progress',
      });
      setGoals((prev) => [...prev, created]);
      setNewGoalTitle('');
      setNewGoalTargetDate('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create goal.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateGoalProgress = async (goal: GoalRecord, nextProgress: number) => {
    const clamped = Math.max(0, Math.min(100, nextProgress));
    const nextStatus = clamped >= 100 ? 'completed' : 'in_progress';
    if (!isAuthenticated) {
      setGoals((prev) => prev.map((g) => (g.id === goal.id ? { ...g, progress: clamped, status: nextStatus } : g)));
      return;
    }
    try {
      setError(null);
      const updated = await aarviaApi.updateGoal(goal.id, { progress: clamped, status: nextStatus });
      setGoals((prev) => prev.map((g) => (g.id === goal.id ? updated : g)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update goal.');
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    if (!isAuthenticated) {
      setGoals((prev) => prev.filter((g) => g.id !== goalId));
      return;
    }
    try {
      setError(null);
      await aarviaApi.deleteGoal(goalId);
      setGoals((prev) => prev.filter((g) => g.id !== goalId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete goal.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[#14171D]">Habits, Tasks &amp; Personal Goals</h2>
            {!isAuthenticated && <Badge tone="warning">Demo Mode</Badge>}
          </div>
          <p className="text-sm text-[#4F5869]">Balance tasks, daily habits, routines, and personal goals.</p>
        </div>
      </div>

      {error && (
        <Card className="border-[#E5484D]/30 bg-[#FFF5F5]">
          <p className="text-sm text-[#C62828]">{error}</p>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#14171D] flex items-center gap-2">
              <CheckSquare size={18} className="text-[#4B6BFF]" /> Tasks &amp; Routines
            </h2>
            <Badge tone="info">{tasks.filter((t) => !t.completed).length} Pending</Badge>
          </div>

          {onAddTask && (
            <form onSubmit={handleCreateTask} className="flex gap-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a personal task..."
                className="flex-1 rounded-xl border border-[#DFE4EE] px-3 py-2 text-sm focus:outline-none focus:border-[#4B6BFF]"
              />
              <select
                value={newTaskCategory}
                onChange={(e) => setNewTaskCategory(e.target.value as TaskItem['category'])}
                aria-label="Task category"
                className="rounded-xl border border-[#DFE4EE] px-2.5 py-2 text-xs"
              >
                <option value="Personal">Personal</option>
                <option value="DBMS">DBMS</option>
                <option value="OS">OS</option>
                <option value="Project">Project</option>
                <option value="Career">Career</option>
              </select>
              <Button type="submit" size="sm">
                <Plus size={14} /> Add
              </Button>
            </form>
          )}

          <div className="space-y-2.5">
            {tasks.length === 0 ? (
              <p className="text-sm text-[#6E788B]">No tasks yet. Add your first task above.</p>
            ) : (
              tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#ECEFF5] hover:bg-[#F9FAFC]"
                >
                  <label className="flex items-center gap-3 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleTask(task.id)}
                      className="w-4 h-4 accent-[#4B6BFF]"
                    />
                    <span className={`text-sm font-medium ${task.completed ? 'line-through text-[#6E788B]' : 'text-[#14171D]'}`}>
                      {task.title}
                    </span>
                  </label>
                  <div className="flex items-center gap-2">
                    <Badge tone="neutral">{task.timeBlock || task.category}</Badge>
                    {onDeleteTask && (
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        className="p-1 text-[#6E788B] hover:text-[#E5484D]"
                        aria-label={`Delete task ${task.title}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#14171D] flex items-center gap-2">
              <Flame size={18} className="text-[#D97706]" /> Habit Tracker
            </h2>
            <Badge tone="warning">
              {habits.filter((h) => h.completed_today).length}/{habits.length} Today
            </Badge>
          </div>

          <form onSubmit={handleCreateHabit} className="flex gap-2">
            <input
              type="text"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              placeholder="New daily habit..."
              className="flex-1 rounded-xl border border-[#DFE4EE] px-3 py-2 text-sm focus:outline-none focus:border-[#4B6BFF]"
            />
            <input
              type="number"
              min={1}
              max={365}
              value={newHabitTarget}
              onChange={(e) => setNewHabitTarget(Number(e.target.value) || 30)}
              aria-label="Target days"
              className="w-20 rounded-xl border border-[#DFE4EE] px-2.5 py-2 text-sm"
            />
            <Button type="submit" size="sm">
              <Plus size={14} /> Add
            </Button>
          </form>

          {loading ? (
            <p className="text-sm text-[#6E788B]">Loading habits...</p>
          ) : habits.length === 0 ? (
            <p className="text-sm text-[#6E788B]">No habits tracked yet. Add a daily habit above.</p>
          ) : (
            <div className="space-y-3">
              {habits.map((habit) => (
                <div
                  key={habit.id}
                  className="p-3 rounded-xl border border-[#ECEFF5] bg-[#F9FAFC] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleHabit(habit)}
                      className="text-left flex-1"
                    >
                      <p className="text-sm font-semibold text-[#14171D]">{habit.name}</p>
                      <p className="text-xs text-[#6E788B]">
                        {habit.streak_days} day streak · {habit.completed_count}/{habit.target_days} days ({habit.progress}%)
                      </p>
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleHabit(habit)}
                        className="cursor-pointer"
                      >
                        <Badge tone={habit.completed_today ? 'success' : 'neutral'}>
                          {habit.completed_today ? 'Done Today' : 'Tap to Complete'}
                        </Badge>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteHabit(habit.id)}
                        className="p-1 text-[#6E788B] hover:text-[#E5484D]"
                        aria-label={`Delete habit ${habit.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <ProgressBar label={habit.name} value={habit.progress} tone={habit.completed_today ? 'success' : 'warning'} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#14171D] flex items-center gap-2">
            <Target size={18} className="text-[#16A37A]" /> Personal Goals
          </h2>
          <Badge tone="success">{goals.filter((g) => g.status === 'completed').length}/{goals.length} Completed</Badge>
        </div>

        <form onSubmit={handleCreateGoal} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={newGoalTitle}
            onChange={(e) => setNewGoalTitle(e.target.value)}
            placeholder="New personal goal..."
            className="flex-1 rounded-xl border border-[#DFE4EE] px-3 py-2 text-sm focus:outline-none focus:border-[#4B6BFF]"
          />
          <input
            type="text"
            value={newGoalTargetDate}
            onChange={(e) => setNewGoalTargetDate(e.target.value)}
            placeholder="Target date (optional)"
            className="sm:w-48 rounded-xl border border-[#DFE4EE] px-3 py-2 text-sm focus:outline-none focus:border-[#4B6BFF]"
          />
          <Button type="submit" size="sm">
            <Plus size={14} /> Add Goal
          </Button>
        </form>

        {loading ? (
          <p className="text-sm text-[#6E788B]">Loading goals...</p>
        ) : goals.length === 0 ? (
          <p className="text-sm text-[#6E788B]">No personal goals yet. Set your first milestone above.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {goals.map((goal) => (
              <div key={goal.id} className="p-4 rounded-xl border border-[#ECEFF5] bg-[#F9FAFC] space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#14171D]">{goal.title}</p>
                    <p className="text-xs text-[#6E788B]">
                      {goal.status === 'completed' ? 'Completed' : 'Active'}
                      {goal.target_date ? ` · Target ${goal.target_date}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={goal.progress >= 100 ? 'success' : 'info'}>{goal.progress}%</Badge>
                    <button
                      type="button"
                      onClick={() => handleDeleteGoal(goal.id)}
                      className="p-1 text-[#6E788B] hover:text-[#E5484D]"
                      aria-label={`Delete goal ${goal.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <ProgressBar label={goal.title} value={goal.progress} tone={goal.progress >= 100 ? 'success' : 'blue'} />
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleUpdateGoalProgress(goal, goal.progress + 10)}
                  >
                    +10% Progress
                  </Button>
                  {goal.progress < 100 && (
                    <Button size="sm" onClick={() => handleUpdateGoalProgress(goal, 100)}>
                      Mark Complete
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
