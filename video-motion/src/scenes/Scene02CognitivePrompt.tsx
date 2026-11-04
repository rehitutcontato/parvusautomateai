import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PALETTE } from '../types';
import { TitaniumCard } from '../components/TitaniumCard';

export const Scene02CognitivePrompt: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Snappy entrance of prompt bar
  const barSpring = spring({ frame: frame - 10, fps, config: { damping: 14, stiffness: 120 } });
  const barScale = interpolate(barSpring, [0, 1], [0.85, 1]);
  const barOpacity = interpolate(barSpring, [0, 1], [0, 1]);

  // Prompt text typing animation (starts around frame 30)
  const fullPrompt =
    'Retrofitting de esteira industrial: monitorar temperatura de mancais via RS485/Modbus, sensor de vibração piezoelétrico e corrente trifásica com ESP32. Alarme preditivo MQTT e supervisório local.';
  
  const charsCount = Math.floor(
    interpolate(frame, [30, 280], [0, fullPrompt.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const typedText = fullPrompt.slice(0, charsCount);

  // Blinking specular cursor
  const cursorBlink = Math.floor(frame / 12) % 2 === 0;

  // Processing indicators (activate after typing finishes ~ frame 300)
  const isProcessing = frame > 290;
  const processingSpring = spring({ frame: frame - 300, fps, config: { damping: 12 } });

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
          marginBottom: 24,
          boxShadow: '0 0 20px rgba(0, 240, 255, 0.25)',
        }}
      >
        <span>⚡ [PROCESSANDO INTENÇÃO IIoT: PROTOCOLO MODBUS RTU + SÍNTESE ESP32 INDUSTRIAL]</span>
      </div>

      {/* Main Headline & Subheadline */}
      <div style={{ textAlign: 'center', maxWidth: 1150, marginBottom: 50 }}>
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
          Descreva a planta em linguagem natural. A engenharia fabril surge em segundos.
        </h1>
        <p
          style={{
            fontSize: 22,
            color: PALETTE.textSecondary,
            maxWidth: 900,
            margin: '0 auto',
            lineHeight: 1.5,
          }}
        >
          Do problema de manutenção à arquitetura ciberfísica completa em{' '}
          <strong style={{ color: PALETTE.cyan }}>menos de 180 segundos</strong>.
        </p>
      </div>

      {/* Armored Crystal Floating Prompt Bar */}
      <div
        style={{
          width: '100%',
          maxWidth: 1050,
          opacity: barOpacity,
          transform: `scale(${barScale})`,
        }}
      >
        <TitaniumCard
          accentColor="cyan"
          glow={isProcessing}
          style={{
            padding: '32px 40px',
            background: 'linear-gradient(135deg, rgba(15, 20, 28, 0.9) 0%, rgba(5, 8, 12, 0.95) 100%)',
            border: `1px solid ${isProcessing ? PALETTE.cyan : 'rgba(255, 255, 255, 0.2)'}`,
          }}
        >
          {/* Header Bar of the prompt terminal */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              paddingBottom: 14,
              marginBottom: 20,
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 12,
              color: PALETTE.textMuted,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#EF4444' }} />
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#F59E0B' }} />
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#10B981' }} />
              <span style={{ marginLeft: 12, color: PALETTE.textSecondary }}>
                PARVUS INDUSTRIAL PROMPT COMMAND // CLI v4.0
              </span>
            </div>
            <span style={{ color: PALETTE.cyan }}>
              {isProcessing ? 'ESTADO: SINTETIZANDO TOPOLOGIA...' : 'ESTADO: AGUARDANDO ENTRADA'}
            </span>
          </div>

          {/* Prompt Typewriter Display */}
          <div
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 22,
              lineHeight: 1.6,
              color: PALETTE.textPrimary,
              minHeight: 80,
              display: 'flex',
              alignItems: 'flex-start',
            }}
          >
            <span style={{ color: PALETTE.cyan, marginRight: 12, fontWeight: 700 }}>&gt;</span>
            <span>
              "{typedText}
              <span
                style={{
                  display: 'inline-block',
                  width: 12,
                  height: 24,
                  backgroundColor: PALETTE.cyan,
                  marginLeft: 4,
                  verticalAlign: 'middle',
                  opacity: cursorBlink ? 1 : 0,
                  boxShadow: `0 0 10px ${PALETTE.cyan}`,
                }}
              />
              "
            </span>
          </div>

          {/* Instant Parsing Telemetry Tags */}
          {isProcessing && (
            <div
              style={{
                marginTop: 24,
                paddingTop: 18,
                borderTop: '1px dashed rgba(0, 240, 255, 0.25)',
                display: 'flex',
                gap: 16,
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 12,
                opacity: processingSpring,
              }}
            >
              <div
                style={{
                  background: 'rgba(0, 240, 255, 0.1)',
                  color: PALETTE.cyan,
                  padding: '6px 12px',
                  borderRadius: 4,
                  border: '1px solid rgba(0, 240, 255, 0.3)',
                }}
              >
                ✓ HARDWARE: ESP32-WROOM-32D
              </div>
              <div
                style={{
                  background: 'rgba(245, 158, 11, 0.1)',
                  color: PALETTE.amber,
                  padding: '6px 12px',
                  borderRadius: 4,
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                }}
              >
                ✓ BARRAMENTO: MODBUS RTU RS485 (GPIO 16/17)
              </div>
              <div
                style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  color: PALETTE.emerald,
                  padding: '6px 12px',
                  borderRadius: 4,
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                }}
              >
                ✓ TELEMETRIA: MQTT + FREERTOS DUAL-CORE
              </div>
            </div>
          )}
        </TitaniumCard>
      </div>
    </div>
  );
};
