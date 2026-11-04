import React from 'react';

export interface BadgeProps {
  tone?: 'neutral' | 'ok' | 'warn' | 'err' | 'info';
  variant?: 'neutral' | 'ok' | 'warn' | 'err' | 'info';
  size?: 'sm' | 'md' | 'lg' | string;
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  tone,
  variant,
  size = 'md',
  dot = false,
  className = '',
  children,
}) => {
  const effectiveTone = tone || variant || 'neutral';
  const toneClasses = {
    neutral: 'bg-[var(--bg-2)] text-[var(--fg-2)] border-[var(--line-1)]',
    ok: 'bg-[var(--ok-bg)] text-[var(--ok)] border-[var(--ok-line)]',
    warn: 'bg-[var(--warn-bg)] text-[var(--warn)] border-[var(--warn-line)]',
    err: 'bg-[var(--err-bg)] text-[var(--err)] border-[var(--err-line)]',
    info: 'bg-[var(--info-bg)] text-[var(--info)] border-[var(--info-line)]',
  }[effectiveTone];

  const dotClasses = {
    neutral: 'bg-[var(--fg-3)]',
    ok: 'bg-[var(--ok)]',
    warn: 'bg-[var(--warn)]',
    err: 'bg-[var(--err)]',
    info: 'bg-[var(--info)]',
  }[effectiveTone];

  const sizeClasses = size === 'sm' ? 'h-4.5 px-1.5 text-[11px]' : size === 'lg' ? 'h-6 px-2 text-[12px]' : 'h-5 px-1.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm border font-mono leading-none tracking-[0.02em] select-none ${sizeClasses} ${toneClasses} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotClasses}`} />}
      <span>{children}</span>
    </span>
  );
};
