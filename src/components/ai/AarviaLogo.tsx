import React from 'react';

/**
 * Approved AARVIA Classic Ribbon-A Logo (Variation A primary + wordmark).
 */
export const AarviaLogo: React.FC<{
  compact?: boolean;
  showTagline?: boolean;
  size?: number;
}> = ({ compact = false, showTagline = false, size = 34 }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 128 128"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 26 104 C 34 74, 48 44, 58 28 Q 64 16, 70 30 C 80 48, 94 76, 102 104"
          stroke="#2563FF"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 40 76 C 54 72, 68 71, 86 75"
          stroke="#2563FF"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 52 32 Q 64 12, 76 32"
          stroke="#06D6FF"
          strokeWidth="10"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <div className="flex flex-col">
          <span className="font-heading text-lg font-extrabold tracking-[0.16em] text-white leading-none">
            AARVIA
          </span>
          {showTagline && (
            <span className="mt-1 text-[11px] tracking-[0.08em] text-[var(--text-secondary)]">
              MORE THAN AI. A COMPANION FOR LIFE.
            </span>
          )}
        </div>
      )}
    </div>
  );
};
