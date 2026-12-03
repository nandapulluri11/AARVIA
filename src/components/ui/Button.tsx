import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'ghost'
  | 'destructive'
  | 'icon';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--action-primary)] text-white hover:bg-[var(--action-primary-hover)] active:bg-[var(--action-primary-active)] shadow-[var(--shadow-sm)]',
  secondary:
    'bg-[var(--surface-elevated)] text-white border border-[var(--border-strong)] hover:border-[var(--border-active)]',
  tertiary:
    'bg-transparent text-[var(--text-secondary)] hover:text-white hover:bg-white/5',
  ghost:
    'bg-transparent text-[var(--color-cyan)] hover:bg-[rgba(6,214,255,0.10)]',
  destructive:
    'bg-[var(--action-danger)] text-white hover:bg-[var(--action-danger-hover)]',
  icon:
    'bg-[var(--surface-card)] text-[var(--text-secondary)] border border-[var(--border-default)] hover:text-white hover:border-[var(--border-strong)]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-[var(--radius-sm)]',
  md: 'h-10 px-4 text-sm rounded-[var(--radius-md)]',
  lg: 'h-12 px-6 text-[15px] rounded-[var(--radius-md)]',
};

/**
 * Reusable AARVIA Button component supporting Primary, Secondary, Tertiary,
 * Ghost, Destructive, Icon, and Loading states.
 */
export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  leftIcon,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const isDisabled = disabled || loading;
  const iconOnlyPadding = variant === 'icon' ? 'w-10 px-0' : '';

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-disabled={isDisabled || undefined}
      aria-busy={loading || undefined}
      className={[
        'inline-flex items-center justify-center gap-2 font-semibold transition-colors cursor-pointer',
        'disabled:bg-[var(--action-disabled-bg)] disabled:text-[var(--action-disabled-text)] disabled:border-transparent disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        iconOnlyPadding,
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon && <span aria-hidden="true">{leftIcon}</span>
      )}
      {loading && variant === 'icon' ? null : children}
    </button>
  );
};
