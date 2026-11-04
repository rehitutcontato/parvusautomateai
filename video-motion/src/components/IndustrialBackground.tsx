import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { PALETTE } from '../types';

export const IndustrialBackground: React.FC = () => {
  const frame = useCurrentFrame();

  // Slow mechanical drift
  const gridOffsetY = (frame * 0.4) % 60;
  const laserY = interpolate(frame % 180, [0, 180], [0, 1080]);
  const laserOpacity = interpolate(
    frame % 180,
    [0, 20, 160, 180],
    [0, 0.4, 0.4, 0]
  );

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: PALETTE.abyssBlack,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      {/* Radial Depth Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 45%, rgba(0, 240, 255, 0.035) 0%, rgba(10, 10, 10, 0.7) 60%, #050505 100%)',
          zIndex: 1,
        }}
      />

      {/* Titanium Grid Pattern */}
      <svg
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.15,
          zIndex: 2,
        }}
      >
        <defs>
          <pattern
            id="industrial-grid"
            width="60"
            height="60"
            patternUnits="userSpaceOnUse"
            y={gridOffsetY}
          >
            <path
              d="M 60 0 L 0 0 0 60"
              fill="none"
              stroke="rgba(255, 255, 255, 0.25)"
              strokeWidth="0.8"
            />
            <circle cx="0" cy="0" r="1.5" fill={PALETTE.cyan} opacity="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#industrial-grid)" />
      </svg>

      {/* Cyber Scanning Laser Line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: laserY,
          height: '2px',
          background: `linear-gradient(90deg, transparent 0%, ${PALETTE.cyan} 50%, transparent 100%)`,
          boxShadow: `0 0 16px 2px ${PALETTE.cyan}`,
          opacity: laserOpacity,
          zIndex: 3,
        }}
      />

      {/* Technical Coordinate Corner Markers */}
      <div
        style={{
          position: 'absolute',
          top: 60,
          left: 60,
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 11,
          color: 'rgba(255,255,255,0.25)',
          letterSpacing: 2,
          zIndex: 4,
        }}
      >
        + 0x7F // LAT: -23.5505 // MODBUS 9600 BAUD // BUS ACTIVE
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 60,
          right: 60,
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 11,
          color: 'rgba(255,255,255,0.25)',
          letterSpacing: 2,
          zIndex: 4,
        }}
      >
        PARVUS INDUSTRIAL LAB // SYSTEM CLK: 60FPS // NO-HALT
      </div>
    </div>
  );
};
