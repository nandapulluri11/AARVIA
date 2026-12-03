import React from 'react';

export type BadgeTone = 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'cyan';

export interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

const toneStyles: Record<BadgeTone, string> = {
  success: 'bg-[var(--status-success-bg)] text-[var(--status-success-fg)]',
  warning: 'bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)]',
  error: 'bg-[var(--status-error-bg)] text-[var(--status-error-fg)]',
  info: 'bg-[var(--status-info-bg)] text-[var(--status-info-fg)]',
  neutral: 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] border border-[var(--border-default)]',
  cyan: 'bg-[var(--surface-elevated)] text-[var(--color-cyan)] border border-[rgba(6,214,255,0.35)]',
};

const toneSymbols: Record<BadgeTone, string> = {
  success: '✓',
  warning: '⚠',
  error: '✕',
  info: 'ℹ',
  neutral: '',
  cyan: '',
};

/**
 * Semantic status badge pairing color with a non-color symbol (✓, ⚠, ✕, ℹ).
 */
export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  children,
  className = '',
}) => {
  const symbol = toneSymbols[tone];
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-semibold leading-none whitespace-nowrap',
        toneStyles[tone],
        className,
      ].join(' ')}
    >
      {symbol && <span aria-hidden="true">{symbol}</span>}
      {children}
    </span>
  );
};
