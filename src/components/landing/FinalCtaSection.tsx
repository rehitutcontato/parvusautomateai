import React from 'react';
import { Zap, ArrowRight, ShieldCheck, Sparkles, Cpu, Layers, Terminal } from 'lucide-react';
import { ParvusLogo } from '../common/ParvusLogo';

interface FinalCtaSectionProps {
  onStart: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({ onStart }) => {
  return (
    <section className="py-24 bg-[#070A0F] text-white relative border-t border-white/[0.08] overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[450px] bg-gradient-to-r from-sky-500/10 via-slate-700/10 to-transparent blur-[160px] pointer-events-none -z-10" />

      <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center">
        
        {/* Floating Brand Badge */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0E131D]/80 border border-white/10 backdrop-blur-xl text-xs font-mono tracking-wider text-slate-300 mb-8 shadow-xl">
          <ParvusLogo size={18} />
          <span>PARVUS INTELLIGENCE // AUTONOMOUS CYBER-PHYSICAL INFRASTRUCTURE</span>
        </div>

        {/* Big Impact Headline */}
        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight font-display text-white mb-6 leading-tight">
          Acelere sua operação de hardware com a esteira{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-sky-300">
            mais veloz do mercado
          </span>
        </h2>

        {/* Subtitle */}
        <p className="text-base sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed font-sans mb-10">
          Substitua seis semanas de código manual e colisões elétricas por minutos de síntese determinística com pacotes auditados em C++, Wokwi, WebSerial e Docker.
        </p>

        {/* Main Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <button
            onClick={onStart}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white hover:bg-slate-200 text-[#070A0F] font-extrabold text-sm tracking-wider uppercase flex items-center justify-center gap-3 shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_55px_rgba(255,255,255,0.35)] transition-all cursor-pointer transform hover:-translate-y-1 active:translate-y-0"
          >
            <Zap size={18} fill="currentColor" className="text-sky-600" />
            <span>Iniciar Projeto de Engenharia</span>
            <ArrowRight size={16} />
          </button>

          <a
            href="https://wa.me/5519994656845?text=Ol%C3%A1!%20Gostaria%20de%20conversar%20sobre%20a%20implanta%C3%A7%C3%A3o%20corporativa%20da%20Parvus%20Intelligence."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-[#0E131D]/80 hover:bg-white/10 text-white font-mono text-xs sm:text-sm font-bold border border-white/15 backdrop-blur-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            Falar com Engenharia Corporativa
          </a>
        </div>

        {/* 3 Value Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-xs font-mono text-slate-400 pt-8 border-t border-white/[0.08]">
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
            <span>100% Soberania de Código & Sem Royalties</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Cpu size={16} className="text-sky-400 shrink-0" />
            <span>Firmware C++ PlatformIO Auditado</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Layers size={16} className="text-slate-300 shrink-0" />
            <span>Wokwi, WebSerial API & Docker</span>
          </div>
        </div>

      </div>
    </section>
  );
};
