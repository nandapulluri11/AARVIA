import React, { useState } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState, SkeletonLine } from '../../components/ui/EmptyState';
import { Input, Toggle } from '../../components/ui/Input';
import { ProgressBar } from '../../components/ui/ProgressBar';

export const ComponentShowcasePage: React.FC = () => {
  const [toggleOn, setToggleOn] = useState(true);
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-white">AARVIA Component Showcase</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Live interactive verification of approved Phase 2.3/2.6 components.
        </p>
      </div>

      <Card>
        <h3 className="font-heading text-base font-semibold text-white">Buttons</h3>
        <div className="mt-3 flex flex-wrap gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="tertiary">Tertiary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="primary" loading>
            Loading
          </Button>
          <Button variant="primary" disabled>
            Disabled
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="font-heading text-base font-semibold text-white">Semantic Badges &amp; Progress</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="success">Success</Badge>
            <Badge tone="warning">Warning</Badge>
            <Badge tone="error">Error</Badge>
            <Badge tone="info">Info</Badge>
            <Badge tone="cyan">Cyan Accent</Badge>
          </div>
          <ProgressBar label="Syllabus Coverage" value={70} showPercent className="mt-4" />
        </Card>

        <Card>
          <h3 className="font-heading text-base font-semibold text-white">Inputs &amp; Toggles</h3>
          <div className="mt-3 space-y-3">
            <Input label="Focused / Standard Input" placeholder="Enter value…" />
            <Input label="Error State Input" defaultValue="bad-email" error="Please enter a valid university email." />
            <Toggle label="Personal Memory" checked={toggleOn} onChange={setToggleOn} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <EmptyState
          title="Empty State Pattern"
          description="No items saved yet. Add one and AARVIA will help you track it."
          actionLabel="Add Sample Item"
          onAction={() => {}}
        />
        <Card>
          <h3 className="font-heading text-base font-semibold text-white">Loading Skeletons</h3>
          <div className="mt-3 space-y-2.5">
            <SkeletonLine className="h-4 w-3/4" />
            <SkeletonLine className="h-4 w-1/2" />
            <SkeletonLine className="h-10 w-full" />
          </div>
        </Card>
      </div>
    </div>
  );
};
