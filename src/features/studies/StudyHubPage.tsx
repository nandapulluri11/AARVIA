import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Plus, Sparkles, Trash2 } from 'lucide-react';
import { SAMPLE_EXAMS, SAMPLE_SUBJECTS } from '../../data/sampleData';
import { aarviaApi } from '../../services/aarviaApi';
import { getAuthToken } from '../../services/apiClient';
import type { NavRoute } from '../../types/aarvia';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Tabs } from '../../components/ui/Tabs';

interface StudySubject {
  id: string;
  code: string;
  name: string;
  credits: number;
  progress: number;
  status: 'on_track' | 'warning' | 'behind';
  archived?: boolean;
}

interface SyllabusTopicItem {
  id: string;
  subjectId: string;
  unitName: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  estimatedMinutes: number;
  status: 'not_started' | 'in_progress' | 'completed';
}

interface StudyAssignmentItem {
  id: string;
  subjectId: string | null;
  title: string;
  dueLabel: string;
  priority: 'high' | 'normal' | 'low';
  status: 'not_started' | 'in_progress' | 'submitted' | 'completed';
  overdue?: boolean;
}

interface StudyExamItem {
  id: string;
  subjectId: string | null;
  title: string;
  dateTime: string;
  examDate: string;
  location: string;
  daysLeft: number;
}

interface StudySessionItem {
  id: string;
  subjectId: string | null;
  title: string;
  scheduledDate: string;
  startTime: string;
  durationMinutes: number;
  status: 'planned' | 'in_progress' | 'completed' | 'skipped';
}

interface StudyPlanDraft {
  id: string;
  subjectId: string;
  title: string;
  targetDate: string;
  dailyMinutes: number;
  status: 'pending_approval' | 'approved' | 'rejected';
  rationale: string;
  sessions: Array<{
    title: string;
    scheduled_date: string;
    start_time: string;
    duration_minutes: number;
    is_revision: boolean;
  }>;
}

const todayIso = () => new Date().toISOString().slice(0, 10);

