import React, { useRef, useState, useEffect, useCallback } from 'react';
import { feedback } from '../../lib/feedback';

interface LensDialSliderProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (val: number) => void;
  className?: string;
}

export const LensDialSlider: React.FC<LensDialSliderProps> = ({
  value,
  min = 1,
  max = 40,
  onChange,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const startXRef = useRef<number>(0);
  const startValRef = useRef<number>(value);
  const lastValRef = useRef<number>(value);

  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Synchronize internal ref with external value
  useEffect(() => {
    lastValRef.current = value;
  }, [value]);

  const stepWidth = 14; // pixels per unit tick

  const handlePointerDown = (clientX: number) => {
    isDraggingRef.current = true;
    setIsDragging(true);
    startXRef.current = clientX;
    startValRef.current = lastValRef.current;
  };

  const handlePointerMove = useCallback((clientX: number) => {
    if (!isDraggingRef.current) return;
    const deltaX = startXRef.current - clientX;
    const rawVal = startValRef.current + deltaX / stepWidth;
    const clamped = Math.round(Math.min(max, Math.max(min, rawVal)));

    if (clamped !== lastValRef.current) {
      lastValRef.current = clamped;
      feedback('tick');
      onChange(clamped);
    }
  }, [min, max, onChange, stepWidth]);

  const handlePointerUp = useCallback(() => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      setIsDragging(false);
    }
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => handlePointerMove(e.clientX);
    const onUp = () => handlePointerUp();
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [handlePointerMove, handlePointerUp]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 || e.deltaX > 0 ? 1 : -1;
    const nextVal = Math.min(max, Math.max(min, value + delta));
    if (nextVal !== value) {
      feedback('tick');
      onChange(nextVal);
    }
  };

  // Generate ticks around current value for 3D cylindrical lens effect
  const visibleRange = 22; // ticks to render on each side
  const ticks: Array<{ val: number; dist: number }> = [];
  for (let i = -visibleRange; i <= visibleRange; i++) {
    const tickVal = value + i;
    if (tickVal >= min && tickVal <= max) {
      ticks.push({ val: tickVal, dist: i });
    }
  }

  return (
    <div className={`flex flex-col items-center select-none w-full ${className}`}>
      
      {/* 3D Cylindrical Lens Barrel Stage */}
      <div
        ref={containerRef}
        onMouseDown={(e) => handlePointerDown(e.clientX)}
        onTouchStart={(e) => {
          if (e.touches[0]) handlePointerDown(e.touches[0].clientX);
        }}
        onTouchMove={(e) => {
          if (e.touches[0]) handlePointerMove(e.touches[0].clientX);
        }}
        onTouchEnd={handlePointerUp}
        onWheel={handleWheel}
        className={`relative w-full h-24 overflow-hidden rounded-xl bg-black/60 [body.theme-mineral_&]:bg-neutral-100/90 border border-[var(--line-2)] flex items-center justify-center cursor-grab active:cursor-grabbing backdrop-blur-md shadow-inner transition-shadow ${
          isDragging ? 'shadow-[inset_0_2px_12px_rgba(0,0,0,0.5)]' : ''
        }`}
        style={{
          perspective: '600px',
          maskImage: 'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)',
        }}
      >
        {/* Center Optical Crosshair / Reticle */}
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 pointer-events-none z-20 flex flex-col items-center justify-between py-1.5">
          {/* Top Reticle Pointer */}
          <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-[var(--ok)] drop-shadow-[0_0_6px_var(--ok)]" />
          
          {/* Central Active Hairline */}
          <div className="w-[2px] h-10 bg-[var(--fg-1)] rounded-full shadow-[0_0_8px_rgba(255,255,255,0.7)] [body.theme-mineral_&]:shadow-[0_0_6px_rgba(0,0,0,0.4)]" />
          
          {/* Bottom Reticle Pointer */}
          <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] border-b-[var(--ok)] drop-shadow-[0_0_6px_var(--ok)]" />
        </div>

        {/* 3D Rotating Cylindrical Dial Drum */}
        <div
          className="relative h-full flex items-center justify-center pointer-events-none"
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
          {ticks.map(({ val: tickVal, dist }) => {
            const isMajor = tickVal % 5 === 0 || tickVal === 1 || tickVal === 4;
            const isCenter = dist === 0;

            // Cylindrical trig projection
            const angleRad = (dist * 7 * Math.PI) / 180;
            const radius = 220; // virtual cylinder radius in px
            const xOffset = Math.sin(angleRad) * radius;
            const zOffset = (Math.cos(angleRad) - 1) * radius;
            const rotY = (angleRad * 180) / Math.PI;

            // Optical scale and opacity falloff
            const scale = Math.max(0.45, Math.cos(angleRad));
            const opacity = Math.max(0.08, Math.pow(Math.cos(angleRad), 2.2));

            return (
              <div
                key={tickVal}
                className="absolute flex flex-col items-center pointer-events-auto cursor-pointer"
                onClick={() => {
                  feedback('tick');
                  onChange(tickVal);
                }}
                style={{
                  transform: `translate3d(${xOffset}px, 0, ${zOffset}px) rotateY(${rotY}deg) scale(${scale})`,
                  opacity,
                  transition: isDragging ? 'none' : 'transform 120ms cubic-bezier(0.2, 0.9, 0.4, 1), opacity 120ms',
                }}
              >
                {/* Major Tick Label */}
                {isMajor ? (
                  <span
                    className={`text-[11px] font-mono mb-1 select-none tabular-nums font-semibold transition-colors ${
                      isCenter
                        ? 'text-[var(--fg-1)] scale-110 drop-shadow-sm font-bold'
                        : 'text-[var(--fg-3)]'
                    }`}
                  >
                    {tickVal}
                  </span>
                ) : (
                  <span className="text-[9px] mb-1 opacity-0 select-none">·</span>
                )}

                {/* Ruler Notch */}
                <div
                  className={`rounded-full transition-colors ${
                    isCenter
                      ? 'w-[2px] h-7 bg-[var(--fg-1)]'
                      : isMajor
                      ? 'w-[1.5px] h-5 bg-[var(--fg-2)]'
                      : 'w-[1px] h-3 bg-[var(--line-3)]'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Ambient Lens Glare / Reflections */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-white/[0.04] via-transparent to-black/[0.15]" />
      </div>

      {/* Tactile Drag Hint */}
      <div className="flex items-center justify-between w-full text-[10px] font-mono text-[var(--fg-3)] mt-2 px-1">
        <span>◀ Arraste horizontalmente ou role</span>
        <span className="text-[var(--ok)] font-medium">Giroscópio 3D Ativo</span>
        <span>Escala: 1 a 40 gerações ▶</span>
      </div>

      {/* Preset Quick Jump Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
        {[
          { count: 4, label: '4 (Starter)', offer: 'starter' },
          { count: 8, label: '8 (Recomendado)', offer: 'pro' },
          { count: 20, label: '20 (Pro Builder)', offer: 'pro' },
          { count: 40, label: '40 (Studio Lab)', offer: 'studio' },
        ].map(({ count, label }) => {
          const isSelected = value === count;
          return (
            <button
              key={count}
              type="button"
              onClick={() => {
                feedback('tap');
                onChange(count);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-[var(--fg-1)] text-[var(--bg-0)] font-bold border-transparent shadow-sm scale-105'
                  : 'bg-[var(--bg-1)] text-[var(--fg-2)] border-[var(--line-1)] hover:border-[var(--line-3)] hover:text-[var(--fg-1)]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

    </div>
  );
};

export default LensDialSlider;
