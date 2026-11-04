import React from 'react';

export interface CardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode;
  meta?: React.ReactNode;
  action?: React.ReactNode;
  padding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  title,
  meta,
  action,
  padding = true,
  children,
  className = '',
  ...props
}) => {
  const hasHeader = title || meta || action;

  return (
    <div
      className={`bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg overflow-hidden ${className}`}
      {...props}
    >
      {hasHeader && (
        <div className="h-11 px-4 border-b border-[var(--line-1)] flex items-center justify-between gap-3 bg-[var(--bg-1)]">
          <div className="flex items-center gap-2 min-w-0">
            {typeof title === 'string' ? (
              <h3 className="text-[13px] font-medium text-[var(--fg-1)] truncate">{title}</h3>
            ) : (
              title
            )}
            {meta && <span className="text-[12px] text-[var(--fg-3)]">{meta}</span>}
          </div>
          {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
        </div>
      )}
      <div className={padding ? 'p-4 sm:p-5' : ''}>{children}</div>
    </div>
  );
};
