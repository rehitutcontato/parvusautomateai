import React from 'react';
import { ParvusLogo } from '../common/ParvusLogo';

export interface EmptyStateProps {
  title: string;
  body: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  body,
  action,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 border border-dashed border-[var(--line-1)] rounded-lg bg-[var(--bg-0)]/50 ${className}`}
    >
      <ParvusLogo variant="glyph" size={32} className="text-[var(--fg-4)] mb-4" />
      <h4 className="text-[14px] font-semibold text-[var(--fg-1)] mb-1">{title}</h4>
      <p className="text-[13px] text-[var(--fg-3)] max-w-sm mb-5 leading-relaxed">{body}</p>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  );
};
