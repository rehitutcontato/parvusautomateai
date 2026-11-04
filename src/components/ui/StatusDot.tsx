import React from 'react';

export interface StatusDotProps {
  tone?: 'ok' | 'warn' | 'err' | 'info' | 'neutral';
  variant?: 'ok' | 'warn' | 'err' | 'info' | 'neutral';
  live?: boolean;
  className?: string;
}

export const StatusDot: React.FC<StatusDotProps> = ({
  tone,
  variant,
  live = false,
  className = '',
}) => {
  const effectiveTone = tone || variant || 'ok';
  const colorClasses = {
    ok: 'bg-[var(--ok)]',
    warn: 'bg-[var(--warn)]',
    err: 'bg-[var(--err)]',
    info: 'bg-[var(--info)]',
    neutral: 'bg-[var(--fg-4)]',
  }[effectiveTone];

  return (
    <span
      className={`inline-block w-2 h-2 rounded-full shrink-0 ${colorClasses} ${
        live ? 'animate-pulse' : ''
      } ${className}`}
      aria-hidden="true"
    />
  );
};
