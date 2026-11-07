import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const Scene08OneClickCommand: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - 2560;

  const terminalSpring = spring({
    frame: localFrame,
    fps,
    config: { mass: 0.8, stiffness: 180, damping: 15 },
  });

  const fullCommand = 'parvus generate "Monitoramento industrial ESP32 com alerta MQTT"';
  const typedLength = Math.min(fullCommand.length, Math.floor(localFrame * 1.6));
  const displayedCommand = fullCommand.substring(0, typedLength);

  const progress = Math.min(100, Math.floor(interpolate(localFrame, [50, 110], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })));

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
      <div
        style={{
          width: '880px',
          background: 'rgba(15, 18, 26, 0.94)',
          backdropFilter: 'blur(30px)',
          borderRadius: '24px',
          border: '1.5px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 30px 80px rgba(0, 0, 0, 0.8), 0 0 50px rgba(56, 189, 248, 0.15)',
          overflow: 'hidden',
          transform: `scale(${terminalSpring})`,
          opacity: terminalSpring,
        }}
      >
        {/* Title Bar */}
        <div
          style={{
            height: '46px',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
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
          <span style={{ marginLeft: '16px', fontFamily: "'JetBrains Mono', monospace", fontSize: '15px', color: '#94a3b8' }}>
            Parvus CLI · Geração Instantânea em 1 Clique
          </span>
        </div>

        {/* Terminal Body */}
        <div
          style={{
            padding: '36px',
            fontFamily: "'JetBrains Mono', monospace",
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div style={{ fontSize: '20px', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#38bdf8' }}>&gt;</span>
            <span>{displayedCommand}</span>
            {typedLength < fullCommand.length && (
              <span style={{ opacity: localFrame % 15 < 8 ? 1 : 0, color: '#38bdf8' }}>▋</span>
            )}
          </div>

          {localFrame > 45 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#94a3b8' }}>
                <span>Sintetizando Firmware &amp; Esquemático...</span>
                <span style={{ color: '#38bdf8', fontWeight: 700 }}>{progress}%</span>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: '#1e293b', borderRadius: '4px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${progress}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #38bdf8, #10b981)',
                    boxShadow: '0 0 12px rgba(56, 189, 248, 0.8)',
                  }}
                />
              </div>
            </div>
          )}

          {progress >= 100 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '14px', color: '#10b981', fontSize: '16px' }}>
              <div>✓ Matriz de viabilidade calculada (100% Viável)</div>
              <div>✓ Diagrama de pinagem e circuito gerado</div>
              <div>✓ Código C++ (FreeRTOS) compilado com sucesso</div>
              <div>✓ Emulador serial validou 10 loops sem travamentos</div>
              <div style={{ color: '#ffffff', fontWeight: 700, marginTop: '8px', background: 'rgba(16,185,129,0.15)', padding: '10px 16px', borderRadius: '8px' }}>
                ⚡ Projeto pronto para gravação física ou simulação no navegador
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
