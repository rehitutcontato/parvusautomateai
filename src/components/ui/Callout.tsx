import React from 'react';
import { AlertTriangle, AlertCircle, Info, CheckCircle2 } from 'lucide-react';

export interface CalloutProps {
  tone?: 'warn' | 'err' | 'info' | 'ok';
  title?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const Callout: React.FC<CalloutProps> = ({
  tone = 'info',
  title,
  children,
  className = '',
}) => {
  const config = {
    warn: {
      bar: 'bg-[var(--warn)]',
      iconColor: 'text-[var(--warn)]',
      icon: AlertTriangle,
    },
    err: {
      bar: 'bg-[var(--err)]',
      iconColor: 'text-[var(--err)]',
      icon: AlertCircle,
    },
    info: {
      bar: 'bg-[var(--info)]',
      iconColor: 'text-[var(--info)]',
      icon: Info,
    },
    ok: {
      bar: 'bg-[var(--ok)]',
      iconColor: 'text-[var(--ok)]',
      icon: CheckCircle2,
    },
  }[tone];

  const Icon = config.icon;

  return (
    <div
      className={`relative bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg p-3.5 sm:p-4 pl-4 flex gap-3 overflow-hidden ${className}`}
      role="alert"
    >
      <div className={`absolute left-0 top-0 bottom-0 w-[3px] ${config.bar}`} />
      <Icon size={16} className={`shrink-0 mt-0.5 ${config.iconColor}`} />
      <div className="min-w-0 flex-1 text-[13px] leading-relaxed">
        {title && <div className="font-medium text-[var(--fg-1)] mb-1">{title}</div>}
        <div className="text-[var(--fg-2)]">{children}</div>
      </div>
    </div>
  );
};
