import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { feedback } from '../../lib/feedback';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  count?: string | number;
}

export interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
  layoutId?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  items,
  value,
  onChange,
  className = '',
  layoutId = 'tab-indicator',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleSelect = (id: string) => {
    if (id !== value) {
      feedback('tick');
      onChange(id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nextIndex = (index + 1) % items.length;
      handleSelect(items[nextIndex].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevIndex = (index - 1 + items.length) % items.length;
      handleSelect(items[prevIndex].id);
    }
  };

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label="Tabs"
      className={`relative flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-[var(--line-1)] h-10 ${className}`}
    >
      {items.map((item, idx) => {
        const isActive = item.id === value;
        return (
          <button
            key={item.id}
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => handleSelect(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`relative flex items-center gap-1.5 px-3 h-full text-[13px] font-medium whitespace-nowrap pressable cursor-pointer outline-none select-none transition-colors duration-150 ${
              isActive ? 'text-[var(--fg-1)]' : 'text-[var(--fg-3)] hover:text-[var(--fg-2)]'
            }`}
          >
            {item.icon && <span className="shrink-0 [&>svg]:w-3.5 [&>svg]:h-3.5">{item.icon}</span>}
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span className="ml-1 text-[11px] font-mono px-1 py-0.2 rounded-sm bg-[var(--bg-2)] text-[var(--fg-3)]">
                {item.count}
              </span>
            )}
            {isActive && (
              <motion.div
                layoutId={layoutId}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--fg-1)]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