export const StudyHubPage: React.FC<{ onNavigate: (route: NavRoute) => void }> = ({ onNavigate }) => {
  const [tab, setTab] = useState('overview');
  const [subjects, setSubjects] = useState<StudySubject[]>(
    SAMPLE_SUBJECTS.map((s) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      credits: s.credits,
      progress: s.progress,
      status: s.status,
      archived: false,
    }))
  );
  const [topics, setTopics] = useState<SyllabusTopicItem[]>([
    { id: 'tp-1', subjectId: SAMPLE_SUBJECTS[0].id, unitName: 'Unit 1', title: '1NF–BCNF Normalization', priority: 'high', estimatedMinutes: 45, status: 'completed' },
    { id: 'tp-2', subjectId: SAMPLE_SUBJECTS[0].id, unitName: 'Unit 2', title: 'Transactions & ACID', priority: 'high', estimatedMinutes: 50, status: 'in_progress' },
    { id: 'tp-3', subjectId: SAMPLE_SUBJECTS[1].id, unitName: 'Unit 1', title: 'CPU Scheduling Algorithms', priority: 'high', estimatedMinutes: 45, status: 'not_started' },
  ]);
  const [assignments, setAssignments] = useState<StudyAssignmentItem[]>([
    { id: 'asg-1', subjectId: SAMPLE_SUBJECTS[1].id, title: 'OS Assignment 3 — Process Scheduling Algorithms', dueLabel: 'Due Today', priority: 'high', status: 'in_progress', overdue: false },
    { id: 'asg-2', subjectId: SAMPLE_SUBJECTS[0].id, title: 'DBMS Normalization Assignment (1NF–BCNF)', dueLabel: 'Due Friday', priority: 'normal', status: 'not_started', overdue: false },
  ]);
  const [exams, setExams] = useState<StudyExamItem[]>(
    SAMPLE_EXAMS.map((e, i) => ({
      id: e.id,
      subjectId: SAMPLE_SUBJECTS[i % SAMPLE_SUBJECTS.length]?.id ?? null,
      title: e.title,
      dateTime: e.dateTime,
      examDate: todayIso(),
      location: e.location,
      daysLeft: e.daysLeft,
    }))
  );
  const [sessions, setSessions] = useState<StudySessionItem[]>([
    { id: 'ss-1', subjectId: SAMPLE_SUBJECTS[0].id, title: 'DBMS Normalization Review', scheduledDate: todayIso(), startTime: '18:00', durationMinutes: 45, status: 'planned' },
  ]);

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(SAMPLE_SUBJECTS[0].id);
  const [calendarMode, setCalendarMode] = useState<'month' | 'week' | 'day'>('week');
  const [calendarFilter, setCalendarFilter] = useState<'all' | 'sessions' | 'assignments' | 'exams'>('all');

  // Modals & drafts
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [subjCode, setSubjCode] = useState('');
  const [subjName, setSubjName] = useState('');

  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [topicUnit, setTopicUnit] = useState('Unit 1');
  const [topicTitle, setTopicTitle] = useState('');

  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [asgTitle, setAsgTitle] = useState('');
  const [asgDue, setAsgDue] = useState('This Friday');

  const [examModalOpen, setExamModalOpen] = useState(false);
  const [examTitle, setExamTitle] = useState('');
  const [examDate, setExamDate] = useState(todayIso());

  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [planSubjectId, setPlanSubjectId] = useState(SAMPLE_SUBJECTS[0].id);
  const [planTargetDate, setPlanTargetDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().slice(0, 10);
  });
  const [planMinutes, setPlanMinutes] = useState(60);
  const [draftPlan, setDraftPlan] = useState<StudyPlanDraft | null>(null);
  const [planStatusMsg, setPlanStatusMsg] = useState<string | null>(null);

  const activeSubjects = subjects.filter((s) => !s.archived);
  const completedTopics = topics.filter((t) => t.status === 'completed').length;
  const pendingTopics = topics.length - completedTopics;
  const overallProgress = useMemo(() => {
    if (activeSubjects.length === 0) return 0;
    return Math.round(activeSubjects.reduce((acc, s) => acc + s.progress, 0) / activeSubjects.length);
  }, [activeSubjects]);

  const recalculateLocalSubjectProgress = (subjId: string, nextTopics: SyllabusTopicItem[]) => {
    const list = nextTopics.filter((t) => t.subjectId === subjId);
    const pct = list.length === 0 ? 0 : Math.round((list.filter((t) => t.status === 'completed').length / list.length) * 100);
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === subjId
          ? { ...s, progress: pct, status: pct >= 60 ? 'on_track' : pct >= 30 ? 'warning' : 'behind' }
          : s
      )
    );
  };

  const handleAddSubject = async () => {
    if (!subjCode.trim() || !subjName.trim()) return;
    let id = `sub-${Date.now()}`;
    if (getAuthToken()) {
      try {
        const created = await aarviaApi.createSubject({ code: subjCode.trim(), name: subjName.trim() });
        id = created.id;
      } catch {
        // Offline/demo fallback
      }
    }
    setSubjects((prev) => [
      { id, code: subjCode.trim().toUpperCase(), name: subjName.trim(), credits: 3, progress: 0, status: 'behind', archived: false },
      ...prev,
    ]);
    setSelectedSubjectId(id);
    setSubjCode('');
    setSubjName('');
    setSubjectModalOpen(false);
  };

  const handleAddTopic = async () => {
    if (!topicTitle.trim()) return;
    let id = `tp-${Date.now()}`;
    if (getAuthToken()) {
      try {
        const created = (await aarviaApi.createTopic(selectedSubjectId, {
          unit_name: topicUnit.trim() || 'Unit 1',
          title: topicTitle.trim(),
        })) as { id: string };
        id = created.id;
      } catch {
        // Demo fallback
      }
    }
    const next: SyllabusTopicItem[] = [
      ...topics,
      {
        id,
        subjectId: selectedSubjectId,
        unitName: topicUnit.trim() || 'Unit 1',
        title: topicTitle.trim(),
        priority: 'medium',
        estimatedMinutes: 45,
        status: 'not_started',
      },
    ];
    setTopics(next);
    recalculateLocalSubjectProgress(selectedSubjectId, next);
    setTopicTitle('');
    setTopicModalOpen(false);
  };

  const handleToggleTopic = (tp: SyllabusTopicItem) => {
    const nextStatus: SyllabusTopicItem['status'] = tp.status === 'completed' ? 'not_started' : 'completed';
    if (getAuthToken()) {
      void aarviaApi.updateTopic(tp.id, { status: nextStatus }).catch(() => {});
    }
    const next = topics.map((t) => (t.id === tp.id ? { ...t, status: nextStatus } : t));
    setTopics(next);
    recalculateLocalSubjectProgress(tp.subjectId, next);
  };

  const handleGeneratePlan = async () => {
    setPlanStatusMsg(null);
    const subj = subjects.find((s) => s.id === planSubjectId) ?? activeSubjects[0];
    if (!subj) return;

    if (getAuthToken()) {
      try {
        const res = await aarviaApi.generateStudyPlan({
          subject_id: subj.id,
          target_date: planTargetDate,
          daily_minutes: planMinutes,
        });
        setDraftPlan({
          id: res.id,
          subjectId: subj.id,
          title: res.title,
          targetDate: res.target_date,
          dailyMinutes: res.daily_minutes,
          status: 'pending_approval',
          rationale: res.rationale,
          sessions: res.sessions,
        });
        return;
      } catch {
        // Fall through to deterministic preview in demo mode
      }
    }

    const subjPending = topics.filter((t) => t.subjectId === subj.id && t.status !== 'completed');
    const draftSessions = (subjPending.length > 0 ? subjPending : [{ title: 'Core Concept Review', estimatedMinutes: planMinutes }]).map(
      (t, idx) => {
        const d = new Date();
        d.setDate(d.getDate() + idx);
        return {
          title: `${subj.code}: ${t.title}`,
          scheduled_date: d.toISOString().slice(0, 10),
          start_time: '18:00',
          duration_minutes: Math.min(planMinutes, t.estimatedMinutes || planMinutes),
          is_revision: false,
        };
      }
    );
    draftSessions.push({
      title: `${subj.code}: Practice & Revision`,
      scheduled_date: planTargetDate,
      start_time: '18:00',
      duration_minutes: planMinutes,
      is_revision: true,
    });

    setDraftPlan({
      id: `plan-${Date.now()}`,
      subjectId: subj.id,
      title: `${subj.code} Study Plan (by ${planTargetDate})`,
      targetDate: planTargetDate,
      dailyMinutes: planMinutes,
      status: 'pending_approval',
      rationale: `Prioritized ${subjPending.length} pending topic(s) for ${subj.code} into ${draftSessions.length} non-overlapping ${planMinutes}-min sessions with final revision.`,
      sessions: draftSessions,
    });
  };

  const handleApprovePlan = async () => {
    if (!draftPlan || draftPlan.status === 'approved') return;
    if (getAuthToken()) {
      try {
        await aarviaApi.approveStudyPlan(draftPlan.id);
      } catch {
        // Offline demo fallback
      }
    }
    const createdSessions: StudySessionItem[] = draftPlan.sessions.map((s, idx) => ({
      id: `ss-${Date.now()}-${idx}`,
      subjectId: draftPlan.subjectId,
      title: s.title,
      scheduledDate: s.scheduled_date,
      startTime: s.start_time,
      durationMinutes: s.duration_minutes,
      status: 'planned',
    }));
    setSessions((prev) => [...createdSessions, ...prev]);
    setDraftPlan({ ...draftPlan, status: 'approved' });
    setPlanStatusMsg(`Approved! Added ${createdSessions.length} study sessions to your schedule.`);
  };

  return (
    <div className="space-y-6">
      <Tabs
        ariaLabel="Study Hub sections"
        activeId={tab}
        onChange={setTab}
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'subjects', label: 'Subjects & Syllabus' },
          { id: 'assignments', label: 'Assignments' },
          { id: 'exams', label: 'Exams' },
          { id: 'calendar', label: 'Sessions & Calendar' },
        ]}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-white">Semester 5 Academic Overview</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {activeSubjects.length} subjects · {overallProgress}% overall progress · {completedTopics}/{topics.length} topics completed · {assignments.filter((a) => a.status !== 'completed').length} pending assignments · {exams.length} upcoming exams
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setSubjectModalOpen(true)}>
            Add Subject
          </Button>
          <Button size="sm" variant="secondary" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAssignmentModalOpen(true)}>
            Add Assignment
          </Button>
          <Button size="sm" variant="secondary" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setExamModalOpen(true)}>
            Add Exam
          </Button>
          <Button
            size="sm"
            leftIcon={<Sparkles className="h-4 w-4" />}
            onClick={() => {
              setPlanStatusMsg(null);
              setPlanModalOpen(true);
            }}
          >
            Create Study Plan
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onNavigate('tutor')}>
            Practice in AI Tutor →
          </Button>
          <Button size="sm" variant="secondary" onClick={() => onNavigate('tutor')}>
            Open Study Materials in Tutor
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4">
          <div className="text-xs text-[var(--text-secondary)]">Overall Progress</div>
          <div className="mt-1 font-heading text-2xl font-bold text-white">{overallProgress}%</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-[var(--text-secondary)]">Syllabus Topics</div>
          <div className="mt-1 font-heading text-2xl font-bold text-[var(--color-cyan)]">
            {completedTopics} / {topics.length}
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">{pendingTopics} pending</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-[var(--text-secondary)]">Today&apos;s Sessions</div>
          <div className="mt-1 font-heading text-2xl font-bold text-white">
            {sessions.filter((s) => s.scheduledDate === todayIso()).length}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-[var(--text-secondary)]">Upcoming Exams</div>
          <div className="mt-1 font-heading text-2xl font-bold text-white">{exams.length}</div>
        </Card>
      </div>

      {(tab === 'overview' || tab === 'subjects') && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {activeSubjects.map((subj) => (
              <Card
                key={subj.id}
                accentColor={subj.status === 'behind' ? 'warning' : subj.code === 'DBMS' ? 'cyan' : 'blue'}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-base font-bold text-white">{subj.code}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">{subj.name} · {subj.credits} credits</p>
                  </div>
                  <Badge tone={subj.status === 'behind' ? 'warning' : subj.status === 'warning' ? 'warning' : 'success'}>
                    {subj.status === 'behind' ? 'Behind' : subj.status === 'warning' ? 'Needs Focus' : 'On track'}
                  </Badge>
                </div>
                <ProgressBar
                  label="Syllabus progress"
                  value={subj.progress}
                  showPercent
                  tone={subj.status === 'behind' ? 'warning' : subj.code === 'DBMS' ? 'gradient' : 'blue'}
                  className="mt-4"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setSelectedSubjectId(subj.id)}>
                    View Syllabus
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSubjects((prev) => prev.map((s) => (s.id === subj.id ? { ...s, archived: true } : s)))}
                  >
                    Archive
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {tab === 'subjects' && (
            <Card className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-heading text-base font-semibold text-white">
                    Syllabus Topics — {subjects.find((s) => s.id === selectedSubjectId)?.code ?? 'Subject'}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Toggle completion to automatically recalculate subject progress (Completed / Total × 100).
                  </p>
                </div>
                <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setTopicModalOpen(true)}>
                  Add Topic
                </Button>
              </div>
              <div className="space-y-2">
                {topics
                  .filter((t) => t.subjectId === selectedSubjectId)
                  .map((tp) => (
                    <div
                      key={tp.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-3"
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          aria-label={`Mark ${tp.title} completed`}
                          checked={tp.status === 'completed'}
                          onChange={() => handleToggleTopic(tp)}
                          className="h-4 w-4 accent-[var(--color-cyan)] cursor-pointer"
                        />
                        <div>
                          <div className="text-sm font-semibold text-white">
                            <span className="text-[var(--color-cyan)]">{tp.unitName}:</span> {tp.title}
                          </div>
                          <div className="text-xs text-[var(--text-secondary)]">
                            Priority: {tp.priority} · {tp.estimatedMinutes} min · {tp.status.replace('_', ' ')}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete topic ${tp.title}`}
                        onClick={() => {
                          const next = topics.filter((x) => x.id !== tp.id);
                          setTopics(next);
                          recalculateLocalSubjectProgress(tp.subjectId, next);
                        }}
                        className="rounded p-1.5 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {(tab === 'overview' || tab === 'assignments') && (
        <Card>
          <h3 className="font-heading text-base font-semibold text-white">Assignments</h3>
          <div className="mt-3 space-y-3">
            {assignments.map((asg) => (
              <div
                key={asg.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-3.5"
              >
                <div>
                  <div className="text-sm font-semibold text-white">{asg.title}</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {asg.dueLabel} · Priority: {asg.priority} · Status: {asg.status.replace('_', ' ')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {asg.overdue && <Badge tone="warning">Overdue</Badge>}
                  <Button
                    size="sm"
                    variant={asg.status === 'completed' ? 'secondary' : 'primary'}
                    onClick={() =>
                      setAssignments((prev) =>
                        prev.map((a) =>
                          a.id === asg.id
                            ? { ...a, status: a.status === 'completed' ? 'in_progress' : 'completed' }
                            : a
                        )
                      )
                    }
                  >
                    {asg.status === 'completed' ? 'Completed' : 'Mark Complete'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'exams' && (
        <Card>
          <h3 className="font-heading text-base font-semibold text-white">Exam Schedule</h3>
          <div className="mt-3 space-y-3">
            {exams.map((exam) => (
              <div
                key={exam.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--surface-elevated)] p-3.5"
              >
                <div>
                  <div className="text-sm font-semibold text-white">{exam.title}</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {exam.dateTime} · {exam.location || 'Campus Hall'}
                  </div>
                </div>
                <Badge tone={exam.daysLeft <= 5 ? 'warning' : 'info'}>{exam.daysLeft} days left</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'calendar' && (
        <div className="space-y-4">
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-[var(--color-cyan)]" />
                <h3 className="font-heading text-base font-semibold text-white">Study Calendar &amp; Sessions</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['month', 'week', 'day'] as const).map((m) => (
                  <Button key={m} size="sm" variant={calendarMode === m ? 'primary' : 'secondary'} onClick={() => setCalendarMode(m)}>
                    {m.toUpperCase()}
                  </Button>
                ))}
                {(['all', 'sessions', 'assignments', 'exams'] as const).map((f) => (
                  <Button key={f} size="sm" variant={calendarFilter === f ? 'primary' : 'ghost'} onClick={() => setCalendarFilter(f)}>
                    {f}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {(calendarFilter === 'all' || calendarFilter === 'sessions') &&
                sessions.map((ss) => (
                  <div
                    key={ss.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <Clock className="h-4 w-4 text-[var(--color-cyan)]" />
                      <div>
                        <div className="text-sm font-semibold text-white">{ss.title}</div>
                        <div className="text-xs text-[var(--text-secondary)]">
                          {ss.scheduledDate} · {ss.startTime} · {ss.durationMinutes} min · View: {calendarMode}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={ss.status === 'completed' ? 'success' : 'info'}>{ss.status}</Badge>
                      {ss.status !== 'completed' && (
                        <Button
                          size="sm"
                          onClick={() =>
                            setSessions((prev) =>
                              prev.map((x) => (x.id === ss.id ? { ...x, status: 'completed' } : x))
                            )
                          }
                        >
                          Complete
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </Card>
        </div>
      )}

      {/* Add Subject Modal */}
      <Modal
        open={subjectModalOpen}
        onClose={() => setSubjectModalOpen(false)}
        title="Add Subject"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSubjectModalOpen(false)}>Cancel</Button>
            <Button onClick={handleAddSubject}>Save Subject</Button>
          </>
        }
      >
        <div className="space-y-3">
          <input
            type="text"
            aria-label="Subject code"
            placeholder="Code (e.g., CS301)"
            value={subjCode}
            onChange={(e) => setSubjCode(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
          <input
            type="text"
            aria-label="Subject name"
            placeholder="Name (e.g., Compiler Design)"
            value={subjName}
            onChange={(e) => setSubjName(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
        </div>
      </Modal>

      {/* Add Topic Modal */}
      <Modal
        open={topicModalOpen}
        onClose={() => setTopicModalOpen(false)}
        title="Add Syllabus Topic"
        footer={
          <>
            <Button variant="secondary" onClick={() => setTopicModalOpen(false)}>Cancel</Button>
            <Button onClick={handleAddTopic}>Add Topic</Button>
          </>
        }
      >
        <div className="space-y-3">
          <input
            type="text"
            aria-label="Unit name"
            value={topicUnit}
            onChange={(e) => setTopicUnit(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
          <input
            type="text"
            aria-label="Topic title"
            placeholder="Topic title"
            value={topicTitle}
            onChange={(e) => setTopicTitle(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
        </div>
      </Modal>

      {/* Add Assignment Modal */}
      <Modal
        open={assignmentModalOpen}
        onClose={() => setAssignmentModalOpen(false)}
        title="Add Assignment"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignmentModalOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!asgTitle.trim()) return;
                setAssignments((prev) => [
                  { id: `asg-${Date.now()}`, subjectId: selectedSubjectId, title: asgTitle.trim(), dueLabel: asgDue, priority: 'normal', status: 'not_started' },
                  ...prev,
                ]);
                setAsgTitle('');
                setAssignmentModalOpen(false);
              }}
            >
              Save Assignment
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <input
            type="text"
            aria-label="Assignment title"
            placeholder="Assignment title"
            value={asgTitle}
            onChange={(e) => setAsgTitle(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
          <input
            type="text"
            aria-label="Assignment due label"
            value={asgDue}
            onChange={(e) => setAsgDue(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
        </div>
      </Modal>

      {/* Add Exam Modal */}
      <Modal
        open={examModalOpen}
        onClose={() => setExamModalOpen(false)}
        title="Add Exam"
        footer={
          <>
            <Button variant="secondary" onClick={() => setExamModalOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!examTitle.trim()) return;
                setExams((prev) => [
                  { id: `ex-${Date.now()}`, subjectId: selectedSubjectId, title: examTitle.trim(), dateTime: `${examDate} · 10:00`, examDate, location: 'Main Hall', daysLeft: 5 },
                  ...prev,
                ]);
                setExamTitle('');
                setExamModalOpen(false);
              }}
            >
              Save Exam
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <input
            type="text"
            aria-label="Exam title"
            placeholder="Exam title"
            value={examTitle}
            onChange={(e) => setExamTitle(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
          <input
            type="date"
            aria-label="Exam date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
          />
        </div>
      </Modal>

      {/* AI Study Plan Preview & Approval Modal */}
      <Modal
        open={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
        title="AI Study Plan Generator & Approval"
        description="Plans remain previews until you explicitly approve them."
        footer={
          <>
            <Button variant="secondary" onClick={() => setPlanModalOpen(false)}>Close</Button>
            {draftPlan && draftPlan.status === 'pending_approval' && (
              <>
                <Button variant="destructive" onClick={() => setDraftPlan(null)}>Reject</Button>
                <Button onClick={handleApprovePlan}>Approve Plan</Button>
              </>
            )}
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              aria-label="Study plan subject"
              value={planSubjectId}
              onChange={(e) => setPlanSubjectId(e.target.value)}
              className="h-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
            >
              {activeSubjects.map((s) => (
                <option key={s.id} value={s.id}>{s.code}</option>
              ))}
            </select>
            <input
              type="date"
              aria-label="Target completion date"
              value={planTargetDate}
              onChange={(e) => setPlanTargetDate(e.target.value)}
              className="h-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
            />
            <input
              type="number"
              aria-label="Daily study minutes"
              min={15}
              max={480}
              value={planMinutes}
              onChange={(e) => setPlanMinutes(Number(e.target.value) || 60)}
              className="h-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-base)] px-3 text-sm text-white"
            />
          </div>

          <Button size="sm" onClick={handleGeneratePlan}>
            {draftPlan ? 'Regenerate Plan' : 'Generate Study Plan Preview'}
          </Button>

          {draftPlan && (
            <div className="space-y-2 rounded-[var(--radius-md)] border border-[rgba(6,214,255,0.45)] bg-[var(--surface-card)] p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">{draftPlan.title}</span>
                <Badge tone={draftPlan.status === 'approved' ? 'success' : 'warning'}>
                  {draftPlan.status === 'approved' ? 'Approved' : 'Pending Approval'}
                </Badge>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{draftPlan.rationale}</p>
              <div className="space-y-1.5 pt-1">
                {draftPlan.sessions.map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs text-white">
                    <span>{s.title} {s.is_revision ? '(Revision)' : ''}</span>
                    <span className="text-[var(--color-cyan)]">{s.scheduled_date} · {s.duration_minutes}m</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {planStatusMsg && (
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--status-success-fg)]">
              <CheckCircle2 className="h-4 w-4" />
              <span>{planStatusMsg}</span>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
