import React from 'react';

export interface ProgressBarProps {
  value: number;
  label: string;
  tone?: 'gradient' | 'blue' | 'success' | 'warning';
  showPercent?: boolean;
  className?: string;
}

const fillClasses: Record<NonNullable<ProgressBarProps['tone']>, string> = {
  gradient: 'bg-gradient-to-r from-[#2563FF] to-[#06D6FF]',
  blue: 'bg-[#2563FF]',
  success: 'bg-[#4ADE80]',
  warning: 'bg-[#FCD34D]',
};

/**
 * Accessible progress bar with ARIA progressbar semantics.
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  label,
  tone = 'gradient',
  showPercent = false,
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={className}>
      {showPercent && (
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-[var(--text-secondary)]">{label}</span>
          <span className="font-semibold text-white">{clamped}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]"
      >
        <div
          className={`h-full rounded-full transition-all duration-200 ${fillClasses[tone]}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
