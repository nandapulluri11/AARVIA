import React from 'react';
import { Button } from './Button';

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] px-6 py-10 text-center">
    <h3 className="text-base font-semibold text-white">{title}</h3>
    <p className="mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">{description}</p>
    {actionLabel && onAction && (
      <Button className="mt-4" size="sm" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </div>
);

export const SkeletonLine: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => (
  <div
    aria-hidden="true"
    className={`animate-pulse rounded bg-[var(--surface-elevated)] ${className}`}
  />
);
