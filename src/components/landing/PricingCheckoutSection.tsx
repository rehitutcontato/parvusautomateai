import React, { useState } from 'react';
import { Check, ArrowRight, CreditCard, Lock, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Segmented } from '../ui/Segmented';
import { trackInitiateCheckout } from '../../lib/metaPixel';

interface PricingCheckoutSectionProps {
  onSelectFree: () => void;
  onOpenCheckout: (type: 'single_project_unlock' | 'plan_pro' | 'plan_agency' | 'plan_enterprise', title: string) => void;
}

export const PricingCheckoutSection: React.FC<PricingCheckoutSectionProps> = ({
  onSelectFree,
  onOpenCheckout,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const discountMultiplier = billingCycle === 'annual' ? 0.8 : 1;

  return (
    <section id="planos" className="py-24 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="neutral" size="sm" className="mb-4">
            <Sparkles size={13} className="mr-1" />
            Planos corporativos
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Preços transparentes para cada operação
          </h2>
          <p className="text-base text-[var(--fg-2)] leading-relaxed mb-6">
            Acelere sua operação com esteiras de código auditado, simulação virtual e soberania irrestrita para entrega a clientes.
          </p>

          {/* Monthly / Annual Toggle with Segmented primitive */}
          <div className="inline-flex items-center">
            <Segmented
              value={billingCycle}
              onChange={(val) => setBillingCycle(val as 'monthly' | 'annual')}
              options={[
                { value: 'monthly', label: 'Mensal' },
                { value: 'annual', label: 'Anual (20% off)' }
              ]}
            />
          </div>
        </div>

        {/* Security strip */}
        <div className="mb-10 p-4 rounded-lg bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left text-xs">
          <div className="flex items-center gap-2.5 text-[var(--fg-2)]">
            <CreditCard size={15} className="shrink-0 text-[var(--fg-1)]" />
            <span>
              <strong>Checkout transparente (PIX e Cartão)</strong> — Ativação imediata e emissão automática de NF-e
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[var(--fg-3)] font-mono">
            <Lock size={12} />
            <span>Criptografia 256-bit</span>
          </div>
        </div>

        {/* 3 Columns: Shared-Border Grid (Vercel/Linear pattern) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-px bg-[var(--line-1)] border border-[var(--line-1)] rounded-lg overflow-hidden mb-12">
          {/* Card 1: Studio Integrador */}
          <div className="bg-[var(--bg-0)] p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-[var(--fg-3)]">
                  1 assento
                </span>
                <Badge variant="neutral" size="sm">Individual</Badge>
              </div>

              <h3 className="text-xl font-semibold text-[var(--fg-1)] mb-2">
                Studio Integrador
              </h3>
              <p className="text-xs text-[var(--fg-2)] mb-6 font-sans leading-relaxed">
                Para engenheiros independentes, projetistas mecatrônicos e consultorias técnicas.
              </p>

              <div className="mb-6 pb-6 border-b border-[var(--line-1)]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl sm:text-4xl font-semibold text-[var(--fg-1)] tabular-nums">
                    R$ {Math.round(1290 * discountMultiplier)}
                  </span>
                  <span className="text-xs text-[var(--fg-3)] font-mono">/mês</span>
                </div>
                <div className="text-xs text-[var(--fg-3)] mt-1">
                  25 gerações completas por mês
                </div>
              </div>

              <ul className="space-y-3 text-xs text-[var(--fg-2)] font-sans mb-8">
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>25 gerações e revisões de firmware C++ por mês</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Esquemáticos elétricos e simulação Wokwi</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Driver WebSerial API e conteinerização Docker</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>100% de soberania sobre o código (zero royalties)</span>
                </li>
              </ul>
            </div>

            <Button
              variant="secondary"
              size="lg"
              className="w-full justify-center"
              onClick={() => {
                trackInitiateCheckout({ title: 'Plano Studio Integrador', value: 1290, type: 'plan_pro' });
                onOpenCheckout('plan_pro', 'Studio Integrador');
              }}
              icon={<ArrowRight size={13} />}
            >
              Assinar Studio
            </Button>
          </div>

          {/* Card 2: Corporate Squad (Destaque neutro bg-bg-1) */}
          <div className="bg-[var(--bg-1)] p-8 flex flex-col justify-between relative">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-[var(--fg-3)]">
                  5 assentos
                </span>
                <Badge variant="neutral" size="sm">Mais escolhido</Badge>
              </div>

              <h3 className="text-xl font-semibold text-[var(--fg-1)] mb-2">
                Corporate Squad
              </h3>
              <p className="text-xs text-[var(--fg-2)] mb-6 font-sans leading-relaxed">
                Para fábricas de software, integradores B2B e equipes de engenharia em produção.
              </p>

              <div className="mb-6 pb-6 border-b border-[var(--line-1)]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl sm:text-4xl font-semibold text-[var(--fg-1)] tabular-nums">
                    R$ {Math.round(2890 * discountMultiplier)}
                  </span>
                  <span className="text-xs text-[var(--fg-3)] font-mono">/mês</span>
                </div>
                <div className="text-xs text-[var(--fg-3)] mt-1">
                  80 gerações com renovação mensal
                </div>
              </div>

              <ul className="space-y-3 text-xs text-[var(--fg-2)] font-sans mb-8">
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>80 gerações e revisões técnicas mensais</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>5 assentos de engenharia</strong> para colaboração de squad</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>Documentação 100% white-label</strong> para clientes finais</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Protocolos avançados (Modbus RTU/TCP, CAN bus, WebSerial)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Fila de alta prioridade na síntese neural</span>
                </li>
              </ul>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full justify-center"
              onClick={() => {
                trackInitiateCheckout({ title: 'Plano Corporate Squad', value: 2890, type: 'plan_agency' });
                onOpenCheckout('plan_agency', 'Corporate Squad');
              }}
              icon={<ArrowRight size={13} />}
            >
              Assinar Corporate Squad
            </Button>
          </div>

          {/* Card 3: Industrial Enterprise */}
          <div className="bg-[var(--bg-0)] p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-[var(--fg-3)]">
                  Assentos ilimitados
                </span>
                <Badge variant="neutral" size="sm">Enterprise</Badge>
              </div>

              <h3 className="text-xl font-semibold text-[var(--fg-1)] mb-2">
                Industrial Enterprise
              </h3>
              <p className="text-xs text-[var(--fg-2)] mb-6 font-sans leading-relaxed">
                Para indústrias de manufatura, centros de pesquisa e operações críticas.
              </p>

              <div className="mb-6 pb-6 border-b border-[var(--line-1)]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl sm:text-4xl font-semibold text-[var(--fg-1)] tabular-nums">
                    R$ {Math.round(6900 * discountMultiplier)}
                  </span>
                  <span className="text-xs text-[var(--fg-3)] font-mono">/mês</span>
                </div>
                <div className="text-xs text-[var(--fg-3)] mt-1">
                  250 gerações/mês e SLA dedicado de 1h
                </div>
              </div>

              <ul className="space-y-3 text-xs text-[var(--fg-2)] font-sans mb-8">
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>250 sínteses industriais completas por mês</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Assentos ilimitados de P&D</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Componentes homologados sob medida da fábrica</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>SLA contratual de 1h com engenheiro sênior</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Contratos corporativos e emissão direta de NF-e</span>
                </li>
              </ul>
            </div>

            <Button
              variant="secondary"
              size="lg"
              className="w-full justify-center"
              onClick={() => {
                trackInitiateCheckout({ title: 'Plano Industrial Enterprise', value: 6900, type: 'plan_enterprise' });
                onOpenCheckout('plan_enterprise', 'Industrial Enterprise');
              }}
              icon={<ArrowRight size={13} />}
            >
              Falar com Engenharia
            </Button>
          </div>
        </div>

        {/* Free Plan / Single Test note */}
        <div className="text-center">
          <p className="text-xs text-[var(--fg-3)]">
            Deseja testar antes de assinar?{' '}
            <button
              onClick={onSelectFree}
              className="text-[var(--fg-1)] hover:underline font-medium cursor-pointer"
            >
              Faça 1 geração de teste gratuita
            </button>
            {' '}ou adquira um Passe de Desbloqueio Avulso por R$ 97.
          </p>
        </div>
      </div>
    </section>
  );
};
