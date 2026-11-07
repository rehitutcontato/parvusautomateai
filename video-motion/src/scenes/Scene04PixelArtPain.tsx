import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const Scene04PixelArtPain: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - 1200;

  const windowSpring = spring({
    frame: localFrame,
    fps,
    config: { mass: 0.8, stiffness: 200, damping: 15 },
  });

  const smokeOffset = (localFrame * 2) % 30;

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
        perspective: '1000px',
      }}
    >
      {/* 16-Bit Retro Terminal Window */}
      <div
        style={{
          width: '840px',
          background: '#090b10',
          borderRadius: '24px',
          border: '2px solid #ef4444',
          boxShadow: '0 30px 80px rgba(239, 68, 68, 0.25), 0 0 50px rgba(0,0,0,0.9)',
          overflow: 'hidden',
          transform: `scale(${windowSpring})`,
          opacity: windowSpring,
        }}
      >
        {/* Title Bar */}
        <div
          style={{
            height: '46px',
            backgroundColor: '#161922',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 20px',
            gap: '10px',
          }}
        >
          <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#ef4444' }} />
          <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#f59e0b' }} />
          <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#22c55e' }} />
          <span style={{ marginLeft: '16px', fontFamily: "'JetBrains Mono', monospace", fontSize: '15px', color: '#f87171' }}>
            ⚠️ Engenharia Manual · O Pesadelo dos Registradores
          </span>
        </div>

        {/* Pixel Art / Retro Canvas */}
        <div
          style={{
            padding: '36px',
            display: 'flex',
            gap: '30px',
            alignItems: 'center',
          }}
        >
          {/* Retro Pixel Art Screen representation */}
          <div
            style={{
              width: '320px',
              height: '320px',
              backgroundColor: '#11141e',
              border: '3px solid #334155',
              borderRadius: '16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: 'inset 0 0 40px rgba(0,0,0,0.8)',
            }}
          >
            {/* Clock Ticking in Corner */}
            <div style={{ position: 'absolute', top: '15px', right: '15px', fontSize: '24px' }}>
              ⏰
            </div>

            {/* Smoking Circuit / Jumper Wires */}
            <div style={{ fontSize: '72px', filter: 'drop-shadow(0 0 10px rgba(239,68,68,0.5))' }}>
              💥
            </div>
            {/* Animated Smoke particle */}
            <div
              style={{
                position: 'absolute',
                top: `${80 - smokeOffset}px`,
                fontSize: '28px',
                opacity: 0.7,
              }}
            >
              💨
            </div>

            <div style={{ fontSize: '42px', marginTop: '10px' }}>
              🧑‍💻
            </div>

            <div style={{ fontSize: '14px', fontFamily: "'JetBrains Mono', monospace", color: '#ef4444', fontWeight: 700, marginTop: '12px' }}>
              SPRINT DE HARDWARE: 4%
            </div>
          </div>

          {/* Compilation Error Log */}
          <div
            style={{
              flex: 1,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '15px',
              lineHeight: '1.7',
              color: '#f87171',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ color: '#94a3b8' }}>$ platformio run --target upload</div>
            <div>[!] In file included from src/main.cpp:12:</div>
            <div>[!] drivers/i2c_bus.h:48: fatal error: esp_err.h: No such file or directory</div>
            <div>[!] compilation terminated.</div>
            <div style={{ color: '#f59e0b' }}>[!] Warning: GPIO21 conflicting with internal flash register</div>
            <div style={{ color: '#ef4444', fontWeight: 800, marginTop: '8px', background: 'rgba(239,68,68,0.15)', padding: '8px 14px', borderRadius: '8px' }}>
              ❌ FAILED (3 semanas perdidas depurando)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
