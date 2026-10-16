import React, { useState } from 'react';
import { 
  Code2, Cpu, Zap, ShieldAlert, Sparkles, Terminal, FileCode, CheckCircle2, 
  XCircle, Download, Database, Layers, ArrowRight, Play, Gamepad2, ShoppingCart, 
  Compass, AlertCircle, Wrench
} from 'lucide-react';
import { SnakeGame } from './SnakeGame';

export const AntiSlopPhilosophySection: React.FC<{ onExploreHardware: () => void }> = ({ onExploreHardware }) => {
  const [activeInstance, setActiveInstance] = useState<'software' | 'hardware'>('software');

  return (
    <section id="arquitetura" className="py-24 bg-[#030305] text-white relative border-t border-white/[0.06] overflow-hidden">
      {/* Background Subtle Gradient */}
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent blur-[160px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Title & Philosophy */}
        <div className="max-w-3xl mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-4">
            <Zap size={14} />
            MANIFESTO DE ENGENHARIA // ANTI-AI SLOP
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            A Filosofia Anti-Slop & Como o Rvus Opera
          </h2>
          <p className="text-base sm:text-lg text-zinc-300 leading-relaxed font-sans">
            A maioria dos geradores de IA falha miseravelmente porque encoraja a preguiça intelectual. No Rvus, substituímos alucinações vazias por <strong>Auditoria Técnica e Especificidade Extrema</strong>.
          </p>
        </div>

        {/* Brutal Contrast Banner: AI Slop vs Rvus Architect */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-16">
          {/* AI Slop Trap */}
          <div className="p-6 sm:p-8 rounded-3xl bg-rose-950/10 border border-rose-500/20 backdrop-blur-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono font-bold text-rose-400 uppercase tracking-wider">
                  O CICLO MEDÍOCRE DO "AI SLOP"
                </span>
                <XCircle size={20} className="text-rose-500" />
              </div>
              <h3 className="text-xl font-bold font-display text-white mb-3">
                "Faz um site aí pra mim..."
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-sans mb-4">
                O usuário digita três palavras preguiçosas. O modelo cospe um mockup estático, sem banco de dados, sem tratamento de erro, cheio de <em>"// implementar lógica aqui"</em>. O usuário tenta rodar, descobre que é inútil, culpa a ferramenta e sai frustrado dizendo que pagou por brinquedos quebrados.
              </p>
            </div>
            <div className="pt-4 border-t border-rose-500/10 text-[11px] font-mono text-rose-400 font-bold">
              DIAGNÓSTICO: CÓDIGO DESCARTÁVEL • ZERO UTILIDADE INDUSTRIAL
            </div>
          </div>

          {/* Rvus Standard */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-500/10 via-[#0C0D14] to-emerald-500/10 border border-amber-500/30 backdrop-blur-xl flex flex-col justify-between shadow-[0_0_35px_rgba(245,158,11,0.1)]">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                  O PADRÃO RVUS // USUÁRIO COMO ARQUITETO
                </span>
                <CheckCircle2 size={20} className="text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold font-display text-white mb-3">
                Especificidade Extrema = Soberania Total
              </h3>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-sans mb-4">
                Para extrair o poder máximo da máquina, você atua como um arquiteto: detalha o propósito, a modelagem de dados, a pinagem e o comportamento dos atuadores. O Rvus converte ideias complexas (desde monitores de pressão até telemetria de frotas industriais) em MVPs robustos, tangíveis e 100% editáveis, economizando semanas de trabalho braçal.
              </p>
            </div>
            <div className="pt-4 border-t border-amber-500/20 text-[11px] font-mono text-emerald-400 font-bold">
              DIAGNÓSTICO: ENGENHARIA DE PRODUÇÃO • EXPORTAÇÃO EXECUTÁVEL
            </div>
          </div>
        </div>

        {/* Two Instances Interactive Tabs */}
        <div className="mb-6 flex items-center justify-center">
          <div className="p-1.5 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-xl flex gap-2">
            <button
              onClick={() => setActiveInstance('software')}
              className={`px-5 py-2.5 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeInstance === 'software'
                  ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/25'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Code2 size={15} />
              INSTÂNCIA 01: ENGENHARIA DE SOFTWARE
            </button>
            <button
              onClick={() => setActiveInstance('hardware')}
              className={`px-5 py-2.5 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeInstance === 'hardware'
                  ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/25'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Cpu size={15} />
              INSTÂNCIA 02: HARDWARE & ECOSSISTEMA IOT
            </button>
          </div>
        </div>

        {/* Tab 1: Instância 01 (Engenharia de Software & Snake Game) */}
        {activeInstance === 'software' && (
          <div className="bg-[#0C0D14]/90 border border-white/[0.08] rounded-3xl p-6 sm:p-10 backdrop-blur-2xl shadow-2xl transition-all">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Left Column: Software Consulting Architecture */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Terminal size={12} />
                  CONSULTOR SÊNIOR // AUDITORIA TÉCNICA
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
                  O Rvus Não Apenas Cospe Código: Ele Interroga o Seu Propósito.
                </h3>

                <p className="text-sm text-zinc-300 leading-relaxed font-sans">
                  Se você pedir uma calculadora, o Rvus não devolve um HTML com botõezinhos infantis de somar. Ele analisa seu modelo de negócio: é uma calculadora científica com suporte a matrizes, uma calculadora financeira de amortização ou um <strong>motor de cálculo tributário empresarial com dashboard fiscal e emissão de relatórios</strong>?
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05]">
                    <div className="flex items-center gap-2 text-amber-400 font-mono text-xs font-bold mb-1">
                      <Database size={14} />
                      Banco de Dados Nativo
                    </div>
                    <p className="text-xs text-zinc-400 font-sans">
                      Schemas SQL relacionais estruturados ou SQLite embarcado sem setup complexo.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05]">
                    <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold mb-1">
                      <Download size={14} />
                      Exportação ZIP Letal (.bat)
                    </div>
                    <p className="text-xs text-zinc-400 font-sans">
                      Arquivo .ZIP pronto com inicializador <strong>INICIAR_SISTEMA.bat</strong>. Um duplo clique sobe o servidor na hora.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs font-mono text-amber-300 flex items-start gap-3">
                  <Sparkles size={16} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>UX Genial:</strong> Enquanto o cluster compila a topologia do seu sistema no background, a interface libera o mini-game da Cobrinha ao lado para você passar o tempo sem ansiedade de carregamento!
                  </span>
                </div>
              </div>

              {/* Right Column: Functional Snake Mini-Game */}
              <div className="lg:col-span-5 flex flex-col items-center">
                <SnakeGame />
              </div>

            </div>
          </div>
        )}

        {/* Tab 2: Instância 02 (Hardware & Ecossistema IoT) */}
        {activeInstance === 'hardware' && (
          <div className="bg-[#0C0D14]/90 border border-cyan-500/20 rounded-3xl p-6 sm:p-10 backdrop-blur-2xl shadow-2xl transition-all">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Left Column: Hardware Automation Engine */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <Cpu size={12} />
                  ECOSSISTEMA MECATRÔNICO & IOT
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold font-display text-white">
                  Da Ideia Livre ao Pacote Físico com Pinagem Auditada.
                </h3>

                <p className="text-sm text-zinc-300 leading-relaxed font-sans">
                  Você pode descrever sua bancada com placas e sensores exatos (ESP32, HX711, BMP280, Relés, MPU6050) ou apenas descrever sua necessidade em linguagem natural e deixar o Rvus arquitetar todo o circuito.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05]">
                    <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs font-bold mb-1">
                      <ShoppingCart size={14} />
                      Bill of Materials (BOM)
                    </div>
                    <p className="text-xs text-zinc-400 font-sans">
                      Varredura web em tempo real que estima custos reais das peças físicas para orçamentos.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05]">
                    <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold mb-1">
                      <Wrench size={14} />
                      Manual de Montagem & Pinagem
                    </div>
                    <p className="text-xs text-zinc-400 font-sans">
                      Diagrama de ligações pino a pino sem risco de curto-circuito ou sobrecorrente.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-xs font-mono text-cyan-300 flex items-start gap-3">
                  <CheckCircle2 size={16} className="text-cyan-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Pacote Completo:</strong> O Rvus empacota aplicativo mobile complementar, painel <em>index.html</em> para telemetria em produção, backend em Node.js, script de inicialização <em>.bat</em> e firmware em C++ pronto para gravação no PlatformIO ou Arduino IDE.
                  </span>
                </div>
              </div>

              {/* Right Column: Visual Feature Showcase */}
              <div className="lg:col-span-5 bg-black/50 border border-white/[0.08] rounded-2xl p-6 font-mono text-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                  <span className="text-zinc-400">PACOTE ENTREGUE NO DOWNLOAD:</span>
                  <span className="text-emerald-400 font-bold">100% COMPILADO</span>
                </div>

                <div className="space-y-2.5 text-zinc-300">
                  <div className="flex items-center gap-2">
                    <FileCode size={14} className="text-amber-400" />
                    <span>firmware.cpp (C++ PlatformIO nativo)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Layers size={14} className="text-cyan-400" />
                    <span>wokwi.json (Diagrama esquemático digital)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Terminal size={14} className="text-emerald-400" />
                    <span>server.js (Microsserviço broker MQTT + API)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Play size={14} className="text-amber-400" />
                    <span>INICIAR_SISTEMA.bat (1-Click Launcher local)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Database size={14} className="text-purple-400" />
                    <span>schema.sql (Persistência relacional de telemetria)</span>
                  </div>
                </div>

                <button
                  onClick={onExploreHardware}
                  className="w-full mt-4 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-cyan-500/20"
                >
                  VER MONTAGEM ESP32 NO SCROLL-LOCK
                  <ArrowRight size={14} />
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </section>
  );
};
