import React from 'react';
import { MessageCircle, ArrowUpRight, ShieldCheck, Compass } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export const FounderEditorialSection: React.FC = () => {
  return (
    <section id="fundador" className="py-24 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="mb-14">
          <Badge variant="neutral" size="sm" className="mb-4">
            <Compass size={13} className="mr-1" />
            Perfil editorial e manifesto
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--fg-1)]">
            Por que construí a Parvus
          </h2>
          <p className="text-xs font-mono text-[var(--fg-3)] mt-2">
            Pablo Pereira · Fundador &amp; Arquiteto Chefe
          </p>
        </div>

        {/* 2 Columns: First-Person Editorial + B&W Portrait Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Narrative in first-person with font-serif statement */}
          <div className="lg:col-span-7 space-y-6 text-[var(--fg-2)] leading-relaxed text-base">
            <p className="font-serif italic text-2xl sm:text-3xl text-[var(--fg-1)] leading-snug">
              "Construí a Parvus porque cansei de ver engenheiros gastando quatro semanas para fazer um ESP32 piscar com segurança industrial."
            </p>

            <p>
              A maioria das ferramentas modernas de IA produz código superficial: mocks desconectados do silício, esquemáticos com curtos de tensão e bibliotecas genéricas que travam no primeiro loop assíncrono.
            </p>

            <p>
              A engenharia eletrônica não tolera abstração vazia. Um pino de strapping configurado errado impede o boot da placa. Um resistor de pull-up esquecido corrompe o barramento I2C inteiro. Na Parvus, cada linha de C++ é sintetizada a partir de uma matriz determinística de compatibilidade elétrica pino a pino.
            </p>

            <p>
              Em um projeto real da nossa esteira: <strong>412 linhas de C++ PlatformIO, 14 componentes validados eletricamente e simulação completa no Wokwi gerados em 3 minutos e 12 segundos</strong>. Com código 100% de sua propriedade intelectual, sem royalties e sem lock-in.
            </p>

            {/* Handwritten Signature SVG */}
            <div className="pt-4 border-t border-[var(--line-1)] flex items-center justify-between">
              <div>
                <svg width="180" height="48" viewBox="0 0 180 48" fill="none" className="text-[var(--fg-1)]">
                  <path
                    d="M10 32C24 20 42 12 58 18C74 24 68 40 82 34C96 28 114 16 130 22C142 26 156 36 170 30"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M38 14L46 38M92 16L102 36"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    opacity="0.6"
                  />
                </svg>
                <div className="text-xs font-mono text-[var(--fg-3)] mt-1">
                  Pablo Pereira · São Paulo, Brasil
                </div>
              </div>
              <Badge variant="neutral" size="sm">
                Soberania Intelectual
              </Badge>
            </div>
          </div>

          {/* Right Card: Grayscale Portrait & Facts */}
          <div className="lg:col-span-5 p-6 rounded-lg bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col justify-between">
            <div>
              <div className="relative mb-5 rounded-md overflow-hidden border border-[var(--line-1)] bg-[var(--bg-0)]">
                <div className="aspect-[4/4.2] w-full overflow-hidden">
                  <img
                    src="/pablo-pereira.jpg"
                    alt="Pablo Pereira - Fundador da Parvus"
                    className="w-full h-full object-cover object-top filter grayscale contrast-110"
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="space-y-3 font-mono text-xs text-[var(--fg-2)] mb-6">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--line-1)]">
                  <span className="text-[var(--fg-3)]">Fundação</span>
                  <span className="text-[var(--fg-1)]">Parvus Intelligence &amp; Space</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-[var(--line-1)]">
                  <span className="text-[var(--fg-3)]">Formação</span>
                  <span className="text-[var(--fg-1)]">Economia FHO · P&amp;D Padova (1222)</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-[var(--line-1)]">
                  <span className="text-[var(--fg-3)]">Idiomas</span>
                  <span className="text-[var(--fg-1)]">PT, EN, ES, IT, FR</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--fg-3)]">Diretriz</span>
                  <span className="text-[var(--ok)]">Zero-Mock Determinístico</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--line-1)]">
              <a
                href="https://wa.me/5519994656845"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <Button
                  variant="secondary"
                  size="md"
                  className="w-full justify-center"
                  icon={<MessageCircle size={14} />}
                >
                  Falar diretamente com Pablo
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
