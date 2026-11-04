import React, { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { feedback } from '../../lib/feedback';

export type ToastTone = 'ok' | 'warn' | 'err' | 'info';

export interface ToastProps {
  message: string;
  tone?: ToastTone;
  onClose?: () => void;
  duration?: number;
  className?: string;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  tone = 'ok',
  onClose,
  duration = 4000,
  className = '',
}) => {
  useEffect(() => {
    feedback(tone === 'ok' ? 'success' : tone === 'err' ? 'error' : tone === 'warn' ? 'warn' : 'tap');
    if (!duration || !onClose) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [tone, duration, onClose]);

  const config = {
    ok: { icon: CheckCircle2, iconColor: 'text-[var(--ok)]' },
    warn: { icon: AlertTriangle, iconColor: 'text-[var(--warn)]' },
    err: { icon: AlertCircle, iconColor: 'text-[var(--err)]' },
    info: { icon: Info, iconColor: 'text-[var(--info)]' },
  }[tone];

  const Icon = config.icon;

  return (
    <div
      role="status"
      aria-live={tone === 'err' ? 'assertive' : 'polite'}
      className={`fixed z-50 bottom-20 md:bottom-6 md:right-6 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-[var(--bg-2)] border border-[var(--line-2)] shadow-[var(--shadow-pop)] text-[13px] text-[var(--fg-1)] max-w-[90vw] sm:max-w-md animate-in ${className}`}
    >
      <Icon size={16} className={`shrink-0 ${config.iconColor}`} />
      <span className="flex-1 font-normal leading-snug">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar notificação"
          className="text-[var(--fg-3)] hover:text-[var(--fg-1)] pressable ml-1 cursor-pointer"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
};
