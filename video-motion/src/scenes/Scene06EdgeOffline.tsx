import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PALETTE } from '../types';
import { TitaniumCard } from '../components/TitaniumCard';

export const Scene06EdgeOffline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Inverted gravity suction into cube
  const suctionProgress = spring({
    frame: frame - 10,
    fps,
    config: { damping: 14, stiffness: 110 },
  });

  // Heavy container latch lock at frame 80
  const latchLock = frame > 80;
  const latchSpring = spring({ frame: frame - 80, fps, config: { damping: 12, mass: 1.1 } });

  // Cube 3D rotation
  const cubeRotate = interpolate(frame, [0, 480], [-15, 20]);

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
          background: 'rgba(0, 240, 255, 0.1)',
          border: '1px solid rgba(0, 240, 255, 0.4)',
          color: PALETTE.cyan,
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: 1.5,
          marginBottom: 20,
        }}
      >
        <span>⚡ [EDGE READY: OPERAÇÃO OFFLINE | 51.000+ LINHAS EMBARCADAS | ZERO VENDOR LOCK-IN]</span>
      </div>

      {/* Main Headline */}
      <div style={{ textAlign: 'center', maxWidth: 1150, marginBottom: 35 }}>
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
          Operação em Borda. Sem Dependência de Nuvem Externa.
        </h1>
        <p
          style={{
            fontSize: 20,
            color: PALETTE.textSecondary,
            maxWidth: 960,
            margin: '0 auto',
            lineHeight: 1.5,
          }}
        >
          Baixe o pacote completo com Docker Compose para MQTT Mosquitto local e Dashboard SCADA autônomo.{' '}
          <strong style={{ color: PALETTE.emerald }}>O projeto é 100% seu.</strong>
        </p>
      </div>

      {/* Center Stage: The Titanium Glass Cubic Container (.ZIP) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 50,
          width: '100%',
          maxWidth: 1300,
        }}
      >
        {/* The 3D Titanium Container Cube */}
        <div
          style={{
            width: 380,
            height: 320,
            background:
              'linear-gradient(135deg, rgba(20, 24, 33, 0.95) 0%, rgba(8, 10, 14, 0.98) 100%)',
            borderRadius: 18,
            border: `2px solid ${latchLock ? PALETTE.cyan : 'rgba(255, 255, 255, 0.2)'}`,
            boxShadow: latchLock
              ? `0 30px 60px rgba(0, 0, 0, 0.8), 0 0 40px ${PALETTE.cyan}40`
              : '0 30px 60px rgba(0, 0, 0, 0.8)',
            transform: `perspective(900px) rotateY(${cubeRotate}deg)`,
            padding: 28,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
          }}
        >
          {/* Latch Clamp on Top */}
          <div
            style={{
              position: 'absolute',
              top: -14,
              left: '50%',
              transform: 'translateX(-50%)',
              background: latchLock ? PALETTE.cyan : '#3F3F46',
              color: '#050505',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 10,
              fontWeight: 800,
              padding: '4px 16px',
              borderRadius: 4,
              letterSpacing: 1.5,
              boxShadow: latchLock ? `0 0 15px ${PALETTE.cyan}` : 'none',
            }}
          >
            {latchLock ? 'LATCH LOCKED [AIR-TIGHT]' : 'SEALING CONTAINER...'}
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 11,
                color: PALETTE.cyan,
                marginBottom: 16,
              }}
            >
              <span>PARVUS INDUSTRIAL BUNDLE</span>
              <span>.ZIP / TAR.GZ</span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: PALETTE.textPrimary }}>
              edge-deploy-autonomous.zip
            </div>
          </div>

          {/* Sucked File Elements */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 11,
              color: PALETTE.textSecondary,
            }}
          >
            <div>📁 /firmware-esp32-freertos/ (C++ Native)</div>
            <div>📁 /schematics/ (SVG 24V Isolamento)</div>
            <div>📄 docker-compose.yml (MQTT Mosquitto + SCADA)</div>
            <div>📄 BOM-industrial-components.pdf</div>
          </div>

          <div
            style={{
              paddingTop: 12,
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 10,
              color: PALETTE.emerald,
            }}
          >
            <span>OFFLINE AUTONOMOUS</span>
            <span>ZERO CLOUD PING</span>
          </div>
        </div>

        {/* 3 Pillar Features on the Right */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            {
              title: 'Docker Compose Local',
              desc: 'Suba o broker MQTT Mosquitto e o painel SCADA na rede interna da fábrica sem acesso à internet.',
              accent: 'cyan' as const,
            },
            {
              title: 'Firmware 100% Aberto e Auditável',
              desc: 'Sem binários proprietários ou taxas recorrentes por dispositivo conectado.',
              accent: 'emerald' as const,
            },
            {
              title: 'Soberania Industrial de Dados',
              desc: 'Seus dados de vibração e telemetria nunca saem do perímetro físico da planta.',
              accent: 'amber' as const,
            },
          ].map((item, i) => (
            <TitaniumCard
              key={i}
              accentColor={item.accent}
              delay={20 + i * 15}
              style={{ padding: '20px 24px' }}
            >
              <div style={{ fontSize: 18, fontWeight: 700, color: PALETTE.textPrimary, marginBottom: 4 }}>
                {item.title}
              </div>
              <div style={{ fontSize: 14, color: PALETTE.textSecondary, lineHeight: 1.4 }}>
                {item.desc}
              </div>
            </TitaniumCard>
          ))}
        </div>
      </div>
    </div>
  );
};
