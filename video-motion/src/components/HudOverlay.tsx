import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { PALETTE, TOTAL_DURATION_IN_FRAMES } from '../types';

interface HudOverlayProps {
  currentScene: number; // 1 to 7
  sceneTitle: string;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({ currentScene, sceneTitle }) => {
  const frame = useCurrentFrame();

  const seconds = Math.floor(frame / 60);
  const subSeconds = Math.floor(((frame % 60) / 60) * 100);
  const timecode = `00:${String(seconds).padStart(2, '0')}:${String(subSeconds).padStart(2, '0')}`;
  const progressPercent = Math.min(100, (frame / TOTAL_DURATION_IN_FRAMES) * 100);

  // Blinking green status LED
  const blink = (frame % 30) < 18 ? 1 : 0.3;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '32px 48px',
        fontFamily: "'JetBrains Mono', monospace",
        color: PALETTE.textSecondary,
      }}
    >
      {/* TOP TELEMETRY BAR */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          paddingBottom: '14px',
          backdropFilter: 'blur(12px)',
          background: 'rgba(5, 5, 5, 0.4)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {/* LED indicator */}
          <div
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              backgroundColor: PALETTE.emerald,
              boxShadow: `0 0 10px ${PALETTE.emerald}`,
              opacity: blink,
            }}
          />
          <span style={{ fontSize: 13, letterSpacing: 2, color: PALETTE.textPrimary, fontWeight: 700 }}>
            PARVUS INTELLIGENCE
          </span>
          <span style={{ fontSize: 11, color: PALETTE.cyan, letterSpacing: 1.5 }}>
            // IIoT SYNTHESIS ENGINE
          </span>
        </div>

        {/* Center Live Scene Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 11, color: PALETTE.textMuted }}>SCENE:</span>
          <span style={{ fontSize: 12, color: PALETTE.amber, fontWeight: 700, letterSpacing: 1 }}>
            [0{currentScene}/07] {sceneTitle.toUpperCase()}
          </span>
        </div>

        {/* Right Timecode & FPS */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <span style={{ fontSize: 11, color: PALETTE.textMuted }}>
            FRAME: <strong style={{ color: PALETTE.textPrimary }}>{frame}</strong> / {TOTAL_DURATION_IN_FRAMES}
          </span>
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: 4,
              padding: '3px 10px',
              color: PALETTE.cyan,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 1,
            }}
          >
            {timecode}
          </div>
        </div>
      </div>

      {/* BOTTOM TELEMETRY BAR */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          paddingTop: '14px',
          backdropFilter: 'blur(12px)',
          background: 'rgba(5, 5, 5, 0.4)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 11 }}>
          <span style={{ color: PALETTE.emerald }}>● MODBUS RTU: DETERMINISTIC</span>
          <span style={{ color: PALETTE.textMuted }}>|</span>
          <span style={{ color: PALETTE.cyan }}>DUAL-CORE FAILOVER: ACTIVE</span>
          <span style={{ color: PALETTE.textMuted }}>|</span>
          <span style={{ color: PALETTE.amber }}>PIN VALIDATION: LOCKED</span>
        </div>

        {/* Global Progress Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: 280 }}>
          <div
            style={{
              flex: 1,
              height: 4,
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: 2,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progressPercent}%`,
                height: '100%',
                background: `linear-gradient(90deg, ${PALETTE.cyan}, ${PALETTE.emerald})`,
                boxShadow: `0 0 8px ${PALETTE.cyan}`,
              }}
            />
          </div>
          <span style={{ fontSize: 10, color: PALETTE.textSecondary, width: 34 }}>
            {Math.floor(progressPercent)}%
          </span>
        </div>
      </div>
    </div>
  );
};
