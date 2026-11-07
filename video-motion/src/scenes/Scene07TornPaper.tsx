import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const Scene07TornPaper: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - 2220;

  // Rip starts at frame 25
  const ripProgress = spring({
    frame: localFrame - 20,
    fps,
    config: { mass: 0.9, stiffness: 140, damping: 14 },
  });

  const leftRotation = interpolate(ripProgress, [0, 1], [0, -18]);
  const leftTranslateY = interpolate(ripProgress, [0, 1], [0, 260]);
  const leftTranslateX = interpolate(ripProgress, [0, 1], [0, -100]);

  const rightRotation = interpolate(ripProgress, [0, 1], [0, 18]);
  const rightTranslateY = interpolate(ripProgress, [0, 1], [0, 260]);
  const rightTranslateX = interpolate(ripProgress, [0, 1], [0, 100]);

  const plans = [
    {
      name: 'Starter',
      price: 'R$ 97',
      period: '/mês',
      features: ['4 Gerações / mês', 'Export .ZIP completo', 'Esquema & Pinout'],
      color: '#38bdf8',
      popular: false,
    },
    {
      name: 'Pro Builder',
      price: 'R$ 297',
      period: '/mês',
      features: ['20 Gerações / mês', 'Simulador 10-Loop', 'Suporte Prioritário'],
      color: '#10b981',
      popular: true,
    },
    {
      name: 'Studio Lab',
      price: 'R$ 549',
      period: '/mês',
      features: ['40 Gerações / mês', 'White-Label Total', 'Módulos Ilimitados'],
      color: '#a855f7',
      popular: false,
    },
  ];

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
      <div style={{ position: 'relative', width: '920px', height: '560px' }}>
        {/* Underneath: The 3 Official Plans Matrix */}
        <div
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            background: 'linear-gradient(145deg, rgba(16, 20, 30, 0.98), rgba(8, 10, 16, 0.98))',
            borderRadius: '28px',
            border: '1.5px solid rgba(255, 255, 255, 0.12)',
            boxShadow: '0 30px 80px rgba(0, 0, 0, 0.9), 0 0 50px rgba(16, 185, 129, 0.15)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '24px',
            padding: '30px 40px',
            zIndex: 1,
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '13px', letterSpacing: '3px', textTransform: 'uppercase', color: '#10b981', fontWeight: 800 }}>
              PLANOS OFICIAIS PARVUS INTELLIGENCE
            </div>
            <div style={{ fontSize: '32px', fontWeight: 900, color: '#ffffff', marginTop: '4px' }}>
              Engenharia Acessível para Todos os Níveis
            </div>
          </div>

          {/* 3 Pricing Columns */}
          <div style={{ display: 'flex', gap: '20px', width: '100%' }}>
            {plans.map((p, idx) => (
              <div
                key={idx}
                style={{
                  flex: 1,
                  padding: '24px 20px',
                  background: p.popular ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                  border: `1.5px solid ${p.popular ? '#10b981' : 'rgba(255, 255, 255, 0.1)'}`,
                  borderRadius: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  position: 'relative',
                  boxShadow: p.popular ? '0 0 30px rgba(16, 185, 129, 0.25)' : 'none',
                }}
              >
                {p.popular && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -12,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      backgroundColor: '#10b981',
                      color: '#064e3b',
                      fontSize: '11px',
                      fontWeight: 900,
                      padding: '3px 12px',
                      borderRadius: '10px',
                      letterSpacing: '1px',
                    }}
                  >
                    MAIS ESCOLHIDO
                  </div>
                )}
                <div style={{ fontSize: '18px', fontWeight: 800, color: p.color }}>{p.name}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                  <span style={{ fontSize: '36px', fontWeight: 900, color: '#ffffff', fontFamily: "'JetBrains Mono', monospace" }}>
                    {p.price}
                  </span>
                  <span style={{ fontSize: '14px', color: '#94a3b8' }}>{p.period}</span>
                </div>
                <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)' }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {p.features.map((f, fi) => (
                    <div key={fi} style={{ fontSize: '13px', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ color: p.color, fontSize: '12px' }}>✓</span>
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Foreground Paper: R$ 15.000 Consulting Invoice (Torn in Half) */}
        {localFrame < 130 && (
          <div style={{ position: 'absolute', width: '100%', height: '100%', zIndex: 2 }}>
            {/* Left Half */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '51%',
                height: '100%',
                background: '#fafaf9',
                clipPath: 'polygon(0 0, 100% 0, 95% 20%, 100% 40%, 93% 60%, 100% 80%, 94% 100%, 0 100%)',
                boxShadow: '-10px 20px 40px rgba(0,0,0,0.5)',
                padding: '40px',
                color: '#1c1917',
                fontFamily: "'Inter', sans-serif",
                transform: `translateX(${leftTranslateX}px) translateY(${leftTranslateY}px) rotate(${leftRotation}deg)`,
                opacity: interpolate(ripProgress, [0.8, 1], [1, 0]),
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ fontSize: '13px', letterSpacing: '2px', color: '#78716c', fontWeight: 700 }}>
                ORÇAMENTO DE CONSULTORIA
              </div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: '#0c0a09' }}>
                Protótipo Industrial
              </div>
              <div style={{ fontSize: '14px', color: '#57534e' }}>
                • 90 dias de espera<br />
                • Custo de hora técnica tradicional<br />
                • Sem simulação antecipada
              </div>
            </div>

            {/* Right Half */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: '51%',
                height: '100%',
                background: '#fafaf9',
                clipPath: 'polygon(6% 0, 100% 0, 100% 100%, 7% 100%, 0% 80%, 7% 60%, 0% 40%, 5% 20%)',
                boxShadow: '10px 20px 40px rgba(0,0,0,0.5)',
                padding: '40px',
                color: '#1c1917',
                fontFamily: "'Inter', sans-serif",
                transform: `translateX(${rightTranslateX}px) translateY(${rightTranslateY}px) rotate(${rightRotation}deg)`,
                opacity: interpolate(ripProgress, [0.8, 1], [1, 0]),
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'flex-end',
                textAlign: 'right',
              }}
            >
              <div style={{ fontSize: '14px', color: '#dc2626', fontWeight: 700 }}>VALOR TOTAL:</div>
              <div style={{ fontSize: '44px', fontWeight: 900, color: '#dc2626' }}>
                R$ 15.000
              </div>
              <div style={{ fontSize: '13px', color: '#78716c', marginTop: '6px' }}>Prazo Estimado: 90 dias úteis</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
