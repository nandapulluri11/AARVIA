import React, { useState } from 'react';
import { Compass, Plus, Sparkles, Trash2 } from 'lucide-react';
import { aarviaApi } from '../../services/aarviaApi';
import { getAuthToken } from '../../services/apiClient';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Tabs } from '../../components/ui/Tabs';

interface GoalItem {
  id: string;
  title: string;
  description: string;
  timeline: string;
  status: 'exploring' | 'planned' | 'in_progress' | 'paused' | 'completed';
  progress: number;
}

interface SkillItem {
  id: string;
  name: string;
  category: string;
  level: 'beginner' | 'developing' | 'intermediate' | 'advanced';
  pct: number;
  wantsToLearn: boolean;
}

interface RoadmapDraft {
  id: string;
  title: string;
  description: string;
  status: 'pending_approval' | 'approved' | 'rejected';
  stages: Array<{ stage_number: number; title: string; suggested_effort: string; activities: string[] }>;
  milestones: Array<{ id: string; title: string; status: 'not_started' | 'in_progress' | 'completed' }>;
}

const CATALOG = [
  {
    id: 'full-stack-developer',
    title: 'Full Stack Software Developer',
    category: 'Technology',
    desc: 'Builds web interfaces, REST APIs, and databases across the software stack.',
    subjects: ['DBMS', 'Operating Systems', 'Software Engineering'],
    skills: ['TypeScript', 'React', 'Python / FastAPI', 'SQL'],
  },
  {
    id: 'data-ml-engineer',
    title: 'Data & Machine Learning Engineer',
    category: 'Science and research',
    desc: 'Applies statistics, data pipelines, and ML models to analytical problems.',
    subjects: ['Linear Algebra', 'Statistics', 'DBMS'],
    skills: ['Python', 'SQL', 'Statistics', 'Data Visualization'],
  },
  {
    id: 'product-ux-designer',
    title: 'Product & UX Designer',
    category: 'Design and creative fields',
    desc: 'Researches user needs and designs accessible, intuitive digital products.',
    subjects: ['Human-Computer Interaction', 'Visual Design'],
    skills: ['Wireframing', 'Accessibility (WCAG)', 'User Research'],
  },
];

const LEVEL_PCT: Record<SkillItem['level'], number> = {
  beginner: 25,
  developing: 50,
  intermediate: 75,
  advanced: 95,
};

