import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const Scene05MultiAgent4x: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - 1440;

  const testCounter = Math.min(42, Math.floor(interpolate(localFrame, [20, 200], [0, 42])));

  const terminals = [
    {
      title: 'firmware · compilar',
      tag: 'ESP32 C++',
      color: '#38bdf8',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', color: '#38bdf8' }}>
          <div>void setup() &#123;</div>
          <div style={{ paddingLeft: '16px', color: '#4ade80' }}>Wire.begin(SDA_PIN, SCL_PIN);</div>
          <div style={{ paddingLeft: '16px', color: '#4ade80' }}>mqtt.connect("parvus_gateway");</div>
          <div style={{ paddingLeft: '16px', color: '#f8fafc' }}>xTaskCreatePinnedToCore(telemetry);</div>
          <div>&#125;</div>
          <div style={{ color: '#22c55e', marginTop: '4px' }}>✓ Compilado em 0.42s (0 warnings)</div>
        </div>
      ),
    },
    {
      title: 'circuits · validar',
      tag: 'PINOUT ENGINE',
      color: '#10b981',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', color: '#94a3b8' }}>
          <div>$ parvus inspect-pinout</div>
          <div style={{ color: '#10b981' }}>✓ GPIO 21 &lt;-&gt; SDA (pull-up 4.7k OK)</div>
          <div style={{ color: '#10b981' }}>✓ GPIO 22 &lt;-&gt; SCL (I2C Bus 400kHz OK)</div>
          <div style={{ color: '#10b981' }}>✓ GPIO 04 &lt;-&gt; RELAY (Optoisolated OK)</div>
          <div style={{ color: '#38bdf8', fontWeight: 700, marginTop: '4px' }}>
            ✓ {testCounter} / 42 Conexões Verificadas
          </div>
        </div>
      ),
    },
    {
      title: 'emulator · simular',
      tag: 'SERIAL 10-LOOP',
      color: '#f59e0b',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', color: '#cbd5e1' }}>
          <div>[SIM] [00:01.2] Sensor DHT22: T=24.8C, H=52%</div>
          <div>[SIM] [00:02.4] Vibração: 0.14 mm/s RMS (Normal)</div>
          <div>[SIM] [00:03.6] Publicando tópico MQTT... OK</div>
          <div style={{ color: '#22c55e' }}>✓ 10 Loops executados sem travamento</div>
        </div>
      ),
    },
    {
      title: 'telemetry · mqtt',
      tag: 'CLOUD SYNC',
      color: '#a855f7',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', color: '#e2e8f0' }}>
          <div>PUB: factory/line_01/telemetry</div>
          <div>PAYLOAD: &#123; "status": "ONLINE", "uptime": 99.98% &#125;</div>
          <div style={{ color: '#a855f7' }}>ACK: broker.parvus.internal:1883</div>
          <div style={{ color: '#22c55e', marginTop: '4px' }}>✓ Sincronizado com Dashboard</div>
        </div>
      ),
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
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div style={{ fontSize: '15px', letterSpacing: '3px', textTransform: 'uppercase', color: '#38bdf8', fontWeight: 700 }}>
          ORQUESTRAÇÃO MULTI-AGENTE AUTÔNOMA
        </div>
        <div style={{ fontSize: '36px', fontWeight: 800, color: '#ffffff', marginTop: '6px' }}>
          4 Sistemas Executando em Paralelo
        </div>
      </div>

      {/* 2x2 Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 440px)',
          gap: '20px',
          transform: 'rotateX(6deg)',
        }}
      >
        {terminals.map((term, i) => {
          const termSpring = spring({
            frame: localFrame - i * 8,
            fps,
            config: { mass: 0.7, stiffness: 190, damping: 15 },
          });

          return (
            <div
              key={i}
              style={{
                height: '240px',
                background: 'rgba(15, 18, 26, 0.92)',
                backdropFilter: 'blur(20px)',
                borderRadius: '18px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                transform: `scale(${termSpring})`,
                opacity: termSpring,
              }}
            >
              {/* Header */}
              <div
                style={{
                  height: '38px',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 16px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#ff5f56' }} />
                  <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#ffbd2e' }} />
                  <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#27c93f' }} />
                  <span style={{ marginLeft: '10px', fontFamily: "'JetBrains Mono', monospace", fontSize: '13px', color: '#ffffff' }}>
                    {term.title}
                  </span>
                </div>
                <span style={{ fontSize: '10px', background: `${term.color}22`, color: term.color, padding: '2px 8px', borderRadius: '8px', fontWeight: 700 }}>
                  {term.tag}
                </span>
              </div>

              {/* Body */}
              <div style={{ flex: 1, padding: '16px', fontFamily: "'JetBrains Mono', monospace", fontSize: '13px', lineHeight: '1.6' }}>
                {term.content}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
