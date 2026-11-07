import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Cpu, Zap, Layers, Box, Terminal, Power, Radio, ShieldCheck } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { StatusDot } from '../ui/StatusDot';
import { Esp32ModelViewer } from './Esp32ModelViewer';
import { feedback } from '../../lib/feedback';

interface Esp32ScrollStageProps {
  onUnlockHardware: () => void;
}

interface PinDetail {
  name: string;
  label: string;
  type: string;
  voltage: string;
  role: string;
  audit: string;
  ledTrigger?: boolean;
}

const PIN_AUDIT_DATA: Record<string, PinDetail> = {
  'GPIO2': {
    name: 'GPIO 2',
    label: 'LED Onboard & PWM',
    type: 'Digital I/O / Strapping Seguro',
    voltage: '3.3V LVTTL',
    role: 'Sinalizador visual de telemetria e heartbeat do sistema.',
    audit: 'Pino de strapping do ESP32. A Parvus garante pull-down durante o boot para inicialização segura em flash SPI.',
    ledTrigger: true,
  },
  'GPIO21': {
    name: 'GPIO 21',
    label: 'I2C SDA (Linha de Dados)',
    type: 'Barramento Serial I2C',
    voltage: '3.3V Bidirecional',
    role: 'Canal de dados serial para sensores mecatrônicos e displays OLED SSD1306.',
    audit: 'Pull-up interno ativado de 4.7kΩ no firmware C++ para evitar ruído e reflexão de onda.',
  },
  'GPIO22': {
    name: 'GPIO 22',
    label: 'I2C SCL (Linha de Clock)',
    type: 'Barramento Serial I2C (400kHz)',
    voltage: '3.3V Saída de Clock',
    role: 'Sincronização determinística de periféricos em alta frequência sem atrasos bloqueantes.',
    audit: 'Protegido contra interferência eletromagnética (EMI) por filtragem por software na camada FreeRTOS.',
  },
  'GPIO19': {
    name: 'GPIO 19',
    label: 'Relé de Corte 220V',
    type: 'Saída Digital de Alta Potência',
    voltage: '3.3V / Optoisolado',
    role: 'Comando de chaveamento mecânico para parada de emergência e intertravamento de carga.',
    audit: 'Roteamento seguro com isolamento galvânico: zero retorno indutivo de bobina para o núcleo Xtensa.',
  },
  '3V3': {
    name: '3V3',
    label: 'Trilha de Potência 3.3V',
    type: 'Alimentação Regulada',
    voltage: '3.3V DC (800mA)',
    role: 'Saída do regulador LDO AMS1117 para sensores periféricos.',
    audit: 'Filtragem por capacitores de desacoplamento de tântalo de 10µF + 100nF na linha.',
  },
  'GND': {
    name: 'GND',
    label: 'Plano de Terra Comum',
    type: 'Referência Elétrica 0V',
    voltage: '0V (Ground)',
    role: 'Retorno de corrente comum para microcontrolador, sensores e transistores de chaveamento.',
    audit: 'Plano de terra contínuo em malha sólida de cobre para minimizar ruído de alta frequência.',
  },
  'GPIO0': {
    name: 'GPIO 0',
    label: 'Boot / Strapping Pin',
    type: 'Pino Crítico de Inicialização',
    voltage: '3.3V Pull-Up Nativo',
    role: 'Seleção do modo de operação (Modo Execução vs. Modo Gravação UART).',
    audit: 'Travamento preventivo: a Parvus nunca aloca atuadores indutivos no GPIO 0 para evitar travamento em bootloader.',
  },
};

