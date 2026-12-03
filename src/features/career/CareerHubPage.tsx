import React, { useState } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Tabs } from '../../components/ui/Tabs';

export const CareerHubPage: React.FC = () => {
  const [tab, setTab] = useState('overview');

  return (
    <div className="space-y-6">
      <Tabs
        ariaLabel="Career Hub sections"
        activeId={tab}
        onChange={setTab}
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'skills', label: 'Skills & Gaps' },
          { id: 'roadmap', label: 'Roadmap' },
          { id: 'resume', label: 'Resume & Interview' },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card accentColor="cyan" className="lg:col-span-8">
          <div className="text-xs font-semibold tracking-wider text-[var(--color-cyan)] uppercase">
            Active Career Goal
          </div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <h2 className="font-heading text-2xl font-bold text-white">Full Stack Developer</h2>
            <span className="font-heading text-lg font-bold text-white">42%</span>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Target timeline: 12 months · Web &amp; Cloud Engineering
          </p>
          <ProgressBar value={42} label="Full Stack Developer progress" className="mt-4" />
          <p className="mt-3 text-xs text-[var(--text-secondary)]">
            Next milestone: Complete React Hooks &amp; State Management module
          </p>
        </Card>

        <Card className="lg:col-span-4 flex flex-col justify-between">
          <div>
            <h3 className="font-heading text-base font-semibold text-white">Skill Summary</h3>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-heading text-3xl font-bold text-white">12</span>
              <span className="text-xs text-[var(--text-secondary)]">Skills tracked</span>
            </div>
          </div>
          <div className="mt-4 border-t border-[var(--border-default)] pt-3 flex items-baseline gap-2">
            <span className="font-heading text-3xl font-bold text-[var(--status-warning-fg)]">5</span>
            <span className="text-xs text-[var(--text-secondary)]">Skill gaps identified</span>
          </div>
        </Card>
      </div>

      <Card>
        <h3 className="font-heading text-base font-semibold text-white">Skills &amp; Gap Analysis</h3>
        <div className="mt-4 space-y-3">
          {[
            { name: 'SQL & Relational Databases', pct: 80, tone: 'success' as const, badge: 'Strong' },
            { name: 'JavaScript (ES6+)', pct: 70, tone: 'blue' as const, badge: 'On track' },
            { name: 'React & Component Architecture', pct: 30, tone: 'warning' as const, badge: 'Skill Gap' },
          ].map((sk) => (
            <div
              key={sk.name}
              className="flex flex-col gap-2 rounded-[var(--radius-md)] bg-[var(--surface-elevated)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="w-56 text-sm font-semibold text-white">{sk.name}</span>
              <ProgressBar value={sk.pct} label={sk.name} tone={sk.tone} className="flex-1 sm:mx-4" />
              <Badge tone={sk.tone === 'blue' ? 'info' : sk.tone}>{sk.badge}</Badge>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <h3 className="font-heading text-base font-semibold text-white">Interview Preparation</h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Practice SQL, React &amp; system design questions for Full Stack roles.
          </p>
          <Button size="sm" className="mt-4" onClick={() => setTab('resume')}>
            Start Mock Interview →
          </Button>
        </Card>
        <Card>
          <h3 className="font-heading text-base font-semibold text-white">Resume Assistance</h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Get AI feedback on your resume and project impact bullets.
          </p>
          <Button size="sm" variant="secondary" className="mt-4" onClick={() => setTab('resume')}>
            Open Resume Studio →
          </Button>
        </Card>
      </div>
    </div>
  );
};
