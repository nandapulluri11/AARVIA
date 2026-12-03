import React, { useState } from 'react';
import { SAMPLE_EXAMS, SAMPLE_SUBJECTS } from '../../data/sampleData';
import type { NavRoute } from '../../types/aarvia';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Tabs } from '../../components/ui/Tabs';

export const StudyHubPage: React.FC<{ onNavigate: (route: NavRoute) => void }> = ({ onNavigate }) => {
  const [tab, setTab] = useState('overview');

  return (
    <div className="space-y-6">
      <Tabs
        ariaLabel="Study Hub sections"
        activeId={tab}
        onChange={setTab}
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'subjects', label: 'Subjects' },
          { id: 'timetable', label: 'Timetable' },
          { id: 'assignments', label: 'Assignments' },
          { id: 'exams', label: 'Exams' },
        ]}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-white">Semester 5 Academic Overview</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            6 subjects · 68% overall syllabus coverage · 4 pending assignments · 3 upcoming exams
          </p>
        </div>
        <Button onClick={() => onNavigate('tutor')}>Practice in AI Tutor →</Button>
      </div>

      {(tab === 'overview' || tab === 'subjects') && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {SAMPLE_SUBJECTS.map((subj) => (
            <Card
              key={subj.id}
              accentColor={subj.status === 'behind' ? 'warning' : subj.code === 'DBMS' ? 'cyan' : 'blue'}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-heading text-base font-bold text-white">{subj.code}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">{subj.name}</p>
                </div>
                {subj.status === 'behind' ? (
                  <Badge tone="warning">Behind</Badge>
                ) : subj.status === 'warning' ? (
                  <Badge tone="warning">Exam 5d</Badge>
                ) : (
                  <Badge tone="success">On track</Badge>
                )}
              </div>
              <ProgressBar
                label="Syllabus progress"
                value={subj.progress}
                showPercent
                tone={subj.status === 'behind' ? 'warning' : subj.code === 'DBMS' ? 'gradient' : 'blue'}
                className="mt-4"
              />
              <p className="mt-3 text-xs text-[var(--text-secondary)]">
                {subj.assignmentsCount} assignments · {subj.examNote}
              </p>
            </Card>
          ))}
        </div>
      )}

      {(tab === 'overview' || tab === 'assignments') && (
        <Card>
          <h3 className="font-heading text-base font-semibold text-white">Upcoming Assignments</h3>
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-3.5">
              <div>
                <div className="text-sm font-semibold text-white">OS Assignment 3 — Process Scheduling Algorithms</div>
                <div className="text-xs text-[var(--text-secondary)]">Operating Systems · Worth 10% of internal grade</div>
              </div>
              <Badge tone="warning">Due Today</Badge>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-elevated)] p-3.5">
              <div>
                <div className="text-sm font-semibold text-white">DBMS Normalization Assignment (1NF–BCNF)</div>
                <div className="text-xs text-[var(--text-secondary)]">DBMS · Schema decomposition worksheet</div>
              </div>
              <Badge tone="info">Due Friday</Badge>
            </div>
          </div>
        </Card>
      )}

      {tab === 'exams' && (
        <Card>
          <h3 className="font-heading text-base font-semibold text-white">Exam Schedule</h3>
          <div className="mt-3 space-y-3">
            {SAMPLE_EXAMS.map((exam) => (
              <div
                key={exam.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--surface-elevated)] p-3.5"
              >
                <div>
                  <div className="text-sm font-semibold text-white">{exam.title}</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {exam.dateTime} · {exam.location}
                  </div>
                </div>
                <Badge tone={exam.daysLeft <= 5 ? 'warning' : 'info'}>{exam.daysLeft} days left</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'timetable' && (
        <Card>
          <h3 className="font-heading text-base font-semibold text-white">Weekly Timetable (Sample)</h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-[var(--radius-md)] bg-[var(--surface-elevated)] p-3 text-xs">
              <div className="font-semibold text-[var(--color-cyan)]">9:00 AM – 10:30 AM</div>
              <div className="mt-1 font-semibold text-white">DBMS Lecture · Room 204</div>
            </div>
            <div className="rounded-[var(--radius-md)] bg-[var(--surface-elevated)] p-3 text-xs">
              <div className="font-semibold text-[var(--color-cyan)]">11:00 AM – 12:30 PM</div>
              <div className="mt-1 font-semibold text-white">Operating Systems · Hall A</div>
            </div>
            <div className="rounded-[var(--radius-md)] bg-[var(--surface-elevated)] p-3 text-xs">
              <div className="font-semibold text-[var(--color-cyan)]">2:00 PM – 4:00 PM</div>
              <div className="mt-1 font-semibold text-white">DBMS &amp; DSA Lab · Lab 3</div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
