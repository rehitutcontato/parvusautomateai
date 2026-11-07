import React, { useState } from 'react';
import { MessageCircle, ArrowUpRight, ShieldCheck, Compass, Instagram, Linkedin, Camera } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export const FounderEditorialSection: React.FC = () => {
  const [activePhoto, setActivePhoto] = useState<'portrait' | 'full'>('portrait');

  return (
    <section id="fundador" className="py-24 sm:py-32 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]/40">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="mb-16">
          <p className="text-xs font-medium tracking-widest uppercase text-[var(--fg-3)] mb-3">
            Origem
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--fg-1)]">
            Por que construí a Parvus.
          </h2>
          <p className="text-xs font-mono text-[var(--fg-3)] mt-2">
            Pablo Nunes Pereira · Criador da Parvus Intelligence (@neoveros)
          </p>
        </div>

        {/* 2 Columns: First-Person Editorial + Portrait Gallery & Social Links */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Narrative in first-person with font-serif statement */}
          <div className="lg:col-span-7 space-y-6 text-[var(--fg-2)] leading-relaxed text-base flex flex-col justify-between">
            <div className="space-y-6">
              <p className="font-serif italic text-2xl sm:text-3xl text-[var(--fg-1)] leading-snug">
                "Construí a Parvus porque cansei de ver estudantes, makers e desenvolvedores perdendo dias inteiros para configurar pinagem de ESP32, Wokwi e broker MQTT na unha."
              </p>

              <p>
                Quando você pede um projeto de hardware para uma IA genérica, ela mistura sensores 5V direto em portas 3.3V, liga relés em pinos de boot strapping (GPIO 0, 2, 12, 15) que travam o ESP32 na inicialização e entrega um JSON quebrado que nem abre no Wokwi.
              </p>

              <p>
                Seja para entregar um TCC de Engenharia impecável, validar uma Iniciação Científica, montar um protótipo funcional no laboratório ou apresentar uma Prova de Conceito (PoC) para um cliente no dia seguinte, você não deveria perder 6 horas brigando com boilerplate de C++, WebSerial e Docker.
              </p>

              <p>
                Na Parvus, o motor valida a matriz elétrica pino a pino antes de gerar o código: <strong>firmware C++ para PlatformIO, diagrama Wokwi pronto para simular, painel WebSerial USB e container Docker gerados em minutos</strong>. Você testa 1 geração grátis na tela e só assina quando quiser exportar seu pacote <code>.ZIP</code> completo.
              </p>
            </div>

            {/* Handwritten Signature SVG & Direct Social Pills */}
            <div className="pt-6 border-t border-[var(--line-1)]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
                  Pablo Nunes Pereira · São Paulo, Brasil
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="https://www.instagram.com/neoveros/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--bg-1)] hover:bg-[var(--bg-2)] border border-[var(--line-1)] text-xs font-mono text-[var(--fg-1)] transition-colors"
                >
                  <Instagram size={13} className="text-[var(--ok)]" />
                  <span>@neoveros</span>
                  <ArrowUpRight size={11} className="text-[var(--fg-3)]" />
                </a>
                <a
                  href="https://www.linkedin.com/in/pablo-nunes-pereiraparvus/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--bg-1)] hover:bg-[var(--bg-2)] border border-[var(--line-1)] text-xs font-mono text-[var(--fg-1)] transition-colors"
                >
                  <Linkedin size={13} className="text-[var(--ok)]" />
                  <span>LinkedIn</span>
                  <ArrowUpRight size={11} className="text-[var(--fg-3)]" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Card: Founder Photos & Contact Links */}
          <div className="lg:col-span-5 p-8 rounded-3xl bg-[var(--bg-1)] border border-[var(--line-1)]/40 flex flex-col justify-between shadow-xs">
            <div>
              {/* Main Photo Display */}
              <div className="relative mb-3 rounded-2xl overflow-hidden border border-[var(--line-1)]/40 bg-[var(--bg-0)] group">
                <div className="aspect-[4/4.2] w-full overflow-hidden relative">
                  <img
                    src={activePhoto === 'portrait' ? '/pablo-pereira.jpg' : '/pablo-pereira-full.jpg'}
                    alt="Pablo Nunes Pereira - Fundador da Parvus Intelligence (@neoveros)"
                    className="w-full h-full object-cover object-top filter grayscale hover:grayscale-0 contrast-110 transition-all duration-500"
                    loading="lazy"
                  />
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between px-3.5 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-white/10 text-[11px] font-mono text-white">
                    <span>Pablo Nunes Pereira</span>
                    <span className="text-[var(--ok)]">@neoveros</span>
                  </div>
                </div>
              </div>

              {/* Dual Photo Thumbnails Selector */}
              <div className="grid grid-cols-2 gap-2.5 mb-5">
                <button
                  type="button"
                  onClick={() => setActivePhoto('portrait')}
                  className={`p-2 rounded-2xl border flex items-center gap-2.5 text-left transition-all cursor-pointer ${
                    activePhoto === 'portrait'
                      ? 'bg-[var(--bg-2)] border-[var(--fg-1)] text-[var(--fg-1)]'
                      : 'bg-[var(--bg-0)] border-[var(--line-1)]/40 text-[var(--fg-3)] hover:text-[var(--fg-1)]'
                  }`}
                >
                  <img
                    src="/pablo-pereira.jpg"
                    alt="Retrato Close-up Pablo"
                    className="w-10 h-10 rounded-xl object-cover object-top filter grayscale shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono font-semibold truncate">Foto 01 · Perfil</div>
                    <div className="text-[10px] text-[var(--fg-3)] truncate">Close-up Editorial</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActivePhoto('full')}
                  className={`p-2 rounded-2xl border flex items-center gap-2.5 text-left transition-all cursor-pointer ${
                    activePhoto === 'full'
                      ? 'bg-[var(--bg-2)] border-[var(--fg-1)] text-[var(--fg-1)]'
                      : 'bg-[var(--bg-0)] border-[var(--line-1)]/40 text-[var(--fg-3)] hover:text-[var(--fg-1)]'
                  }`}
                >
                  <img
                    src="/pablo-pereira-full.jpg"
                    alt="Retrato Completo Pablo"
                    className="w-10 h-10 rounded-xl object-cover object-top filter grayscale shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono font-semibold truncate">Foto 02 · Estúdio</div>
                    <div className="text-[10px] text-[var(--fg-3)] truncate">Retrato Completo</div>
                  </div>
                </button>
              </div>

              {/* Direct Info & Social Table */}
              <div className="space-y-2.5 font-mono text-xs text-[var(--fg-2)] mb-6">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--line-1)]/40">
                  <span className="text-[var(--fg-3)]">Fundador</span>
                  <span className="text-[var(--fg-1)] font-semibold">Pablo Nunes Pereira</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-[var(--line-1)]/40">
                  <span className="text-[var(--fg-3)]">Instagram</span>
                  <a
                    href="https://www.instagram.com/neoveros/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--ok)] hover:underline inline-flex items-center gap-1"
                  >
                    @neoveros <ArrowUpRight size={11} />
                  </a>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-[var(--line-1)]/40">
                  <span className="text-[var(--fg-3)]">LinkedIn</span>
                  <a
                    href="https://www.linkedin.com/in/pablo-nunes-pereiraparvus/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--fg-1)] hover:underline inline-flex items-center gap-1"
                  >
                    /in/pablo-nunes-pereiraparvus <ArrowUpRight size={11} />
                  </a>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--fg-3)]">Foco</span>
                  <span className="text-[var(--ok)]">Prototipagem Rápida ESP32 &amp; IoT</span>
                </div>
              </div>
            </div>

            {/* Action Buttons: LinkedIn, Instagram & WhatsApp */}
            <div className="pt-4 border-t border-[var(--line-1)]/40 space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href="https://www.linkedin.com/in/pablo-nunes-pereiraparvus/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full"
                >
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full justify-center rounded-full text-xs"
                    icon={<Linkedin size={13} />}
                  >
                    LinkedIn
                  </Button>
                </a>
                <a
                  href="https://www.instagram.com/neoveros/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full"
                >
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full justify-center rounded-full text-xs"
                    icon={<Instagram size={13} />}
                  >
                    @neoveros
                  </Button>
                </a>
              </div>

              <a
                href="https://wa.me/5519994656845"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full block"
              >
                <Button
                  variant="primary"
                  size="md"
                  className="w-full justify-center rounded-full font-semibold shadow-xs"
                  icon={<MessageCircle size={14} />}
                >
                  Falar no WhatsApp
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
