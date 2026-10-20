import React from 'react';
import { 
  Terminal, Sparkles, Download, ArrowRight, CheckCircle2, 
  Cpu, Code2, Play, Sliders, ShieldCheck
} from 'lucide-react';

interface HowItWorksProps {
  onStart: () => void;
}

export const HowItWorksSection: React.FC<HowItWorksProps> = ({ onStart }) => {
  const steps = [
    {
      num: '01',
      title: 'Descreva sua ideia ou selecione os componentes',
      subtitle: 'Entrada sem burocracia',
      desc: 'Informe o que você deseja criar em linguagem simples (ex.: "estufa automatizada com sensor de umidade de solo, display OLED e relé de irrigação") ou use o configurador guiado para apontar pinos e sensores específicos.',
      tag: 'BRIEFING GUIADO',
      tagColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
    },
    {
      num: '02',
      title: 'Estruturação & auditoria assistida por IA',
      subtitle: 'Motor RVUS 4.0 em ação',
      desc: 'O cluster neural gera a lógica do firmware ESP32 em C++, audita a pinagem para evitar conflitos de GPIO e constrói a estrutura de backend em Node.js com banco SQL e broker MQTT.',
      tag: 'AUDITORIA MECATRÔNICA',
      tagColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
    },
    {
      num: '03',
      title: 'Download imediato, simulação e gravação física',
      subtitle: 'Zero dependência de terceiros',
      desc: 'Valide as conexões no simulador Wokwi, baixe o arquivo .ZIP completo com código-fonte aberto e suba para o seu microcontrolador via PlatformIO ou Arduino IDE.',
      tag: 'EXPORTAÇÃO 1-CLIQUE',
      tagColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    }
  ];

  return (
    <section id="como-funciona" className="py-24 bg-[#030305] text-white relative border-t border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 mb-4">
            <Sliders size={14} />
            FLUXO TRANSPARENTE EM 3 PASSOS
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            Como funciona a Parvus Intelligence
          </h2>
          <p className="text-base sm:text-lg text-zinc-300 leading-relaxed font-sans">
            Do conceito inicial ao código compilável em minutos: uma jornada direta para transformar requisitos em uma base técnica sólida.
          </p>
        </div>

        {/* 3 Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14 items-stretch">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="bg-[#0C0D14]/90 border border-white/[0.08] hover:border-white/20 rounded-3xl p-7 flex flex-col justify-between backdrop-blur-xl transition-all shadow-xl hover:-translate-y-1 group"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="text-3xl font-extrabold font-mono text-zinc-500 group-hover:text-amber-400 transition-colors">
                    {step.num}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${step.tagColor}`}>
                    {step.tag}
                  </span>
                </div>

                <div className="text-[11px] font-mono uppercase text-zinc-400 mb-1">
                  {step.subtitle}
                </div>
                <h3 className="text-xl font-bold font-display text-white mb-3">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-sans mb-6">
                  {step.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-white/[0.06] flex items-center gap-2 text-xs font-mono text-zinc-400">
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                <span>Base técnica estruturada sem perda de tempo</span>
              </div>
            </div>
          ))}
        </div>

        {/* Action Callout */}
        <div className="max-w-4xl mx-auto p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-amber-500/10 via-cyan-500/10 to-emerald-500/10 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-6 backdrop-blur-2xl shadow-2xl text-center sm:text-left">
          <div>
            <h4 className="text-lg sm:text-xl font-bold font-display text-white mb-1">
              Pronto para estruturar o seu MVP de IoT?
            </h4>
            <p className="text-xs sm:text-sm text-zinc-300 font-sans">
              Comece agora com o Free Trial ou garanta sua cota de exportação avulsa.
            </p>
          </div>

          <button
            onClick={onStart}
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-mono font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-amber-500/25 transition-all cursor-pointer shrink-0 transform hover:-translate-y-0.5"
          >
            <span>Gerar meu primeiro projeto</span>
            <ArrowRight size={14} />
          </button>
        </div>

      </div>
    </section>
  );
};
