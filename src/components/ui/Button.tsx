import React from 'react';
import { feedback } from '../../lib/feedback';
import { Spinner } from './Spinner';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  loading?: boolean;
  kbd?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  icon,
  loading = false,
  kbd,
  children,
  className = '',
  onClick,
  disabled,
  ...props
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) return;
    feedback('tap');
    onClick?.(e);
  };

  const sizeClasses = {
    sm: 'h-7 px-2.5 text-[12px]',
    md: 'h-8 px-3 text-[13px]',
    lg: 'h-10 min-h-[44px] sm:min-h-[40px] px-4 text-[14px]',
  }[size];

  const variantClasses = {
    primary: 'btn-parvus-primary bg-[#ededed] text-[#0a0a0a] dark:bg-[#ededed] dark:text-[#0a0a0a] hover:bg-white [body.theme-mineral_&]:bg-[#0a0a0a] [body.theme-mineral_&]:text-[#fafafa] [body.theme-mineral_&]:hover:bg-neutral-800 font-semibold shadow-sm',
    secondary: 'bg-[var(--bg-1)] border border-[var(--line-2)] hover:bg-[var(--bg-2)] hover:border-[var(--line-3)] text-[var(--fg-1)]',
    ghost: 'text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)]',
    danger: 'text-[var(--err)] border border-[var(--err-line)] hover:bg-[var(--err-bg)]',
  }[variant];

  return (
    <button
      data-variant={variant}
      className={`inline-flex items-center justify-center gap-1.5 rounded-md font-medium pressable select-none disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${sizeClasses} ${variantClasses} ${className}`}
      onClick={handleClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Spinner size={14} className="shrink-0" />
      ) : icon ? (
        <span className="shrink-0 flex items-center justify-center [&>svg]:w-3.5 [&>svg]:h-3.5">{icon}</span>
      ) : null}
      {children && <span>{children}</span>}
      {kbd && (
        <kbd className="ml-1 h-4 min-w-4 px-1 rounded-sm border border-[var(--line-2)] bg-[var(--bg-2)] text-[11px] font-mono text-[var(--fg-3)] inline-flex items-center justify-center">
          {kbd}
        </kbd>
      )}
    </button>
  );
};
