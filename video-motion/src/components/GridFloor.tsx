import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

export const GridFloor: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = (frame * 1.2) % 60;

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        pointerEvents: 'none',
        perspective: '1000px',
      }}
    >
      {/* 3D Wireframe Perspective Plane */}
      <div
        style={{
          position: 'absolute',
          bottom: '-30%',
          left: '-50%',
          width: '200%',
          height: '100%',
          transform: 'rotateX(76deg) translateZ(0)',
          transformOrigin: 'bottom center',
          backgroundImage: `
            linear-gradient(to right, rgba(56, 189, 248, 0.12) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(56, 189, 248, 0.12) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
          backgroundPosition: `0px ${drift}px`,
          maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 85%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 85%)',
        }}
      />

      {/* Horizon Ambient Cyan Glow */}
      <div
        style={{
          position: 'absolute',
          bottom: '22%',
          left: '10%',
          width: '80%',
          height: '180px',
          background: 'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.18) 0%, rgba(0,0,0,0) 70%)',
          filter: 'blur(35px)',
        }}
      />

      {/* Floating Bokeh Dust Motes */}
      {[...Array(18)].map((_, i) => {
        const seedX = (i * 59) % 100;
        const seedY = (i * 73) % 100;
        const speed = 0.4 + (i % 5) * 0.2;
        const yPos = (seedY - frame * speed * 0.3) % 100;
        const opacity = interpolate(
          (frame + i * 20) % 120,
          [0, 60, 120],
          [0.1, 0.45, 0.1]
        );

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${seedX}%`,
              top: `${yPos < 0 ? yPos + 100 : yPos}%`,
              width: i % 3 === 0 ? 5 : 3,
              height: i % 3 === 0 ? 5 : 3,
              borderRadius: '50%',
              backgroundColor: i % 4 === 0 ? '#38bdf8' : '#ffffff',
              opacity,
              filter: 'blur(1px)',
              boxShadow: '0 0 8px rgba(56, 189, 248, 0.6)',
            }}
          />
        );
      })}
    </div>
  );
};
