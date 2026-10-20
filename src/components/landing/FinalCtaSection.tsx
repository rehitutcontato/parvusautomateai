import React from 'react';
import { Zap, ArrowRight, ShieldCheck, Sparkles, Cpu, Layers } from 'lucide-react';
import { ParvusLogo } from '../common/ParvusLogo';

interface FinalCtaSectionProps {
  onStart: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({ onStart }) => {
  return (
    <section className="py-24 bg-[#030305] text-white relative border-t border-white/[0.08] overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[450px] bg-gradient-to-r from-amber-500/15 via-orange-600/10 to-cyan-500/10 blur-[180px] pointer-events-none -z-10" />

      <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center">
        
        {/* Floating Brand Badge */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-black/60 border border-amber-500/30 backdrop-blur-xl text-xs font-mono tracking-wider text-amber-400 mb-8 shadow-xl">
          <ParvusLogo size={18} />
          <span>PARVUS INTELLIGENCE // RVUS 4.0 PLATFORM</span>
        </div>

        {/* Big Impact Headline */}
        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight font-display text-white mb-6 leading-tight">
          Transforme sua ideia de IoT em um{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-amber-200">
            MVP estruturado hoje
          </span>
        </h2>

        {/* Subtitle */}
        <p className="text-base sm:text-xl text-zinc-300 max-w-2xl mx-auto leading-relaxed font-sans mb-10">
          Economize dias de montagem de boilerplate, configuração de pinos e depuração de bibliotecas. Experimente gratuitamente agora mesmo.
        </p>

        {/* Main Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <button
            onClick={onStart}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-extrabold text-sm tracking-wider uppercase flex items-center justify-center gap-3 shadow-[0_0_40px_rgba(245,158,11,0.5)] hover:shadow-[0_0_55px_rgba(245,158,11,0.7)] transition-all cursor-pointer transform hover:-translate-y-1 active:translate-y-0"
          >
            <Zap size={18} fill="currentColor" />
            <span>Gerar meu primeiro projeto</span>
            <ArrowRight size={16} />
          </button>

          <a
            href="https://wa.me/5519994656845?text=Ol%C3%A1!%20Gostaria%20de%20conversar%20sobre%20a%20Parvus%20Intelligence%20e%20meu%20projeto."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-[#0C0D14]/80 hover:bg-white/10 text-white font-mono text-xs sm:text-sm font-bold border border-white/15 backdrop-blur-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            Falar com a Engenharia
          </a>
        </div>

        {/* 3 Value Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-xs font-mono text-zinc-400 pt-8 border-t border-white/[0.08]">
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
            <span>100% Soberania de Código</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Cpu size={16} className="text-cyan-400 shrink-0" />
            <span>Firmware C++ Nativo ESP32</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Layers size={16} className="text-amber-400 shrink-0" />
            <span>Esquema Wokwi & Backend SQL</span>
          </div>
        </div>

      </div>
    </section>
  );
};
