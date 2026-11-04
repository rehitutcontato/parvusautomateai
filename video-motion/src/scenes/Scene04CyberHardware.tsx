import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PALETTE } from '../types';
import { TitaniumCard } from '../components/TitaniumCard';

export const Scene04CyberHardware: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Snappy entrance for 3 panels
  const panelSpring1 = spring({ frame: frame - 10, fps, config: { damping: 14 } });
  const panelSpring2 = spring({ frame: frame - 25, fps, config: { damping: 14 } });
  const panelSpring3 = spring({ frame: frame - 40, fps, config: { damping: 14 } });

  // 3D Rotation simulation on ESP32 board
  const boardRotateY = interpolate(frame, [0, 600], [-10, 15]);
  const boardRotateX = interpolate(frame, [0, 600], [12, 6]);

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
      {/* HUD Badge */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '6px 18px',
          borderRadius: 6,
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.4)',
          color: PALETTE.emerald,
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: 1.5,
          marginBottom: 16,
          boxShadow: '0 0 16px rgba(16, 185, 129, 0.2)',
        }}
      >
        <span>🔒 [PINAGEM INDUSTRIAL TRAVADA: GPIO 16/17 (MAX485 MODBUS) | GPIO 34 (SCT-013) | ADC CH1 (PT100/MAX31865)]</span>
      </div>

      {/* Main Headline */}
      <div style={{ textAlign: 'center', maxWidth: 1200, marginBottom: 30 }}>
        <h1
          style={{
            fontSize: 46,
            fontWeight: 800,
            letterSpacing: -1,
            lineHeight: 1.15,
            margin: '0 0 14px 0',
            background: 'linear-gradient(180deg, #FFFFFF 0%, #A1A1AA 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Firmware em C++ com FreeRTOS e esquemático elétrico à prova de ruído.
        </h1>
        <p
          style={{
            fontSize: 20,
            color: PALETTE.textSecondary,
            maxWidth: 980,
            margin: '0 auto',
          }}
        >
          Pinagem validada para sensores industriais, transceptores RS485, isolamento galvânico e relés de acionamento.
        </p>
      </div>

      {/* 3 Floating Machined Glass Panels surrounding 3D PCB */}
      <div
        style={{
          display: 'flex',
          gap: 24,
          width: '100%',
          maxWidth: 1540,
          alignItems: 'stretch',
        }}
      >
        {/* PANEL 1: C++ FreeRTOS Firmware */}
        <div style={{ flex: 1.1, opacity: panelSpring1 }}>
          <TitaniumCard
            accentColor="cyan"
            style={{
              padding: '24px',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 11,
                color: PALETTE.cyan,
                letterSpacing: 1.5,
                fontWeight: 700,
                marginBottom: 10,
              }}
            >
              01 // FIRMWARE DETERMINÍSTICO C++
            </div>
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 12,
                lineHeight: 1.6,
                background: 'rgba(0, 0, 0, 0.45)',
                padding: '16px',
                borderRadius: 8,
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: '#E4E4E7',
                flex: 1,
              }}
            >
              <span style={{ color: '#F472B6' }}>#include</span> &lt;Arduino.h&gt;<br />
              <span style={{ color: '#F472B6' }}>#include</span> &lt;freertos/FreeRTOS.h&gt;<br />
              <span style={{ color: '#60A5FA' }}>void</span> <span style={{ color: '#FBBF24' }}>vTaskModbusTelemetry</span>(<span style={{ color: '#60A5FA' }}>void</span> *param) &#123;<br />
              &nbsp;&nbsp;<span style={{ color: '#9CA3AF' }}>// Modbus RTU 9600 Baud RS485</span><br />
              &nbsp;&nbsp;Serial2.begin(<span style={{ color: '#34D399' }}>9600</span>, SERIAL_8N1, <span style={{ color: '#F43F5E' }}>16</span>, <span style={{ color: '#F43F5E' }}>17</span>);<br />
              &nbsp;&nbsp;<span style={{ color: '#60A5FA' }}>for</span>(;;) &#123;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;uint16_t temp = readHoldingRegister(<span style={{ color: '#34D399' }}>0x0001</span>);<br />
              &nbsp;&nbsp;&nbsp;&nbsp;vTaskDelay(pdMS_TO_TICKS(<span style={{ color: '#34D399' }}>50</span>));<br />
              &nbsp;&nbsp;&#125;<br />
              &#125;
            </div>
          </TitaniumCard>
        </div>

        {/* CENTER: 3D ESP32 Industrial PCB */}
        <div
          style={{
            flex: 1,
            opacity: panelSpring2,
            perspective: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 320,
              height: 380,
              background: 'linear-gradient(135deg, #064E3B 0%, #022C22 100%)',
              borderRadius: 14,
              border: '2px solid rgba(16, 185, 129, 0.6)',
              boxShadow: '0 25px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(16, 185, 129, 0.3)',
              transform: `rotateY(${boardRotateY}deg) rotateX(${boardRotateX}deg)`,
              padding: 20,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* PCB Copper/Gold Traces */}
            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.4 }}>
              <path d="M 40 40 L 120 40 L 160 80 L 160 200" stroke="#FBBF24" strokeWidth="2" fill="none" />
              <path d="M 280 40 L 200 40 L 160 80" stroke="#FBBF24" strokeWidth="2" fill="none" />
              <path d="M 40 320 L 100 320 L 140 280 L 140 200" stroke="#FBBF24" strokeWidth="2" fill="none" />
              <path d="M 280 320 L 220 320 L 180 280 L 180 200" stroke="#FBBF24" strokeWidth="2" fill="none" />
            </svg>

            {/* ESP32 Shield Metal Can */}
            <div
              style={{
                width: 140,
                height: 180,
                margin: '20px auto',
                background: 'linear-gradient(135deg, #71717A 0%, #3F3F46 100%)',
                borderRadius: 8,
                border: '1px solid rgba(255, 255, 255, 0.3)',
                boxShadow: 'inset 0 1px 2px rgba(255, 255, 255, 0.4), 0 10px 20px rgba(0,0,0,0.5)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#E4E4E7',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 10,
                textAlign: 'center',
                padding: 10,
              }}
            >
              <div style={{ width: 40, height: 20, background: '#27272A', borderRadius: 3, marginBottom: 8 }} />
              <strong>ESP-WROOM-32D</strong>
              <span style={{ fontSize: 8, color: '#A1A1AA', marginTop: 4 }}>INDUSTRIAL CORE</span>
              <span style={{ fontSize: 8, color: PALETTE.cyan, marginTop: 4 }}>OPTO-ISOLATED</span>
            </div>

            {/* Terminal Blocks at bottom */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 30 }}>
              {['24V', 'GND', 'A+', 'B-', 'SCT', 'PT100'].map((pin, i) => (
                <div
                  key={i}
                  style={{
                    width: 38,
                    height: 28,
                    background: '#1E293B',
                    border: '1px solid #475569',
                    borderRadius: 4,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: 8,
                    color: '#38BDF8',
                    fontWeight: 'bold',
                  }}
                >
                  {pin}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* PANEL 3: Industrial BOM & Schematic */}
        <div style={{ flex: 1.1, opacity: panelSpring3 }}>
          <TitaniumCard
            accentColor="amber"
            style={{
              padding: '24px',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 11,
                color: PALETTE.amber,
                letterSpacing: 1.5,
                fontWeight: 700,
                marginBottom: 10,
              }}
            >
              02 // LISTA DE MATERIAIS (BOM INDUSTRIAL)
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 12,
                flex: 1,
              }}
            >
              {[
                { comp: 'MAX485 Transceiver', pin: 'GPIO 16 / 17', spec: 'RS485 Half-Duplex' },
                { comp: 'SCT-013 Sensor de Corrente', pin: 'GPIO 34 (ADC1)', spec: 'Até 100A Trifásico' },
                { comp: 'MAX31865 RTD Amplificador', pin: 'SPI / CH1', spec: 'Sensor PT100 Platina' },
                { comp: 'Isolador Galvânico 2.5kV', pin: 'Barramento DC', spec: 'Proteção contra surtos 24V' },
              ].map((row, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 6,
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <strong style={{ color: PALETTE.textPrimary }}>{row.comp}</strong>
                    <div style={{ color: PALETTE.textMuted, fontSize: 10 }}>{row.spec}</div>
                  </div>
                  <span
                    style={{
                      color: PALETTE.amber,
                      background: 'rgba(245, 158, 11, 0.1)',
                      padding: '3px 8px',
                      borderRadius: 4,
                      fontSize: 10,
                    }}
                  >
                    {row.pin}
                  </span>
                </div>
              ))}
            </div>
          </TitaniumCard>
        </div>
      </div>
    </div>
  );
};