export const CareerHubPage: React.FC = () => {
  const [tab, setTab] = useState('overview');
  const [goals, setGoals] = useState<GoalItem[]>([
    {
      id: 'cg-1',
      title: 'Full Stack Developer',
      description: 'Build strong backend + React engineering fundamentals.',
      timeline: '12 months',
      status: 'in_progress',
      progress: 42,
    },
  ]);
  const [skills, setSkills] = useState<SkillItem[]>([
    { id: 'sk-1', name: 'SQL & Relational Databases', category: 'Technology', level: 'intermediate', pct: 75, wantsToLearn: false },
    { id: 'sk-2', name: 'TypeScript & React', category: 'Technology', level: 'developing', pct: 50, wantsToLearn: true },
    { id: 'sk-3', name: 'System Design', category: 'Technology', level: 'beginner', pct: 25, wantsToLearn: true },
  ]);
  const [roadmap, setRoadmap] = useState<RoadmapDraft | null>(null);
  const [guidanceText, setGuidanceText] = useState<string | null>(null);

  // Career Profile state
  const [interests, setInterests] = useState('Web Development, AI Systems, Product Design');
  const [learningStyle, setLearningStyle] = useState('Hands-on projects');
  const [profileSaved, setProfileSaved] = useState(false);

  // Modals
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalTimeline, setNewGoalTimeline] = useState('6 months');
  const [deletingGoal, setDeletingGoal] = useState<GoalItem | null>(null);

  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState<SkillItem['level']>('beginner');

  const handleGenerateRoadmap = async (careerId = 'full-stack-developer') => {
    if (getAuthToken()) {
      try {
        const res = await aarviaApi.generateRoadmap({
          career_goal_id: goals[0]?.id,
          career_id: careerId,
          starting_level: 'beginner',
        });
        setRoadmap({
          id: res.id,
          title: res.title,
          description: res.description,
          status: 'pending_approval',
          stages: res.stages,
          milestones: [],
        });
        setTab('roadmap');
        return;
      } catch {
        // Offline demo fallback
      }
    }
    const item = CATALOG.find((c) => c.id === careerId) ?? CATALOG[0];
    setRoadmap({
      id: `rm-${Date.now()}`,
      title: `${item.title} Learning Roadmap`,
      description: 'AI-generated preview. Durations are flexible suggestions—approve to create milestones.',
      status: 'pending_approval',
      stages: [
        { stage_number: 1, title: 'Explore the Career & Core Role', suggested_effort: 'Suggestion: 1 week', activities: [item.desc] },
        { stage_number: 2, title: 'Build Foundational Academic Concepts', suggested_effort: 'Suggestion: 2–3 weeks', activities: item.subjects },
        { stage_number: 3, title: 'Develop Practical Skills', suggested_effort: 'Suggestion: 3–4 weeks', activities: item.skills },
      ],
      milestones: [],
    });
    setTab('roadmap');
  };

  const handleApproveRoadmap = async () => {
    if (!roadmap || roadmap.status === 'approved') return;
    if (getAuthToken() && !roadmap.id.startsWith('rm-')) {
      try {
        const res = await aarviaApi.approveRoadmap(roadmap.id);
        setRoadmap({
          ...roadmap,
          status: 'approved',
          milestones: res.milestones.map((m) => ({
            id: m.id,
            title: m.title,
            status: m.status as 'not_started' | 'in_progress' | 'completed',
          })),
        });
        return;
      } catch {
        // Offline demo fallback
      }
    }
    setRoadmap({
      ...roadmap,
      status: 'approved',
      milestones: roadmap.stages.map((s, idx) => ({
        id: `ms-${Date.now()}-${idx}`,
        title: s.title,
        status: 'not_started',
      })),
    });
  };

  const handleToggleMilestone = (msId: string) => {
    if (!roadmap) return;
    const nextMs = roadmap.milestones.map((m) =>
      m.id === msId ? { ...m, status: m.status === 'completed' ? ('not_started' as const) : ('completed' as const) } : m
    );
    setRoadmap({ ...roadmap, milestones: nextMs });
    if (getAuthToken() && !msId.startsWith('ms-')) {
      const updated = nextMs.find((m) => m.id === msId);
      if (updated) void aarviaApi.updateMilestone(msId, updated.status).catch(() => {});
    }
    const done = nextMs.filter((m) => m.status === 'completed').length;
    const pct = nextMs.length > 0 ? Math.round((done / nextMs.length) * 100) : 0;
    setGoals((prev) => prev.map((g, idx) => (idx === 0 ? { ...g, progress: pct } : g)));
  };

  return (
    <div className="space-y-6">
      <Tabs
        ariaLabel="Career Hub sections"
        activeId={tab}
        onChange={setTab}
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'explorer', label: 'Career Explorer' },
          { id: 'skills', label: 'Skills & Gaps' },
          { id: 'roadmap', label: 'Roadmaps' },
          { id: 'profile', label: 'Career Profile' },
        ]}
      />

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-bold text-white">Career Dashboard</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Educational planning &amp; self-assessed skills. Career paths are flexible and can change anytime.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setGoalModalOpen(true)}>
                Add Career Goal
              </Button>
              <Button size="sm" leftIcon={<Sparkles className="h-4 w-4" />} onClick={() => handleGenerateRoadmap()}>
                Generate Learning Roadmap
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {goals.map((g) => (
                <Card key={g.id} accentColor="cyan">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold tracking-wider text-[var(--color-cyan)] uppercase">
                        Career Goal · {g.status.replace('_', ' ')}
                      </div>
                      <h3 className="mt-1 font-heading text-xl font-bold text-white">{g.title}</h3>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Target timeline: {g.timeline} · {g.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-heading text-lg font-bold text-white">{g.progress}%</span>
                      <button
                        type="button"
                        aria-label={`Delete goal ${g.title}`}
                        onClick={() => setDeletingGoal(g)}
                        className="rounded p-1.5 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <ProgressBar value={g.progress} label={`${g.title} progress`} className="mt-4" />
                </Card>
              ))}
            </div>

            <Card className="lg:col-span-4 space-y-4">
              <h3 className="font-heading text-base font-semibold text-white">Skill &amp; Guidance Summary</h3>
              <div className="flex items-baseline gap-2">
                <span className="font-heading text-3xl font-bold text-white">{skills.length}</span>
                <span className="text-xs text-[var(--text-secondary)]">Self-assessed skills</span>
              </div>
              <Button
                size="sm"
                variant="secondary"
                fullWidth
                onClick={async () => {
                  if (getAuthToken()) {
                    try {
                      const res = await aarviaApi.getCareerGuidance({
                        interests: interests.split(',').map((s) => s.trim()).filter(Boolean),
                        question: 'Suggest beginner next steps for my interests',
                      });
                      setGuidanceText(res.guidance);
                      return;
                    } catch {
                      // Demo fallback
                    }
                  }
                  setGuidanceText(
                    `AI Guidance (Educational Suggestion): Based on "${interests}", explore Full Stack Software Developer or Data & ML Engineer. Build 1 small project and verify institution prerequisites directly.`
                  );
                }}
              >
                Get AI Career Guidance
              </Button>
              {guidanceText && (
                <p className="rounded-[var(--radius-md)] bg-[var(--surface-elevated)] p-3 text-xs text-white">
                  {guidanceText}
                </p>
              )}
            </Card>
          </div>
        </div>
      )}

      {tab === 'explorer' && (
        <div className="space-y-4">
          <Card accentColor="blue" className="py-3">
            <p className="text-xs text-white">
              ℹ General educational career overview. No single path is permanent, and AARVIA does not promise salary or employment outcomes.
            </p>
          </Card>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {CATALOG.map((item) => (
              <Card key={item.id} className="flex flex-col justify-between space-y-3">
                <div>
                  <Badge tone="cyan">{item.category}</Badge>
                  <h3 className="mt-2 font-heading text-lg font-bold text-white">{item.title}</h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.desc}</p>
                  <p className="mt-2 text-xs text-white">
                    <strong>Subjects:</strong> {item.subjects.join(', ')}
                  </p>
                  <p className="mt-1 text-xs text-white">
                    <strong>Skills:</strong> {item.skills.join(', ')}
                  </p>
                </div>
                <Button size="sm" leftIcon={<Compass className="h-4 w-4" />} onClick={() => handleGenerateRoadmap(item.id)}>
                  Build Roadmap Preview
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'skills' && (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-base font-semibold text-white">Skills Inventory &amp; Gaps</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Proficiency levels are student self-assessments, not formal certifications.
              </p>
            </div>
            <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setSkillModalOpen(true)}>
              Add Skill
            </Button>
          </div>
          <div className="space-y-3">
            {skills.map((sk) => (
              <div
                key={sk.id}
                className="flex flex-col gap-2 rounded-[var(--radius-md)] bg-[var(--surface-elevated)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="w-56">
                  <div className="text-sm font-semibold text-white">{sk.name}</div>
                  <div className="text-xs text-[var(--text-secondary)]">{sk.category} · {sk.level}</div>
                </div>
                <ProgressBar value={sk.pct} label={sk.name} tone={sk.pct < 50 ? 'warning' : 'blue'} className="flex-1 sm:mx-4" />
                <div className="flex items-center gap-2">
                  <Badge tone={sk.pct < 50 ? 'warning' : 'success'}>{sk.pct < 50 ? 'Skill Gap' : 'On track'}</Badge>
                  <button
                    type="button"
                    aria-label={`Remove skill ${sk.name}`}
                    onClick={() => setSkills((prev) => prev.filter((x) => x.id !== sk.id))}
                    className="rounded p-1 text-[var(--text-secondary)] hover:text-white cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'roadmap' && (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-lg font-bold text-white">
                {roadmap ? roadmap.title : 'Personalized Learning Roadmap'}
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Roadmaps start as previews and only create milestones after explicit approval.
              </p>
            </div>
            {!roadmap && (
              <Button size="sm" onClick={() => handleGenerateRoadmap()}>
                Generate Roadmap Preview
              </Button>
            )}
          </div>

          {roadmap && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[rgba(6,214,255,0.45)] bg-[var(--surface-elevated)] p-3">
                <div>
                  <Badge tone={roadmap.status === 'approved' ? 'success' : 'warning'}>
                    {roadmap.status === 'approved' ? 'Approved' : 'Pending Approval'}
                  </Badge>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{roadmap.description}</p>
                </div>
                {roadmap.status === 'pending_approval' && (
                  <div className="flex gap-2">
                    <Button size="sm" variant="destructive" onClick={() => setRoadmap(null)}>
                      Reject
                    </Button>
                    <Button size="sm" onClick={handleApproveRoadmap}>
                      Approve Roadmap
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {roadmap.stages.map((st) => (
                  <div key={st.stage_number} className="rounded-[var(--radius-md)] bg-[var(--surface-elevated)] p-3 text-xs">
                    <div className="flex items-center justify-between text-white font-semibold">
                      <span>Stage {st.stage_number}: {st.title}</span>
                      <span className="text-[var(--color-cyan)]">{st.suggested_effort}</span>
                    </div>
                    <p className="mt-1 text-[var(--text-secondary)]">{st.activities.join(' · ')}</p>
                  </div>
                ))}
              </div>

              {roadmap.milestones.length > 0 && (
                <div className="space-y-2 border-t border-[var(--border-default)] pt-3">
                  <h4 className="text-sm font-semibold text-white">Approved Milestones</h4>
                  {roadmap.milestones.map((ms) => (
                    <label key={ms.id} className="flex items-center gap-2 text-xs text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ms.status === 'completed'}
                        onChange={() => handleToggleMilestone(ms.id)}
                        className="h-4 w-4 accent-[var(--color-cyan)]"
                      />
                      <span>{ms.title}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card>
      )}

      {tab === 'profile' && (
        <Card className="space-y-4">
          <h3 className="font-heading text-base font-semibold text-white">Career Profile &amp; Interests</h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Optional preferences used only to tailor educational career exploration. We never collect government IDs or financial details.
          </p>
          <input
            type="text"
            aria-label="Career interests"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
          <input
            type="text"
            aria-label="Preferred learning style"
            value={learningStyle}
            onChange={(e) => setLearningStyle(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              onClick={() => {
                if (getAuthToken()) {
                  void aarviaApi.updateCareerProfile({
                    interests: interests.split(',').map((s) => s.trim()).filter(Boolean),
                    learning_style: learningStyle,
                  }).catch(() => {});
                }
                setProfileSaved(true);
              }}
            >
              Save Career Profile
            </Button>
            {profileSaved && <span className="text-xs text-[var(--status-success-fg)]">Career profile saved</span>}
          </div>
        </Card>
      )}

      {/* Add Career Goal Modal */}
      <Modal
        open={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        title="Add Career Goal"
        footer={
          <>
            <Button variant="secondary" onClick={() => setGoalModalOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!newGoalTitle.trim()) return;
                setGoals((prev) => [
                  { id: `cg-${Date.now()}`, title: newGoalTitle.trim(), description: 'Student career exploration goal', timeline: newGoalTimeline, status: 'exploring', progress: 0 },
                  ...prev,
                ]);
                setNewGoalTitle('');
                setGoalModalOpen(false);
              }}
            >
              Save Goal
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <input
            type="text"
            aria-label="Career goal title"
            placeholder="e.g., Data & ML Engineer"
            value={newGoalTitle}
            onChange={(e) => setNewGoalTitle(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
          <input
            type="text"
            aria-label="Target timeline"
            value={newGoalTimeline}
            onChange={(e) => setNewGoalTimeline(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
        </div>
      </Modal>

      {/* Add Skill Modal */}
      <Modal
        open={skillModalOpen}
        onClose={() => setSkillModalOpen(false)}
        title="Add Self-Assessed Skill"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSkillModalOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!newSkillName.trim()) return;
                setSkills((prev) => [
                  ...prev,
                  { id: `sk-${Date.now()}`, name: newSkillName.trim(), category: 'Technology', level: newSkillLevel, pct: LEVEL_PCT[newSkillLevel], wantsToLearn: true },
                ]);
                setNewSkillName('');
                setSkillModalOpen(false);
              }}
            >
              Save Skill
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <input
            type="text"
            aria-label="Skill name"
            placeholder="Skill name (e.g., Docker)"
            value={newSkillName}
            onChange={(e) => setNewSkillName(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
          <select
            aria-label="Self-assessed proficiency"
            value={newSkillLevel}
            onChange={(e) => setNewSkillLevel(e.target.value as SkillItem['level'])}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          >
            <option value="beginner">Beginner</option>
            <option value="developing">Developing</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
      </Modal>

      {/* Delete Goal Confirmation Modal */}
      <Modal
        open={Boolean(deletingGoal)}
        onClose={() => setDeletingGoal(null)}
        title="Delete career goal?"
        description="This removes the selected career goal from your dashboard."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeletingGoal(null)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deletingGoal) {
                  setGoals((prev) => prev.filter((g) => g.id !== deletingGoal.id));
                  setDeletingGoal(null);
                }
              }}
            >
              Delete Goal
            </Button>
          </>
        }
      >
        <p className="text-sm text-white">{deletingGoal?.title}</p>
      </Modal>
    </div>
  );
};
