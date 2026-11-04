import React from 'react';

export interface BadgeProps {
  tone?: 'neutral' | 'ok' | 'warn' | 'err' | 'info';
  variant?: 'neutral' | 'ok' | 'warn' | 'err' | 'info';
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  tone,
  variant,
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

  return (
    <span
      className={`inline-flex items-center gap-1.5 h-5 px-1.5 rounded-sm border text-[11px] font-mono leading-none tracking-[0.02em] select-none ${toneClasses} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotClasses}`} />}
      <span>{children}</span>
    </span>
  );
};
