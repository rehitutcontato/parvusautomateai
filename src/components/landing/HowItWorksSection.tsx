import React from 'react';
import { 
  Terminal, Sparkles, Download, ArrowRight, CheckCircle2, 
  Cpu, Code2, Play, Sliders, ShieldCheck, Binary, Workflow
} from 'lucide-react';

interface HowItWorksProps {
  onStart: () => void;
}

export const HowItWorksSection: React.FC<HowItWorksProps> = ({ onStart }) => {
  const steps = [
    {
      num: '01',
      title: 'Especificação Técnica ou Seleção de Componentes',
      subtitle: 'Entrada de Engenharia Estruturada',
      desc: 'Insira o descritivo de requisitos do sistema ciberfísico em linguagem técnica ou utilize nossa biblioteca de sensores e atuadores homologados para mapear barramentos, tensões e protocolos de comunicação.',
      tag: 'BRIEFING DE ENGENHARIA',
      tagColor: 'text-sky-300 bg-sky-400/10 border-sky-400/20'
    },
    {
      num: '02',
      title: 'Síntese de Firmware & Auditoria Elétrica Determinística',
      subtitle: 'Motor RVUS 4.0 em Ação',
      desc: 'O motor matemático audita cada nó de hardware contra colisões de tensão (3.3V/5V), saturação de barramentos (I2C/SPI/CAN/RS-485) e pinos de strapping. Simultaneamente, sintetiza firmware C++ nativo e conteinerização Docker.',
      tag: 'VERIFICAÇÃO MECATRÔNICA',
      tagColor: 'text-cyan-300 bg-cyan-400/10 border-cyan-400/20'
    },
    {
      num: '03',
      title: 'Validação em Simulação & Esteira Fabril Imediata',
      subtitle: 'Zero Fricção de Implantação',
      desc: 'Inicie a simulação virtual no Wokwi para validação de lógica em segundos, audite a telemetria local via WebSerial API e exporte o código para compilação direta no PlatformIO ou esteira CI/CD corporativa.',
      tag: 'ENTREGA DE PRODUÇÃO',
      tagColor: 'text-slate-200 bg-slate-400/10 border-slate-400/20'
    }
  ];

  return (
    <section id="como-funciona" className="py-24 bg-[#070A0F] text-white relative border-t border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-sky-400/10 text-sky-300 border border-sky-400/20 mb-4">
            <Workflow size={14} className="text-sky-400" />
            FLUXO CORPORATIVO DE ENGENHARIA
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            Como a Parvus Intelligence acelera sua equipe
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed font-sans">
            Do briefing funcional à gravação física no chip: uma esteira determinística que reduz o ciclo de desenvolvimento de firmware de seis semanas para minutos.
          </p>
        </div>

        {/* 3 Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14 items-stretch">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="bg-[#0E131D]/80 border border-white/[0.08] hover:border-sky-400/30 rounded-3xl p-7 flex flex-col justify-between backdrop-blur-xl transition-all shadow-xl hover:-translate-y-1 group"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="text-3xl font-extrabold font-mono text-slate-600 group-hover:text-sky-400 transition-colors">
                    {step.num}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${step.tagColor}`}>
                    {step.tag}
                  </span>
                </div>

                <div className="text-[11px] font-mono uppercase text-slate-400 mb-1">
                  {step.subtitle}
                </div>
                <h3 className="text-xl font-bold font-display text-white mb-3">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-sans mb-6">
                  {step.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-white/[0.06] flex items-center gap-2 text-xs font-mono text-slate-400">
                <CheckCircle2 size={14} className="text-sky-400 shrink-0" />
                <span>Conformidade elétrica e arquitetura aberta</span>
              </div>
            </div>
          ))}
        </div>

        {/* Action Callout */}
        <div className="max-w-4xl mx-auto p-6 sm:p-8 rounded-3xl bg-[#0E131D]/90 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-6 backdrop-blur-2xl shadow-2xl text-center sm:text-left">
          <div>
            <h4 className="text-lg sm:text-xl font-bold font-display text-white mb-1">
              Acelere a esteira de desenvolvimento de firmware da sua empresa
            </h4>
            <p className="text-xs sm:text-sm text-slate-400 font-sans">
              Comece agora ou agende uma demonstração técnica com nossos engenheiros de aplicação.
            </p>
          </div>

          <button
            onClick={onStart}
            className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-200 text-[#070A0F] font-mono font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-white/10 transition-all cursor-pointer shrink-0 transform hover:-translate-y-0.5"
          >
            <span>Iniciar Projeto de Engenharia</span>
            <ArrowRight size={14} />
          </button>
        </div>

      </div>
    </section>
  );
};
