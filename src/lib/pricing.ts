/**
 * ============================================================================
 * PARVUS INTELLIGENCE — FONTE ÚNICA DE VERDADE ECONÔMICA E DE PREÇOS
 * ============================================================================
 * Centraliza toda a precificação, cotas unificadas ("mesma torneira"),
 * limites e regras de ciclo da Parvus Intelligence.
 *
 * Escada Oficial:
 * - Free Trial (R$ 0): 1 geração grátis de demonstração (sem exportação .ZIP)
 * - Starter (R$ 97/mês | R$ 970/ano): 4 gerações mensais + exportação .ZIP liberada (ciclo 30d)
 * - Pro Builder (R$ 297/mês | R$ 2.970/ano): 20 gerações mensais + exportação ilimitada
 * - Studio Lab (R$ 549/mês | R$ 5.490/ano): 40 gerações mensais + 3 assentos + White-Label + Prioridade
 *
 * Identificadores Canônicos de Checkout (P0-04):
 * - plan_starter     -> Plano Starter (R$ 97 / R$ 970)
 * - plan_pro_builder -> Plano Pro Builder (R$ 297 / R$ 2.970)
 * - plan_studio_lab  -> Plano Studio Lab (R$ 549 / R$ 5.490)
 */

export type BillingCycle = 'monthly' | 'annual';

export type CanonicalCheckoutType =
  | 'plan_starter'
  | 'plan_pro_builder'
  | 'plan_studio_lab';

export type CheckoutOfferType =
  | CanonicalCheckoutType
  | 'single_project_unlock'
  | 'plan_maker'
  | 'plan_studio'
  | 'plan_pro'
  | 'plan_agency'
  | 'plan_corporate'
  | 'plan_enterprise';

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
  checkoutType: CheckoutOfferType;
  idealFor: string;
  badge?: string;
  popular?: boolean;
}

export const ANNUAL_DISCOUNT_MONTHS = 10; // pague 10 meses leve 12 (~16.7% off / 2 meses grátis)

const STARTER_OFFER = {
  id: 'starter',
  name: 'Plano Starter',
  subtitle: '4 Gerações Mensais + Exportação .ZIP Liberada (Ciclo de 30 Dias)',
  priceMonthly: 97.00,
  priceAnnualMonthly: Math.round((97.00 * ANNUAL_DISCOUNT_MONTHS) / 12), // ~81/mês
  annualTotal: 97.00 * ANNUAL_DISCOUNT_MONTHS, // 970
  totalGenerationsPool: 4,
  hardwareGenerations: 4,
  softwareGenerations: 4,
  exports: 4,
  seats: 1,
  whiteLabel: false,
  type: 'subscription',
  checkoutType: 'plan_starter',
  idealFor: 'Estudantes de engenharia (TCCs, Iniciação Científica), makers e desenvolvedores validando seu primeiro protótipo.',
  badge: 'Porta de Entrada • Libera .ZIP'
} as const;

const PRO_BUILDER_OFFER = {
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
  checkoutType: 'plan_pro_builder',
  popular: true,
  idealFor: 'Desenvolvedores embarcados, integradores independentes e criadores de hardware que iteram múltiplos projetos por mês.',
  badge: 'Mais Escolhido • Melhor Custo-Benefício'
} as const;

const STUDIO_LAB_OFFER = {
  id: 'studio',
  name: 'Plano Studio Lab',
  subtitle: '40 Gerações Mensais, 3 Assentos, White-Label & Bancada de Alta Produtividade',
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
  checkoutType: 'plan_studio_lab',
  idealFor: 'Consultorias de IoT, laboratórios universitários/SENAI, agências de prototipagem e integradores que entregam para clientes.',
  badge: '40 Gerações • 100% White-Label'
} as const;

export const PRICING_CONFIG = {
  // Chaves canônicas oficiais
  starter: STARTER_OFFER,
  pro: PRO_BUILDER_OFFER,
  pro_builder: PRO_BUILDER_OFFER,
  studio: STUDIO_LAB_OFFER,
  studio_lab: STUDIO_LAB_OFFER,

  // Aliases retrocompatíveis (mantidos para não quebrar webhooks, testes ou registros históricos)
  single_project: {
    ...STARTER_OFFER,
    id: 'single_project',
    checkoutType: 'single_project_unlock'
  },
  maker: {
    ...PRO_BUILDER_OFFER,
    id: 'maker',
    checkoutType: 'plan_maker'
  },
  corporate: {
    ...STUDIO_LAB_OFFER,
    id: 'corporate',
    checkoutType: 'plan_studio_lab'
  },
  enterprise: {
    ...STUDIO_LAB_OFFER,
    id: 'enterprise',
    checkoutType: 'plan_studio_lab'
  }
} as const;

export type PlanKey = keyof typeof PRICING_CONFIG;
export type CanonicalPlanKey = 'starter' | 'pro' | 'studio';

