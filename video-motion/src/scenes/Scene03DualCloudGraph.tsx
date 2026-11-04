import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PALETTE } from '../types';
import { TitaniumCard } from '../components/TitaniumCard';

export const Scene03DualCloudGraph: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cyan shockwave expansion
  const shockwaveRadius = interpolate(frame, [0, 45], [0, 1400], { extrapolateRight: 'clamp' });
  const shockwaveOpacity = interpolate(frame, [0, 15, 45], [0.8, 0.5, 0], { extrapolateRight: 'clamp' });

  // Camera travelling / zoom effect
  const cameraZoom = interpolate(frame, [0, 540], [0.95, 1.05]);

  // Nodes definition
  const nodes = [
    {
      id: 'gemini',
      label: 'Google Gemini 3.8 Flash',
      tag: 'MOTOR PRIMÁRIO',
      status: 'ONLINE // LATÊNCIA: 18ms',
      color: 'cyan' as const,
    },
    {
      id: 'nvidia',
      label: 'NVIDIA NIM / Llama 3.3',
      tag: 'FAILOVER REDUNDANTE',
      status: 'STANDBY ATIVO // ZERO-DROP',
      color: 'emerald' as const,
    },
    {
      id: 'parser',
      label: 'Parser de Topologia Fabril',
      tag: 'RESOLUÇÃO DE HARDWARE',
      status: 'MODBUS RTU + PINAGEM ESP32',
      color: 'amber' as const,
    },
    {
      id: 'firmware',
      label: 'Gerador de Firmware Determinístico',
      tag: 'SÍNTESE DE CÓDIGO',
      status: 'FREERTOS C++ COMPILADO',
      color: 'cyan' as const,
    },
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
        padding: '0 60px',
        color: PALETTE.textPrimary,
        transform: `scale(${cameraZoom})`,
      }}
    >
      {/* Expanding Shockwave Circle */}
      <div
        style={{
          position: 'absolute',
          width: shockwaveRadius * 2,
          height: shockwaveRadius * 2,
          borderRadius: '50%',
          border: `2px solid ${PALETTE.cyan}`,
          boxShadow: `0 0 40px ${PALETTE.cyan}`,
          opacity: shockwaveOpacity,
          pointerEvents: 'none',
        }}
      />

      {/* Main Headline */}
      <div style={{ textAlign: 'center', maxWidth: 1150, marginBottom: 40 }}>
        {/* HUD Badge */}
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
          <span>❖ [DUAL-CLOUD ORCHESTRATION: GEMINI 3.8 FLASH + NVIDIA NIM RESILIENCE]</span>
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
          Orquestração Cognitiva Resiliente. Zero Queda de Linha.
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
          Motor primário <strong style={{ color: PALETTE.cyan }}>Google Gemini 3.8 Flash</strong> com chaveamento
          redundante imediato para malha <strong style={{ color: PALETTE.emerald }}>NVIDIA NIM</strong> de alta performance.
        </p>
      </div>

      {/* Connected Graph Flow (ReactFlow Style) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          width: '100%',
          maxWidth: 1500,
          position: 'relative',
        }}
      >
        {nodes.map((node, index) => {
          const nodeSpring = spring({
            frame: frame - (20 + index * 25),
            fps,
            config: { damping: 14, stiffness: 120 },
          });

          const nodeOpacity = interpolate(nodeSpring, [0, 1], [0, 1]);
          const nodeScale = interpolate(nodeSpring, [0, 1], [0.85, 1]);

          // Pulse along the data bus
          const pulseActive = frame > 20 + index * 25;

          return (
            <React.Fragment key={node.id}>
              {/* Graph Node */}
              <div
                style={{
                  flex: 1,
                  opacity: nodeOpacity,
                  transform: `scale(${nodeScale})`,
                }}
              >
                <TitaniumCard
                  accentColor={node.color}
                  glow={pulseActive}
                  style={{
                    padding: '24px 20px',
                    minHeight: 190,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 12,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'JetBrains Mono, monospace',
                          fontSize: 10,
                          color: PALETTE[node.color],
                          letterSpacing: 1.5,
                          fontWeight: 700,
                        }}
                      >
                        {node.tag}
                      </span>
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: PALETTE[node.color],
                          boxShadow: `0 0 10px ${PALETTE[node.color]}`,
                        }}
                      />
                    </div>
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 700,
                        color: PALETTE.textPrimary,
                        lineHeight: 1.3,
                      }}
                    >
                      {node.label}
                    </div>
                  </div>

                  <div
                    style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 11,
                      color: PALETTE.textSecondary,
                      paddingTop: 12,
                      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    }}
                  >
                    {node.status}
                  </div>
                </TitaniumCard>
              </div>

              {/* Connecting Bus / Arrow */}
              {index < nodes.length - 1 && (
                <div
                  style={{
                    width: 36,
                    height: 2,
                    background: pulseActive
                      ? `linear-gradient(90deg, ${PALETTE.cyan}, ${PALETTE.emerald})`
                      : 'rgba(255, 255, 255, 0.15)',
                    boxShadow: pulseActive ? `0 0 8px ${PALETTE.cyan}` : 'none',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      right: -3,
                      top: -4,
                      width: 0,
                      height: 0,
                      borderTop: '5px solid transparent',
                      borderBottom: '5px solid transparent',
                      borderLeft: `8px solid ${pulseActive ? PALETTE.emerald : 'rgba(255,255,255,0.2)'}`,
                    }}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Silicon Dual-Core Failover Realtime Status */}
      <div
        style={{
          marginTop: 40,
          display: 'flex',
          gap: 30,
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: PALETTE.cyan }}>
          <span style={{ fontSize: 16 }}>⚡</span>
          <span>NÚCLEO 01 (GEMINI 3.8 FLASH): 100% CARGA DE INFERÊNCIA</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: PALETTE.emerald }}>
          <span style={{ fontSize: 16 }}>🛡</span>
          <span>NÚCLEO 02 (NVIDIA NIM LORAWAN): SINCRONIZADO / ZERO LATENCY</span>
        </div>
      </div>
    </div>
  );
};
