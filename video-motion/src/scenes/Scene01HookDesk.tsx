import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig, Video, staticFile } from 'remotion';

export const Scene01HookDesk: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Camera push-in
  const scale = interpolate(frame, [0, 300], [0.92, 1.04], {
    extrapolateRight: 'clamp',
  });

  const monitorEntrance = spring({
    frame,
    fps,
    config: { mass: 0.8, stiffness: 180, damping: 15 },
  });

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
        transform: `scale(${scale})`,
        perspective: '1200px',
      }}
    >
      {/* 3D Floating Monitor */}
      <div
        style={{
          width: '880px',
          height: '520px',
          background: 'linear-gradient(145deg, rgba(22, 24, 32, 0.95), rgba(10, 11, 16, 0.98))',
          borderRadius: '24px',
          border: '1.5px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 30px 80px rgba(0, 0, 0, 0.9), 0 0 50px rgba(56, 189, 248, 0.15)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          transform: `rotateX(10deg) translateY(${interpolate(monitorEntrance, [0, 1], [60, 0])}px)`,
          opacity: monitorEntrance,
        }}
      >
        {/* macOS Title Bar */}
        <div
          style={{
            height: '48px',
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 20px',
            gap: '10px',
          }}
        >
          <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#ff5f56' }} />
          <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#ffbd2e' }} />
          <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#27c93f' }} />
          <span
            style={{
              marginLeft: '20px',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '16px',
              color: '#94a3b8',
              letterSpacing: '0.5px',
            }}
          >
            ⚡ Parvus Intelligence · Enterprise Industrial Terminal
          </span>
        </div>

        {/* Terminal Screen Body with Omni 1.2 Flash Video inset */}
        <div
          style={{
            flex: 1,
            padding: '24px 30px',
            fontFamily: "'JetBrains Mono', monospace",
            display: 'flex',
            gap: '24px',
          }}
        >
          <div style={{ flex: 1.2, display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ color: '#38bdf8', fontSize: '20px', fontWeight: 600 }}>
              &gt; parvus-intelligence --mode=industrial
            </div>
            <div style={{ color: '#22c55e', fontSize: '18px' }}>
              ✓ Dual-Engine Ativa: Google Gemini 3.8 + NVIDIA NIM
            </div>
            <div style={{ color: '#f8fafc', fontSize: '18px' }}>
              &gt; Analisando projeto ciberfísico...
            </div>
            <div style={{ color: '#e2e8f0', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: '#f59e0b' }}>⚡</span>
              <span>sintetizando arquitetura de hardware...</span>
              <span style={{ opacity: frame % 30 < 15 ? 1 : 0, color: '#38bdf8' }}>▋</span>
            </div>
          </div>

          {/* Embedded Real Omni 1.2 Flash 3D Render Video */}
          <div
            style={{
              width: '280px',
              height: '380px',
              borderRadius: '16px',
              overflow: 'hidden',
              border: '1.5px solid rgba(56, 189, 248, 0.4)',
              boxShadow: '0 10px 30px rgba(0,0,0,0.8), 0 0 20px rgba(56, 189, 248, 0.3)',
            }}
          >
            <Video
              src={staticFile('ai_assets/ESP32_circuit_board_rendering_39ef1838.mp4')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>
      </div>

      {/* 4 Floating Glass Folders Below Monitor */}
      <div
        style={{
          display: 'flex',
          gap: '20px',
          marginTop: '36px',
          transform: 'rotateX(15deg)',
        }}
      >
        {[
          { name: 'firmware/', desc: 'C++ & ESP32' },
          { name: 'circuits/', desc: 'Pinouts & ASCII' },
          { name: 'simulation/', desc: 'Serial 10-Loop' },
          { name: 'protocols/', desc: 'MQTT & Modbus' },
        ].map((folder, i) => {
          const folderSpring = spring({
            frame: frame - 10 - i * 8,
            fps,
            config: { mass: 0.6, stiffness: 200, damping: 14 },
          });

          return (
            <div
              key={i}
              style={{
                width: '180px',
                padding: '16px',
                background: 'rgba(20, 24, 34, 0.8)',
                backdropFilter: 'blur(20px)',
                borderRadius: '16px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.6)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                transform: `translateY(${interpolate(folderSpring, [0, 1], [40, 0])}px) scale(${folderSpring})`,
                opacity: folderSpring,
              }}
            >
              <div style={{ fontSize: '24px' }}>📁</div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '18px', fontWeight: 700, color: '#38bdf8' }}>
                {folder.name}
              </div>
              <div style={{ fontSize: '14px', color: '#94a3b8' }}>{folder.desc}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
