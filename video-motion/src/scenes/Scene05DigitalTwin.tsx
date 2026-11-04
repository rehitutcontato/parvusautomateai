import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PALETTE } from '../types';
import { TitaniumCard } from '../components/TitaniumCard';

export const Scene05DigitalTwin: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Emerald Safety Lock slam animation (at frame 40)
  const lockSpring = spring({
    frame: frame - 30,
    fps,
    config: { damping: 10, mass: 1.2, stiffness: 180 },
  });
  const lockTranslateY = interpolate(lockSpring, [0, 1], [-220, 0]);
  const lockOpacity = interpolate(lockSpring, [0, 0.4, 1], [0, 0.9, 1]);

  // Live telemetry waveforms based on frame
  const sinePhase = (frame * 0.15) % (Math.PI * 2);

  // Generate dynamic SVG path for sine wave
  const wavePoints = Array.from({ length: 40 }).map((_, i) => {
    const x = (i / 39) * 360;
    const y = 50 + Math.sin(sinePhase + i * 0.3) * 28 + Math.cos(i * 0.5) * 6;
    return `${x},${y}`;
  });
  const wavePath = `M ${wavePoints.join(' L ')}`;

  // Vibration FFT bars
  const fftBars = [24, 45, 78, 92, 60, 35, 82, 40, 20, 15, 68, 50, 30];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 60px',
        color: PALETTE.textPrimary,
      }}
    >
      {/* Top HUD Badge */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '6px 18px',
          borderRadius: 6,
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.4)',
          color: PALETTE.emerald,
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: 1.5,
          marginBottom: 20,
          boxShadow: '0 0 20px rgba(16, 185, 129, 0.25)',
        }}
      >
        <span>🛡 [SAFETY CONTRACT: ENSURE_INDUSTRIAL_BOM() == 100% VALID | TAXA MODBUS: 9600 BAUD]</span>
      </div>

      {/* Main Headline */}
      <div style={{ textAlign: 'center', maxWidth: 1150, marginBottom: 30 }}>
        <h1
          style={{
            fontSize: 48,
            fontWeight: 800,
            letterSpacing: -1,
            lineHeight: 1.15,
            margin: '0 0 16px 0',
            background: 'linear-gradient(180deg, #FFFFFF 0%, #A1A1AA 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Gêmeo Digital de Fábrica. Zero Alucinação de Hardware.
        </h1>
        <p
          style={{
            fontSize: 20,
            color: PALETTE.textSecondary,
            maxWidth: 950,
            margin: '0 auto',
            lineHeight: 1.5,
          }}
        >
          O contrato ciberfísico valida taxas de amostragem, níveis de tensão e pinagens antes de você tocar na fiação real.
        </p>
      </div>

      {/* SCADA Dashboard Container with Emerald Lock Stamp */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 1350,
        }}
      >
        {/* Emerald Metallic Safety Lock Banner */}
        <div
          style={{
            position: 'absolute',
            top: -24,
            left: '50%',
            transform: `translateX(-50%) translateY(${lockTranslateY}px)`,
            opacity: lockOpacity,
            zIndex: 50,
            background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
            border: '2px solid #34D399',
            borderRadius: 10,
            padding: '12px 36px',
            boxShadow: '0 15px 35px rgba(0, 0, 0, 0.7), 0 0 30px rgba(16, 185, 129, 0.6)',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            color: '#FFFFFF',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: 2,
          }}
        >
          <span style={{ fontSize: 22 }}>🔒</span>
          <span>CONTRATO CIBERFÍSICO: 100% VALIDADO // ZERO ALUCINAÇÃO</span>
        </div>

        {/* SCADA Telemetry Screen */}
        <TitaniumCard
          accentColor="emerald"
          glow={frame > 40}
          style={{
            padding: '36px 40px',
            border: '1px solid rgba(16, 185, 129, 0.4)',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 28,
            }}
          >
            {/* Widget 1: Corrente Trifásica SCT-013 */}
            <div
              style={{
                background: 'rgba(0, 0, 0, 0.5)',
                padding: '20px',
                borderRadius: 10,
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: 11,
                  color: PALETTE.cyan,
                  marginBottom: 12,
                }}
              >
                <span>ONDA SENOIDAL // SCT-013</span>
                <span>42.8 A</span>
              </div>
              <svg width="100%" height="100" viewBox="0 0 360 100" fill="none">
                <path d={wavePath} stroke={PALETTE.cyan} strokeWidth="2.5" fill="none" />
              </svg>
            </div>

            {/* Widget 2: Curva Térmica Mancal PT100 */}
            <div
              style={{
                background: 'rgba(0, 0, 0, 0.5)',
                padding: '20px',
                borderRadius: 10,
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: 11,
                  color: PALETTE.amber,
                  marginBottom: 12,
                }}
              >
                <span>CURVA TÉRMICA // PT100</span>
                <span>64.2 °C (ESTÁVEL)</span>
              </div>
              <svg width="100%" height="100" viewBox="0 0 360 100" fill="none">
                <path
                  d="M 10 80 Q 90 70, 180 50 T 350 40"
                  stroke={PALETTE.amber}
                  strokeWidth="2.5"
                  fill="none"
                />
                <circle cx="350" cy="40" r="4" fill={PALETTE.amber} />
              </svg>
            </div>

            {/* Widget 3: Espectro de Vibração FFT */}
            <div
              style={{
                background: 'rgba(0, 0, 0, 0.5)',
                padding: '20px',
                borderRadius: 10,
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: 11,
                  color: PALETTE.emerald,
                  marginBottom: 12,
                }}
              >
                <span>ESPECTRO FFT VIBRAÇÃO</span>
                <span>0.82 mm/s RMS</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: 8,
                  height: 90,
                  paddingTop: 10,
                }}
              >
                {fftBars.map((h, i) => {
                  const animatedH = Math.min(100, Math.max(10, h + Math.sin(frame * 0.2 + i) * 15));
                  return (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: `${animatedH}%`,
                        background: `linear-gradient(180deg, ${PALETTE.emerald} 0%, rgba(16, 185, 129, 0.2) 100%)`,
                        borderRadius: 3,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </TitaniumCard>
      </div>
    </div>
  );
};
