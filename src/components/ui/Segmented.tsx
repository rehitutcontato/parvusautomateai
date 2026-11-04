import React from 'react';
import { feedback } from '../../lib/feedback';

export interface SegmentedOption<T extends string = string> {
  id?: T;
  value?: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
}

export interface SegmentedProps<T extends string = string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  className?: string;
}

export function Segmented<T extends string = string>({
  options,
  value,
  onChange,
  size = 'md',
  className = '',
}: SegmentedProps<T>) {
  const handleSelect = (id: T) => {
    if (id !== value) {
      feedback('tick');
      onChange(id);
    }
  };

  const itemHeight = size === 'sm' ? 'h-6 text-[12px] px-2' : 'h-7 text-[13px] px-3';

  return (
    <div
      role="radiogroup"
      className={`inline-flex items-center bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-0.5 select-none ${className}`}
    >
      {options.map((opt) => {
        const optId = (opt.id ?? opt.value) as T;
        const isActive = optId === value;
        return (
          <button
            key={optId}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => handleSelect(optId)}
            className={`inline-flex items-center justify-center gap-1.5 font-medium rounded-[5px] pressable cursor-pointer transition-colors duration-150 ${itemHeight} ${
              isActive
                ? 'bg-[var(--bg-3)] text-[var(--fg-1)] shadow-xs'
                : 'text-[var(--fg-3)] hover:text-[var(--fg-1)]'
            }`}
          >
            {opt.icon && <span className="shrink-0 [&>svg]:w-3.5 [&>svg]:h-3.5">{opt.icon}</span>}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
