import { PRICING_CONFIG, DEFAULT_SINGLE_PROJECT_PRICE, type CheckoutOfferType } from './pricing';

export { DEFAULT_SINGLE_PROJECT_PRICE };

export interface PlanDeliverable {
  title: string;
  desc: string;
}

export interface PlanTechnicalSpecs {
  aiModels: string;
  esp32Support: boolean;
  wokwiSupport: boolean;
  dockerSupport: boolean;
  telemetry: boolean;
  whiteLabel: boolean;
  commercialRights: string;
  supportLevel: string;
  billingType: string;
  activationTime: string;
}

export interface PlanDefinition {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  priceAnnualMonthly?: number;
  annualTotal?: number;
  generations: number;
  hardwareGenerations?: number;
  softwareGenerations?: number;
  exportCredits?: number;
  seats?: number | string;
  features: string[];
  idealFor: string;
  badge?: string;
  popular?: boolean;
  type?: 'subscription' | 'single';
  checkoutType?: CheckoutOfferType;
  deliverables?: PlanDeliverable[];
  specs?: PlanTechnicalSpecs;
  accentColor?: string;
}

export const PLANS: Record<string, PlanDefinition> = {
  free: {
    id: 'free',
    name: 'Plano Free Trial',
    subtitle: '1 Geração Grátis na Bancada (Exportação .ZIP Bloqueada)',
    price: 0,
    generations: 1,
    hardwareGenerations: 1,
    softwareGenerations: 1,
    exportCredits: 0,
    type: 'single',
    idealFor: 'Estudantes, makers e desenvolvedores que desejam testar o motor de síntese e ver o circuito e código gerados na tela antes de assinar.',
    features: [
      '1 geração gratuita para testar a criação do circuito e código',
      'Visualização do esquemático, topologia e simulação na tela',
      'Download do pacote completo (.ZIP) bloqueado no modo Free',
      'Para baixar os arquivos e continuar gerando, assine um dos 3 planos'
    ],
    deliverables: [
      { title: '1 Geração Gratuita de Teste', desc: 'Experimente o gerador na prática e valide a pinagem do ESP32 na tela.' },
      { title: 'Inspeção Visual na IDE', desc: 'Visualize a árvore de nós, componentes e prévia da arquitetura.' },
      { title: 'Exportação .ZIP Bloqueada', desc: `Libere o download completo assinando o Starter (R$ ${PRICING_CONFIG.starter.priceMonthly}), Pro (R$ ${PRICING_CONFIG.pro.priceMonthly}) ou Studio (R$ ${PRICING_CONFIG.studio.priceMonthly}).` }
    ],
    specs: {
      aiModels: 'Gemini Flash (Fila Padrão)',
      esp32Support: true,
      wokwiSupport: true,
      dockerSupport: false,
      telemetry: false,
      whiteLabel: false,
      commercialRights: 'Apenas visualização e avaliação na tela',
      supportLevel: 'Comunidade',
      billingType: 'Gratuito (1 geração de degustação sem exportação)',
      activationTime: 'Imediata no Cadastro'
    },
    accentColor: 'var(--fg-3)'
  },

  starter: {
    id: 'starter',
    name: PRICING_CONFIG.starter.name,
    subtitle: PRICING_CONFIG.starter.subtitle,
    price: PRICING_CONFIG.starter.priceMonthly,
    priceAnnualMonthly: PRICING_CONFIG.starter.priceAnnualMonthly,
    annualTotal: PRICING_CONFIG.starter.annualTotal,
    generations: PRICING_CONFIG.starter.totalGenerationsPool,
    hardwareGenerations: PRICING_CONFIG.starter.hardwareGenerations,
    softwareGenerations: PRICING_CONFIG.starter.softwareGenerations,
    exportCredits: PRICING_CONFIG.starter.exports,
    seats: 1,
    type: 'subscription',
    badge: PRICING_CONFIG.starter.badge,
    checkoutType: 'plan_starter',
    idealFor: PRICING_CONFIG.starter.idealFor,
    features: [
      `${PRICING_CONFIG.starter.totalGenerationsPool} gerações mensais no galão unificado (hardware e software)`,
      'Exportação completa (.ZIP) 100% desbloqueada',
      'Firmware ESP32 C++ nativo (PlatformIO) sem conflito de pinos de strapping',
      'Arquivo diagram.json pronto para simular no Wokwi',
      'Backend Node.js, broker MQTT em Docker e scripts .bat/.sh',
      'Assinatura mensal expirável em 30 dias (projetos já pagos mantêm .ZIP)'
    ],
    deliverables: [
      { title: 'Exportação .ZIP Desbloqueada', desc: 'Baixe todo o código-fonte: firmware C++, Wokwi JSON, backend Node.js, Docker e SQL.' },
      { title: `${PRICING_CONFIG.starter.totalGenerationsPool} Gerações Mensais`, desc: 'Ideal para destravar seu TCC, projeto acadêmico, robótica ou PoC rápida de bancada.' },
      { title: 'Pinagem ESP32 Auditada', desc: 'Zero colisão com GPIOs de boot (0, 2, 12, 15) e barramentos I2C/SPI validados.' },
      { title: 'Scripts de Inicialização 1-Clique', desc: 'Lançadores automáticos para Windows (.bat) e Linux/macOS (.sh).' }
    ],
    specs: {
      aiModels: 'Gemini Flash + Auditoria Elétrica Pino a Pino',
      esp32Support: true,
      wokwiSupport: true,
      dockerSupport: true,
      telemetry: true,
      whiteLabel: false,
      commercialRights: '100% seus: use no seu TCC, portfólio ou venda para clientes',
      supportLevel: 'Suporte via WhatsApp e E-mail',
      billingType: 'Ciclo Mensal de 30 dias (expira se não renovar)',
      activationTime: 'Segundos após aprovação PIX / Cartão'
    },
    accentColor: 'var(--fg-1)'
  },

  pro: {
    id: 'pro',
    name: PRICING_CONFIG.pro.name,
    subtitle: PRICING_CONFIG.pro.subtitle,
    price: PRICING_CONFIG.pro.priceMonthly,
    priceAnnualMonthly: PRICING_CONFIG.pro.priceAnnualMonthly,
    annualTotal: PRICING_CONFIG.pro.annualTotal,
    generations: PRICING_CONFIG.pro.totalGenerationsPool,
    hardwareGenerations: PRICING_CONFIG.pro.hardwareGenerations,
    softwareGenerations: PRICING_CONFIG.pro.softwareGenerations,
    exportCredits: PRICING_CONFIG.pro.exports,
    seats: 1,
    popular: true,
    type: 'subscription',
    badge: PRICING_CONFIG.pro.badge,
    checkoutType: 'plan_pro_builder',
    idealFor: PRICING_CONFIG.pro.idealFor,
    features: [
      `${PRICING_CONFIG.pro.totalGenerationsPool} gerações e revisões mensais no galão unificado (R$ ${(PRICING_CONFIG.pro.priceMonthly / PRICING_CONFIG.pro.totalGenerationsPool).toFixed(2).replace('.', ',')}/geração)`,
      'Exportação .ZIP ilimitada de todos os projetos criados no ciclo',
      'Firmware ESP32 C++ (PlatformIO) + simulação Wokwi validada',
      'Monitoramento USB em tempo real via WebSerial API (115.200 baud)',
      'Containers Docker com broker MQTT Mosquitto e banco SQL',
      'Ciclo mensal de 30 dias com contador de renovação nas Configurações'
    ],
    deliverables: [
      { title: `${PRICING_CONFIG.pro.totalGenerationsPool} Gerações Mensais Unificadas`, desc: 'Volume ideal para desenvolvedores, makers ativos e freelancers de IoT.' },
      { title: 'Esteira C++ PlatformIO & Wokwi', desc: 'Firmware estruturado sem delays bloqueantes e esquema Wokwi pronto para rodar.' },
      { title: 'Monitoramento WebSerial USB & MQTT', desc: 'Monitore sensores pela porta serial do navegador ou via broker MQTT.' },
      { title: 'Infraestrutura Docker Pronta', desc: 'Suba backend, banco de dados e broker MQTT com um único comando.' }
    ],
    specs: {
      aiModels: 'Gemini Flash/Pro + NVIDIA NIM Fallback',
      esp32Support: true,
      wokwiSupport: true,
      dockerSupport: true,
      telemetry: true,
      whiteLabel: false,
      commercialRights: '100% seus: venda, implante ou licencie sem royalties',
      supportLevel: 'Suporte Prioritário de Bancada',
      billingType: 'Assinatura Mensal (Ciclo 30 dias) / Anual',
      activationTime: 'Imediata via Mercado Pago (PIX / Cartão)'
    },
    accentColor: 'var(--ok)'
  },

  studio: {
    id: 'studio',
    name: PRICING_CONFIG.studio.name,
    subtitle: PRICING_CONFIG.studio.subtitle,
    price: PRICING_CONFIG.studio.priceMonthly,
    priceAnnualMonthly: PRICING_CONFIG.studio.priceAnnualMonthly,
    annualTotal: PRICING_CONFIG.studio.annualTotal,
    generations: PRICING_CONFIG.studio.totalGenerationsPool,
    hardwareGenerations: PRICING_CONFIG.studio.hardwareGenerations,
    softwareGenerations: PRICING_CONFIG.studio.softwareGenerations,
    exportCredits: PRICING_CONFIG.studio.exports,
    seats: PRICING_CONFIG.studio.seats,
    type: 'subscription',
    badge: PRICING_CONFIG.studio.badge,
    checkoutType: 'plan_studio_lab',
    idealFor: PRICING_CONFIG.studio.idealFor,
    features: [
      `${PRICING_CONFIG.studio.totalGenerationsPool} gerações e revisões mensais no galão unificado (R$ ${(PRICING_CONFIG.studio.priceMonthly / PRICING_CONFIG.studio.totalGenerationsPool).toFixed(2).replace('.', ',')}/geração)`,
      `Até ${PRICING_CONFIG.studio.seats} assentos compartilhando o pool de gerações nas Configurações`,
      'Exportação 100% White-Label nos manuais PDF e código (sem marca Parvus)',
      'Suporte a protocolos de bancada e campo (Modbus RS-485, CAN, I2C, SPI, MQTT)',
      'Fila prioritária máxima de geração + canal direto no WhatsApp',
      'Ciclo mensal de 30 dias com emissão de NFS-e sob demanda'
    ],
    deliverables: [
      { title: `${PRICING_CONFIG.studio.totalGenerationsPool} Gerações Mensais + ${PRICING_CONFIG.studio.seats} Assentos`, desc: 'Alta capacidade para integradores, laboratórios universitários/SENAI e software houses.' },
      { title: 'Exportação 100% White-Label', desc: 'Entregue a documentação técnica em PDF e o código sem marca da Parvus.' },
      { title: 'Protocolos Embarcados Avançados', desc: 'Templates auditados para sensores I2C/SPI, RS-485 Modbus, WebSerial e MQTT.' },
      { title: 'Prioridade Máxima & Atendimento Direto', desc: 'Fila expressa de geração e contato direto pelo WhatsApp com o fundador.' }
    ],
    specs: {
      aiModels: 'Cluster Prioritário: Gemini Pro/Flash & NVIDIA NIM',
      esp32Support: true,
      wokwiSupport: true,
      dockerSupport: true,
      telemetry: true,
      whiteLabel: true,
      commercialRights: 'Direitos comerciais plenos e entrega White-Label a clientes',
      supportLevel: 'Canal VIP Direto via WhatsApp',
      billingType: 'Assinatura Mensal (Ciclo 30 dias) / Anual',
      activationTime: 'Imediata via Mercado Pago (PIX / Cartão)'
    },
    accentColor: 'var(--info)'
  },

  // Aliases retrocompatíveis mapeados para os 3 planos oficiais (Starter 97, Pro 297, Studio 549)
  single_project: {
    id: 'single_project',
    name: PRICING_CONFIG.starter.name,
    subtitle: PRICING_CONFIG.starter.subtitle,
    price: PRICING_CONFIG.starter.priceMonthly,
    priceAnnualMonthly: PRICING_CONFIG.starter.priceAnnualMonthly,
    annualTotal: PRICING_CONFIG.starter.annualTotal,
    generations: PRICING_CONFIG.starter.totalGenerationsPool,
    hardwareGenerations: PRICING_CONFIG.starter.hardwareGenerations,
    softwareGenerations: PRICING_CONFIG.starter.softwareGenerations,
    exportCredits: PRICING_CONFIG.starter.exports,
    seats: 1,
    type: 'subscription',
    badge: PRICING_CONFIG.starter.badge,
    checkoutType: 'single_project_unlock',
    idealFor: PRICING_CONFIG.starter.idealFor,
    features: [
      '4 gerações mensais no galão unificado (hardware e software)',
      'Exportação completa (.ZIP) 100% desbloqueada',
      'Firmware ESP32 C++ nativo (PlatformIO) + simulação Wokwi',
      'Backend Node.js, broker MQTT em Docker e scripts .bat/.sh',
      'Assinatura mensal expirável em 30 dias por não pagamento'
    ]
  },

  maker: {
    id: 'maker',
    name: PRICING_CONFIG.pro.name,
    subtitle: PRICING_CONFIG.pro.subtitle,
    price: PRICING_CONFIG.pro.priceMonthly,
    priceAnnualMonthly: PRICING_CONFIG.pro.priceAnnualMonthly,
    annualTotal: PRICING_CONFIG.pro.annualTotal,
    generations: PRICING_CONFIG.pro.totalGenerationsPool,
    hardwareGenerations: PRICING_CONFIG.pro.hardwareGenerations,
    softwareGenerations: PRICING_CONFIG.pro.softwareGenerations,
    exportCredits: PRICING_CONFIG.pro.exports,
    seats: 1,
    popular: true,
    type: 'subscription',
    badge: PRICING_CONFIG.pro.badge,
    checkoutType: 'plan_maker',
    idealFor: PRICING_CONFIG.pro.idealFor,
    features: [
      '20 gerações e revisões mensais no galão unificado',
      'Exportação .ZIP ilimitada de todos os projetos',
      'Firmware ESP32 C++ (PlatformIO) e simulação Wokwi',
      'Painéis locais via WebSerial API e MQTT'
    ]
  },

  corporate: {
    id: 'corporate',
    name: PRICING_CONFIG.studio.name,
    subtitle: PRICING_CONFIG.studio.subtitle,
    price: PRICING_CONFIG.studio.priceMonthly,
    priceAnnualMonthly: PRICING_CONFIG.studio.priceAnnualMonthly,
    annualTotal: PRICING_CONFIG.studio.annualTotal,
    generations: PRICING_CONFIG.studio.totalGenerationsPool,
    hardwareGenerations: PRICING_CONFIG.studio.hardwareGenerations,
    softwareGenerations: PRICING_CONFIG.studio.softwareGenerations,
    exportCredits: PRICING_CONFIG.studio.exports,
    seats: 3,
    type: 'subscription',
    badge: PRICING_CONFIG.studio.badge,
    checkoutType: 'plan_pro',
    idealFor: PRICING_CONFIG.studio.idealFor,
    features: [
      '40 gerações e revisões mensais unificadas',
      'Até 3 assentos de engenharia',
      'Documentação 100% White-Label sem marca Parvus',
      'Fila prioritária e suporte direto via WhatsApp'
    ]
  },

  agency: {
    id: 'agency',
    name: PRICING_CONFIG.studio.name,
    subtitle: PRICING_CONFIG.studio.subtitle,
    price: PRICING_CONFIG.studio.priceMonthly,
    generations: PRICING_CONFIG.studio.totalGenerationsPool,
    hardwareGenerations: PRICING_CONFIG.studio.hardwareGenerations,
    softwareGenerations: PRICING_CONFIG.studio.softwareGenerations,
    exportCredits: PRICING_CONFIG.studio.exports,
    seats: 3,
    type: 'subscription',
    badge: PRICING_CONFIG.studio.badge,
    checkoutType: 'plan_pro',
    idealFor: PRICING_CONFIG.studio.idealFor,
    features: [
      '40 gerações e revisões mensais unificadas',
      'Até 3 assentos de engenharia',
      'Documentação 100% White-Label sem marca Parvus'
    ]
  },

  squad: {
    id: 'squad',
    name: PRICING_CONFIG.studio.name,
    subtitle: PRICING_CONFIG.studio.subtitle,
    price: PRICING_CONFIG.studio.priceMonthly,
    generations: PRICING_CONFIG.studio.totalGenerationsPool,
    hardwareGenerations: PRICING_CONFIG.studio.hardwareGenerations,
    softwareGenerations: PRICING_CONFIG.studio.softwareGenerations,
    exportCredits: PRICING_CONFIG.studio.exports,
    seats: 3,
    type: 'subscription',
    badge: PRICING_CONFIG.studio.badge,
    checkoutType: 'plan_pro',
    idealFor: PRICING_CONFIG.studio.idealFor,
    features: [
      '40 gerações e revisões mensais unificadas',
      'Até 3 assentos de engenharia',
      'Documentação 100% White-Label sem marca Parvus'
    ]
  },

  enterprise: {
    id: 'enterprise',
    name: PRICING_CONFIG.studio.name,
    subtitle: PRICING_CONFIG.studio.subtitle,
    price: PRICING_CONFIG.studio.priceMonthly,
    generations: PRICING_CONFIG.studio.totalGenerationsPool,
    hardwareGenerations: PRICING_CONFIG.studio.hardwareGenerations,
    softwareGenerations: PRICING_CONFIG.studio.softwareGenerations,
    exportCredits: PRICING_CONFIG.studio.exports,
    seats: 3,
    type: 'subscription',
    badge: PRICING_CONFIG.studio.badge,
    checkoutType: 'plan_pro',
    idealFor: PRICING_CONFIG.studio.idealFor,
    features: [
      '40 gerações e revisões mensais unificadas',
      'Até 3 assentos de engenharia',
      'Documentação 100% White-Label sem marca Parvus'
    ]
  },

  admin: {
    id: 'admin',
    name: 'Admin Master',
    subtitle: 'Controle de Engenharia Parvus',
    price: 0,
    generations: Number.POSITIVE_INFINITY,
    hardwareGenerations: Number.POSITIVE_INFINITY,
    softwareGenerations: Number.POSITIVE_INFINITY,
    exportCredits: Number.POSITIVE_INFINITY,
    idealFor: 'Administradores do sistema',
    features: ['Gerações ilimitadas', 'Acesso total ao Command Center', 'Operação irrestrita']
  }
};

