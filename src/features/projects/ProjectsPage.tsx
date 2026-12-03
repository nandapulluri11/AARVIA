import React, { useState } from 'react';
import { SAMPLE_PROJECTS } from '../../data/sampleData';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';

export const ProjectsPage: React.FC = () => {
  const [readmePreview, setReadmePreview] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-white">Active Projects</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            2 active projects · 14 tasks completed · 75% overall milestone progress
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {SAMPLE_PROJECTS.map((proj) => (
          <Card key={proj.id} accentColor={proj.status === 'selected' ? 'cyan' : 'success'}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-heading text-lg font-bold text-white">{proj.name}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{proj.subtitle}</p>
              </div>
              <Badge tone={proj.status === 'selected' ? 'cyan' : 'success'}>
                {proj.status === 'selected' ? 'Selected' : 'On Track'}
              </Badge>
            </div>
            <ProgressBar
              label="Milestone completion"
              value={proj.progress}
              showPercent
              tone={proj.status === 'selected' ? 'gradient' : 'success'}
              className="mt-4"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {proj.stack.map((tech) => (
                <Badge key={tech} tone="neutral">
                  {tech}
                </Badge>
              ))}
            </div>
            <p className="mt-3 text-xs text-[var(--status-warning-fg)]">⚠ {proj.nextMilestone}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <h3 className="font-heading text-base font-semibold text-white">
            Milestones &amp; Task Breakdown — AI Study Assistant
          </h3>
          <div className="mt-4 space-y-3">
            {[
              { title: 'M1: Database Schema & Auth Flow', done: true, note: '4/4 tasks completed' },
              { title: 'M2: PDF Upload & Notes Parser', done: true, note: '3/3 tasks completed' },
              { title: 'M3: Quiz & Flashcard API Endpoints', done: false, note: 'Due 12 Dec · 2/4 tasks' },
            ].map((m) => (
              <div
                key={m.title}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--surface-elevated)] p-3.5"
              >
                <div>
                  <div className="text-sm font-semibold text-white">{m.title}</div>
                  <div className="text-xs text-[var(--text-secondary)]">{m.note}</div>
                </div>
                <Badge tone={m.done ? 'success' : 'warning'}>{m.done ? 'Completed' : 'In Progress'}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card accentColor="cyan" className="lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-semibold text-white">Documentation Assistant</h3>
            <Badge tone="info">AI-Assisted</Badge>
          </div>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            Drafts are previewed for your approval before saving.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => setReadmePreview((v) => !v)}>
              {readmePreview ? 'Hide README Draft' : 'Draft README Preview'}
            </Button>
          </div>
          {readmePreview && (
            <pre className="mt-3 overflow-x-auto rounded-[var(--radius-md)] bg-[var(--surface-base)] p-3 text-xs text-[var(--color-cyan)]">
              {`# AI Study Assistant\nStack: React · FastAPI · PostgreSQL\nStatus: M3 In Progress (68%)`}
            </pre>
          )}
        </Card>
      </div>
    </div>
  );
};
