import React from 'react';
import { ArrowRight, ShieldCheck, Cpu, Code2 } from 'lucide-react';
import { ParvusLogo } from '../common/ParvusLogo';
import { Button } from '../ui/Button';

interface FinalCtaSectionProps {
  onStart: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({ onStart }) => {
  return (
    <section className="py-24 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)] text-center">
      <div className="max-w-[760px] mx-auto px-4 sm:px-6 flex flex-col items-center">
        {/* Static Small Event Horizon Glyph */}
        <div className="mb-6 relative flex items-center justify-center">
          <ParvusLogo size={48} glow={false} className="text-[var(--fg-1)]" />
        </div>

        {/* Big Impact Headline */}
        <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--fg-1)] mb-4 leading-tight">
          De seis semanas para minutos.
        </h2>

        {/* Subtitle */}
        <p className="text-base sm:text-lg text-[var(--fg-2)] max-w-xl mx-auto leading-relaxed font-sans mb-8">
          Substitua tentativa e erro em bancada por síntese de firmware C++ auditada eletricamente e pronta para produção.
        </p>

        {/* Single Primary Action Button */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mb-10">
          <Button
            variant="primary"
            size="lg"
            onClick={onStart}
            icon={<ArrowRight size={14} />}
          >
            Iniciar projeto agora
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => window.open('https://wa.me/5519994656845', '_blank')}
          >
            Falar com a engenharia
          </Button>
        </div>

        {/* Technical Value Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-2xl pt-8 border-t border-[var(--line-1)] text-xs font-mono text-[var(--fg-3)]">
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck size={14} className="text-[var(--ok)] shrink-0" />
            <span>Código 100% de sua propriedade</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Cpu size={14} className="shrink-0" />
            <span>ESP32 PlatformIO Bare-Metal</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Code2 size={14} className="shrink-0" />
            <span>Zero vendor lock-in</span>
          </div>
        </div>
      </div>
    </section>
  );
};
