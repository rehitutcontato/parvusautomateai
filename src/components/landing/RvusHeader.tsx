import React, { useState } from 'react';
import { RvusLogo } from '../common/RvusLogo';
import { MessageCircle, ArrowRight, Menu, X, Sparkles } from 'lucide-react';

interface RvusHeaderProps {
  onEnter: () => void;
}

export const RvusHeader: React.FC<RvusHeaderProps> = ({ onEnter }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#030305]/80 backdrop-blur-2xl border-b border-white/[0.07] px-4 sm:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo & Tag */}
        <a href="#" className="flex items-center gap-3 group">
          <RvusLogo size={28} glow={true} />
          <div>
            <div className="font-extrabold text-base tracking-tight font-display text-white flex items-center gap-2 leading-none">
              RVUS
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                4.0 // BY PARVUS SPACE
              </span>
            </div>
            <div className="text-[10px] text-zinc-400 font-mono tracking-wider uppercase mt-0.5">
              Deep Tech Software & IoT Autônomo
            </div>
          </div>
        </a>

        {/* Center Nav Links (Desktop) */}
        <nav className="hidden xl:flex items-center gap-6 text-xs font-mono text-zinc-300">
          <a href="#arquitetura" className="hover:text-amber-400 transition-colors">
            Arquitetura
          </a>
          <a href="#simulador-esp32" className="hover:text-cyan-400 transition-colors flex items-center gap-1">
            Simulador ESP32
          </a>
          <a href="#gemeo-digital" className="hover:text-emerald-400 transition-colors">
            Gêmeo Digital
          </a>
          <a href="#mercado-investidores" className="hover:text-zinc-100 transition-colors">
            Mercado & Investidores
          </a>
          <a href="#planos" className="hover:text-amber-400 transition-colors font-bold text-white flex items-center gap-1">
            <Sparkles size={12} className="text-amber-400" />
            Planos
          </a>
          <a href="#fundador" className="hover:text-zinc-100 transition-colors">
            Fundador
          </a>
        </nav>

        {/* Action Buttons (Right) */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href="https://wa.me/5519994656845"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 transition-all cursor-pointer"
          >
            <MessageCircle size={15} className="text-[#25D366]" />
            Falar com Pablo
          </a>

          <button
            onClick={onEnter}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-black font-mono font-extrabold text-xs tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] cursor-pointer flex items-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0"
          >
            ACESSAR PLATAFORMA -&gt;
          </button>
        </div>

        {/* Mobile Menu Toggle Button */}
        <div className="flex xl:hidden items-center gap-2">
          <button
            onClick={onEnter}
            className="px-3.5 py-1.5 rounded-lg bg-amber-500 text-black font-mono font-extrabold text-[11px] tracking-wider uppercase cursor-pointer"
          >
            ENTRAR
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-white cursor-pointer"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden mt-3 pt-3 border-t border-white/[0.08] flex flex-col gap-3 font-mono text-xs text-zinc-300">
          <a 
            href="#arquitetura" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-1.5 px-2 hover:bg-white/5 rounded"
          >
            Arquitetura
          </a>
          <a 
            href="#simulador-esp32" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-1.5 px-2 hover:bg-white/5 rounded text-cyan-400"
          >
            Simulador ESP32
          </a>
          <a 
            href="#gemeo-digital" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-1.5 px-2 hover:bg-white/5 rounded text-emerald-400"
          >
            Gêmeo Digital
          </a>
          <a 
            href="#mercado-investidores" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-1.5 px-2 hover:bg-white/5 rounded"
          >
            Mercado & Investidores
          </a>
          <a 
            href="#planos" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-1.5 px-2 hover:bg-white/5 rounded text-amber-400 font-bold"
          >
            Planos & Preços
          </a>
          <a 
            href="#fundador" 
            onClick={() => setMobileMenuOpen(false)}
            className="py-1.5 px-2 hover:bg-white/5 rounded"
          >
            Fundador
          </a>
          <a
            href="https://wa.me/5519994656845"
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 px-3 rounded-lg bg-white/5 text-[#25D366] flex items-center gap-2 font-bold"
          >
            <MessageCircle size={15} /> Falar com Pablo (+55 19 99465-6845)
          </a>
        </div>
      )}
    </header>
  );
};