/**
 * Mapa explícito e sem ambiguidade de identificadores canônicos + aliases legados (P0-04).
 *
 * IMPORTANTE:
 * - 'pro' / 'pro_builder' / 'plan_pro_builder' / 'plan_maker' / 'maker' -> Pro Builder (R$ 297)
 * - 'studio' / 'studio_lab' / 'plan_studio_lab' / 'plan_studio' -> Studio Lab (R$ 549)
 * - 'plan_pro' (legado histórico de checkout Studio) -> Studio Lab (R$ 549)
 * - 'starter' / 'plan_starter' / 'single_project_unlock' / 'single_project' -> Starter (R$ 97)
 */
export const CHECKOUT_TO_CANONICAL_PLAN: Record<string, CanonicalPlanKey> = {
  // Starter (R$ 97)
  plan_starter: 'starter',
  starter: 'starter',
  single_project_unlock: 'starter',
  single_project: 'starter',
  cota_avulsa: 'starter',

  // Pro Builder (R$ 297)
  plan_pro_builder: 'pro',
  pro_builder: 'pro',
  plan_maker: 'pro',
  maker: 'pro',
  plan_builder: 'pro',
  builder: 'pro',
  pro: 'pro',

  // Studio Lab (R$ 549)
  plan_studio_lab: 'studio',
  studio_lab: 'studio',
  plan_studio: 'studio',
  studio: 'studio',
  // Aliases legados de checkout (históricos no DB / webhooks antigos)
  plan_pro: 'studio',
  plan_corporate: 'studio',
  corporate: 'studio',
  plan_agency: 'studio',
  agency: 'studio',
  plan_squad: 'studio',
  squad: 'studio',
  plan_enterprise: 'studio',
  enterprise: 'studio'
};

/** Preço configurável padrão para o Plano Starter (R$ 97) */
export const DEFAULT_SINGLE_PROJECT_PRICE = PRICING_CONFIG.starter.priceMonthly;

/** Verifica se o identificador corresponde a uma oferta comercial válida */
export function isKnownOfferType(typeOrId?: string | null): boolean {
  const normalized = String(typeOrId || '').trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(CHECKOUT_TO_CANONICAL_PLAN, normalized);
}

/** Resolve qualquer identificador canônico ou legado para 'starter' | 'pro' | 'studio' */
export function resolveCanonicalPlanKey(typeOrId?: string | null): CanonicalPlanKey {
  const normalized = String(typeOrId || '').trim().toLowerCase();
  return CHECKOUT_TO_CANONICAL_PLAN[normalized] || 'starter';
}

/** Retorna o identificador de plano salvo na coluna profiles.plano ('starter' | 'maker' | 'studio') */
export function resolveProfilePlanColumn(typeOrId?: string | null): 'starter' | 'maker' | 'studio' {
  const canonical = resolveCanonicalPlanKey(typeOrId);
  if (canonical === 'studio') return 'studio';
  if (canonical === 'pro') return 'maker';
  return 'starter';
}

/** Retorna o rank hierárquico do plano (para evitar downgrades acidentais) */
export function getPlanRank(planOrType?: string | null): number {
  const p = String(planOrType || 'free').trim().toLowerCase();
  if (p === 'admin') return 99;
  if (p === 'free' || !p) return 0;
  const canonical = resolveCanonicalPlanKey(p);
  if (canonical === 'studio') return 3;
  if (canonical === 'pro') return 2;
  return 1;
}

/** Normaliza ciclo de cobrança */
export function normalizeBillingCycle(cycle?: unknown): BillingCycle {
  return String(cycle || '').trim().toLowerCase() === 'annual' ? 'annual' : 'monthly';
}

/**
 * Retorna o valor exato a ser cobrado pelo plano e ciclo
 */
export function getOfferPrice(
  typeOrId: string,
  billingCycle: BillingCycle = 'monthly'
): { amount: number; description: string; planKey: CanonicalPlanKey; checkoutType: CanonicalCheckoutType } {
  const key = resolveCanonicalPlanKey(typeOrId);
  const cfg = PRICING_CONFIG[key];
  const isAnnual = billingCycle === 'annual';
  const amount = isAnnual ? cfg.annualTotal : cfg.priceMonthly;
  const cycleLabel = isAnnual ? 'Anual (2 meses grátis)' : 'Mensal (Ciclo 30 dias)';

  return {
    amount,
    description: `Parvus Intelligence - Assinatura ${cfg.name} (${cfg.totalGenerationsPool} Gerações/mês - ${cycleLabel})`,
    planKey: key,
    checkoutType: cfg.checkoutType
  };
}

/** Retorna o valor mínimo esperado em R$ para cada modalidade comercial (M5 anti-tamper) */
export function getExpectedMinimumPrice(tipo?: string, billingCycle?: string): number {
  const cycle = normalizeBillingCycle(billingCycle);
  const offer = getOfferPrice(tipo || 'plan_starter', cycle);
  return offer.amount;
}

/** Retorna o limite mensal de gerações para qualquer chave de plano */
export function getPlanGenerationLimit(planOrType?: string | null): number {
  const p = String(planOrType || 'free').trim().toLowerCase();
  if (p === 'admin') return 999999;
  if (p === 'free' || !p) return 1;
  const canonical = resolveCanonicalPlanKey(p);
  return PRICING_CONFIG[canonical].totalGenerationsPool;
}
