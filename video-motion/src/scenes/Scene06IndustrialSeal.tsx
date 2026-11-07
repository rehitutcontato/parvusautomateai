import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const Scene06IndustrialSeal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - 1920;

  // Medal drop with heavy gravity & bounce
  const sealDrop = spring({
    frame: localFrame,
    fps,
    config: { mass: 1.4, stiffness: 220, damping: 12 },
  });

  // Micro camera shake at impact (~frame 15)
  const shake = localFrame > 12 && localFrame < 25 ? (localFrame % 2 === 0 ? 4 : -4) : 0;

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
        transform: `translateY(${shake}px)`,
        perspective: '1200px',
      }}
    >
      {/* Background Card */}
      <div
        style={{
          width: '880px',
          padding: '40px',
          background: 'rgba(16, 20, 30, 0.92)',
          backdropFilter: 'blur(30px)',
          borderRadius: '28px',
          border: '1.5px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 30px 80px rgba(0, 0, 0, 0.8)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '24px',
          position: 'relative',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '15px', letterSpacing: '3px', textTransform: 'uppercase', color: '#38bdf8', fontWeight: 700 }}>
            HOMOLOGAÇÃO INDUSTRIAL & CONFIABILIDADE
          </div>
          <div style={{ fontSize: '36px', fontWeight: 800, color: '#ffffff', marginTop: '6px' }}>
            Padrão Ciberfísico Rigoroso
          </div>
        </div>

        {/* System Specs List */}
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-around', marginTop: '10px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: 800, color: '#10b981' }}>ISO / IEC</div>
            <div style={{ fontSize: '13px', color: '#94a3b8' }}>Normas de Telemetria</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: 800, color: '#38bdf8' }}>FreeRTOS</div>
            <div style={{ fontSize: '13px', color: '#94a3b8' }}>Arquitetura em Tempo Real</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: 800, color: '#f59e0b' }}>Zero-Fault</div>
            <div style={{ fontSize: '13px', color: '#94a3b8' }}>Watchdog Hardware Ativo</div>
          </div>
        </div>

        {/* Heavy 3D Metallic Seal Dropping onto the card */}
        <div
          style={{
            position: 'absolute',
            top: '40%',
            right: '80px',
            transform: `translateY(${interpolate(sealDrop, [0, 1], [-400, 0])}px) rotate(${interpolate(sealDrop, [0, 1], [45, 0])}deg) scale(${interpolate(sealDrop, [0, 1], [1.5, 1])})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {/* Ribbon */}
          <div
            style={{
              width: '40px',
              height: '70px',
              background: 'linear-gradient(to bottom, #1e293b, #0f172a)',
              border: '1.5px solid #38bdf8',
              borderBottom: 'none',
              borderRadius: '6px 6px 0 0',
            }}
          />
          {/* Heavy Gold / Bronze Medal */}
          <div
            style={{
              width: '180px',
              height: '180px',
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 35%, #fef08a 0%, #ca8a04 55%, #854d0e 100%)',
              border: '5px solid #fef9c3',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.7), inset 0 2px 6px rgba(255, 255, 255, 0.8), 0 0 30px rgba(234, 179, 8, 0.5)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '16px',
            }}
          >
            <div style={{ fontSize: '28px' }}>⚙️</div>
            <div style={{ fontSize: '13px', fontWeight: 900, color: '#422006', letterSpacing: '1px', marginTop: '4px' }}>
              INDUSTRIAL
            </div>
            <div style={{ fontSize: '11px', fontWeight: 800, color: '#713f12' }}>
              CERTIFIED GRADE
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
