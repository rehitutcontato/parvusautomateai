import React, { useState } from 'react';
import { 
  Cpu, Terminal, FileCode, CheckCircle2, XCircle, Database, Layers, ArrowRight, Server, ShieldCheck, Play
} from 'lucide-react';
import { Button } from '../ui/Button';

export const AntiSlopPhilosophySection: React.FC<{ onExploreHardware: () => void }> = ({ onExploreHardware }) => {
  const [activeInstance, setActiveInstance] = useState<'hardware' | 'software'>('hardware');

  return (
    <section id="arquitetura" className="py-24 sm:py-32 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]/40">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        {/* Section Title */}
        <div className="max-w-2xl mb-16">
          <p className="text-xs font-medium tracking-widest uppercase text-[var(--fg-3)] mb-3">
            Engenharia Determinística
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Código real em vez de suposições.
          </h2>
          <p className="text-base sm:text-lg text-[var(--fg-2)] leading-relaxed font-sans">
            A maioria das ferramentas de IA gera trechos genéricos com conflitos de pinagem. Na Parvus, validamos tensões, strapping e barramentos antes de sintetizar qualquer código.
          </p>
        </div>

        {/* Contrast Grid: Superficial vs Deterministic */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Superficial */}
          <div className="bg-[var(--bg-1)] border border-[var(--line-1)]/40 rounded-3xl p-8 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-[var(--err)]">
                  IA Generativa Comum
                </span>
                <XCircle size={18} className="text-[var(--err)]" />
              </div>
              <h3 className="text-lg font-semibold text-[var(--fg-1)] mb-2">
                Snippets incompletos e pinagem com conflito
              </h3>
              <p className="text-sm text-[var(--fg-2)] leading-relaxed font-sans mb-4">
                Modelos genéricos ignoram níveis de tensão, ligam periféricos em pinos críticos de boot strapping e deixam trechos de código incompletos.
              </p>
            </div>
            <div className="pt-4 border-t border-[var(--line-1)]/40 text-xs font-mono text-[var(--fg-3)]">
              Resultado: travamento no boot e retrabalho de bancada.
            </div>
          </div>

          {/* Parvus Standard */}
          <div className="bg-[var(--bg-1)] border border-[var(--line-2)] rounded-3xl p-8 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-[var(--ok)]">
                  Padrão Parvus de Engenharia
                </span>
                <CheckCircle2 size={18} className="text-[var(--ok)]" />
              </div>
              <h3 className="text-lg font-semibold text-[var(--fg-1)] mb-2">
                Auditoria elétrica e firmware C++ compilável
              </h3>
              <p className="text-sm text-[var(--fg-2)] leading-relaxed font-sans mb-4">
                Validação de tensões 3.3V/5V, barramentos I2C/SPI e strapping pins antes de sintetizar o projeto para PlatformIO e Wokwi.
              </p>
            </div>
            <div className="pt-4 border-t border-[var(--line-1)]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
              <span className="text-[var(--ok)]">Resultado: pacote auditado pronto para simulação e compilação.</span>
              <a 
                href="#reel-zero-risco-hardware"
                className="inline-flex items-center gap-1.5 text-[var(--ok)] bg-[var(--ok-bg)] border border-[var(--ok-line)] hover:brightness-110 px-3 py-1 rounded-full transition-all shrink-0 w-fit text-[11px]"
              >
                <Play size={10} fill="currentColor" />
                <span>Ver filme: Auditoria Elétrica (0:08)</span>
              </a>
            </div>
          </div>
        </div>

        {/* Tabs - Apple Pill Style */}
        <div className="mb-6 flex items-center justify-center">
          <div className="p-1 rounded-full bg-[var(--bg-2)]/80 inline-flex gap-1 text-xs">
            <button
              onClick={() => setActiveInstance('hardware')}
              className={`px-4 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
                activeInstance === 'hardware'
                  ? 'bg-[var(--bg-0)] text-[var(--fg-1)] font-semibold shadow-xs'
                  : 'text-[var(--fg-3)] hover:text-[var(--fg-1)]'
              }`}
            >
              <Cpu size={13} />
              Sistemas embarcados
            </button>
            <button
              onClick={() => setActiveInstance('software')}
              className={`px-4 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
                activeInstance === 'software'
                  ? 'bg-[var(--bg-0)] text-[var(--fg-1)] font-semibold shadow-xs'
                  : 'text-[var(--fg-3)] hover:text-[var(--fg-1)]'
              }`}
            >
              <Server size={13} />
              Infraestrutura de dados
            </button>
          </div>
        </div>

        {/* Tab 1: Hardware */}
        {activeInstance === 'hardware' && (
          <div className="border border-[var(--line-1)]/40 rounded-3xl bg-[var(--bg-1)] p-8 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-xl font-semibold text-[var(--fg-1)]">
                  Da especificação ao pacote físico com pinagem auditada
                </h3>
                <p className="text-sm text-[var(--fg-2)] leading-relaxed font-sans">
                  Especifique nós com módulos de precisão (ESP32-S3, RS-485 Modbus, barramento CAN, sensores I2C/SPI). O motor entrega o código compilável para esteira PlatformIO.
                </p>

                <div className="border-l-2 border-[var(--ok)] pl-3.5 py-1 text-xs font-mono text-[var(--fg-2)] flex items-start gap-2.5">
                  <CheckCircle2 size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>
                    Pacote com firmware C++ PlatformIO, esquema JSON para Wokwi, driver WebSerial e contêiner Docker pronto.
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 font-mono text-xs space-y-3">
                <div className="text-xs text-[var(--fg-3)] pb-2 border-b border-[var(--line-1)]/40">
                  Entregáveis do pacote:
                </div>
                <div className="space-y-2 text-[var(--fg-2)]">
                  <div className="flex items-center gap-2"><FileCode size={13} className="text-[var(--fg-3)]" /> firmware.cpp (C++ nativo)</div>
                  <div className="flex items-center gap-2"><Layers size={13} className="text-[var(--fg-3)]" /> diagram.json (Wokwi)</div>
                  <div className="flex items-center gap-2"><Terminal size={13} className="text-[var(--fg-3)]" /> telemetria.ts (WebSerial)</div>
                  <div className="flex items-center gap-2"><Server size={13} className="text-[var(--fg-3)]" /> docker-compose.yml (MQTT)</div>
                  <div className="flex items-center gap-2"><Database size={13} className="text-[var(--fg-3)]" /> schema.sql (Séries temporais)</div>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full justify-center mt-3 rounded-full"
                  onClick={onExploreHardware}
                  icon={<ArrowRight size={13} />}
                >
                  Ver montagem interativa
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Software */}
        {activeInstance === 'software' && (
          <div className="border border-[var(--line-1)]/40 rounded-3xl bg-[var(--bg-1)] p-8 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-xl font-semibold text-[var(--fg-1)]">
                  Estrutura de dados e telemetria para operações críticas
                </h3>
                <p className="text-sm text-[var(--fg-2)] leading-relaxed font-sans">
                  Sem perda de tempo configurando brokers MQTT e rotas de ingestão. A Parvus gera serviços Docker com reconexão automática, validação de contrato JSON e persistência relacional pronta para deploy.
                </p>

                <div className="border-l-2 border-[var(--ok)] pl-3.5 py-1 text-xs font-mono text-[var(--fg-2)] flex items-start gap-2.5">
                  <ShieldCheck size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>
                    Contrato único entre firmware ESP32, broker EMQX/Mosquitto, API Node.js e schema SQL particionado.
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-[var(--bg-0)] border border-[var(--line-1)] p-5 font-mono text-xs space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[var(--line-1)]">
                    <span className="text-[var(--fg-1)] font-semibold">Pipeline Determinístico</span>
                    <span className="text-[11px] text-[var(--ok)] bg-[var(--ok-bg)] px-2 py-0.5 rounded border border-[var(--ok-line)]">
                      Contract-First
                    </span>
                  </div>
                  <div className="space-y-2.5 text-[var(--fg-2)]">
                    <div className="p-2.5 rounded-lg bg-[var(--bg-1)] border border-[var(--line-1)] flex items-center justify-between">
                      <span>1. Nó ESP32 (MQTT QoS 1)</span>
                      <span className="text-[11px] text-[var(--fg-3)]">JSON / 115200b</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[var(--bg-1)] border border-[var(--line-1)] flex items-center justify-between">
                      <span>2. Broker EMQX (Docker)</span>
                      <span className="text-[11px] text-[var(--fg-3)]">TCP :1883</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[var(--bg-1)] border border-[var(--line-1)] flex items-center justify-between">
                      <span>3. API Express + Helmet</span>
                      <span className="text-[11px] text-[var(--fg-3)]">REST / WS</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[var(--bg-1)] border border-[var(--line-1)] flex items-center justify-between">
                      <span>4. PostgreSQL Time-Series</span>
                      <span className="text-[11px] text-[var(--ok)]">RLS + Índices</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
