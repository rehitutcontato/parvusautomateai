import React from 'react';
import { RvusLogo } from '../common/RvusLogo';
import { ShieldCheck, Server, MessageCircle, ExternalLink } from 'lucide-react';

interface RvusFooterProps {
  onOpenTerms?: () => void;
}

export const RvusFooter: React.FC<RvusFooterProps> = ({ onOpenTerms }) => {
  return (
    <footer className="bg-[#020204] border-t border-white/[0.08] text-white py-14 px-4 sm:px-8 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/[0.06] items-start">
          
          {/* Brand Info (Cols 1-5) */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <RvusLogo size={26} glow={true} />
              <span className="font-extrabold text-lg tracking-tight font-display text-white">
                RVUS
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-zinc-400">
                4.0 // BY PARVUS SPACE
              </span>
            </div>
            
            <p className="text-xs text-zinc-400 font-sans leading-relaxed max-w-sm">
              Plataforma autônoma de Engenharia de Software e Síntese de Hardware IoT mecatrônica. Do seu briefing ao seu sistema compilado sem atalhos e sem código genérico.
            </p>

            <div className="text-xs font-mono text-zinc-400">
              Ecossistema oficial: <a href="https://parvuspace.com" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline font-bold inline-flex items-center gap-1">parvuspace.com <ExternalLink size={11} /></a>
            </div>
          </div>

          {/* Cluster Status & Telemetry (Cols 6-8) */}
          <div className="md:col-span-4 space-y-3 font-mono text-xs">
            <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">
              STATUS DA INFRAESTRUTURA
            </span>
            
            <div className="p-3 rounded-xl bg-black/40 border border-white/[0.05] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Cluster Gemini 3.8 Flash</span>
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  99.98% UPTIME
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">NVIDIA NIM Contingência</span>
                <span className="text-emerald-400 font-bold">OPERACIONAL</span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-zinc-400 pt-1 border-t border-white/[0.04]">
                <span>Tempo Médio de Compilação:</span>
                <span className="text-amber-400 font-bold">&lt; 90s</span>
              </div>
            </div>
          </div>

          {/* Direct Contact (Cols 9-12) */}
          <div className="md:col-span-3 space-y-3 font-mono text-xs">
            <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">
              CONTATO DIRETO COM FUNDADOR
            </span>
            <div className="p-3 rounded-xl bg-black/40 border border-white/[0.05] space-y-1.5">
              <div className="text-white font-bold">Pablo Pereira ("O Parvo")</div>
              <a
                href="https://wa.me/5519994656845"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#25D366] hover:underline flex items-center gap-1.5 pt-1"
              >
                <MessageCircle size={14} />
                WhatsApp: (19) 99465-6845
              </a>
              <div className="text-[11px] text-zinc-400">Interior de São Paulo, Brasil</div>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Sovereignty & Legal Notice */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-xs font-mono text-zinc-400">
          <div className="flex items-center gap-2 text-zinc-400">
            <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
            <span>
              <strong>SOBERANIA DE CÓDIGO:</strong> 100% da propriedade intelectual e do código-fonte gerado pertence exclusivamente ao usuário para uso comercial irrestrito.
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            {onOpenTerms && (
              <button 
                onClick={onOpenTerms}
                className="hover:text-white transition-colors cursor-pointer underline"
              >
                Termos de Uso & Licença
              </button>
            )}
            <span>© {new Date().getFullYear()} Rvus • Parvus Space</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
