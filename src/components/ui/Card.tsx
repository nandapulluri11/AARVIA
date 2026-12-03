import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  accentColor?: 'cyan' | 'blue' | 'success' | 'warning' | 'error';
  padded?: boolean;
}

const accentBorders: Record<NonNullable<CardProps['accentColor']>, string> = {
  cyan: 'border-l-4 border-l-[var(--color-cyan)]',
  blue: 'border-l-4 border-l-[var(--action-primary)]',
  success: 'border-l-4 border-l-[var(--status-success-fg)]',
  warning: 'border-l-4 border-l-[var(--status-warning-fg)]',
  error: 'border-l-4 border-l-[var(--status-error-fg)]',
};

/**
 * Standard AARVIA surface card with optional elevated surface and left accent strip.
 */
export const Card: React.FC<CardProps> = ({
  elevated = false,
  accentColor,
  padded = true,
  className = '',
  children,
  ...rest
}) => {
  return (
    <div
      className={[
        'rounded-[var(--radius-lg)] border border-[var(--border-default)] shadow-[var(--shadow-sm)]',
        elevated ? 'bg-[var(--surface-elevated)]' : 'bg-[var(--surface-card)]',
        padded ? 'p-4 sm:p-5' : '',
        accentColor ? accentBorders[accentColor] : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
};