export const Esp32ScrollStage: React.FC<Esp32ScrollStageProps> = ({ onUnlockHardware }) => {
  const [activeTab, setActiveTab] = useState<'pinout' | 'bench' | 'exploded'>('pinout');
  const [selectedPin, setSelectedPin] = useState<string>('GPIO2');
  const [isEnergized, setIsEnergized] = useState<boolean>(true);
  const [ledState, setLedState] = useState<boolean>(true);
  const [explodedProgress, setExplodedProgress] = useState<number>(0);

  // Serial UART Logs
  const [serialLogs, setSerialLogs] = useState<Array<{ time: string; text: string; type: 'info' | 'success' | 'warn' }>>([
    { time: '00:00:01', text: '[BOOT] ESP32-WROOM-32 inicializado. Core 0 & Core 1 @ 240MHz.', type: 'info' },
    { time: '00:00:02', text: '[POWER] Regulador AMS1117 ativo: 3.30V nominais estáveis.', type: 'info' },
    { time: '00:00:03', text: '[AUDIT] 0 conflitos de strapping detectados. GPIOs seguros.', type: 'success' },
    { time: '00:00:04', text: '[STATUS] LED Onboard GPIO 2 HIGH (Telemetria Online).', type: 'success' },
  ]);

  const addSerialLog = (text: string, type: 'info' | 'success' | 'warn' = 'info') => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    setSerialLogs(prev => [...prev.slice(-7), { time: timeStr, text, type }]);
  };

  const handleSelectPin = (pinKey: string) => {
    feedback('tap');
    setSelectedPin(pinKey);
    const pin = PIN_AUDIT_DATA[pinKey];
    if (pin) {
      addSerialLog(`[INSPEÇÃO] Pino ${pin.name} selecionado: ${pin.label} (${pin.voltage})`, 'info');
      if (pin.ledTrigger) {
        setLedState(true);
      }
    }
  };

  const handleTogglePower = () => {
    feedback('toggle');
    const next = !isEnergized;
    setIsEnergized(next);
    if (!next) {
      setLedState(false);
      addSerialLog('[POWER] Barramento 3.3V desenergizado.', 'warn');
    } else {
      setLedState(true);
      addSerialLog('[POWER] Barramento 3.3V energizado via USB-UART.', 'success');
    }
  };

  const handleToggleLed = () => {
    if (!isEnergized) {
      feedback('warn');
      addSerialLog('[ERR] Não é possível alternar LED: placa sem alimentação 3.3V.', 'warn');
      return;
    }
    feedback('toggle');
    const next = !ledState;
    setLedState(next);
    addSerialLog(`[GPIO 2] Sinal digital: ${next ? 'HIGH (LED Ligado)' : 'LOW (LED Apagado)'}`, next ? 'success' : 'info');
  };

  const handleInjectI2c = () => {
    if (!isEnergized) {
      feedback('warn');
      addSerialLog('[ERR] Barramento I2C offline (sem alimentação).', 'warn');
      return;
    }
    feedback('tap');
    addSerialLog('[I2C:0x3C] Varredura SDA/SCL: ACK recebido com sucesso do display OLED SSD1306.', 'success');
  };

  const handleTriggerRelay = () => {
    if (!isEnergized) {
      feedback('warn');
      addSerialLog('[ERR] Relé inativo: placa desenergizada.', 'warn');
      return;
    }
    feedback('tap');
    addSerialLog('[RELÉ:GPIO19] Pulso HIGH 100ms: Intertravamento de corte acionado com segurança.', 'warn');
  };

  const currentPinInfo = PIN_AUDIT_DATA[selectedPin] || PIN_AUDIT_DATA['GPIO2'];

  return (
    <section id="demonstracao" className="relative bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]/40 py-24 sm:py-32 transition-colors">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs font-medium tracking-widest uppercase text-[var(--fg-3)] mb-3">
            ESP32 3D Interativo
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Interaja com o microcontrolador em tempo real.
          </h2>
          <p className="text-base sm:text-lg text-[var(--fg-2)] leading-relaxed max-w-2xl mx-auto">
            Gire o ESP32 em 3D, inspecione pinos auditados contra curto-circuito e teste comandos elétricos antes de ir para a bancada.
          </p>
        </div>

        {/* Interactive Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-8">
          
          {/* Main 3D Stage (Col 7) */}
          <div className="lg:col-span-7 border border-[var(--line-1)]/40 rounded-3xl bg-[var(--bg-1)] overflow-hidden flex flex-col justify-between shadow-sm">
            
            {/* Header Tabs - Apple Pill Style */}
            <div className="px-5 py-3.5 bg-[var(--bg-1)] border-b border-[var(--line-1)]/40 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 p-1 bg-[var(--bg-2)]/80 rounded-full">
                <button
                  type="button"
                  onClick={() => {
                    feedback('tap');
                    setActiveTab('pinout');
                    setExplodedProgress(0);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'pinout'
                      ? 'bg-[var(--bg-0)] text-[var(--fg-1)] font-semibold shadow-xs'
                      : 'text-[var(--fg-3)] hover:text-[var(--fg-1)]'
                  }`}
                >
                  <Radio size={13} className="text-[var(--info)]" />
                  Inspeção de GPIOs
                </button>

                <button
                  type="button"
                  onClick={() => {
                    feedback('tap');
                    setActiveTab('bench');
                    setExplodedProgress(0);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'bench'
                      ? 'bg-[var(--bg-0)] text-[var(--fg-1)] font-semibold shadow-xs'
                      : 'text-[var(--fg-3)] hover:text-[var(--fg-1)]'
                  }`}
                >
                  <Power size={13} className="text-[var(--ok)]" />
                  Bancada Virtual
                </button>

                <button
                  type="button"
                  onClick={() => {
                    feedback('tap');
                    setActiveTab('exploded');
                    setExplodedProgress(1.0);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'exploded'
                      ? 'bg-[var(--bg-0)] text-[var(--fg-1)] font-semibold shadow-xs'
                      : 'text-[var(--fg-3)] hover:text-[var(--fg-1)]'
                  }`}
                >
                  <Layers size={13} className="text-[var(--warn)]" />
                  Explodido 3D
                </button>
              </div>

              {/* Live Status Indicators */}
              <div className="flex items-center gap-2 text-xs font-mono pr-2">
                <StatusDot status={isEnergized ? 'ok' : 'idle'} />
                <span className="text-[var(--fg-3)]">
                  {isEnergized ? '3.3V Ativo' : 'Desenergizado'}
                </span>
              </div>
            </div>

            {/* 3D WebGL Canvas */}
            <div className="relative w-full h-[390px] min-h-[390px] bg-[var(--bg-0)] flex items-center justify-center overflow-hidden">
              <Esp32ModelViewer
                isEnergized={isEnergized}
                ledState={ledState}
                explodedProgress={explodedProgress}
                highlightPin={activeTab === 'pinout' ? selectedPin : null}
                onSelectPin={handleSelectPin}
                className="w-full h-full min-h-[390px]"
              />
            </div>

            {/* Context Sub-bar for Each Tab */}
            {activeTab === 'pinout' && (
              <div className="p-5 border-t border-[var(--line-1)]/40 bg-[var(--bg-1)]">
                <div className="text-xs text-[var(--fg-3)] mb-3">
                  Selecione um pino para destacar no modelo 3D:
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(PIN_AUDIT_DATA).map((key) => {
                    const pin = PIN_AUDIT_DATA[key];
                    const isSelected = selectedPin === key;
                    return (
                      <button
                        key={key}
                        onClick={() => handleSelectPin(key)}
                        className={`px-3 py-1 rounded-full text-xs font-mono transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--fg-1)] text-[var(--bg-0)] font-semibold shadow-xs'
                            : 'bg-[var(--bg-2)] text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-3)]'
                        }`}
                      >
                        {pin.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'bench' && (
              <div className="p-5 border-t border-[var(--line-1)]/40 bg-[var(--bg-1)] flex flex-col gap-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <Button
                      variant={isEnergized ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={handleTogglePower}
                      icon={<Power size={13} />}
                      className="rounded-full cursor-pointer px-3.5"
                    >
                      {isEnergized ? 'Desligar 3.3V' : 'Energizar Placa'}
                    </Button>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleToggleLed}
                      disabled={!isEnergized}
                      className="rounded-full cursor-pointer px-3.5"
                    >
                      LED GPIO 2: {ledState ? 'Ligado' : 'Desligado'}
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleInjectI2c}
                      disabled={!isEnergized}
                      className="rounded-full cursor-pointer px-3.5"
                    >
                      Varredura I2C (0x3C)
                    </Button>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleTriggerRelay}
                      disabled={!isEnergized}
                      className="rounded-full cursor-pointer px-3.5"
                    >
                      Disparar Relé (GPIO 19)
                    </Button>
                  </div>
                </div>

                {/* Serial Monitor Feed */}
                <div className="rounded-2xl bg-[var(--bg-0)] border border-[var(--line-1)]/40 p-3 font-mono text-[11px] text-[var(--fg-2)] leading-relaxed h-[84px] overflow-y-auto">
                  {serialLogs.map((log, idx) => (
                    <div key={idx} className="flex items-baseline gap-2">
                      <span className="text-[var(--fg-4)] text-[10px]">{log.time}</span>
                      <span className={log.type === 'success' ? 'text-[var(--ok)]' : log.type === 'warn' ? 'text-[var(--warn)]' : 'text-[var(--fg-2)]'}>
                        {log.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'exploded' && (
              <div className="p-5 border-t border-[var(--line-1)]/40 bg-[var(--bg-1)]">
                <div className="flex items-center justify-between text-xs font-mono text-[var(--fg-2)] mb-2">
                  <span>Elevação da Blindagem RF:</span>
                  <span className="font-semibold text-[var(--fg-1)]">{Math.round(explodedProgress * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={explodedProgress}
                  onChange={(e) => setExplodedProgress(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-[var(--bg-3)] rounded-lg appearance-none cursor-pointer accent-[var(--fg-1)] mb-3"
                />
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-[var(--fg-3)]">
                  <button
                    onClick={() => setExplodedProgress(0)}
                    className="hover:text-[var(--fg-1)] cursor-pointer"
                  >
                    0% Montado
                  </button>
                  <span className="text-[var(--fg-3)] text-[11px]">
                    Xtensa LX6 • Cristal 40MHz • Flash SPI 4MB
                  </span>
                  <button
                    onClick={() => setExplodedProgress(1)}
                    className="hover:text-[var(--fg-1)] cursor-pointer"
                  >
                    Explodido Total
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Right Card: Technical Insight & Conversão (Col 5) */}
          <div className="lg:col-span-5 p-8 rounded-3xl bg-[var(--bg-1)] border border-[var(--line-1)]/40 flex flex-col justify-between shadow-sm">
            <div>
              <div className="pb-3 border-b border-[var(--line-1)]/40 mb-6">
                <span className="text-xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
                  Inspeção Técnica
                </span>
              </div>

              {activeTab === 'pinout' ? (
                <div>
                  <h3 className="text-2xl font-semibold text-[var(--fg-1)] mb-2">
                    {currentPinInfo.name} — {currentPinInfo.label}
                  </h3>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-2)]/80 text-xs font-mono text-[var(--fg-2)] mb-4">
                    <span>{currentPinInfo.type}</span>
                    <span>•</span>
                    <span>{currentPinInfo.voltage}</span>
                  </div>
                  <p className="text-sm text-[var(--fg-2)] leading-relaxed font-sans mb-5">
                    {currentPinInfo.role}
                  </p>
                  <div className="border-l-2 border-[var(--ok)] pl-3.5 py-1 text-xs text-[var(--fg-2)] font-mono leading-relaxed mb-6">
                    <span className="text-[var(--ok)] font-medium block mb-1">Auditoria de Pinos:</span>
                    {currentPinInfo.audit}
                  </div>
                </div>
              ) : activeTab === 'bench' ? (
                <div>
                  <h3 className="text-2xl font-semibold text-[var(--fg-1)] mb-2">
                    Bancada Virtual Ativa
                  </h3>
                  <p className="text-sm text-[var(--fg-2)] leading-relaxed font-sans mb-5">
                    Teste o comportamento elétrico do microcontrolador e confirme a integridade dos pinos antes mesmo de comprar componentes ou ligar a fonte.
                  </p>
                  <div className="space-y-2.5 mb-6 text-xs text-[var(--fg-2)] font-mono">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-[var(--ok)] shrink-0" />
                      <span>Zero risco de queimar entradas analógicas</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-[var(--ok)] shrink-0" />
                      <span>Validação de relé e intertravamento de carga</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-[var(--ok)] shrink-0" />
                      <span>Console serial UART emulando telemetria em 115200 baud</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <h3 className="text-2xl font-semibold text-[var(--fg-1)] mb-2">
                    Arquitetura Física 3D
                  </h3>
                  <p className="text-sm text-[var(--fg-2)] leading-relaxed font-sans mb-5">
                    Veja a estrutura interna do módulo ESP32-WROOM-32. Cada traço de antena, plano de terra e componente é auditado para garantir imunidade contra ruído.
                  </p>
                  <div className="space-y-2.5 mb-6 text-xs text-[var(--fg-2)] font-mono">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-[var(--ok)] shrink-0" />
                      <span>Processador Xtensa 32-bit Dual-Core 240MHz</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-[var(--ok)] shrink-0" />
                      <span>Memória Flash SPI 4MB</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-[var(--ok)] shrink-0" />
                      <span>Antena PCB sintonizada em 2.4GHz</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* High-Contrast Primary CTA Button */}
            <div className="pt-5 border-t border-[var(--line-1)]/40">
              <Button
                variant="primary"
                size="lg"
                className="w-full justify-center text-sm font-semibold cursor-pointer shadow-sm rounded-full py-3.5"
                onClick={onUnlockHardware}
                icon={<ArrowRight size={15} />}
              >
                Iniciar Projeto Grátis
              </Button>
              <div className="text-center text-xs text-[var(--fg-3)] mt-2.5">
                1ª geração gratuita para testar na tela
              </div>
            </div>

          </div>

        </div>

        {/* Footnote */}
        <div className="flex flex-wrap items-center justify-between text-xs text-[var(--fg-3)] pt-6 border-t border-[var(--line-1)]/40">
          <span>ESP32-WROOM-32 · PlatformIO &amp; Wokwi</span>
          <span>Propriedade total do código exportado</span>
        </div>

      </div>
    </section>
  );
};

export default Esp32ScrollStage;
