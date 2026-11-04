import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PALETTE } from '../types';
import { TitaniumCard } from '../components/TitaniumCard';

export const Scene07CommercialPackshot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Landing impact spring for the R$ 49 hero card
  const heroSpring = spring({
    frame: frame - 10,
    fps,
    config: { damping: 11, mass: 1.3, stiffness: 160 },
  });
  const heroScale = interpolate(heroSpring, [0, 1], [0.75, 1]);
  const heroTranslateY = interpolate(heroSpring, [0, 1], [80, 0]);
  const heroOpacity = interpolate(heroSpring, [0, 0.4, 1], [0, 0.85, 1]);

  // Corporate plans entrance
  const plansSpring = spring({
    frame: frame - 30,
    fps,
    config: { damping: 14, stiffness: 120 },
  });
  const plansOpacity = interpolate(plansSpring, [0, 1], [0, 1]);

  // CTA Pulse
  const ctaPulse = (Math.sin(frame * 0.15) + 1) * 0.5;

  const plans = [
    {
      name: 'Studio Integrador',
      price: 'R$ 1.290',
      period: '/mês',
      seats: '1 assento dedicado',
      features: '25 gerações/mês • Esteira completa de código e simulação',
      accent: 'cyan' as const,
      highlight: false,
    },
    {
      name: 'Corporate Squad',
      price: 'R$ 2.890',
      period: '/mês',
      seats: '5 assentos de equipe',
      features: '80 gerações/mês • White-Label • Modbus, CAN, LoRaWAN, WebSerial',
      accent: 'emerald' as const,
      highlight: true,
      badge: 'MAIS ESCOLHIDO',
    },
    {
      name: 'Industrial Enterprise',
      price: 'R$ 6.900',
      period: '/mês',
      seats: 'Assentos Ilimitados',
      features: '250 gerações/mês • SLA de 1 hora • Governança corporativa',
      accent: 'amber' as const,
      highlight: false,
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
        padding: '0 50px',
        color: PALETTE.textPrimary,
      }}
    >
      {/* HUD Quick Entry Badge */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '6px 18px',
          borderRadius: 6,
          background: 'rgba(16, 185, 129, 0.12)',
          border: '1px solid rgba(16, 185, 129, 0.45)',
          color: PALETTE.emerald,
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: 1.5,
          marginBottom: 14,
          boxShadow: '0 0 20px rgba(16, 185, 129, 0.25)',
        }}
      >
        <span>⚡ [ACESSO DE BANCADA: PROJETO AVULSO R$ 49 | ESCALA CORPORATIVA DISPONÍVEL]</span>
      </div>

      {/* Main Brand Logo & Closing Headline */}
      <div style={{ textAlign: 'center', maxWidth: 1200, marginBottom: 28 }}>
        <h1
          style={{
            fontSize: 44,
            fontWeight: 800,
            letterSpacing: -1,
            lineHeight: 1.15,
            margin: '0 0 10px 0',
            background: 'linear-gradient(180deg, #FFFFFF 0%, #A1A1AA 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Mais de 90% de redução de custo e tempo de desenvolvimento.
        </h1>
        <p
          style={{
            fontSize: 18,
            color: PALETTE.textSecondary,
            maxWidth: 960,
            margin: '0 auto',
            fontFamily: 'JetBrains Mono, monospace',
          }}
        >
          PARVUS INTELLIGENCE — Infraestrutura autônoma de firmware, esquemáticos e prototipagem B2B.
        </p>
      </div>

      {/* Commercial Plans Grid */}
      <div
        style={{
          display: 'flex',
          gap: 20,
          width: '100%',
          maxWidth: 1540,
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}
      >
        {/* HERO CARD: PROJETO AVULSO R$ 49 */}
        <div
          style={{
            flex: 1.15,
            opacity: heroOpacity,
            transform: `translateY(${heroTranslateY}px) scale(${heroScale})`,
            zIndex: 10,
          }}
        >
          <TitaniumCard
            accentColor="cyan"
            glow={true}
            style={{
              padding: '28px 24px',
              border: `2px solid ${PALETTE.cyan}`,
              background: 'linear-gradient(135deg, rgba(8, 28, 38, 0.95) 0%, rgba(5, 12, 18, 0.98) 100%)',
              boxShadow: `0 25px 50px rgba(0, 0, 0, 0.9), 0 0 35px ${PALETTE.cyan}40`,
            }}
          >
            <div
              style={{
                display: 'inline-block',
                background: PALETTE.cyan,
                color: '#050505',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 10,
                fontWeight: 800,
                padding: '3px 10px',
                borderRadius: 4,
                letterSpacing: 1,
                marginBottom: 10,
              }}
            >
              ENTRADA IMEDIATA VIA PIX
            </div>

            <div style={{ fontSize: 22, fontWeight: 800, color: PALETTE.textPrimary, marginBottom: 4 }}>
              Projeto Avulso
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, margin: '14px 0' }}>
              <span style={{ fontSize: 44, fontWeight: 900, color: PALETTE.cyan, lineHeight: 1 }}>
                R$ 49
              </span>
              <span style={{ fontSize: 13, color: PALETTE.textSecondary, fontFamily: 'JetBrains Mono, monospace' }}>
                / validação pontual
              </span>
            </div>

            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 12,
                color: PALETTE.textSecondary,
                lineHeight: 1.5,
                paddingTop: 12,
                borderTop: '1px solid rgba(0, 240, 255, 0.2)',
              }}
            >
              ✓ 1 síntese pontual completa<br />
              ✓ Firmware determinístico C++ FreeRTOS<br />
              ✓ Pinagem validada & Esquemático SVG<br />
              ✓ Liberação instantânea no seu painel
            </div>
          </TitaniumCard>
        </div>

        {/* 3 CORPORATE TIERS */}
        {plans.map((p, idx) => (
          <div
            key={idx}
            style={{
              flex: 1,
              opacity: plansOpacity,
            }}
          >
            <TitaniumCard
              accentColor={p.accent}
              glow={p.highlight}
              style={{
                padding: '24px 20px',
                border: p.highlight
                  ? `2px solid ${PALETTE.emerald}`
                  : '1px solid rgba(255, 255, 255, 0.12)',
              }}
            >
              {p.badge && (
                <div
                  style={{
                    display: 'inline-block',
                    background: PALETTE.emerald,
                    color: '#050505',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: 9,
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: 3,
                    letterSpacing: 1,
                    marginBottom: 8,
                  }}
                >
                  {p.badge}
                </div>
              )}

              <div style={{ fontSize: 18, fontWeight: 700, color: PALETTE.textPrimary }}>
                {p.name}
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, margin: '10px 0' }}>
                <span style={{ fontSize: 28, fontWeight: 800, color: PALETTE[p.accent], lineHeight: 1 }}>
                  {p.price}
                </span>
                <span style={{ fontSize: 11, color: PALETTE.textSecondary, fontFamily: 'JetBrains Mono, monospace' }}>
                  {p.period}
                </span>
              </div>

              <div
                style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: 11,
                  color: PALETTE.textSecondary,
                  lineHeight: 1.4,
                  paddingTop: 10,
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <strong style={{ color: PALETTE.textPrimary }}>{p.seats}</strong>
                <div style={{ marginTop: 6, fontSize: 10 }}>{p.features}</div>
              </div>
            </TitaniumCard>
          </div>
        ))}
      </div>

      {/* CTA Button and Domain */}
      <div
        style={{
          marginTop: 28,
          display: 'flex',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <div
          style={{
            background: `linear-gradient(90deg, ${PALETTE.cyan}, ${PALETTE.emerald})`,
            color: '#050505',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 15,
            fontWeight: 800,
            padding: '14px 38px',
            borderRadius: 8,
            letterSpacing: 1.5,
            boxShadow: `0 0 ${20 + ctaPulse * 20}px ${PALETTE.cyan}`,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <span>ACEDER À PLATAFORMA</span>
          <span style={{ fontSize: 18 }}>➔</span>
        </div>

        <div
          style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 16,
            color: PALETTE.cyan,
            letterSpacing: 2,
            fontWeight: 700,
          }}
        >
          parvusintelligence.com
        </div>
      </div>
    </div>
  );
};