export interface PlanComparisonRow {
  category: string;
  feature: string;
  free: string | boolean;
  single_project: string | boolean;
  maker: string | boolean;
  studio: string | boolean;
  corporate?: string | boolean;
  enterprise?: string | boolean;
}

export const PLAN_COMPARISON_MATRIX: PlanComparisonRow[] = [
  {
    category: 'Gerações & Ciclo Mensal',
    feature: 'Gerações Mensais (Galão Unificado HW + SW)',
    free: '1 grátis (teste)',
    single_project: `${PRICING_CONFIG.starter.totalGenerationsPool} / mês (R$ ${PRICING_CONFIG.starter.priceMonthly})`,
    maker: `${PRICING_CONFIG.pro.totalGenerationsPool} / mês (R$ ${PRICING_CONFIG.pro.priceMonthly})`,
    studio: `${PRICING_CONFIG.studio.totalGenerationsPool} / mês (R$ ${PRICING_CONFIG.studio.priceMonthly})`,
    corporate: `${PRICING_CONFIG.studio.totalGenerationsPool} / mês`,
    enterprise: 'Sob consulta'
  },
  {
    category: 'Gerações & Ciclo Mensal',
    feature: 'Exportação Completa (.ZIP) Desbloqueada',
    free: false,
    single_project: true,
    maker: true,
    studio: true,
    corporate: true,
    enterprise: true
  },
  {
    category: 'Gerações & Ciclo Mensal',
    feature: 'Regra de Ciclo e Renovação (30 dias)',
    free: 'Degustação única',
    single_project: 'Expira novas gerações (mantém .ZIP pagos)',
    maker: 'Expira novas gerações (mantém .ZIP pagos)',
    studio: 'Expira novas gerações (mantém .ZIP pagos)',
    corporate: 'Expira novas gerações (mantém .ZIP pagos)',
    enterprise: 'Contrato'
  },
  {
    category: 'Gerações & Ciclo Mensal',
    feature: 'Assentos Inclusos',
    free: '1 Assento',
    single_project: '1 Assento',
    maker: '1 Assento',
    studio: `Até ${PRICING_CONFIG.studio.seats} Assentos`,
    corporate: `Até ${PRICING_CONFIG.studio.seats} Assentos`,
    enterprise: 'Ilimitados'
  },
  {
    category: 'Bancada ESP32 & IoT',
    feature: 'Firmware ESP32 C++ (PlatformIO) sem Conflito de Pinos',
    free: 'Apenas visualização',
    single_project: true,
    maker: true,
    studio: true,
    corporate: true,
    enterprise: true
  },
  {
    category: 'Bancada ESP32 & IoT',
    feature: 'Simulação Wokwi (diagram.json validado)',
    free: 'Apenas visualização',
    single_project: true,
    maker: true,
    studio: true,
    corporate: true,
    enterprise: true
  },
  {
    category: 'Bancada ESP32 & IoT',
    feature: 'Monitor WebSerial USB & Broker MQTT em Docker',
    free: false,
    single_project: true,
    maker: true,
    studio: true,
    corporate: true,
    enterprise: true
  },
  {
    category: 'Entrega Profissional & Suporte',
    feature: 'Exportação White-Label (Sem marca Parvus no PDF/Código)',
    free: false,
    single_project: false,
    maker: false,
    studio: true,
    corporate: true,
    enterprise: true
  },
  {
    category: 'Entrega Profissional & Suporte',
    feature: 'Prioridade na Fila & Suporte Técnico',
    free: 'Comunidade',
    single_project: 'Padrão (WhatsApp/E-mail)',
    maker: 'Alta Prioridade',
    studio: 'Máxima + WhatsApp Direto',
    corporate: 'Máxima + WhatsApp Direto',
    enterprise: 'SLA Dedicado'
  }
];

