/**
 * ============================================================================
 * PARVUS INTELLIGENCE — FONTE ÚNICA DE VERDADE ECONÔMICA E DE PREÇOS
 * ============================================================================
 * Centraliza toda a precificação, cotas unificadas ("mesma torneira"),
 * limites e regras de ciclo da Parvus InTelligence.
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
  checkoutType: 'single_project_unlock' | 'plan_maker' | 'plan_pro' | 'plan_agency' | 'plan_enterprise';
  idealFor: string;
  badge?: string;
  popular?: boolean;
}

export const ANNUAL_DISCOUNT_MONTHS = 10; // pague 10 meses leve 12 (~16.7% off / 2 meses grátis)

export const PRICING_CONFIG = {
  single_project: {
    id: 'single_project',
    name: 'Passe Projeto Avulso',
    subtitle: '1 Projeto Completo Desbloqueado + 4 Gerações no Galão Unificado',
    priceMonthly: 97.00,
    priceAnnualMonthly: 97.00,
    annualTotal: 97.00,
    totalGenerationsPool: 4, // 4 gerações unificadas (hardware ou software consomem daqui)
    hardwareGenerations: 4,
    softwareGenerations: 4,
    exports: 1,
    seats: 1,
    whiteLabel: false,
    type: 'single',
    checkoutType: 'single_project_unlock',
    idealFor: 'Engenheiros, projetistas e consultores para entrega pontual de um sistema completo sob demanda.',
    badge: 'Sob Demanda • Sem Mensalidade'
  },

  maker: {
    id: 'maker',
    name: 'Maker Pro',
    subtitle: 'Ideal para Projetistas Independentes & Criadores de Hardware',
    priceMonthly: 249.00,
    priceAnnualMonthly: Math.round((249.00 * ANNUAL_DISCOUNT_MONTHS) / 12), // ~208/mês
    annualTotal: 249.00 * ANNUAL_DISCOUNT_MONTHS, // 2.490
    totalGenerationsPool: 15,
    hardwareGenerations: 15,
    softwareGenerations: 15,
    exports: 15,
    seats: 1,
    whiteLabel: false,
    type: 'subscription',
    checkoutType: 'plan_maker',
    idealFor: 'Makers avançados, inventores IoT e desenvolvedores solo construindo produtos conectados.',
    badge: 'Entrada Profissional'
  },

  studio: {
    id: 'studio',
    name: 'Studio Integrador',
    subtitle: 'Engenharia Dedicada & Prototipagem Acelerada',
    priceMonthly: 549.00,
    priceAnnualMonthly: Math.round((549.00 * ANNUAL_DISCOUNT_MONTHS) / 12), // ~458/mês
    annualTotal: 549.00 * ANNUAL_DISCOUNT_MONTHS, // 5.490
    totalGenerationsPool: 40,
    hardwareGenerations: 40,
    softwareGenerations: 40,
    exports: 40,
    seats: 1,
    whiteLabel: false,
    type: 'subscription',
    checkoutType: 'plan_pro',
    popular: true,
    idealFor: 'Integradores de automação, projetistas mecatrônicos e consultorias técnicas de ponta.',
    badge: 'Mais Recomendado • Maior ROI'
  },

  corporate: {
    id: 'corporate',
    name: 'Corporate Squad',
    subtitle: 'Fábricas de Software, Integradores B2B & Consultorias',
    priceMonthly: 1290.00,
    priceAnnualMonthly: Math.round((1290.00 * ANNUAL_DISCOUNT_MONTHS) / 12), // 1.075/mês
    annualTotal: 1290.00 * ANNUAL_DISCOUNT_MONTHS, // 12.900
    totalGenerationsPool: 120,
    hardwareGenerations: 120,
    softwareGenerations: 120,
    exports: 120,
    seats: 5,
    whiteLabel: true,
    type: 'subscription',
    checkoutType: 'plan_agency',
    idealFor: 'Software houses, squads de desenvolvimento corporativo e integradores industriais B2B.',
    badge: '5 Assentos • 100% White-Label'
  },

  enterprise: {
    id: 'enterprise',
    name: 'Industrial Enterprise',
    subtitle: 'Indústrias Críticas, Centros de P&D & Grandes Operações',
    priceMonthly: 3490.00,
    priceAnnualMonthly: Math.round((3490.00 * ANNUAL_DISCOUNT_MONTHS) / 12), // ~2.908/mês
    annualTotal: 3490.00 * ANNUAL_DISCOUNT_MONTHS, // 34.900
    totalGenerationsPool: 350,
    hardwareGenerations: 350,
    softwareGenerations: 350,
    exports: 350,
    seats: 'Ilimitados',
    whiteLabel: true,
    type: 'subscription',
    checkoutType: 'plan_enterprise',
    idealFor: 'Indústrias de manufatura, centros de pesquisa e desenvolvimento (P&D) e corporações de grande porte.',
    badge: 'Governança & P&D Ilimitado'
  }
} as const;

export type PlanKey = keyof typeof PRICING_CONFIG;

/** Preço configurável padrão para Cota Avulsa de Exportação e Revisão */
export const DEFAULT_SINGLE_PROJECT_PRICE = PRICING_CONFIG.single_project.priceMonthly;

/**
 * Retorna o valor exato a ser cobrado pelo plano e ciclo
 */
export function getOfferPrice(
  typeOrId: string,
  billingCycle: 'monthly' | 'annual' = 'monthly'
): { amount: number; description: string; planKey: PlanKey } {
  const clean = (typeOrId || '').toLowerCase().replace('plan_', '');

  let key: PlanKey = 'single_project';
  if (clean === 'maker') key = 'maker';
  else if (clean === 'studio' || clean === 'pro') key = 'studio';
  else if (clean === 'corporate' || clean === 'agency' || clean === 'squad') key = 'corporate';
  else if (clean === 'enterprise') key = 'enterprise';
  else key = 'single_project';

  const cfg = PRICING_CONFIG[key];
  if (cfg.type === 'single') {
    return {
      amount: cfg.priceMonthly,
      description: `Parvus Intelligence - ${cfg.name} (4 Gerações Unificadas + 1 Exportação)`,
      planKey: key
    };
  }

  const isAnnual = billingCycle === 'annual';
  const amount = isAnnual ? cfg.annualTotal : cfg.priceMonthly;
  const cycleLabel = isAnnual ? 'Anual (2 meses grátis)' : 'Mensal';

  return {
    amount,
    description: `Parvus Intelligence - Assinatura ${cfg.name} (${cycleLabel})`,
    planKey: key
  };
}

/** Retorna o valor mínimo esperado em R$ para cada modalidade comercial (M5 anti-tamper) */
export function getExpectedMinimumPrice(tipo?: string, billingCycle?: string): number {
  const cycle = (billingCycle === 'annual') ? 'annual' : 'monthly';
  const offer = getOfferPrice(tipo || 'single_project_unlock', cycle);
  return offer.amount;
}
