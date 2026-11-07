import React from 'react';
import { ArrowRight, CheckCircle2, Workflow, Play } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface HowItWorksProps {
  onStart: () => void;
}

export const HowItWorksSection: React.FC<HowItWorksProps> = ({ onStart }) => {
  const steps = [
    {
      num: '01',
      title: 'Especificação técnica e componentes',
      subtitle: 'Entrada estruturada',
      desc: 'Descreva os requisitos do dispositivo ou selecione sensores e atuadores para mapear barramentos, tensões e protocolos de comunicação.',
      tag: 'Briefing'
    },
    {
      num: '02',
      title: 'Síntese de firmware e auditoria elétrica',
      subtitle: 'Verificação determinística',
      desc: 'O motor matemático audita cada nó contra colisões de tensão (3.3V/5V), barramentos (I2C/SPI/CAN) e pinos de strapping, sintetizando o firmware C++.',
      tag: 'Auditoria'
    },
    {
      num: '03',
      title: 'Simulação virtual e gravação',
      subtitle: 'Entrega de produção',
      desc: 'Execute no Wokwi em segundos, audite a telemetria via WebSerial API e exporte o código para gravação direta no PlatformIO.',
      tag: 'Produção'
    }
  ];

  return (
    <section id="como-funciona" className="py-24 sm:py-32 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]/40">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs font-medium tracking-widest uppercase text-[var(--fg-3)] mb-3">
            Fluxo de Trabalho
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Como a Parvus funciona.
          </h2>
          <p className="text-base sm:text-lg text-[var(--fg-2)] leading-relaxed mb-6">
            Do briefing funcional à gravação física no microcontrolador em três etapas diretas e determinísticas.
          </p>
          <a
            href="#reel-ideia-ao-circuito"
            className="inline-flex items-center gap-2 text-xs font-mono text-[var(--fg-2)] hover:text-[var(--fg-1)] bg-[var(--bg-1)] border border-[var(--line-1)] hover:border-[var(--line-2)] px-4 py-1.5 rounded-full transition-all"
          >
            <Play size={11} fill="currentColor" className="text-[var(--fg-1)]" />
            <span>Ver filme: Da Ideia ao Circuito (0:08)</span>
          </a>
        </div>

        {/* 3 Steps: Apple Distinct Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="bg-[var(--bg-1)] border border-[var(--line-1)]/40 rounded-3xl p-8 flex flex-col justify-between shadow-xs"
            >
              <div>
                <span className="text-3xl font-mono font-medium text-[var(--fg-4)] block mb-6">
                  {step.num}
                </span>

                <div className="text-xs font-mono text-[var(--fg-3)] mb-1.5">
                  {step.subtitle}
                </div>
                <h3 className="text-lg font-semibold text-[var(--fg-1)] mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-[var(--fg-2)] leading-relaxed font-sans">
                  {step.desc}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-[var(--line-1)]/40 flex items-center gap-2 text-xs font-mono text-[var(--fg-3)]">
                <CheckCircle2 size={13} className="text-[var(--ok)] shrink-0" />
                <span>Conformidade elétrica auditada</span>
              </div>
            </div>
          ))}
        </div>

        {/* Action Callout */}
        <div className="p-8 rounded-3xl bg-[var(--bg-1)] border border-[var(--line-1)]/40 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left shadow-xs">
          <div>
            <h4 className="text-lg font-semibold text-[var(--fg-1)] mb-1">
              Pronto para construir seu primeiro dispositivo?
            </h4>
            <p className="text-sm text-[var(--fg-2)]">
              Gere o firmware, esquemático e simulador em menos de 4 minutos.
            </p>
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={onStart}
            icon={<ArrowRight size={14} />}
            className="rounded-full px-7 font-semibold shadow-xs"
          >
            Iniciar projeto
          </Button>
        </div>
      </div>
    </section>
  );
};
