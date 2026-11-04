import React from 'react';

export interface StatProps {
  label: React.ReactNode;
  value: React.ReactNode;
  unit?: string;
  delta?: { value: string | number; isPositive?: boolean };
  spark?: number[];
  className?: string;
}

export const Stat: React.FC<StatProps> = ({
  label,
  value,
  unit,
  delta,
  spark,
  className = '',
}) => {
  // Generate sparkline path if provided
  const sparkSvg = React.useMemo(() => {
    if (!spark || spark.length < 2) return null;
    const min = Math.min(...spark);
    const max = Math.max(...spark);
    const range = max - min || 1;
    const width = 80;
    const height = 24;
    const points = spark.map((val, idx) => {
      const x = (idx / (spark.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return `M ${points.join(' L ')}`;
  }, [spark]);

  return (
    <div className={`flex flex-col gap-1 p-3 select-none ${className}`}>
      <span className="text-[12px] font-medium text-[var(--fg-3)]">{label}</span>
      <div className="flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-1">
          <span className="text-[24px] font-medium tnum text-[var(--fg-1)] leading-none">
            {value}
          </span>
          {unit && <span className="text-[13px] text-[var(--fg-3)]">{unit}</span>}
        </div>
        {sparkSvg && (
          <svg
            viewBox="0 0 80 24"
            className="w-20 h-6 shrink-0 overflow-visible"
            fill="none"
            stroke="var(--viz-2)"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={sparkSvg} />
          </svg>
        )}
      </div>
      {delta && (
        <span
          className={`text-[11px] font-mono ${
            delta.isPositive ? 'text-[var(--ok)]' : 'text-[var(--warn)]'
          }`}
        >
          {delta.value}
        </span>
      )}
    </div>
  );
};
