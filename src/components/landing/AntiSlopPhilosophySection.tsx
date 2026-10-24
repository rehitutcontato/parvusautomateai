import React, { useState } from 'react';
import { 
  Code2, Cpu, Zap, ShieldAlert, Sparkles, Terminal, FileCode, CheckCircle2, 
  XCircle, Download, Database, Layers, ArrowRight, Play, ShoppingCart, 
  Compass, AlertCircle, Wrench, ShieldCheck, Server
} from 'lucide-react';
import { SnakeGame } from './SnakeGame';

export const AntiSlopPhilosophySection: React.FC<{ onExploreHardware: () => void }> = ({ onExploreHardware }) => {
  const [activeInstance, setActiveInstance] = useState<'software' | 'hardware'>('hardware');

  return (
    <section id="arquitetura" className="py-24 bg-[#070A0F] text-white relative border-t border-white/[0.08] overflow-hidden">
      {/* Background Subtle Gradient */}
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-gradient-to-r from-sky-500/10 via-slate-800/10 to-transparent blur-[160px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Title & Philosophy */}
        <div className="max-w-3xl mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-sky-400/10 text-sky-300 border border-sky-400/20 mb-4">
            <ShieldCheck size={14} className="text-sky-400" />
            MANIFESTO DE ENGENHARIA // AUDITORIA DETERMINÍSTICA
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            A Filosofia Anti-Slop &amp; Precisão de Firmware
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed font-sans">
            A maioria dos geradores de IA entrega código descartável com alucinações e pinagens conflitantes. Na Parvus Intelligence, substituímos mockups cosméticos por <strong>especificidade matemática, conformidade elétrica e pacotes C++ auditados</strong> prontos para o chão de fábrica.
          </p>
        </div>

        {/* Brutal Contrast Banner: AI Slop vs Rvus Architect */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-16">
          {/* AI Slop Trap */}
          <div className="p-6 sm:p-8 rounded-3xl bg-rose-950/10 border border-rose-500/20 backdrop-blur-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono font-bold text-rose-400 uppercase tracking-wider">
                  O PARADIGMA INADEQUADO DE "AI SLOP"
                </span>
                <XCircle size={20} className="text-rose-500" />
              </div>
              <h3 className="text-xl font-bold font-display text-white mb-3">
                Snippets Incompletos e Conflitos de Hardware
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-sans mb-4">
                Modelos de linguagem genéricos geram códigos que ignoram níveis de tensão, queimam GPIOs analógicos exclusivos por conectar barramentos errados e deixam comentários como <em>"// implementar lógica aqui"</em>. O resultado é atraso operacional, retrabalho em bancada e custos desnecessários.
              </p>
            </div>
            <div className="pt-4 border-t border-rose-500/10 text-[11px] font-mono text-rose-400 font-bold">
              DIAGNÓSTICO: CÓDIGO DESCARTÁVEL • INCOMPATIBILIDADE FÍSICA
            </div>
          </div>

          {/* Rvus Standard */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0E131D]/80 border border-sky-400/30 backdrop-blur-xl flex flex-col justify-between shadow-[0_0_35px_rgba(56,189,248,0.06)]">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono font-bold text-sky-400 uppercase tracking-wider">
                  PADRÃO PARVUS // ENGENHARIA DE ALTA PRECISÃO
                </span>
                <CheckCircle2 size={20} className="text-sky-400" />
              </div>
              <h3 className="text-xl font-bold font-display text-white mb-3">
                Auditoria de Circuito &amp; Código Compilável
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans mb-4">
                O motor RVUS 4.0 valida tensões, barramentos I2C/SPI/CAN/Modbus e consumo elétrico antes de emitir qualquer linha de código. O resultado é um pacote completo: firmware C++ tipado para PlatformIO, esquemáticos para Wokwi, telemetria WebSerial e contêineres Docker auditados.
              </p>
            </div>
            <div className="pt-4 border-t border-white/10 text-[11px] font-mono text-sky-400 font-bold">
              DIAGNÓSTICO: ENGENHARIA INDUSTRIAL • PRONTO PARA IMPLANTAÇÃO
            </div>
          </div>
        </div>

        {/* Two Instances Interactive Tabs */}
        <div className="mb-8 flex items-center justify-center">
          <div className="p-1.5 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-xl flex gap-2">
            <button
              onClick={() => setActiveInstance('hardware')}
              className={`px-5 py-2.5 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeInstance === 'hardware'
                  ? 'bg-white text-[#070A0F] shadow-lg shadow-white/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Cpu size={15} className="text-sky-600" />
              SISTEMAS EMBARCADOS &amp; IOT INDUSTRIAL
            </button>
            <button
              onClick={() => setActiveInstance('software')}
              className={`px-5 py-2.5 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeInstance === 'software'
                  ? 'bg-white text-[#070A0F] shadow-lg shadow-white/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Server size={15} className="text-sky-600" />
              INFRAESTRUTURA DE DADOS &amp; BACKEND
            </button>
          </div>
        </div>

        {/* Tab 1: Hardware & Ecossistema IoT Industrial */}
        {activeInstance === 'hardware' && (
          <div className="bg-[#0E131D]/80 border border-white/[0.08] rounded-3xl p-6 sm:p-10 backdrop-blur-2xl shadow-2xl transition-all">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Left Column: Hardware Automation Engine */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-sky-400/10 text-sky-300 border border-sky-400/20">
                  <Cpu size={12} className="text-sky-400" />
                  MOTOR DE FIRMWARE &amp; AUDITORIA ELÉTRICA
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
                  Da Especificação Técnica ao Pacote Físico com Pinagem Auditada.
                </h3>

                <p className="text-sm text-slate-300 leading-relaxed font-sans">
                  Especifique nós com módulos de alta precisão (ESP32-S3, transceivers RS-485 Modbus, barramento CAN, sensores I2C/SPI e conversores ADC calibrados). O motor sintetiza a pinagem sem conflitos e entrega o código compilável para esteira PlatformIO.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05]">
                    <div className="flex items-center gap-2 text-sky-400 font-mono text-xs font-bold mb-1">
                      <ShoppingCart size={14} />
                      BOM &amp; Homologação de Peças
                    </div>
                    <p className="text-xs text-slate-400 font-sans">
                      Mapeamento de componentes industriais homologados com estimativa de disponibilidade e custo.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05]">
                    <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold mb-1">
                      <Wrench size={14} />
                      Esquemático Auditado &amp; Wokwi
                    </div>
                    <p className="text-xs text-slate-400 font-sans">
                      Diagrama de conexões com verificação estrita de níveis de tensão e barramentos compartilhados.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-sky-400/10 border border-sky-400/20 text-xs font-mono text-sky-300 flex items-start gap-3">
                  <CheckCircle2 size={16} className="text-sky-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Pacote de Produção:</strong> Firmware C++ PlatformIO, esquema JSON para Wokwi, console WebSerial API para diagnóstico USB no navegador e contêiner Docker para o broker MQTT.
                  </span>
                </div>
              </div>

              {/* Right Column: Visual Feature Showcase */}
              <div className="lg:col-span-5 bg-black/50 border border-white/[0.08] rounded-2xl p-6 font-mono text-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                  <span className="text-slate-400">ENTREGÁVEIS DO PACOTE:</span>
                  <span className="text-emerald-400 font-bold">100% AUDITADO</span>
                </div>

                <div className="space-y-2.5 text-slate-300">
                  <div className="flex items-center gap-2">
                    <FileCode size={14} className="text-sky-400" />
                    <span>firmware.cpp (C++ PlatformIO nativo)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Layers size={14} className="text-slate-300" />
                    <span>wokwi.json (Diagrama esquemático digital)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Terminal size={14} className="text-cyan-400" />
                    <span>webserial-telemetry.html (Diagnóstico via USB)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Server size={14} className="text-indigo-400" />
                    <span>docker-compose.yml (Broker MQTT & Ingestão)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Database size={14} className="text-purple-400" />
                    <span>schema.sql (Persistência relacional de telemetria)</span>
                  </div>
                </div>

                <button
                  onClick={onExploreHardware}
                  className="w-full mt-4 py-3 rounded-xl bg-white hover:bg-slate-200 text-[#070A0F] font-mono font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-white/10"
                >
                  VER MONTAGEM ESP32 NO SCROLL-LOCK
                  <ArrowRight size={14} />
                </button>
              </div>

            </div>
          </div>
        )}

        {/* Tab 2: Backend & Infraestrutura de Dados */}
        {activeInstance === 'software' && (
          <div className="bg-[#0E131D]/80 border border-white/[0.08] rounded-3xl p-6 sm:p-10 backdrop-blur-2xl shadow-2xl transition-all">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Left Column: Software Consulting Architecture */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-sky-400/10 text-sky-300 border border-sky-400/20">
                  <Terminal size={12} className="text-sky-400" />
                  ARQUITETURA DE DADOS // INGESTÃO DE TELEMETRIA
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
                  Estrutura de Backend e Telemetria para Operações Críticas.
                </h3>

                <p className="text-sm text-slate-300 leading-relaxed font-sans">
                  Sua equipe não precisa perder tempo configurando brokers MQTT, rotas de ingestão e conexões de banco de dados. A Parvus gera serviços em contêineres Docker com tratamento de reconexão e persistência relacional otimizada.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05]">
                    <div className="flex items-center gap-2 text-sky-400 font-mono text-xs font-bold mb-1">
                      <Database size={14} />
                      Persistência SQL Temporal
                    </div>
                    <p className="text-xs text-slate-400 font-sans">
                      Schemas relacionais estruturados para índices temporais e séries de telemetria contínua.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05]">
                    <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold mb-1">
                      <Server size={14} />
                      Contêiner Docker Pronto
                    </div>
                    <p className="text-xs text-slate-400 font-sans">
                      Ambiente isolado com <strong>docker-compose up</strong> para subir broker e API em segundos.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-sky-400/10 border border-sky-400/20 text-xs font-mono text-sky-300 flex items-start gap-3">
                  <Sparkles size={16} className="text-sky-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Interatividade de Engenharia:</strong> Teste o simulador de lógica e controle de estados no painel ao lado enquanto o motor estrutura a arquitetura da sua planta.
                  </span>
                </div>
              </div>

              {/* Right Column: Mini Interactive Sandbox */}
              <div className="lg:col-span-5 flex flex-col items-center">
                <SnakeGame />
              </div>

            </div>
          </div>
        )}

      </div>
    </section>
  );
};
