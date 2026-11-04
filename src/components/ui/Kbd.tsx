import React from 'react';

export const Kbd: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  return (
    <kbd
      className={`inline-flex items-center justify-center h-5 min-w-5 px-1 rounded-sm border border-[var(--line-2)] bg-[var(--bg-2)] text-[11px] font-mono text-[var(--fg-3)] select-none ${className}`}
    >
      {children}
    </kbd>
  );
};
