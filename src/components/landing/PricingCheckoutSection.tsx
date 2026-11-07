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

interface PricingCheckoutSectionProps {
  onSelectFree: () => void;
  onOpenCheckout: (type: 'single_project_unlock' | 'plan_maker' | 'plan_pro' | 'plan_agency' | 'plan_enterprise', title: string) => void;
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
    <section id="planos" className="py-24 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)] transition-colors duration-200">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
        
        {/* Header da Seção */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <Badge variant="neutral" size="sm" className="mb-4">
            <Sparkles size={13} className="mr-1 text-[var(--ok)]" />
            1 Geração Grátis para Testar • Planos Acessíveis sem Surpresas
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Teste grátis na tela. Assine para exportar.
          </h2>
          <p className="text-base sm:text-lg text-[var(--fg-2)] leading-relaxed mb-8">
            Você tem <strong>1 geração gratuita</strong> para ver seu firmware ESP32 C++, pinagem sem conflito e simulação Wokwi rodando na hora. Para desbloquear a exportação completa (`.ZIP`) e gerar novos projetos, escolha um dos 3 planos mensais abaixo:
          </p>

          {/* Ciclo Mensal / Anual */}
          <div className="inline-flex items-center gap-3">
            <Segmented
              value={billingCycle}
              onChange={(val) => setBillingCycle(val as 'monthly' | 'annual')}
              options={[
                { value: 'monthly', label: 'Ciclo Mensal (30 dias)' },
                { value: 'annual', label: 'Anual (2 meses grátis)' }
              ]}
            />
          </div>
        </div>

        {/* Faixa de Segurança & Regra Clara de Expiração */}
        <div className="mb-8 p-4 rounded-lg bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left text-xs">
          <div className="flex items-center gap-2.5 text-[var(--fg-2)]">
            <CreditCard size={16} className="shrink-0 text-[var(--fg-1)]" />
            <span>
              <strong>Mercado Pago Oficial (PIX e Cartão)</strong> — Liberação instantânea do pacote `.ZIP` e contador de dias até a próxima fatura no painel
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[var(--fg-3)] font-mono">
            <Clock size={13} className="text-[var(--ok)]" />
            <span>Planos mensais (ciclo de 30 dias, sem fidelidade)</span>
          </div>
        </div>

        {/* Calculadora Interativa de Volume com Giroscópio 3D (Lente de Câmera) */}
        <div className="mb-12 p-6 rounded-xl expo-glass shadow-md">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-[var(--fg-3)] flex items-center gap-1.5">
                <Cpu size={14} className="text-[var(--ok)]" /> Calculadora de Volume com Giroscópio 3D
              </span>
              <h3 className="text-base sm:text-lg font-semibold text-[var(--fg-1)] mt-1">
                Quantas gerações ou iterações de bancada você precisa por mês?
              </h3>
            </div>
            
            {/* Animated Rolling Counter Display */}
            <div className="flex items-center gap-3 bg-[var(--bg-1)] border border-[var(--line-2)] px-4 py-2 rounded-xl shadow-inner min-w-[170px] justify-between">
              <div className="relative h-9 flex items-center overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={projectsPerMonth}
                    initial={{ y: 16, opacity: 0, filter: 'blur(2px)' }}
                    animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                    exit={{ y: -16, opacity: 0, filter: 'blur(2px)' }}
                    transition={{ duration: 0.16, ease: [0.2, 0.9, 0.3, 1] }}
                    className="inline-block text-3xl sm:text-4xl font-mono font-bold text-[var(--fg-1)] tabular-nums"
                  >
                    {projectsPerMonth}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="text-xs text-[var(--fg-3)] font-mono shrink-0">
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

          <div className="mt-6 pt-4 border-t border-[var(--line-1)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--fg-2)]">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-[var(--ok)] shrink-0" />
              <span>
                Para <strong>{projectsPerMonth} {projectsPerMonth === 1 ? 'geração' : 'gerações'}/mês</strong>, o plano ideal é o{' '}
                <strong className="text-[var(--fg-1)] underline decoration-[var(--ok)] underline-offset-4 font-semibold">
                  {recommendedOffer === 'starter' ? 'Starter (R$ 97/mês • 4 gerações)' : recommendedOffer === 'pro' ? 'Pro Builder (R$ 297/mês • 20 gerações)' : 'Studio Lab (R$ 549/mês • 40 gerações)'}
                </strong>.
              </span>
            </div>
            <div className="text-[11px] font-mono text-[var(--fg-3)] bg-[var(--bg-0)] px-3 py-1 rounded border border-[var(--line-1)]">
              Economia estimada na bancada: ~{projectsPerMonth * 4}h de configuração manual
            </div>
          </div>
        </div>

        {/* Grade dos 3 Planos Oficiais (Starter R$ 97 | Pro R$ 297 | Studio R$ 549) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[var(--line-1)] border border-[var(--line-1)] rounded-xl overflow-hidden mb-8 shadow-sm">
          
          {/* Card 1: Starter (R$ 97 / 4 gerações) */}
          <div className={`p-7 flex flex-col justify-between transition-colors ${
            recommendedOffer === 'starter' ? 'bg-[var(--bg-1)] ring-2 ring-[var(--fg-1)] relative z-10' : 'bg-[var(--bg-0)]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono text-[var(--fg-3)]">4 Gerações / mês</span>
                <Badge variant={recommendedOffer === 'starter' ? 'ok' : 'neutral'} size="sm">
                  {PRICING_CONFIG.starter.badge}
                </Badge>
              </div>

              <h4 className="text-xl font-semibold text-[var(--fg-1)] mb-1">
                {PRICING_CONFIG.starter.name}
              </h4>
              <p className="text-xs text-[var(--fg-2)] mb-5 font-sans leading-relaxed min-h-[34px]">
                {PRICING_CONFIG.starter.idealFor}
              </p>

              <div className="mb-5 pb-5 border-b border-[var(--line-1)]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-semibold text-[var(--fg-1)] tabular-nums">
                    R$ {isAnnual ? PRICING_CONFIG.starter.priceAnnualMonthly : PRICING_CONFIG.starter.priceMonthly}
                  </span>
                  <span className="text-xs text-[var(--fg-3)] font-mono">/mês</span>
                </div>
                <div className="text-[11px] text-[var(--fg-3)] mt-1 font-mono">
                  {isAnnual ? `R$ ${PRICING_CONFIG.starter.annualTotal}/ano à vista` : '4 gerações mensais • R$ 24,25/geração'}
                </div>
              </div>

              <ul className="space-y-3 text-xs text-[var(--fg-2)] font-sans mb-8">
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>4 gerações mensais</strong> no galão unificado (HW + SW)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>Desbloqueia a exportação .ZIP</strong> completa</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Firmware ESP32 C++ (PlatformIO) + diagrama Wokwi</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Docker Compose (MQTT + SQL) e scripts `.bat`/`.sh`</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Expirável em 30 dias se não renovar (contador no painel)</span>
                </li>
              </ul>
            </div>

            <Button
              variant={recommendedOffer === 'starter' ? 'primary' : 'secondary'}
              size="lg"
              className="w-full justify-center"
              onClick={() => {
                trackInitiateCheckout({ title: 'Plano Starter (4 Gerações)', value: isAnnual ? PRICING_CONFIG.starter.annualTotal : 97, type: 'single_project_unlock' });
                onOpenCheckout('single_project_unlock', 'Plano Starter (4 Gerações/mês)');
              }}
              icon={<ArrowRight size={13} />}
            >
              Assinar Starter (R$ 97)
            </Button>
          </div>

          {/* Card 2: Pro Builder (R$ 297 / 20 gerações) - DESTAQUE CENTRAL */}
          <div className={`p-7 flex flex-col justify-between transition-colors relative ${
            recommendedOffer === 'pro' ? 'bg-[var(--bg-1)] ring-2 ring-[var(--fg-1)] z-10' : 'bg-[var(--bg-0)]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono text-[var(--fg-3)]">20 Gerações / mês</span>
                <Badge variant="ok" size="sm">
                  {PRICING_CONFIG.pro.badge}
                </Badge>
              </div>

              <h4 className="text-xl font-semibold text-[var(--fg-1)] mb-1">
                {PRICING_CONFIG.pro.name}
              </h4>
              <p className="text-xs text-[var(--fg-2)] mb-5 font-sans leading-relaxed min-h-[34px]">
                {PRICING_CONFIG.pro.idealFor}
              </p>

              <div className="mb-5 pb-5 border-b border-[var(--line-1)]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-semibold text-[var(--fg-1)] tabular-nums">
                    R$ {isAnnual ? PRICING_CONFIG.pro.priceAnnualMonthly : PRICING_CONFIG.pro.priceMonthly}
                  </span>
                  <span className="text-xs text-[var(--fg-3)] font-mono">/mês</span>
                </div>
                <div className="text-[11px] text-[var(--fg-3)] mt-1 font-mono">
                  {isAnnual ? `R$ ${PRICING_CONFIG.pro.annualTotal}/ano à vista (2 meses off)` : '20 gerações mensais • R$ 14,85/geração'}
                </div>
              </div>

              <ul className="space-y-3 text-xs text-[var(--fg-2)] font-sans mb-8">
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>20 gerações e revisões mensais</strong> (5x mais volume)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>Exportação .ZIP ilimitada</strong> durante o ciclo ativo</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Pinagem ESP32 auditada (zero colisão em pinos de boot)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Painel local WebSerial API (calibração via cabo USB)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Prioridade de processamento e suporte técnico</span>
                </li>
              </ul>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full justify-center shadow-md"
              onClick={() => {
                trackInitiateCheckout({ title: 'Plano Pro Builder (20 Gerações)', value: isAnnual ? PRICING_CONFIG.pro.annualTotal : 297, type: 'plan_maker' });
                onOpenCheckout('plan_maker', 'Plano Pro Builder (20 Gerações/mês)');
              }}
              icon={<ArrowRight size={13} />}
            >
              Assinar Pro Builder (R$ 297)
            </Button>
          </div>

          {/* Card 3: Studio Lab (R$ 549 / 40 gerações + White-Label) */}
          <div className={`p-7 flex flex-col justify-between transition-colors ${
            recommendedOffer === 'studio' ? 'bg-[var(--bg-1)] ring-2 ring-[var(--fg-1)] z-10' : 'bg-[var(--bg-0)]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono text-[var(--fg-3)]">40 Gerações / mês • 3 Assentos</span>
                <Badge variant={recommendedOffer === 'studio' ? 'ok' : 'neutral'} size="sm">
                  {PRICING_CONFIG.studio.badge}
                </Badge>
              </div>

              <h4 className="text-xl font-semibold text-[var(--fg-1)] mb-1">
                {PRICING_CONFIG.studio.name}
              </h4>
              <p className="text-xs text-[var(--fg-2)] mb-5 font-sans leading-relaxed min-h-[34px]">
                {PRICING_CONFIG.studio.idealFor}
              </p>

              <div className="mb-5 pb-5 border-b border-[var(--line-1)]">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-semibold text-[var(--fg-1)] tabular-nums">
                    R$ {isAnnual ? PRICING_CONFIG.studio.priceAnnualMonthly : PRICING_CONFIG.studio.priceMonthly}
                  </span>
                  <span className="text-xs text-[var(--fg-3)] font-mono">/mês</span>
                </div>
                <div className="text-[11px] text-[var(--fg-3)] mt-1 font-mono">
                  {isAnnual ? `R$ ${PRICING_CONFIG.studio.annualTotal}/ano à vista` : '40 gerações mensais • R$ 13,72/geração'}
                </div>
              </div>

              <ul className="space-y-3 text-xs text-[var(--fg-2)] font-sans mb-8">
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>40 gerações mensais</strong> no galão unificado</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>Até 3 assentos</strong> para laboratório, dupla ou equipe</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span><strong>100% White-Label</strong> (entregue relatórios PDF sem marca Parvus)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Protocolos Modbus RS-485, CAN bus, I2C/SPI e MQTT</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check size={14} className="text-[var(--ok)] shrink-0 mt-0.5" />
                  <span>Fila prioritária máxima + contato direto no WhatsApp</span>
                </li>
              </ul>
            </div>

            <Button
              variant={recommendedOffer === 'studio' ? 'primary' : 'secondary'}
              size="lg"
              className="w-full justify-center"
              onClick={() => {
                trackInitiateCheckout({ title: 'Plano Studio Lab (40 Gerações)', value: isAnnual ? PRICING_CONFIG.studio.annualTotal : 549, type: 'plan_pro' });
                onOpenCheckout('plan_pro', 'Plano Studio Lab (40 Gerações/mês)');
              }}
              icon={<ArrowRight size={13} />}
            >
              Assinar Studio Lab (R$ 549)
            </Button>
          </div>

        </div>

        {/* Faixa de Economia de Tempo Real na Bancada */}
        <div className="p-6 rounded-xl bg-[var(--bg-0)] border border-[var(--line-1)] mb-12 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Zap size={22} className="text-[var(--ok)] shrink-0" />
            <div>
              <div className="text-sm font-semibold text-[var(--fg-1)]">
                Economize de 3 a 6 horas de setup chato em cada protótipo de ESP32
              </div>
              <div className="text-xs text-[var(--fg-2)]">
                Em vez de quebrar a cabeça com colisão de pinos de strapping, JSON do Wokwi e configuração de Docker MQTT, gere toda a base funcional em minutos.
              </div>
            </div>
          </div>
          <div className="text-xs font-mono font-medium text-[var(--ok)] bg-[var(--ok)]/10 px-3 py-1.5 rounded border border-[var(--ok)]/30 shrink-0">
            A partir de R$ 13,72 / geração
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
              {showFullMatrix ? 'Ocultar comparativo detalhado dos planos' : 'Comparar todos os recursos (Free vs Starter R$ 97 vs Pro R$ 297 vs Studio R$ 549)'}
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
                    <th className="p-3">Free Trial (R$ 0)</th>
                    <th className="p-3">Starter (R$ 97/mês)</th>
                    <th className="p-3 text-[var(--ok)]">Pro Builder ★ (R$ 297/mês)</th>
                    <th className="p-3">Studio Lab (R$ 549/mês)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line-1)] text-[var(--fg-2)]">
                  {PLAN_COMPARISON_MATRIX.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[var(--bg-1)]/50 transition-colors">
                      <td className="p-3 font-medium text-[var(--fg-1)]">{row.feature}</td>
                      <td className="p-3 font-mono">{typeof row.free === 'boolean' ? (row.free ? '✓' : 'Bloqueado') : row.free}</td>
                      <td className="p-3 font-mono">{typeof row.single_project === 'boolean' ? (row.single_project ? '✓' : '—') : row.single_project}</td>
                      <td className="p-3 font-mono font-semibold text-[var(--fg-1)]">{typeof row.maker === 'boolean' ? (row.maker ? '✓' : '—') : row.maker}</td>
                      <td className="p-3 font-mono">{typeof row.studio === 'boolean' ? (row.studio ? '✓' : '—') : row.studio}</td>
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
            Quer ver funcionando antes de pagar?{' '}
            <button
              onClick={onSelectFree}
              className="text-[var(--fg-1)] hover:underline font-medium cursor-pointer"
            >
              Use sua 1 geração gratuita de teste agora
            </button>
            {' '}e só assine quando quiser baixar o `.ZIP` completo.
          </p>
        </div>

      </div>
    </section>
  );
};
