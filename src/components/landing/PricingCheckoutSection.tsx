import React, { useState } from 'react';
import { Check, ArrowRight, CreditCard, Lock, Sparkles, Cpu, Zap, Shield, HelpCircle, Layers, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Segmented } from '../ui/Segmented';
import { trackInitiateCheckout } from '../../lib/metaPixel';
import { PLANS, PLAN_COMPARISON_MATRIX } from '../../lib/plans.config';
import { PRICING_CONFIG } from '../../lib/pricing';
import { LensDialSlider } from './LensDialSlider';
import { motion, AnimatePresence } from 'motion/react';

export type CheckoutOfferType =
  | 'plan_starter'
  | 'plan_pro_builder'
  | 'plan_studio_lab'
  | 'single_project_unlock'
  | 'plan_maker'
  | 'plan_pro'
  | 'plan_agency'
  | 'plan_enterprise';

interface PricingCheckoutSectionProps {
  onSelectFree: () => void;
  onOpenCheckout: (type: CheckoutOfferType, title: string, billingCycle?: 'monthly' | 'annual') => void;
}

export const PricingCheckoutSection: React.FC<PricingCheckoutSectionProps> = ({
  onSelectFree,
  onOpenCheckout,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [projectsPerMonth, setProjectsPerMonth] = useState<number>(8);
  const [showFullMatrix, setShowFullMatrix] = useState<boolean>(false);

  const isAnnual = billingCycle === 'annual';

  // Lógica de recomendação inteligente do slider para os 3 planos (Starter 4, Pro 20, Studio 40)
  const recommendedOffer: 'starter' | 'pro' | 'studio' =
    projectsPerMonth <= 4 ? 'starter' :
    projectsPerMonth <= 20 ? 'pro' : 'studio';

  return (
    <section id="planos" className="py-24 sm:py-32 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]/40 transition-colors duration-200">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
        
        {/* Header da Seção */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="text-xs font-medium tracking-widest uppercase text-[var(--fg-3)] mb-3">
            Planos &amp; Preços
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Teste grátis. Assine para exportar.
          </h2>
          <p className="text-base sm:text-lg text-[var(--fg-2)] leading-relaxed max-w-2xl mx-auto mb-8">
            Você tem 1 geração gratuita para ver seu firmware ESP32 C++, pinagem e simulação Wokwi na tela. Escolha um plano para baixar o pacote completo.
          </p>

          {/* Ciclo Mensal / Anual */}
          <div className="inline-flex items-center gap-3">
            <Segmented
              value={billingCycle}
              onChange={(val) => setBillingCycle(val as 'monthly' | 'annual')}
              options={[
                { value: 'monthly', label: 'Mensal' },
                { value: 'annual', label: 'Anual (2 meses off)' }
              ]}
            />
          </div>
        </div>

        {/* Faixa de Segurança - Whisper Clean Line */}
        <div className="mb-12 text-center text-xs text-[var(--fg-3)] flex items-center justify-center gap-4 flex-wrap">
          <span className="flex items-center gap-1.5 text-[var(--fg-2)]">
            <CreditCard size={14} className="text-[var(--fg-1)]" /> Mercado Pago (PIX e Cartão)
          </span>
          <span className="opacity-30">•</span>
          <span>Liberação imediata do pacote .ZIP</span>
          <span className="opacity-30">•</span>
          <span>Ciclo de 30 dias sem fidelidade</span>
        </div>

        {/* Calculadora Interativa de Volume */}
        <div className="mb-16 py-2">
          <div className="flex flex-col md:flex-row items-start md:items-baseline justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1">
                Estimativa de Uso
              </p>
              <h3 className="text-base sm:text-xl font-semibold text-[var(--fg-1)] tracking-tight">
                Quantas gerações de bancada você precisa por mês?
              </h3>
            </div>
            
            {/* Animated Rolling Counter Display */}
            <div className="flex items-baseline gap-2.5 shrink-0">
              <div className="relative h-10 flex items-center overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={projectsPerMonth}
                    initial={{ y: 16, opacity: 0, filter: 'blur(2px)' }}
                    animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                    exit={{ y: -16, opacity: 0, filter: 'blur(2px)' }}
                    transition={{ duration: 0.16, ease: [0.2, 0.9, 0.3, 1] }}
                    className="inline-block text-3xl sm:text-5xl font-mono font-bold text-[var(--fg-1)] tabular-nums tracking-tight"
                  >
                    {projectsPerMonth}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="text-xs text-[var(--fg-3)] font-mono">
                {projectsPerMonth === 1 ? 'geração/mês' : 'gerações/mês'}
              </span>
            </div>
          </div>

          {/* 3D Cylindrical Lens Dial Slider */}
          <div className="my-2">
            <LensDialSlider
              value={projectsPerMonth}
              min={1}
              max={40}
              onChange={setProjectsPerMonth}
            />
          </div>

          {/* Resumo da Recomendação */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--fg-2)]">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-[var(--ok)] shrink-0" />
              <span>
                Para <strong>{projectsPerMonth} {projectsPerMonth === 1 ? 'geração' : 'gerações'}/mês</strong>, o plano ideal é o{' '}
                <strong className="text-[var(--fg-1)] font-semibold">
                  {recommendedOffer === 'starter'
                    ? `${PRICING_CONFIG.starter.name} (R$ ${isAnnual ? PRICING_CONFIG.starter.priceAnnualMonthly : PRICING_CONFIG.starter.priceMonthly}/mês)`
                    : recommendedOffer === 'pro'
                      ? `${PRICING_CONFIG.pro.name} (R$ ${isAnnual ? PRICING_CONFIG.pro.priceAnnualMonthly : PRICING_CONFIG.pro.priceMonthly}/mês)`
                      : `${PRICING_CONFIG.studio.name} (R$ ${isAnnual ? PRICING_CONFIG.studio.priceAnnualMonthly : PRICING_CONFIG.studio.priceMonthly}/mês)`}
                </strong>.
              </span>
            </div>
            <div className="text-[11px] font-mono text-[var(--fg-3)]">
              Economia estimada: ~{projectsPerMonth * 4}h de configuração manual
            </div>
          </div>
        </div>

        {/* Grade dos 3 Planos Oficiais - 3 Distinct Apple Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          
          {/* Card 1: Starter */}
          <div className={`p-8 rounded-3xl flex flex-col justify-between transition-all border ${
            recommendedOffer === 'starter'
              ? 'bg-[var(--bg-1)] border-[var(--line-2)] ring-1 ring-[var(--line-3)] shadow-md'
              : 'bg-[var(--bg-1)] border-[var(--line-1)]/40 shadow-xs'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3 text-xs">
                <span className="font-mono text-[var(--fg-3)]">{PRICING_CONFIG.starter.totalGenerationsPool} Gerações / mês</span>
                {recommendedOffer === 'starter' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--ok)]/10 text-[var(--ok)] font-medium text-[11px]">
                    Recomendado
                  </span>
                )}
              </div>

              <h4 className="text-2xl font-semibold text-[var(--fg-1)] mb-1">
                {PRICING_CONFIG.starter.name}
              </h4>
              <p className="text-xs text-[var(--fg-2)] mb-6 font-sans leading-relaxed min-h-[34px]">
                {PRICING_CONFIG.starter.idealFor}
              </p>

              <div className="mb-6 pb-6 border-b border-[var(--line-1)]/40">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-semibold text-[var(--fg-1)] tabular-nums">
                    R$ {isAnnual ? PRICING_CONFIG.starter.priceAnnualMonthly : PRICING_CONFIG.starter.priceMonthly}
                  </span>
                  <span className="text-xs text-[var(--fg-3)] font-mono">/mês</span>
                </div>
                <div className="text-[11px] text-[var(--fg-3)] mt-1.5 font-mono">
                  {isAnnual
                    ? `R$ ${PRICING_CONFIG.starter.annualTotal.toLocaleString('pt-BR')}/ano à vista (ou até 3x)`
                    : `${PRICING_CONFIG.starter.totalGenerationsPool} gerações mensais • R$ ${(PRICING_CONFIG.starter.priceMonthly / PRICING_CONFIG.starter.totalGenerationsPool).toFixed(2).replace('.', ',')}/geração`}
                </div>
              </div>

              <ul className="space-y-3.5 text-xs text-[var(--fg-2)] font-sans mb-8">
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>{PRICING_CONFIG.starter.totalGenerationsPool} gerações mensais</strong> completas (HW + SW)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>Exportação do pacote .ZIP</strong> para compilar</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Firmware ESP32 C++ (PlatformIO) + simulação Wokwi</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Docker Compose (MQTT + SQL) e scripts de setup</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>{isAnnual ? 'Ciclo anual com 2 meses de economia' : 'Ciclo de 30 dias renovável sem fidelidade'}</span>
                </li>
              </ul>
            </div>

            <Button
              variant={recommendedOffer === 'starter' ? 'primary' : 'secondary'}
              size="lg"
              className="w-full justify-center rounded-full py-3.5 text-sm font-semibold"
              onClick={() => {
                const value = isAnnual ? PRICING_CONFIG.starter.annualTotal : PRICING_CONFIG.starter.priceMonthly;
                const title = isAnnual
                  ? `Plano Starter Anual (${PRICING_CONFIG.starter.totalGenerationsPool} Gerações/mês • R$ ${PRICING_CONFIG.starter.annualTotal.toLocaleString('pt-BR')}/ano)`
                  : `Plano Starter Mensal (${PRICING_CONFIG.starter.totalGenerationsPool} Gerações/mês)`;
                trackInitiateCheckout({ title, value, type: 'plan_starter' });
                onOpenCheckout('plan_starter', title, billingCycle);
              }}
              icon={<ArrowRight size={13} />}
            >
              {isAnnual
                ? `Assinar Starter Anual (R$ ${PRICING_CONFIG.starter.annualTotal.toLocaleString('pt-BR')})`
                : `Assinar Starter (R$ ${PRICING_CONFIG.starter.priceMonthly})`}
            </Button>
          </div>

          {/* Card 2: Pro Builder - DESTAQUE */}
          <div className={`p-8 rounded-3xl flex flex-col justify-between transition-all border ${
            recommendedOffer === 'pro'
              ? 'bg-[var(--bg-1)] border-[var(--line-3)] ring-1 ring-[var(--line-3)] shadow-lg relative'
              : 'bg-[var(--bg-1)] border-[var(--line-1)]/40 shadow-xs'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3 text-xs">
                <span className="font-mono text-[var(--fg-3)]">{PRICING_CONFIG.pro.totalGenerationsPool} Gerações / mês</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--ok)]/10 text-[var(--ok)] font-medium text-[11px]">
                  Mais Popular
                </span>
              </div>

              <h4 className="text-2xl font-semibold text-[var(--fg-1)] mb-1">
                {PRICING_CONFIG.pro.name}
              </h4>
              <p className="text-xs text-[var(--fg-2)] mb-6 font-sans leading-relaxed min-h-[34px]">
                {PRICING_CONFIG.pro.idealFor}
              </p>

              <div className="mb-6 pb-6 border-b border-[var(--line-1)]/40">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-semibold text-[var(--fg-1)] tabular-nums">
                    R$ {isAnnual ? PRICING_CONFIG.pro.priceAnnualMonthly : PRICING_CONFIG.pro.priceMonthly}
                  </span>
                  <span className="text-xs text-[var(--fg-3)] font-mono">/mês</span>
                </div>
                <div className="text-[11px] text-[var(--fg-3)] mt-1.5 font-mono">
                  {isAnnual
                    ? `R$ ${PRICING_CONFIG.pro.annualTotal.toLocaleString('pt-BR')}/ano à vista (ou até 3x)`
                    : `${PRICING_CONFIG.pro.totalGenerationsPool} gerações mensais • R$ ${(PRICING_CONFIG.pro.priceMonthly / PRICING_CONFIG.pro.totalGenerationsPool).toFixed(2).replace('.', ',')}/geração`}
                </div>
              </div>

              <ul className="space-y-3.5 text-xs text-[var(--fg-2)] font-sans mb-8">
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>{PRICING_CONFIG.pro.totalGenerationsPool} gerações e revisões mensais</strong> (5x mais volume)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>Exportação .ZIP ilimitada</strong> durante o ciclo</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Pinagem ESP32 auditada contra colisões de boot</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Painel WebSerial API para calibração via USB</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Prioridade de processamento no motor</span>
                </li>
              </ul>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full justify-center rounded-full py-3.5 text-sm font-semibold shadow-sm"
              onClick={() => {
                const value = isAnnual ? PRICING_CONFIG.pro.annualTotal : PRICING_CONFIG.pro.priceMonthly;
                const title = isAnnual
                  ? `Plano Pro Builder Anual (${PRICING_CONFIG.pro.totalGenerationsPool} Gerações/mês • R$ ${PRICING_CONFIG.pro.annualTotal.toLocaleString('pt-BR')}/ano)`
                  : `Plano Pro Builder Mensal (${PRICING_CONFIG.pro.totalGenerationsPool} Gerações/mês)`;
                trackInitiateCheckout({ title, value, type: 'plan_pro_builder' });
                onOpenCheckout('plan_pro_builder', title, billingCycle);
              }}
              icon={<ArrowRight size={13} />}
            >
              {isAnnual
                ? `Assinar Pro Builder Anual (R$ ${PRICING_CONFIG.pro.annualTotal.toLocaleString('pt-BR')})`
                : `Assinar Pro Builder (R$ ${PRICING_CONFIG.pro.priceMonthly})`}
            </Button>
          </div>

          {/* Card 3: Studio Lab */}
          <div className={`p-8 rounded-3xl flex flex-col justify-between transition-all border ${
            recommendedOffer === 'studio'
              ? 'bg-[var(--bg-1)] border-[var(--line-2)] ring-1 ring-[var(--line-3)] shadow-md'
              : 'bg-[var(--bg-1)] border-[var(--line-1)]/40 shadow-xs'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3 text-xs">
                <span className="font-mono text-[var(--fg-3)]">{PRICING_CONFIG.studio.totalGenerationsPool} Gerações / mês</span>
                {recommendedOffer === 'studio' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--ok)]/10 text-[var(--ok)] font-medium text-[11px]">
                    Recomendado
                  </span>
                )}
              </div>

              <h4 className="text-2xl font-semibold text-[var(--fg-1)] mb-1">
                {PRICING_CONFIG.studio.name}
              </h4>
              <p className="text-xs text-[var(--fg-2)] mb-6 font-sans leading-relaxed min-h-[34px]">
                {PRICING_CONFIG.studio.idealFor}
              </p>

              <div className="mb-6 pb-6 border-b border-[var(--line-1)]/40">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-semibold text-[var(--fg-1)] tabular-nums">
                    R$ {isAnnual ? PRICING_CONFIG.studio.priceAnnualMonthly : PRICING_CONFIG.studio.priceMonthly}
                  </span>
                  <span className="text-xs text-[var(--fg-3)] font-mono">/mês</span>
                </div>
                <div className="text-[11px] text-[var(--fg-3)] mt-1.5 font-mono">
                  {isAnnual
                    ? `R$ ${PRICING_CONFIG.studio.annualTotal.toLocaleString('pt-BR')}/ano à vista (ou até 3x)`
                    : `${PRICING_CONFIG.studio.totalGenerationsPool} gerações mensais • R$ ${(PRICING_CONFIG.studio.priceMonthly / PRICING_CONFIG.studio.totalGenerationsPool).toFixed(2).replace('.', ',')}/geração`}
                </div>
              </div>

              <ul className="space-y-3.5 text-xs text-[var(--fg-2)] font-sans mb-8">
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>{PRICING_CONFIG.studio.totalGenerationsPool} gerações mensais</strong> para laboratórios</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>Até {PRICING_CONFIG.studio.seats} assentos</strong> simultâneos para equipes</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Relatórios técnicos e esquemáticos White-Label</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Modbus RS-485, CAN bus, I2C/SPI e MQTT</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Fila de alta prioridade e suporte direto</span>
                </li>
              </ul>
            </div>

            <Button
              variant={recommendedOffer === 'studio' ? 'primary' : 'secondary'}
              size="lg"
              className="w-full justify-center rounded-full py-3.5 text-sm font-semibold"
              onClick={() => {
                const value = isAnnual ? PRICING_CONFIG.studio.annualTotal : PRICING_CONFIG.studio.priceMonthly;
                const title = isAnnual
                  ? `Plano Studio Lab Anual (${PRICING_CONFIG.studio.totalGenerationsPool} Gerações/mês • R$ ${PRICING_CONFIG.studio.annualTotal.toLocaleString('pt-BR')}/ano)`
                  : `Plano Studio Lab Mensal (${PRICING_CONFIG.studio.totalGenerationsPool} Gerações/mês)`;
                trackInitiateCheckout({ title, value, type: 'plan_studio_lab' });
                onOpenCheckout('plan_studio_lab', title, billingCycle);
              }}
              icon={<ArrowRight size={13} />}
            >
              {isAnnual
                ? `Assinar Studio Lab Anual (R$ ${PRICING_CONFIG.studio.annualTotal.toLocaleString('pt-BR')})`
                : `Assinar Studio Lab (R$ ${PRICING_CONFIG.studio.priceMonthly})`}
            </Button>
          </div>

        </div>

        {/* Tabela Comparativa Completa Colapsável */}
        <div className="mb-12">
          <button
            onClick={() => setShowFullMatrix(!showFullMatrix)}
            className="w-full p-4 rounded-2xl bg-[var(--bg-1)] border border-[var(--line-1)]/40 hover:border-[var(--line-2)] transition-colors flex items-center justify-between text-xs font-medium text-[var(--fg-1)] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Layers size={15} />
              {showFullMatrix ? 'Ocultar comparativo completo de recursos' : 'Comparar todos os recursos em detalhes'}
            </span>
            <span className="text-xs font-mono text-[var(--fg-3)]">
              {showFullMatrix ? 'Fechar' : 'Ver tabela'}
            </span>
          </button>

          {showFullMatrix && (
            <div className="mt-3 border border-[var(--line-1)]/40 rounded-2xl overflow-x-auto bg-[var(--bg-1)]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--line-1)]/40 bg-[var(--bg-2)]/60 text-[var(--fg-1)] font-mono">
                    <th className="p-3.5">Recurso / Capacidade</th>
                    <th className="p-3.5">Teste Grátis (R$ 0)</th>
                    <th className="p-3.5">{PRICING_CONFIG.starter.name} (R$ {PRICING_CONFIG.starter.priceMonthly}/mês)</th>
                    <th className="p-3.5 text-[var(--ok)]">{PRICING_CONFIG.pro.name} (R$ {PRICING_CONFIG.pro.priceMonthly}/mês)</th>
                    <th className="p-3.5">{PRICING_CONFIG.studio.name} (R$ {PRICING_CONFIG.studio.priceMonthly}/mês)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line-1)]/40 text-[var(--fg-2)]">
                  {PLAN_COMPARISON_MATRIX.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[var(--bg-2)]/30 transition-colors">
                      <td className="p-3.5 font-medium text-[var(--fg-1)]">{row.feature}</td>
                      <td className="p-3.5 font-mono">{typeof row.free === 'boolean' ? (row.free ? '✓' : 'Bloqueado') : row.free}</td>
                      <td className="p-3.5 font-mono">{typeof row.single_project === 'boolean' ? (row.single_project ? '✓' : '—') : row.single_project}</td>
                      <td className="p-3.5 font-mono font-semibold text-[var(--fg-1)]">{typeof row.maker === 'boolean' ? (row.maker ? '✓' : '—') : row.maker}</td>
                      <td className="p-3.5 font-mono">{typeof row.studio === 'boolean' ? (row.studio ? '✓' : '—') : row.studio}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Rodapé / Free Test Callout */}
        <div className="text-center pt-2">
          <p className="text-xs text-[var(--fg-3)]">
            Quer testar antes de assinar?{' '}
            <button
              onClick={onSelectFree}
              className="text-[var(--fg-1)] hover:underline font-medium cursor-pointer"
            >
              Use sua 1ª geração gratuita agora
            </button>
            {' '}e só assine quando quiser exportar o projeto.
          </p>
        </div>

      </div>
    </section>
  );
};
