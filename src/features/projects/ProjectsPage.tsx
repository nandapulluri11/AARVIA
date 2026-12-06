import React, { useEffect, useState } from 'react';
import { FolderGit2, Plus, CheckCircle2, Circle, Trash2, Edit3, X } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { SAMPLE_PROJECTS } from '../../data/sampleData';
import { aarviaApi } from '../../services/aarviaApi';
import { getAuthToken } from '../../services/apiClient';

interface ProjectTaskItem {
  id: string;
  title: string;
  completed: boolean;
}

interface ProjectRecord {
  id: string;
  name: string;
  subtitle: string;
  description?: string;
  status?: string;
  target_date?: string;
  progress: number;
  stack: string[];
  tasks: ProjectTaskItem[];
}

export const ProjectsPage: React.FC = () => {
  const isAuthenticated = Boolean(getAuthToken());
  const [projects, setProjects] = useState<ProjectRecord[]>(() =>
    isAuthenticated
      ? []
      : SAMPLE_PROJECTS.map((p) => ({
          id: p.id,
          name: p.name,
          subtitle: p.subtitle,
          progress: p.progress,
          stack: p.stack,
          status: 'in_progress',
          description: '',
          target_date: '',
          tasks: p.nextMilestone
            ? [{ id: `${p.id}-m1`, title: p.nextMilestone, completed: false }]
            : [],
        }))
  );
  const [loading, setLoading] = useState<boolean>(isAuthenticated);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTargetDate, setNewTargetDate] = useState('');
  const [newStack, setNewStack] = useState('React, FastAPI');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editStatus, setEditStatus] = useState('active');
  const [editTargetDate, setEditTargetDate] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [newTaskInputs, setNewTaskInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isAuthenticated) {
      setProjects(
        SAMPLE_PROJECTS.map((p) => ({
          id: p.id,
          name: p.name,
          subtitle: p.subtitle,
          progress: p.progress,
          stack: p.stack,
          status: 'in_progress',
          description: '',
          target_date: '',
          tasks: p.nextMilestone
            ? [{ id: `${p.id}-m1`, title: p.nextMilestone, completed: false }]
            : [],
        }))
      );
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    aarviaApi
      .listProjects()
      .then((rows) => {
        if (!active) return;
        setProjects(rows);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load projects.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || submitting) return;
    const stackList = newStack
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!isAuthenticated) {
      const demo: ProjectRecord = {
        id: `demo-proj-${Date.now()}`,
        name: newName.trim(),
        subtitle: newSubtitle.trim() || 'Student Project',
        description: newDescription.trim(),
        status: 'in_progress',
        target_date: newTargetDate.trim(),
        progress: 0,
        stack: stackList.length ? stackList : ['TypeScript'],
        tasks: [],
      };
      setProjects((prev) => [demo, ...prev]);
      setNewName('');
      setNewSubtitle('');
      setNewDescription('');
      setNewTargetDate('');
      setShowCreateForm(false);
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const created = await aarviaApi.createProject({
        name: newName.trim(),
        subtitle: newSubtitle.trim(),
        description: newDescription.trim(),
        status: 'in_progress',
        target_date: newTargetDate.trim(),
        stack: stackList,
      });
      setProjects((prev) => [created, ...prev]);
      setNewName('');
      setNewSubtitle('');
      setNewDescription('');
      setNewTargetDate('');
      setShowCreateForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create project.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (projectId: string) => {
    if (!editName.trim()) return;
    if (!isAuthenticated) {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId ? { ...p, name: editName.trim(), status: editStatus, target_date: editTargetDate } : p
        )
      );
      setEditingId(null);
      return;
    }
    try {
      setError(null);
      const updated = await aarviaApi.updateProject(projectId, {
        name: editName.trim(),
        status: editStatus,
        target_date: editTargetDate,
      });
      setProjects((prev) => prev.map((p) => (p.id === projectId ? updated : p)));
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update project.');
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!isAuthenticated) {
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      setConfirmDeleteId(null);
      return;
    }
    try {
      setError(null);
      await aarviaApi.deleteProject(projectId);
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete project.');
    }
  };

  const handleAddTask = async (projectId: string) => {
    const title = (newTaskInputs[projectId] || '').trim();
    if (!title) return;
    if (!isAuthenticated) {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          const nextTasks = [...p.tasks, { id: `demo-pt-${Date.now()}`, title, completed: false }];
          const done = nextTasks.filter((t) => t.completed).length;
          return { ...p, tasks: nextTasks, progress: Math.round((done / nextTasks.length) * 100) };
        })
      );
      setNewTaskInputs((prev) => ({ ...prev, [projectId]: '' }));
      return;
    }
    try {
      setError(null);
      const created = await aarviaApi.createProjectTask(projectId, { title });
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                progress: created.project_progress,
                tasks: [...p.tasks, { id: created.id, title: created.title, completed: created.completed }],
              }
            : p
        )
      );
      setNewTaskInputs((prev) => ({ ...prev, [projectId]: '' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add project task.');
    }
  };

  const handleToggleTask = async (projectId: string, task: ProjectTaskItem) => {
    if (!isAuthenticated) {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          const nextTasks = p.tasks.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t));
          const done = nextTasks.filter((t) => t.completed).length;
          return { ...p, tasks: nextTasks, progress: nextTasks.length ? Math.round((done / nextTasks.length) * 100) : 0 };
        })
      );
      return;
    }
    try {
      setError(null);
      const updated = await aarviaApi.updateProjectTask(projectId, task.id, { completed: !task.completed });
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                progress: updated.project_progress,
                tasks: p.tasks.map((t) => (t.id === task.id ? { ...t, completed: updated.completed } : t)),
              }
            : p
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update task.');
    }
  };

  const handleDeleteTask = async (projectId: string, taskId: string) => {
    if (!isAuthenticated) {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          const nextTasks = p.tasks.filter((t) => t.id !== taskId);
          const done = nextTasks.filter((t) => t.completed).length;
          return { ...p, tasks: nextTasks, progress: nextTasks.length ? Math.round((done / nextTasks.length) * 100) : 0 };
        })
      );
      return;
    }
    try {
      setError(null);
      await aarviaApi.deleteProjectTask(projectId, taskId);
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          const remaining = p.tasks.filter((t) => t.id !== taskId);
          const done = remaining.filter((t) => t.completed).length;
          return {
            ...p,
            progress: remaining.length ? Math.round((done / remaining.length) * 100) : 0,
            tasks: remaining,
          };
        })
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete task.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[#14171D]">Projects Workspace</h2>
            {!isAuthenticated && <Badge tone="warning">Demo Mode</Badge>}
          </div>
          <p className="text-sm text-[#4F5869]">Track technical builds, milestones, and deliverables.</p>
        </div>
        <Button onClick={() => setShowCreateForm((v) => !v)}>
          <Plus size={16} /> New Project
        </Button>
      </div>

      {error && (
        <Card className="border-[#E5484D]/30 bg-[#FFF5F5]">
          <p className="text-sm text-[#C62828]">{error}</p>
        </Card>
      )}

      {showCreateForm && (
        <Card>
          <form onSubmit={handleCreateProject} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#14171D]">Create New Project</h2>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="text-[#6E788B] hover:text-[#14171D]"
                aria-label="Close create project form"
              >
                <X size={16} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Project name"
                required
                className="rounded-xl border border-[#DFE4EE] px-3 py-2 text-sm focus:outline-none focus:border-[#4B6BFF]"
              />
              <input
                type="text"
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
                placeholder="Subtitle (e.g. Capstone Build)"
                className="rounded-xl border border-[#DFE4EE] px-3 py-2 text-sm focus:outline-none focus:border-[#4B6BFF]"
              />
              <input
                type="text"
                value={newStack}
                onChange={(e) => setNewStack(e.target.value)}
                placeholder="Tech stack (comma-separated)"
                className="rounded-xl border border-[#DFE4EE] px-3 py-2 text-sm focus:outline-none focus:border-[#4B6BFF]"
              />
              <input
                type="text"
                value={newTargetDate}
                onChange={(e) => setNewTargetDate(e.target.value)}
                placeholder="Target date (e.g. 2026-06-15)"
                className="rounded-xl border border-[#DFE4EE] px-3 py-2 text-sm focus:outline-none focus:border-[#4B6BFF]"
              />
            </div>
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Project description and goals..."
              rows={2}
              className="w-full rounded-xl border border-[#DFE4EE] px-3 py-2 text-sm focus:outline-none focus:border-[#4B6BFF]"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>Save Project</Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <Card>
          <p className="text-sm text-[#4F5869]">Loading projects...</p>
        </Card>
      ) : projects.length === 0 ? (
        <Card>
          <p className="text-sm text-[#4F5869]">
            No projects yet. Create your first project to start tracking tasks and progress.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {projects.map((project) => (
            <Card key={project.id} className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#EEF2FF] text-[#4B6BFF] flex items-center justify-center">
                    <FolderGit2 size={20} />
                  </div>
                  <div>
                    {editingId === project.id ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          aria-label="Edit project name"
                          className="rounded-lg border border-[#DFE4EE] px-2.5 py-1 text-sm font-bold text-[#14171D]"
                        />
                        <div className="flex gap-2">
                          <select
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value)}
                            aria-label="Edit project status"
                            className="rounded-lg border border-[#DFE4EE] px-2 py-1 text-xs"
                          >
                            <option value="in_progress">In Progress</option>
                            <option value="planned">Planned</option>
                            <option value="paused">Paused</option>
                            <option value="completed">Completed</option>
                          </select>
                          <input
                            type="text"
                            value={editTargetDate}
                            onChange={(e) => setEditTargetDate(e.target.value)}
                            placeholder="Target date"
                            className="rounded-lg border border-[#DFE4EE] px-2 py-1 text-xs"
                          />
                          <Button size="sm" onClick={() => handleSaveEdit(project.id)}>
                            Save
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => setEditingId(null)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className="text-lg font-bold text-[#14171D]">{project.name}</h3>
                        <p className="text-sm text-[#4F5869]">{project.subtitle || 'Project'}</p>
                        {project.description && (
                          <p className="text-xs text-[#6E788B] mt-1">{project.description}</p>
                        )}
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={project.progress >= 70 ? 'success' : 'info'}>{project.progress}%</Badge>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(project.id);
                      setEditName(project.name);
                      setEditStatus(project.status || 'in_progress');
                      setEditTargetDate(project.target_date || '');
                    }}
                    className="p-1.5 rounded-lg text-[#6E788B] hover:bg-[#F4F6FA] hover:text-[#14171D]"
                    aria-label={`Edit ${project.name}`}
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(project.id)}
                    className="p-1.5 rounded-lg text-[#6E788B] hover:bg-[#FFF5F5] hover:text-[#E5484D]"
                    aria-label={`Delete ${project.name}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {confirmDeleteId === project.id && (
                <div className="flex items-center justify-between gap-3 rounded-xl bg-[#FFF5F5] border border-[#E5484D]/30 px-3 py-2 text-xs">
                  <span className="text-[#C62828]">Delete &ldquo;{project.name}&rdquo; and its tasks?</span>
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => setConfirmDeleteId(null)}>
                      Cancel
                    </Button>
                    <Button size="sm" onClick={() => handleDeleteProject(project.id)}>
                      Confirm Delete
                    </Button>
                  </div>
                </div>
              )}

              <ProgressBar label={project.name} value={project.progress} tone={project.progress >= 70 ? 'success' : 'blue'} />

              <div className="flex flex-wrap gap-2">
                {project.status && <Badge tone="neutral">{project.status}</Badge>}
                {project.target_date && <Badge tone="warning">Due {project.target_date}</Badge>}
                {project.stack.map((tech) => (
                  <Badge key={tech} tone="neutral">{tech}</Badge>
                ))}
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6E788B]">Project Tasks</p>
                {project.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F9FAFC] border border-[#ECEFF5]"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleTask(project.id, task)}
                      className="flex items-center gap-3 text-left flex-1"
                    >
                      {task.completed ? (
                        <CheckCircle2 size={18} className="text-[#16A37A]" />
                      ) : (
                        <Circle size={18} className="text-[#6E788B]" />
                      )}
                      <span className={`text-sm font-medium ${task.completed ? 'line-through text-[#6E788B]' : 'text-[#14171D]'}`}>
                        {task.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTask(project.id, task.id)}
                      className="p-1 text-[#6E788B] hover:text-[#E5484D]"
                      aria-label={`Delete task ${task.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newTaskInputs[project.id] || ''}
                    onChange={(e) => setNewTaskInputs((prev) => ({ ...prev, [project.id]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTask(project.id);
                      }
                    }}
                    placeholder="Add project task..."
                    className="flex-1 rounded-xl border border-[#DFE4EE] px-3 py-2 text-xs focus:outline-none focus:border-[#4B6BFF]"
                  />
                  <Button size="sm" variant="secondary" onClick={() => handleAddTask(project.id)}>
                    Add
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
