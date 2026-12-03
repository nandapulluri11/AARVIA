import React, { useId } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
}

/**
 * Accessible form input with label, focus ring, helper text, and inline error state.
 */
export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  id,
  className = '',
  ...rest
}) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-semibold text-white">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 text-[var(--text-secondary)]" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          className={[
            'h-11 w-full rounded-[var(--radius-md)] bg-[var(--surface-base)] px-3.5 text-sm text-white placeholder:text-[var(--text-placeholder)]',
            'border transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]',
            error
              ? 'border-[var(--status-error-fg)]'
              : 'border-[var(--border-strong)] focus:border-[var(--border-focus)]',
            leftIcon ? 'pl-10' : '',
            className,
          ].join(' ')}
          {...rest}
        />
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-[var(--status-error-fg)]">
          ✕ {error}
        </p>
      )}
      {!error && helperText && (
        <p className="text-xs text-[var(--text-secondary)]">{helperText}</p>
      )}
    </div>
  );
};

export interface ToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

export const Toggle: React.FC<ToggleProps> = ({
  label,
  description,
  checked,
  onChange,
}) => {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div>
        <div className="text-sm font-semibold text-white">{label}</div>
        {description && <div className="text-xs text-[var(--text-secondary)]">{description}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={[
          'relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors',
          checked
            ? 'border-transparent bg-[var(--action-primary)]'
            : 'border-[var(--border-strong)] bg-[var(--surface-elevated)]',
        ].join(' ')}
      >
        <span
          className={[
            'inline-block h-5 w-5 transform rounded-full bg-white transition-transform',
            checked ? 'translate-x-6' : 'translate-x-1',
          ].join(' ')}
        />
      </button>
    </div>
  );
};
