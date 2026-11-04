import React from 'react';
import { feedback } from '../../lib/feedback';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
  id?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  label,
  className = '',
  id,
}) => {
  const switchId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  const handleToggle = () => {
    if (disabled) return;
    feedback('toggle');
    onChange(!checked);
  };

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <button
        type="button"
        role="switch"
        id={switchId}
        aria-checked={checked}
        disabled={disabled}
        onClick={handleToggle}
        className={`relative inline-flex h-[18px] w-[32px] shrink-0 cursor-pointer rounded-full transition-colors duration-150 ease-out outline-none disabled:opacity-40 disabled:pointer-events-none ${
          checked ? 'bg-[var(--fg-1)]' : 'bg-[var(--bg-3)]'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-[14px] w-[14px] transform rounded-full bg-[var(--bg-0)] shadow-xs transition duration-150 ${
            checked ? 'translate-x-[15px]' : 'translate-x-[2px]'
          } mt-[2px]`}
          style={{ transitionTimingFunction: 'var(--ease-spring)' }}
        />
      </button>
      {label && (
        <label
          htmlFor={switchId}
          onClick={handleToggle}
          className="text-[13px] text-[var(--fg-2)] cursor-pointer select-none"
        >
          {label}
        </label>
      )}
    </div>
  );
};
