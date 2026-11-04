import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PALETTE } from '../types';
import { TitaniumCard } from '../components/TitaniumCard';

export const Scene01Abyss: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance spring for texts
  const titleSpring = spring({ frame: frame - 15, fps, config: { damping: 14 } });
  const titleOpacity = interpolate(titleSpring, [0, 1], [0, 1]);
  const titleY = interpolate(titleSpring, [0, 1], [25, 0]);

  // Metallic laser sweep across motor
  const sweepX = interpolate(frame, [0, 120], [-200, 800], { extrapolateRight: 'clamp' });

  // Gear rotation (rotates, then abruptly stalls at frame 140)
  const gearAngle = frame < 140 ? frame * 2.5 : 140 * 2.5;

  // Thermal heat pulses from motor after stall
  const thermalPulse =
    frame > 140
      ? (Math.sin((frame - 140) * 0.18) + 1) * 0.5
      : 0;

  // Shatter / micro-droplets dispersion after frame 360
  const shatterProgress = spring({
    frame: frame - 380,
    fps,
    config: { damping: 12, mass: 0.5, stiffness: 100 },
  });

  // Financial loss graph rising rapidly
  const graphProgress = interpolate(frame, [80, 360], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const disconnectedBlocks = [
    { title: 'Integrador Industrial', cost: 'R$ 80.000,00' },
    { title: 'Programador CLP', cost: 'Lead time: 90 dias' },
    { title: 'Engenheiro de Hardware', cost: 'Silos desconexos' },
    { title: 'Arquiteto de Nuvem', cost: 'Vendor Lock-in' },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 80px',
        color: PALETTE.textPrimary,
      }}
    >
      {/* Laser sweep beam */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: sweepX,
          width: 120,
          background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.08), transparent)',
          transform: 'skewX(-20deg)',
          pointerEvents: 'none',
        }}
      />

      {/* Main Headline & Subheadline */}
      <div
        style={{
          textAlign: 'center',
          maxWidth: 1100,
          marginBottom: 40,
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
        }}
      >
        {/* HUD Warning Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '6px 16px',
            borderRadius: 6,
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: PALETTE.crimson,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: 1.5,
            marginBottom: 20,
            boxShadow: '0 0 16px rgba(239, 68, 68, 0.2)',
          }}
        >
          <span>⚠ [PARADA NÃO PLANEJADA: R$ 45.000/HORA | CICLO TRADICIONAL: 90 DIAS]</span>
        </div>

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
          A indústria acelerou. O chão de fábrica ainda depende de processos lentos.
        </h1>

        <p
          style={{
            fontSize: 20,
            color: PALETTE.textSecondary,
            maxWidth: 900,
            margin: '0 auto',
            lineHeight: 1.5,
          }}
        >
          Integradores cobrando até <strong style={{ color: PALETTE.amber }}>R$ 80.000</strong>. Três meses
          para implementar um monitoramento básico. Máquinas paradas custando fortunas.
        </p>
      </div>

      {/* Center Stage: Motor 3D & 4 Disconnected Silos */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 60,
          width: '100%',
          maxWidth: 1400,
        }}
      >
        {/* 4 Disconnected Blocks */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 20,
            flex: 1,
          }}
        >
          {disconnectedBlocks.map((block, idx) => {
            const blockSpring = spring({
              frame: frame - (30 + idx * 15),
              fps,
              config: { damping: 14 },
            });
            const blockY = interpolate(blockSpring, [0, 1], [30, 0]);
            const blockOpacity = interpolate(blockSpring, [0, 1], [0, 1]);

            // Shatter dispersion
            const scatterX = (idx % 2 === 0 ? -1 : 1) * shatterProgress * 80;
            const scatterY = (idx < 2 ? -1 : 1) * shatterProgress * 60;

            return (
              <div
                key={idx}
                style={{
                  opacity: blockOpacity,
                  transform: `translate(${scatterX}px, ${blockY + scatterY}px)`,
                }}
              >
                <TitaniumCard
                  accentColor="crimson"
                  style={{
                    padding: '20px 24px',
                    border: '1px solid rgba(239, 68, 68, 0.25)',
                    background: 'rgba(18, 18, 22, 0.85)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 11,
                      color: PALETTE.crimson,
                      letterSpacing: 1,
                      marginBottom: 6,
                    }}
                  >
                    SILO DESCONECTADO 0{idx + 1}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: PALETTE.textPrimary }}>
                    {block.title}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: PALETTE.textSecondary,
                      marginTop: 6,
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                  >
                    {block.cost}
                  </div>
                </TitaniumCard>
              </div>
            );
          })}
        </div>

        {/* Isometric Trifásico Motor (Smoked Glass & Stalled Gears) */}
        <div
          style={{
            width: 360,
            height: 280,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Thermal pulse halo */}
          <div
            style={{
              position: 'absolute',
              width: 280,
              height: 280,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(239, 68, 68, ${thermalPulse * 0.45}) 0%, transparent 70%)`,
              filter: 'blur(20px)',
              pointerEvents: 'none',
            }}
          />

          <svg width="340" height="260" viewBox="0 0 340 260" fill="none">
            {/* Motor Casing in smoked glass */}
            <rect
              x="50"
              y="60"
              width="240"
              height="140"
              rx="12"
              fill="rgba(25, 25, 30, 0.75)"
              stroke="rgba(255, 255, 255, 0.2)"
              strokeWidth="2"
            />
            {/* Cooling Fins */}
            {[-40, -20, 0, 20, 40].map((dx, i) => (
              <line
                key={i}
                x1={170 + dx}
                y1="60"
                x2={170 + dx}
                y2="200"
                stroke="rgba(255, 255, 255, 0.12)"
                strokeWidth="2"
              />
            ))}
            {/* Shaft & Stalling Gear */}
            <circle
              cx="170"
              cy="130"
              r="45"
              fill="rgba(10, 10, 12, 0.9)"
              stroke={frame > 140 ? PALETTE.crimson : PALETTE.amber}
              strokeWidth="3"
            />
            {/* Rotating Gear Teeth */}
            <g transform={`rotate(${gearAngle} 170 130)`}>
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                <rect
                  key={i}
                  x="165"
                  y="78"
                  width="10"
                  height="16"
                  rx="2"
                  fill={frame > 140 ? PALETTE.crimson : PALETTE.amber}
                  transform={`rotate(${angle} 170 130)`}
                />
              ))}
            </g>

            {/* Thermal warning overlay */}
            {frame > 140 && (
              <text
                x="170"
                y="135"
                textAnchor="middle"
                fill={PALETTE.crimson}
                fontFamily="JetBrains Mono, monospace"
                fontSize="12"
                fontWeight="bold"
              >
                OVERHEAT: 98.4°C
              </text>
            )}
          </svg>
        </div>

        {/* Metallic Red Financial Loss Spiking Graph */}
        <div style={{ flex: 0.9 }}>
          <TitaniumCard
            accentColor="crimson"
            style={{
              padding: '24px',
              border: '1px solid rgba(239, 68, 68, 0.35)',
            }}
          >
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 12,
                color: PALETTE.crimson,
                marginBottom: 10,
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <span>CURVA DE PREJUÍZO ACUMULADO</span>
              <span>+{(graphProgress * 450).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            </div>

            {/* Rising Loss Curve SVG */}
            <svg width="100%" height="110" viewBox="0 0 300 110" fill="none">
              <path
                d="M 10 100 Q 120 90, 180 50 T 290 10"
                stroke={PALETTE.crimson}
                strokeWidth="3"
                strokeDasharray="400"
                strokeDashoffset={interpolate(graphProgress, [0, 100], [400, 0])}
                fill="none"
              />
              <circle
                cx={interpolate(graphProgress, [0, 100], [10, 290])}
                cy={interpolate(graphProgress, [0, 100], [100, 10])}
                r="5"
                fill={PALETTE.crimson}
                style={{ filter: 'drop-shadow(0 0 6px #EF4444)' }}
              />
            </svg>
          </TitaniumCard>
        </div>
      </div>
    </div>
  );
};
