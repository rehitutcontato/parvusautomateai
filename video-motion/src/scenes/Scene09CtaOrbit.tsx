import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const Scene09CtaOrbit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - 2800;

  const showProfile = localFrame > 140;

  const commentsSpring = spring({
    frame: localFrame,
    fps,
    config: { mass: 0.8, stiffness: 180, damping: 15 },
  });

  const profileSpring = spring({
    frame: localFrame - 140,
    fps,
    config: { mass: 0.9, stiffness: 160, damping: 16 },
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
        perspective: '1200px',
      }}
    >
      {/* 1. Comments Sheet Modal */}
      {!showProfile && (
        <div
          style={{
            width: '840px',
            background: 'rgba(18, 20, 28, 0.94)',
            backdropFilter: 'blur(30px)',
            borderRadius: '28px',
            border: '1.5px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 30px 80px rgba(0, 0, 0, 0.8)',
            padding: '36px',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            transform: `translateY(${interpolate(commentsSpring, [0, 1], [100, 0])}px) scale(${commentsSpring})`,
            opacity: commentsSpring,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff' }}>
              Comentários (5,2 mil)
            </div>
            <div style={{ fontSize: '14px', color: '#38bdf8', fontWeight: 600 }}>Parvus InTelligence</div>
          </div>

          {/* Existing Comments */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { user: '@carlos.engenharia', text: 'PARVUS' },
              { user: '@lucas.iot_dev', text: 'PARVUS' },
              { user: '@automacao.industrial', text: 'PARVUS' },
            ].map((c, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', backgroundColor: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', fontWeight: 700 }}>
                  {c.user[1].toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#94a3b8' }}>{c.user}</div>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff' }}>{c.text}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Comment Input Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              borderRadius: '16px',
              padding: '12px 20px',
              gap: '14px',
            }}
          >
            <div style={{ width: 36, height: 36, borderRadius: '50%', backgroundColor: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0f172a', fontWeight: 800 }}>
              V
            </div>
            <div style={{ flex: 1, fontSize: '18px', fontWeight: 700, color: '#ffffff', display: 'flex', alignItems: 'center' }}>
              <span>PARVUS</span>
              <span style={{ opacity: localFrame % 20 < 10 ? 1 : 0, color: '#38bdf8' }}>|</span>
            </div>
            <div
              style={{
                backgroundColor: '#0284c7',
                color: '#ffffff',
                padding: '8px 18px',
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '15px',
              }}
            >
              Publicar
            </div>
          </div>
        </div>
      )}

      {/* 2. Parvus Profile Orbit Showcase */}
      {showProfile && (
        <div
          style={{
            width: '880px',
            background: 'rgba(16, 20, 30, 0.94)',
            backdropFilter: 'blur(35px)',
            borderRadius: '32px',
            border: '1.5px solid rgba(56, 189, 248, 0.3)',
            boxShadow: '0 30px 90px rgba(0, 0, 0, 0.9), 0 0 50px rgba(56, 189, 248, 0.2)',
            padding: '40px',
            display: 'flex',
            flexDirection: 'column',
            gap: '28px',
            transform: `rotateX(8deg) translateY(${interpolate(profileSpring, [0, 1], [80, 0])}px) scale(${profileSpring})`,
            opacity: profileSpring,
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
            <div
              style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #38bdf8, #10b981)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '48px',
                boxShadow: '0 0 25px rgba(56, 189, 248, 0.5)',
              }}
            >
              ⚡
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '28px', fontWeight: 900, color: '#ffffff' }}>parvus.intelligence</span>
                <span style={{ color: '#38bdf8', fontSize: '22px' }}>✓</span>
              </div>
              <div style={{ fontSize: '15px', color: '#94a3b8', marginTop: '6px' }}>
                Plataforma de Engenharia com IA · Planos R$ 97, R$ 297 e R$ 549
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#38bdf8',
                color: '#0f172a',
                padding: '12px 28px',
                borderRadius: '14px',
                fontWeight: 800,
                fontSize: '16px',
              }}
            >
              Seguir
            </div>
          </div>

          {/* Highlights */}
          <div style={{ display: 'flex', justifyContent: 'space-around', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px' }}>
            {[
              { icon: '📡', title: 'STARTER R$97' },
              { icon: '⚡', title: 'PRO R$297' },
              { icon: '🏭', title: 'STUDIO R$549' },
              { icon: '💎', title: 'GEMINI 3.8' },
            ].map((h, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(56,189,248,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px' }}>
                  {h.icon}
                </div>
                <span style={{ fontSize: '12px', fontWeight: 800, color: '#cbd5e1', letterSpacing: '1px' }}>{h.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
