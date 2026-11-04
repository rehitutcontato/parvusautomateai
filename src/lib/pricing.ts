/**
 * ============================================================================
 * PARVUS INTELLIGENCE — FONTE ÚNICA DE VERDADE ECONÔMICA E DE PREÇOS
 * ============================================================================
 * Centraliza toda a precificação, cotas unificadas ("mesma torneira"),
 * limites e regras de ciclo da Parvus InTelligence.
 *
 * Escada Oficial:
 * - Free Trial (R$ 0): 1 geração grátis de demonstração (sem exportação .ZIP)
 * - Starter (R$ 97/mês): 4 gerações mensais + exportação .ZIP liberada (expirável em 30d por não pagamento)
 * - Pro Builder (R$ 297/mês): 20 gerações mensais + exportação ilimitada
 * - Studio Lab (R$ 549/mês): 40 gerações mensais + exportação ilimitada + White-Label + Prioridade
 */

export interface PricingOffer {
  id: string;
  name: string;
  subtitle: string;
  priceMonthly: number;
  priceAnnualMonthly: number; // Preço equivalente mensal no anual (pague 10 meses leve 12)
  annualTotal: number;
  totalGenerationsPool: number; // "Mesma torneira": pool total de gerações (HW + SW)
  hardwareGenerations: number;
  softwareGenerations: number;
  exports: number;
  seats: number | 'Ilimitados';
  whiteLabel: boolean;
  type: 'single' | 'subscription';
  checkoutType: 'single_project_unlock' | 'plan_starter' | 'plan_maker' | 'plan_pro' | 'plan_studio' | 'plan_agency' | 'plan_corporate' | 'plan_enterprise';
  idealFor: string;
  badge?: string;
  popular?: boolean;
}

export const ANNUAL_DISCOUNT_MONTHS = 10; // pague 10 meses leve 12 (~16.7% off / 2 meses grátis)

export const PRICING_CONFIG = {
  starter: {
    id: 'starter',
    name: 'Plano Starter',
    subtitle: '4 Gerações Mensais + Exportação .ZIP Liberada (Ciclo de 30 Dias)',
    priceMonthly: 97.00,
    priceAnnualMonthly: Math.round((97.00 * ANNUAL_DISCOUNT_MONTHS) / 12), // ~81/mês
    annualTotal: 97.00 * ANNUAL_DISCOUNT_MONTHS, // 970
    totalGenerationsPool: 4, // 4 gerações mensais no galão unificado (expira se não renovar)
    hardwareGenerations: 4,
    softwareGenerations: 4,
    exports: 4,
    seats: 1,
    whiteLabel: false,
    type: 'subscription',
    checkoutType: 'single_project_unlock',
    idealFor: 'Estudantes de engenharia (TCCs, Iniciação Científica), makers e desenvolvedores validando seu primeiro protótipo.',
    badge: 'Porta de Entrada • Libera .ZIP'
  },

  pro: {
    id: 'pro',
    name: 'Plano Pro Builder',
    subtitle: '20 Gerações Mensais para Desenvolvedores, Makers Avançados & Freelancers',
    priceMonthly: 297.00,
    priceAnnualMonthly: Math.round((297.00 * ANNUAL_DISCOUNT_MONTHS) / 12), // ~248/mês
    annualTotal: 297.00 * ANNUAL_DISCOUNT_MONTHS, // 2.970
    totalGenerationsPool: 20,
    hardwareGenerations: 20,
    softwareGenerations: 20,
    exports: 20,
    seats: 1,
    whiteLabel: false,
    type: 'subscription',
    checkoutType: 'plan_maker',
    popular: true,
    idealFor: 'Desenvolvedores embarcados, integradores independentes e criadores de hardware que iteram múltiplos projetos por mês.',
    badge: 'Mais Escolhido • Melhor Custo-Benefício'
  },

  studio: {
    id: 'studio',
    name: 'Plano Studio Lab',
    subtitle: '40 Gerações Mensais, White-Label & Bancada de Alta Produtividade',
    priceMonthly: 549.00,
    priceAnnualMonthly: Math.round((549.00 * ANNUAL_DISCOUNT_MONTHS) / 12), // ~458/mês
    annualTotal: 549.00 * ANNUAL_DISCOUNT_MONTHS, // 5.490
    totalGenerationsPool: 40,
    hardwareGenerations: 40,
    softwareGenerations: 40,
    exports: 40,
    seats: 3,
    whiteLabel: true,
    type: 'subscription',
    checkoutType: 'plan_pro',
    idealFor: 'Consultorias de IoT, laboratórios universitários/SENAI, agências de prototipagem e integradores que entregam para clientes.',
    badge: '40 Gerações • 100% White-Label'
  },

  // Aliases retrocompatíveis (mantidos para não quebrar webhooks, testes ou referências legadas)
  single_project: {
    id: 'single_project',
    name: 'Plano Starter',
    subtitle: '4 Gerações Mensais + Exportação .ZIP Liberada (Ciclo de 30 Dias)',
    priceMonthly: 97.00,
    priceAnnualMonthly: Math.round((97.00 * ANNUAL_DISCOUNT_MONTHS) / 12),
    annualTotal: 97.00 * ANNUAL_DISCOUNT_MONTHS,
    totalGenerationsPool: 4,
    hardwareGenerations: 4,
    softwareGenerations: 4,
    exports: 4,
    seats: 1,
    whiteLabel: false,
    type: 'subscription',
    checkoutType: 'single_project_unlock',
    idealFor: 'Estudantes de engenharia (TCCs), makers e desenvolvedores validando seu primeiro protótipo.',
    badge: 'Porta de Entrada • Libera .ZIP'
  },

  maker: {
    id: 'maker',
    name: 'Plano Pro Builder',
    subtitle: '20 Gerações Mensais para Desenvolvedores, Makers Avançados & Freelancers',
    priceMonthly: 297.00,
    priceAnnualMonthly: Math.round((297.00 * ANNUAL_DISCOUNT_MONTHS) / 12),
    annualTotal: 297.00 * ANNUAL_DISCOUNT_MONTHS,
    totalGenerationsPool: 20,
    hardwareGenerations: 20,
    softwareGenerations: 20,
    exports: 20,
    seats: 1,
    whiteLabel: false,
    type: 'subscription',
    checkoutType: 'plan_maker',
    popular: true,
    idealFor: 'Desenvolvedores embarcados, integradores independentes e criadores de hardware.',
    badge: 'Mais Escolhido • Melhor Custo-Benefício'
  },

  corporate: {
    id: 'corporate',
    name: 'Plano Studio Lab',
    subtitle: '40 Gerações Mensais, White-Label & Bancada de Alta Produtividade',
    priceMonthly: 549.00,
    priceAnnualMonthly: Math.round((549.00 * ANNUAL_DISCOUNT_MONTHS) / 12),
    annualTotal: 549.00 * ANNUAL_DISCOUNT_MONTHS,
    totalGenerationsPool: 40,
    hardwareGenerations: 40,
    softwareGenerations: 40,
    exports: 40,
    seats: 3,
    whiteLabel: true,
    type: 'subscription',
    checkoutType: 'plan_pro',
    idealFor: 'Consultorias de IoT, laboratórios e integradores que entregam para clientes.',
    badge: '40 Gerações • 100% White-Label'
  },

  enterprise: {
    id: 'enterprise',
    name: 'Plano Studio Lab',
    subtitle: '40 Gerações Mensais, White-Label & Bancada de Alta Produtividade',
    priceMonthly: 549.00,
    priceAnnualMonthly: Math.round((549.00 * ANNUAL_DISCOUNT_MONTHS) / 12),
    annualTotal: 549.00 * ANNUAL_DISCOUNT_MONTHS,
    totalGenerationsPool: 40,
    hardwareGenerations: 40,
    softwareGenerations: 40,
    exports: 40,
    seats: 3,
    whiteLabel: true,
    type: 'subscription',
    checkoutType: 'plan_pro',
    idealFor: 'Consultorias de IoT, laboratórios e integradores que entregam para clientes.',
    badge: '40 Gerações • 100% White-Label'
  }
} as const;

