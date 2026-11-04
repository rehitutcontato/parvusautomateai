import React from 'react';
import { feedback } from '../../lib/feedback';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
}

export const IconButton: React.FC<IconButtonProps> = ({
  label,
  size = 'md',
  active = false,
  children,
  className = '',
  onClick,
  disabled,
  ...props
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    feedback('tap');
    onClick?.(e);
  };

  const sizeClasses = {
    sm: 'w-7 h-7 min-w-[28px] min-h-[28px]',
    md: 'w-8 h-8 min-w-[32px] min-h-[32px]',
    lg: 'w-10 h-10 min-w-[40px] min-h-[40px]',
  }[size];

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={handleClick}
      className={`inline-flex items-center justify-center rounded-md pressable cursor-pointer text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)] disabled:opacity-40 disabled:pointer-events-none ${
        active ? 'bg-[var(--bg-3)] text-[var(--fg-1)]' : ''
      } ${sizeClasses} [&>svg]:w-4 [&>svg]:h-4 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
