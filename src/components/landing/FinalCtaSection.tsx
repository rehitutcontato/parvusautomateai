import React from 'react';
import { ArrowRight, ShieldCheck, Cpu, Code2 } from 'lucide-react';
import { ParvusLogo } from '../common/ParvusLogo';
import { Button } from '../ui/Button';
import { PRICING_CONFIG } from '../../lib/pricing';

interface FinalCtaSectionProps {
  onStart: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({ onStart }) => {
  return (
    <section className="py-28 sm:py-36 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]/40 text-center">
      <div className="max-w-[760px] mx-auto px-4 sm:px-6 flex flex-col items-center">
        {/* Static Small Event Horizon Glyph */}
        <div className="mb-8 relative flex items-center justify-center">
          <ParvusLogo size={44} glow={false} className="text-[var(--fg-1)]" />
        </div>

        {/* Big Impact Headline */}
        <h2 className="text-4xl sm:text-6xl font-semibold tracking-tight text-[var(--fg-1)] mb-4 leading-tight">
          Do prompt ao Wokwi em poucos minutos.
        </h2>

        {/* Subtitle */}
        <p className="text-base sm:text-lg text-[var(--fg-2)] max-w-xl mx-auto leading-relaxed font-sans mb-10">
          Gere sua 1ª arquitetura gratuitamente agora mesmo: valide os pinos do ESP32, inspecione o código C++ e simule o circuito antes de ir para a bancada.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3.5 mb-14">
          <Button
            variant="primary"
            size="lg"
            onClick={onStart}
            icon={<ArrowRight size={14} />}
            className="rounded-full px-8 py-3.5 text-sm font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm cursor-pointer"
          >
            Iniciar Projeto Grátis
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => window.open('https://wa.me/5519994656845', '_blank')}
            className="rounded-full px-7 py-3.5 cursor-pointer text-sm font-medium border border-[var(--line-1)]/60 bg-[var(--bg-1)]/60"
          >
            Falar no WhatsApp
          </Button>
        </div>

        {/* Technical Value Pillars - Clean Inline Text */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-8 border-t border-[var(--line-1)]/40 text-xs font-mono text-[var(--fg-3)]">
          <span>Planos a partir de R$ {PRICING_CONFIG.starter.priceMonthly}/mês</span>
          <span className="opacity-30">•</span>
          <span>ESP32 + PlatformIO + Wokwi</span>
          <span className="opacity-30">•</span>
          <span>Propriedade total do código</span>
        </div>
      </div>
    </section>
  );
};
