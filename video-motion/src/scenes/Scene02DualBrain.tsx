import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const Scene02DualBrain: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - 300;

  // Spring entrance for chips
  const dockSpring = spring({
    frame: localFrame,
    fps,
    config: { mass: 0.9, stiffness: 160, damping: 16 },
  });

  // Counter acceleration
  const modulesCount = Math.floor(interpolate(localFrame, [30, 240], [0, 54], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  }));

  const speedMs = Math.floor(interpolate(localFrame, [30, 240], [840, 42], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  }));

  return (
    <div
      style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        perspective: '1200px',
      }}
    >
      {/* Main Glassmorphic Platform */}
      <div
        style={{
          width: '920px',
          padding: '40px',
          background: 'rgba(15, 18, 26, 0.88)',
          backdropFilter: 'blur(30px)',
          borderRadius: '28px',
          border: '1.5px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 30px 80px rgba(0, 0, 0, 0.8), 0 0 60px rgba(56, 189, 248, 0.12)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '30px',
          transform: `rotateX(6deg) translateY(${interpolate(dockSpring, [0, 1], [80, 0])}px)`,
          opacity: dockSpring,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '16px', letterSpacing: '3px', textTransform: 'uppercase', color: '#38bdf8', fontWeight: 700 }}>
            ARQUITETURA COGNITIVA HÍBRIDA
          </div>
          <div style={{ fontSize: '38px', fontWeight: 800, color: '#ffffff', marginTop: '6px' }}>
            Parvus Intelligence Dual-Brain
          </div>
        </div>

        {/* Dual Chips Docking */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '30px',
            width: '100%',
          }}
        >
          {/* Chip 1: Google Gemini 3.8 */}
          <div
            style={{
              flex: 1,
              padding: '28px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, rgba(66, 133, 244, 0.15), rgba(234, 67, 53, 0.1))',
              border: '1.5px solid rgba(66, 133, 244, 0.4)',
              boxShadow: '0 10px 30px rgba(66, 133, 244, 0.2)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              transform: `translateX(${interpolate(dockSpring, [0, 1], [-80, 0])}px)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '28px' }}>✨</span>
              <span style={{ fontSize: '13px', background: 'rgba(66,133,244,0.3)', color: '#93c5fd', padding: '4px 10px', borderRadius: '12px', fontWeight: 600 }}>
                CLOUD REASONING
              </span>
            </div>
            <div style={{ fontSize: '26px', fontWeight: 800, color: '#ffffff' }}>Google Gemini 3.8</div>
            <div style={{ fontSize: '15px', color: '#94a3b8' }}>Modelagem de sistemas complexos & síntese dedutiva</div>
          </div>

          {/* Electromagnetic Docking Node in Center */}
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              backgroundColor: '#0f172a',
              border: '2px solid #38bdf8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '22px',
              boxShadow: '0 0 25px rgba(56, 189, 248, 0.7)',
            }}
          >
            ⚡
          </div>

          {/* Chip 2: NVIDIA NIM */}
          <div
            style={{
              flex: 1,
              padding: '28px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(5, 150, 105, 0.1))',
              border: '1.5px solid rgba(16, 185, 129, 0.4)',
              boxShadow: '0 10px 30px rgba(16, 185, 129, 0.2)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              transform: `translateX(${interpolate(dockSpring, [0, 1], [80, 0])}px)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '28px' }}>🟢</span>
              <span style={{ fontSize: '13px', background: 'rgba(16,185,129,0.3)', color: '#6ee7b7', padding: '4px 10px', borderRadius: '12px', fontWeight: 600 }}>
                HIGH THROUGHPUT
              </span>
            </div>
            <div style={{ fontSize: '26px', fontWeight: 800, color: '#ffffff' }}>NVIDIA NIM</div>
            <div style={{ fontSize: '15px', color: '#94a3b8' }}>Nemotron 70B & DeepSeek R1 industrial pipeline</div>
          </div>
        </div>

        {/* Live Counters */}
        <div
          style={{
            display: 'flex',
            width: '100%',
            gap: '20px',
            marginTop: '10px',
          }}
        >
          <div style={{ flex: 1, padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '42px', fontWeight: 900, color: '#38bdf8', fontFamily: "'JetBrains Mono', monospace" }}>
              +{modulesCount}
            </div>
            <div style={{ fontSize: '14px', color: '#94a3b8', marginTop: '4px' }}>Módulos IoT Catalogados</div>
          </div>
          <div style={{ flex: 1, padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '42px', fontWeight: 900, color: '#10b981', fontFamily: "'JetBrains Mono', monospace" }}>
              {speedMs}ms
            </div>
            <div style={{ fontSize: '14px', color: '#94a3b8', marginTop: '4px' }}>Latência de Síntese</div>
          </div>
          <div style={{ flex: 1, padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '42px', fontWeight: 900, color: '#f59e0b', fontFamily: "'JetBrains Mono', monospace" }}>
              100%
            </div>
            <div style={{ fontSize: '14px', color: '#94a3b8', marginTop: '4px' }}>C++ Compilável Nativo</div>
          </div>
        </div>
      </div>
    </div>
  );
};