export type PlanKey = keyof typeof PRICING_CONFIG;

/** Preço configurável padrão para o Plano Starter (R$ 97) */
export const DEFAULT_SINGLE_PROJECT_PRICE = PRICING_CONFIG.starter.priceMonthly;

/**
 * Retorna o valor exato a ser cobrado pelo plano e ciclo
 */
export function getOfferPrice(
  typeOrId: string,
  billingCycle: 'monthly' | 'annual' = 'monthly'
): { amount: number; description: string; planKey: PlanKey } {
  const clean = (typeOrId || '').toLowerCase().replace('plan_', '');

  let key: PlanKey = 'starter';
  if (clean === 'starter' || clean === 'single_project' || clean === 'single_project_unlock' || clean === 'cota_avulsa') {
    key = 'starter';
  } else if (clean === 'maker' || clean === 'pro_builder' || clean === 'builder') {
    key = 'pro';
  } else if (clean === 'studio' || clean === 'pro' || clean === 'corporate' || clean === 'agency' || clean === 'squad' || clean === 'enterprise') {
    key = 'studio';
  } else {
    key = 'starter';
  }

  const cfg = PRICING_CONFIG[key];
  const isAnnual = billingCycle === 'annual';
  const amount = isAnnual ? cfg.annualTotal : cfg.priceMonthly;
  const cycleLabel = isAnnual ? 'Anual (2 meses grátis)' : 'Mensal (Ciclo 30 dias)';

  return {
    amount,
    description: `Parvus Intelligence - Assinatura ${cfg.name} (${cfg.totalGenerationsPool} Gerações/mês - ${cycleLabel})`,
    planKey: key
  };
}

/** Retorna o valor mínimo esperado em R$ para cada modalidade comercial (M5 anti-tamper) */
export function getExpectedMinimumPrice(tipo?: string, billingCycle?: string): number {
  const cycle = (billingCycle === 'annual') ? 'annual' : 'monthly';
  const offer = getOfferPrice(tipo || 'single_project_unlock', cycle);
  return offer.amount;
}
