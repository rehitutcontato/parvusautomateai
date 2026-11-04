import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PALETTE } from '../types';

interface TitaniumCardProps {
  children: React.ReactNode;
  width?: number | string;
  height?: number | string;
  accentColor?: keyof typeof PALETTE;
  delay?: number;
  style?: React.CSSProperties;
  className?: string;
  glow?: boolean;
}

export const TitaniumCard: React.FC<TitaniumCardProps> = ({
  children,
  width,
  height,
  accentColor = 'cyan',
  delay = 0,
  style,
  glow = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Snappy magnetic spring easing
  const springProgress = spring({
    frame: frame - delay,
    fps,
    config: {
      damping: 14,
      mass: 0.75,
      stiffness: 130,
    },
  });

  const opacity = interpolate(springProgress, [0, 0.4, 1], [0, 0.85, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const scale = interpolate(springProgress, [0, 1], [0.92, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const translateY = interpolate(springProgress, [0, 1], [30, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const accentHex = PALETTE[accentColor] || PALETTE.cyan;

  return (
    <div
      style={{
        width: width ?? 'auto',
        height: height ?? 'auto',
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        background:
          'linear-gradient(135deg, rgba(18, 18, 22, 0.85) 0%, rgba(8, 8, 10, 0.95) 100%)',
        backdropFilter: 'blur(24px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: 14,
        boxShadow: glow
          ? `0 20px 40px rgba(0, 0, 0, 0.7), 0 0 24px -4px ${accentHex}40, inset 0 1px 0 rgba(255, 255, 255, 0.2)`
          : '0 20px 40px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
        position: 'relative',
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* Specular corner highlight */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 80,
          height: 80,
          background: `radial-gradient(circle at 0% 0%, ${accentHex}33 0%, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Top Brushed Titanium Bevel */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          background: `linear-gradient(90deg, transparent 0%, ${accentHex} 50%, transparent 100%)`,
          opacity: 0.65,
        }}
      />

      {children}
    </div>
  );
};
