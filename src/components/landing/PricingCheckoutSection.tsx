import React, { useState } from 'react';
import { Check, ArrowRight, CreditCard, Lock, Sparkles, Cpu, Zap, Shield, HelpCircle, Layers, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Segmented } from '../ui/Segmented';
import { trackInitiateCheckout } from '../../lib/metaPixel';
import { PLANS, PLAN_COMPARISON_MATRIX } from '../../lib/plans.config';
import { PRICING_CONFIG } from '../../lib/pricing';

interface PricingCheckoutSectionProps {
  onSelectFree: () => void;
  onOpenCheckout: (type: 'single_project_unlock' | 'plan_maker' | 'plan_pro' | 'plan_agency' | 'plan_enterprise', title: string) => void;
}

export const PricingCheckoutSection: React.FC<PricingCheckoutSectionProps> = ({
  onSelectFree,
  onOpenCheckout,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [projectsPerMonth, setProjectsPerMonth] = useState<number>(6);
  const [showFullMatrix, setShowFullMatrix] = useState<boolean>(false);

  const isAnnual = billingCycle === 'annual';

  // Lógica de recomendação inteligente do slider
  // 1-2 projetos: Passe Avulso (R$ 97 cada) ou Maker (R$ 249 com 15 cotas)
  // 3-10 projetos: Studio (R$ 549 com 40 cotas) -> ROI absurdo
  // 11+ projetos: Corporate Squad (R$ 1.290 com 120 cotas + 5 assentos + White-Label)
  const recommendedOffer:
    'single_project' | 'maker' | 'studio' | 'corporate' =
    projectsPerMonth === 1 ? 'single_project' :
    projectsPerMonth <= 3 ? 'maker' :
    projectsPerMonth <= 10 ? 'studio' : 'corporate';

  return (
    <section id="planos" className="py-24 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)] transition-colors duration-200">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
        
        {/* Header da Seção */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <Badge variant="neutral" size="sm" className="mb-4">
            <Sparkles size={13} className="mr-1 text-[var(--ok)]" />
            Engenharia Determinística de Alto Rendimento
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Pague pelo projeto entregue.
          </h2>
          <p className="text-base sm:text-lg text-[var(--fg-2)] leading-relaxed mb-8">
            Firmware ESP32 nativo, backend Node.js, containers Docker e esquemáticos livres de curto.
            Economize dezenas de horas de engenharia sênior em cada sistema gerado.
          </p>

          {/* Ciclo Mensal / Anual */}
          <div className="inline-flex items-center gap-3">
            <Segmented
              value={billingCycle}
              onChange={(val) => setBillingCycle(val as 'monthly' | 'annual')}
              options={[
                { value: 'monthly', label: 'Faturamento Mensal' },
                { value: 'annual', label: 'Anual (2 meses grátis)' }
              ]}
            />
          </div>
        </div>

        {/* Faixa de Segurança & Transparência Fiscal */}
        <div className="mb-8 p-4 rounded-lg bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left text-xs">
          <div className="flex items-center gap-2.5 text-[var(--fg-2)]">
            <CreditCard size={16} className="shrink-0 text-[var(--fg-1)]" />
            <span>
              <strong>Mercado Pago Oficial (PIX e Cartão)</strong> — Ativação instantânea de cotas e emissão automática de NFS-e de serviços
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[var(--fg-3)] font-mono">
            <Shield size={13} className="text-[var(--ok)]" />
            <span>Reembolso atômico em caso de falha de síntese</span>
          </div>
        </div>

        {/* Calculadora Interativa de Volume / ROI */}
        <div className="mb-12 p-6 rounded-xl bg-[var(--bg-1)]/70 border border-[var(--line-1)]">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-[var(--fg-3)] flex items-center gap-1.5">
                <Cpu size={14} className="text-[var(--ok)]" /> Simulador de Necessidade de Engenharia
              </span>
              <h3 className="text-base sm:text-lg font-semibold text-[var(--fg-1)] mt-1">
                Quantos sistemas ou revisões você estima produzir por mês?
              </h3>
            </div>
            <div className="text-right">
              <span className="text-3xl font-mono font-bold text-[var(--fg-1)] tabular-nums">
                {projectsPerMonth}
              </span>
              <span className="text-xs text-[var(--fg-3)] font-mono ml-1.5">
                {projectsPerMonth === 1 ? 'projeto/mês' : 'projetos/mês'}
              </span>
            </div>
          </div>

          <input
            type="range"
            min={1}
            max={30}
            value={projectsPerMonth}
            onChange={(e) => setProjectsPerMonth(parseInt(e.target.value, 10))}
            className="w-full accent-[var(--fg-1)] h-2 bg-[var(--line-1)] rounded-lg cursor-pointer"
          />

          <div className="mt-4 pt-4 border-t border-[var(--line-1)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--fg-2)]">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-[var(--ok)] shrink-0" />
              <span>
                Para <strong>{projectsPerMonth} {projectsPerMonth === 1 ? 'projeto' : 'projetos'}</strong>, o plano ideal é o{' '}
                <strong className="text-[var(--fg-1)] underline decoration-[var(--ok)] underline-offset-4">
                  {recommendedOffer === 'maker' ? 'Maker Pro' : recommendedOffer === 'studio' ? 'Studio Integrador' : 'Corporate Squad'}
                </strong>.
              </span>
            </div>
            <div className="text-[11px] font-mono text-[var(--fg-3)] bg-[var(--bg-0)] px-3 py-1 rounded border border-[var(--line-1)]">
              Economia estimada: ~{projectsPerMonth * 30}h de engenharia sênior
            </div>
          </div>
        </div>

        {/* Grade de 4 Planos com Borda Compartilhada (Vercel/Linear Style) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--line-1)] border border-[var(--line-1)] rounded-xl overflow-hidden mb-8 shadow-sm">
          
          {/* Card 1: Passe Avulso */}
          <div className={`p-7 flex flex-col justify-between transition-colors ${
            recommendedOffer === 'single_project' ? 'bg-[var(--bg-1)] ring-1 ring-[var(--line-2)]' : 'bg-[var(--bg-0)]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono text-[var(--fg-3)]">1 Projeto</span>
                <Badge variant="neutral" size="sm">Sob Demanda</Badge>
              </div>

              <h4 className="text-lg font-semibold text-[var(--fg-1)] mb-1">
                {PRICING_CONFIG.single_project.name}
              </h4>
              <p className="text-xs text-[var(--fg-2)] mb-5 font-sans leading-relaxed min-h-[34px]">
                {PRICING_CONFIG.single_project.subtitle}
              </p>

              <div className="mb-5 pb-5 border-b border-[var(--line-1)]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-semibold text-[var(--fg-1)] tabular-nums">
                    R$ {PRICING_CONFIG.single_project.priceMonthly}
                  </span>
                  <span className="text-xs text-[var(--fg-3)] font-mono">/pagamento único</span>
                </div>
                <div className="text-[11px] text-[var(--fg-3)] mt-1 font-mono">
                  R$ 24,25 por cota • Sem mensalidade
                </div>
              </div>

              <ul className="space-y-3 text-xs text-[var(--fg-2)] font-sans mb-8">
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>4 gerações no galão unificado</strong> (hardware e software usam a mesma torneira)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Download .ZIP completo desbloqueado</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Firmware ESP32 C++ e simulação Wokwi</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Scripts executáveis .bat e .sh inclusos</span>
                </li>
              </ul>
            </div>

            <Button
              variant="secondary"
              size="lg"
              className="w-full justify-center"
              onClick={() => {
                trackInitiateCheckout({ title: 'Passe Projeto Avulso', value: 97, type: 'single_project_unlock' });
                onOpenCheckout('single_project_unlock', 'Passe de Projeto Avulso');
              }}
              icon={<ArrowRight size={13} />}
            >
              Comprar Passe
            </Button>
          </div>

          {/* Card 2: Maker Pro */}
          <div className={`p-7 flex flex-col justify-between transition-colors ${
            recommendedOffer === 'maker' ? 'bg-[var(--bg-1)] ring-2 ring-[var(--fg-1)] relative z-10' : 'bg-[var(--bg-0)]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono text-[var(--fg-3)]">1 Assento</span>
                <Badge variant={recommendedOffer === 'maker' ? 'ok' : 'neutral'} size="sm">
                  {PRICING_CONFIG.maker.badge}
                </Badge>
              </div>

              <h4 className="text-lg font-semibold text-[var(--fg-1)] mb-1">
                {PRICING_CONFIG.maker.name}
              </h4>
              <p className="text-xs text-[var(--fg-2)] mb-5 font-sans leading-relaxed min-h-[34px]">
                {PRICING_CONFIG.maker.subtitle}
              </p>

              <div className="mb-5 pb-5 border-b border-[var(--line-1)]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-semibold text-[var(--fg-1)] tabular-nums">
                    R$ {isAnnual ? PRICING_CONFIG.maker.priceAnnualMonthly : PRICING_CONFIG.maker.priceMonthly}
                  </span>
                  <span className="text-xs text-[var(--fg-3)] font-mono">/mês</span>
                </div>
                <div className="text-[11px] text-[var(--fg-3)] mt-1 font-mono">
                  {isAnnual ? `R$ ${PRICING_CONFIG.maker.annualTotal}/ano à vista (2 meses off)` : '15 cotas unificadas • R$ 16,60/cota'}
                </div>
              </div>

              <ul className="space-y-3 text-xs text-[var(--fg-2)] font-sans mb-8">
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>15 gerações completas por mês</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Exportação .ZIP ilimitada dos seus projetos</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Firmware ESP32 C++ nativo e Wokwi</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Painel WebSerial API para porta USB direta</span>
                </li>
              </ul>
            </div>

            <Button
              variant={recommendedOffer === 'maker' ? 'primary' : 'secondary'}
              size="lg"
              className="w-full justify-center"
              onClick={() => {
                trackInitiateCheckout({ title: 'Plano Maker Pro', value: isAnnual ? PRICING_CONFIG.maker.annualTotal : 249, type: 'plan_maker' });
                onOpenCheckout('plan_maker', 'Maker Pro');
              }}
              icon={<ArrowRight size={13} />}
            >
              Assinar Maker
            </Button>
          </div>

          {/* Card 3: Studio Integrador (Destaque Principal) */}
          <div className={`p-7 flex flex-col justify-between transition-colors relative ${
            recommendedOffer === 'studio' ? 'bg-[var(--bg-1)] ring-2 ring-[var(--fg-1)] z-10' : 'bg-[var(--bg-0)]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono text-[var(--fg-3)]">1 Assento Dedicado</span>
                <Badge variant="ok" size="sm">
                  {PRICING_CONFIG.studio.badge}
                </Badge>
              </div>

              <h4 className="text-lg font-semibold text-[var(--fg-1)] mb-1">
                {PRICING_CONFIG.studio.name}
              </h4>
              <p className="text-xs text-[var(--fg-2)] mb-5 font-sans leading-relaxed min-h-[34px]">
                {PRICING_CONFIG.studio.subtitle}
              </p>

              <div className="mb-5 pb-5 border-b border-[var(--line-1)]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-semibold text-[var(--fg-1)] tabular-nums">
                    R$ {isAnnual ? PRICING_CONFIG.studio.priceAnnualMonthly : PRICING_CONFIG.studio.priceMonthly}
                  </span>
                  <span className="text-xs text-[var(--fg-3)] font-mono">/mês</span>
                </div>
                <div className="text-[11px] text-[var(--fg-3)] mt-1 font-mono">
                  {isAnnual ? `R$ ${PRICING_CONFIG.studio.annualTotal}/ano à vista (2 meses off)` : '40 cotas unificadas • R$ 13,72/cota'}
                </div>
              </div>

              <ul className="space-y-3 text-xs text-[var(--fg-2)] font-sans mb-8">
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>40 gerações no galão unificado mensais</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>Prioridade máxima</strong> na esteira neural</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Desbloqueio e exportação ZIP de todos os projetos</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Pontes MQTT, Docker e drivers WebSerial</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Canal prioritário com engenharia</span>
                </li>
              </ul>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full justify-center shadow-md"
              onClick={() => {
                trackInitiateCheckout({ title: 'Plano Studio Integrador', value: isAnnual ? PRICING_CONFIG.studio.annualTotal : 549, type: 'plan_pro' });
                onOpenCheckout('plan_pro', 'Studio Integrador');
              }}
              icon={<ArrowRight size={13} />}
            >
              Assinar Studio Integrador
            </Button>
          </div>

          {/* Card 4: Corporate Squad */}
          <div className={`p-7 flex flex-col justify-between transition-colors ${
            recommendedOffer === 'corporate' ? 'bg-[var(--bg-1)] ring-2 ring-[var(--fg-1)] z-10' : 'bg-[var(--bg-0)]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono text-[var(--fg-3)]">5 Assentos</span>
                <Badge variant={recommendedOffer === 'corporate' ? 'ok' : 'neutral'} size="sm">
                  {PRICING_CONFIG.corporate.badge}
                </Badge>
              </div>

              <h4 className="text-lg font-semibold text-[var(--fg-1)] mb-1">
                {PRICING_CONFIG.corporate.name}
              </h4>
              <p className="text-xs text-[var(--fg-2)] mb-5 font-sans leading-relaxed min-h-[34px]">
                {PRICING_CONFIG.corporate.subtitle}
              </p>

              <div className="mb-5 pb-5 border-b border-[var(--line-1)]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-semibold text-[var(--fg-1)] tabular-nums">
                    R$ {isAnnual ? PRICING_CONFIG.corporate.priceAnnualMonthly : PRICING_CONFIG.corporate.priceMonthly}
                  </span>
                  <span className="text-xs text-[var(--fg-3)] font-mono">/mês</span>
                </div>
                <div className="text-[11px] text-[var(--fg-3)] mt-1 font-mono">
                  {isAnnual ? `R$ ${PRICING_CONFIG.corporate.annualTotal}/ano à vista` : '120 cotas • R$ 10,75/cota'}
                </div>
              </div>

              <ul className="space-y-3 text-xs text-[var(--fg-2)] font-sans mb-8">
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>120 gerações mensais no galão unificado</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>5 assentos de engenharia</strong> simultâneos</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>100% White-Label</strong> (sem marca Parvus)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Modbus RTU/TCP, CAN bus, LoRaWAN avançados</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Canal VIP WhatsApp direto com Arquiteto</span>
                </li>
              </ul>
            </div>

            <Button
              variant={recommendedOffer === 'corporate' ? 'primary' : 'secondary'}
              size="lg"
              className="w-full justify-center"
              onClick={() => {
                trackInitiateCheckout({ title: 'Plano Corporate Squad', value: isAnnual ? PRICING_CONFIG.corporate.annualTotal : 1290, type: 'plan_agency' });
                onOpenCheckout('plan_agency', 'Corporate Squad');
              }}
              icon={<ArrowRight size={13} />}
            >
              Assinar Corporate
            </Button>
          </div>

        </div>

        {/* Faixa Horizontal: Industrial Enterprise */}
        <div className="p-6 sm:p-8 rounded-xl bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="neutral" size="sm">Operações Críticas & P&D</Badge>
              <span className="text-xs font-mono text-[var(--fg-3)]">Assentos Ilimitados</span>
            </div>
            <h4 className="text-xl font-semibold text-[var(--fg-1)] mb-1">
              Industrial Enterprise
            </h4>
            <p className="text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
              350 gerações/mês, SLA de resposta de até 1h com engenheiro sênior, homologação customizada de componentes de fábrica, isolamento de tenant ou On-Premise.
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="text-left sm:text-right">
              <span className="text-xs text-[var(--fg-3)] font-mono block">A partir de</span>
              <span className="text-2xl font-bold text-[var(--fg-1)] font-mono tabular-nums">
                R$ {isAnnual ? PRICING_CONFIG.enterprise.priceAnnualMonthly : PRICING_CONFIG.enterprise.priceMonthly}
              </span>
              <span className="text-xs text-[var(--fg-3)] font-mono">/mês</span>
            </div>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => {
                trackInitiateCheckout({ title: 'Plano Industrial Enterprise', value: 3490, type: 'plan_enterprise' });
                onOpenCheckout('plan_enterprise', 'Industrial Enterprise');
              }}
              icon={<ArrowRight size={13} />}
            >
              Falar com Engenharia
            </Button>
          </div>
        </div>

        {/* Faixa de ROI Real: Comparativo com Horas de Engenharia */}
        <div className="p-6 rounded-xl bg-[var(--bg-0)] border border-[var(--line-1)] mb-12 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Zap size={22} className="text-[var(--ok)] shrink-0" />
            <div>
              <div className="text-sm font-semibold text-[var(--fg-1)]">
                1 Sistema Industrial Completo ≈ 20 a 40 horas de engenharia manual
              </div>
              <div className="text-xs text-[var(--fg-2)]">
                Ao custo médio de R$ 120/h de um engenheiro sênior, você gastaria R$ 2.400 a R$ 4.800. Na Parvus, custa a partir de R$ 10 a R$ 24 por sistema.
              </div>
            </div>
          </div>
          <div className="text-xs font-mono font-medium text-[var(--ok)] bg-[var(--ok)]/10 px-3 py-1.5 rounded border border-[var(--ok)]/30 shrink-0">
            ROI Superior a 2.000%
          </div>
        </div>

        {/* Tabela Comparativa Completa Colapsável */}
        <div className="mb-12">
          <button
            onClick={() => setShowFullMatrix(!showFullMatrix)}
            className="w-full p-4 rounded-lg bg-[var(--bg-1)] border border-[var(--line-1)] hover:border-[var(--fg-3)] transition-colors flex items-center justify-between text-xs font-medium text-[var(--fg-1)] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Layers size={15} />
              {showFullMatrix ? 'Ocultar matriz de comparação detalhada' : 'Ver matriz de comparação técnica completa de recursos'}
            </span>
            <span className="text-xs font-mono text-[var(--fg-3)]">
              {showFullMatrix ? '▲ Fechar' : '▼ Expandir'}
            </span>
          </button>

          {showFullMatrix && (
            <div className="mt-3 border border-[var(--line-1)] rounded-lg overflow-x-auto bg-[var(--bg-0)]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--line-1)] bg-[var(--bg-1)] text-[var(--fg-1)] font-mono">
                    <th className="p-3">Recurso / Capacidade</th>
                    <th className="p-3">Free</th>
                    <th className="p-3">Passe Avulso</th>
                    <th className="p-3">Maker Pro</th>
                    <th className="p-3 text-[var(--ok)]">Studio ★</th>
                    <th className="p-3">Squad</th>
                    <th className="p-3">Enterprise</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line-1)] text-[var(--fg-2)]">
                  {PLAN_COMPARISON_MATRIX.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[var(--bg-1)]/50 transition-colors">
                      <td className="p-3 font-medium text-[var(--fg-1)]">{row.feature}</td>
                      <td className="p-3 font-mono">{typeof row.free === 'boolean' ? (row.free ? '✓' : '—') : row.free}</td>
                      <td className="p-3 font-mono">{typeof row.single_project === 'boolean' ? (row.single_project ? '✓' : '—') : row.single_project}</td>
                      <td className="p-3 font-mono">{typeof row.maker === 'boolean' ? (row.maker ? '✓' : '—') : row.maker}</td>
                      <td className="p-3 font-mono font-semibold text-[var(--fg-1)]">{typeof row.studio === 'boolean' ? (row.studio ? '✓' : '—') : row.studio}</td>
                      <td className="p-3 font-mono">{typeof row.corporate === 'boolean' ? (row.corporate ? '✓' : '—') : row.corporate}</td>
                      <td className="p-3 font-mono">{typeof row.enterprise === 'boolean' ? (row.enterprise ? '✓' : '—') : row.enterprise}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Rodapé / Free Test Callout */}
        <div className="text-center pt-4">
          <p className="text-xs text-[var(--fg-3)]">
            Deseja avaliar o compilador antes de contratar?{' '}
            <button
              onClick={onSelectFree}
              className="text-[var(--fg-1)] hover:underline font-medium cursor-pointer"
            >
              Faça 1 geração de teste gratuita
            </button>
            {' '}ou adquira um Passe de Projeto Avulso por R$ 97.
          </p>
        </div>

      </div>
    </section>
  );
};