export function isUnlimitedQuota(limit?: number | null, plan?: string | null): boolean {
  if (plan && plan.toLowerCase() === 'admin') return true;
  if (limit === null || limit === undefined) return false;
  return !Number.isFinite(limit) || limit >= 99999;
}

export function formatQuotaLimit(limit?: number | null, plan?: string | null): string {
  if (isUnlimitedQuota(limit, plan)) return '∞';
  return String(Math.max(0, limit ?? 0));
}

export function formatQuotaUsage(used: number, limit?: number | null, plan?: string | null): string {
  const safeUsed = Math.max(0, used || 0);
  if (isUnlimitedQuota(limit, plan)) return `${safeUsed} / ∞`;
  return `${safeUsed} / ${Math.max(0, limit ?? 0)}`;
}

export const UPGRADE_WHATSAPP_URL = (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPPORT_WHATSAPP_URL)
  || `https://wa.me/5519994656845?text=${encodeURIComponent(`Olá! Quero tirar uma dúvida sobre os planos Starter (R$ ${PRICING_CONFIG.starter.priceMonthly}), Pro Builder (R$ ${PRICING_CONFIG.pro.priceMonthly}) e Studio Lab (R$ ${PRICING_CONFIG.studio.priceMonthly}) da Parvus Intelligence`)}`;
