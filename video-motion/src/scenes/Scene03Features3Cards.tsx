import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const Scene03Features3Cards: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - 780;

  const cards = [
    {
      title: 'firmware/',
      highlight: 'ESP32 & C++',
      badge: 'NATIVE CODE',
      color: '#38bdf8',
      items: [
        'main.cpp · FreeRTOS Tasks',
        'wifi_mqtt.h · Auto-Reconnect',
        'sensor_dht22.cpp · Calibrated',
        'actuator_relay.cpp · Safety Gate',
        'platformio.ini · Production Env',
      ],
    },
    {
      title: 'circuits/',
      highlight: 'Pinouts & ASCII',
      badge: 'HARDWARE MAP',
      color: '#10b981',
      items: [
        'GPIO 21 <-> SDA (I2C Bus)',
        'GPIO 22 <-> SCL (Telemetry)',
        'GPIO 4  <-> RELAY_OPTO_01',
        'VCC 5V  <-> Regulated Bus',
        'GND COM <-> Industrial Star',
      ],
    },
    {
      title: 'simulation/',
      highlight: 'Serial 10-Loop',
      badge: 'ZERO ALUCINAÇÃO',
      color: '#f59e0b',
      items: [
        'Loop #01: T=24.2C | V=0.12mm/s',
        'Loop #02: T=24.5C | Relay: OFF',
        'Loop #03: T=25.1C | MQTT: OK',
        'Loop #04: T=25.8C | Thermal Drift',
        'Loop #05: Actuator Triggered',
      ],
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
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <div style={{ fontSize: '16px', letterSpacing: '3px', textTransform: 'uppercase', color: '#38bdf8', fontWeight: 700 }}>
          3 MOTORES INDUSTRIAIS INTEGRADOS
        </div>
        <div style={{ fontSize: '36px', fontWeight: 800, color: '#ffffff', marginTop: '6px' }}>
          Engenharia de Ponta a Ponta
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          gap: '24px',
          width: '940px',
          justifyContent: 'center',
          transform: 'rotateX(8deg)',
        }}
      >
        {cards.map((card, i) => {
          const cardSpring = spring({
            frame: localFrame - i * 10,
            fps,
            config: { mass: 0.8, stiffness: 180, damping: 14 },
          });

          return (
            <div
              key={i}
              style={{
                flex: 1,
                padding: '28px 24px',
                background: 'rgba(16, 20, 30, 0.9)',
                backdropFilter: 'blur(25px)',
                borderRadius: '24px',
                border: `1.5px solid ${i === 0 ? 'rgba(56, 189, 248, 0.4)' : 'rgba(255, 255, 255, 0.1)'}`,
                boxShadow: `0 25px 60px rgba(0, 0, 0, 0.7), 0 0 35px ${card.color}22`,
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                transform: `translateY(${interpolate(cardSpring, [0, 1], [90, 0])}px) scale(${cardSpring})`,
                opacity: cardSpring,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '20px', fontWeight: 700, color: card.color }}>
                  {card.title}
                </span>
                <span style={{ fontSize: '11px', background: `${card.color}22`, color: card.color, padding: '4px 8px', borderRadius: '10px', fontWeight: 700 }}>
                  {card.badge}
                </span>
              </div>

              <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff' }}>
                {card.highlight}
              </div>

              <div style={{ height: '1px', background: 'rgba(255, 255, 255, 0.08)' }} />

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {card.items.map((it, idx) => (
                  <div
                    key={idx}
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '13px',
                      color: '#94a3b8',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span style={{ color: card.color, fontSize: '10px' }}>●</span>
                    <span>{it}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
