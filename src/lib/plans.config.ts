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
  generations: number;
  features: string[];
  idealFor: string;
  badge?: string;
  popular?: boolean;
  type?: 'subscription' | 'single';
  checkoutType?: 'single_project_unlock' | 'plan_pro' | 'plan_agency' | 'plan_enterprise';
  deliverables?: PlanDeliverable[];
  specs?: PlanTechnicalSpecs;
  accentColor?: string;
}

export const PLANS: Record<string, PlanDefinition> = {
  free: {
    id: 'free',
    name: 'Free Trial',
    subtitle: 'Degustação e Teste de Conceito',
    price: 0,
    generations: 1,
    type: 'single',
    idealFor: 'Estudantes e curiosos que desejam conhecer o compilador neural.',
    features: [
      '1 geração de teste de software ou IoT',
      'Acesso ao catálogo de templates básicos',
      'Preview de código limitado a 15 linhas (Paywall)',
      'Exportação ZIP bloqueada até ativação'
    ],
    deliverables: [
      { title: '1 Geração Teste', desc: 'Experimente a criação de topologias de software e hardware em modo de avaliação.' },
      { title: 'Templates Básicos', desc: 'Acesso para explorar projetos pré-configurados no catálogo da plataforma.' },
      { title: 'Preview com Paywall', desc: 'Visualização truncada a 15 linhas para conferência da arquitetura gerada.' }
    ],
    specs: {
      aiModels: 'Gemini 2.5 Flash (Fila Padrão)',
      esp32Support: false,
      wokwiSupport: false,
      dockerSupport: false,
      telemetry: false,
      whiteLabel: false,
      commercialRights: 'Apenas para fins de avaliação técnica',
      supportLevel: 'Documentação da Comunidade',
      billingType: 'Gratuito Vitalício (1 uso)',
      activationTime: 'Imediata no Cadastro'
    },
    accentColor: '#94a3b8'
  },
  single_project: {
    id: 'single_project',
    name: 'Passe Projeto Avulso',
    subtitle: '1 Cota sem Fidelidade Mensal',
    price: 97,
    generations: 1,
    type: 'single',
    badge: 'Sem Mensalidade',
    checkoutType: 'single_project_unlock',
    idealFor: 'Engenheiros e consultores que precisam entregar um projeto pontual com urgência.',
    features: [
      '1 cota de geração/desbloqueio válida no mês vigente',
      'Download do código-fonte completo (sem paywall)',
      'Firmware ESP32 C++ completo + Wokwi JSON',
      'Arquivos Docker & Mosquitto inclusos',
      'Instalador 1-clique para Windows e Linux'
    ],
    deliverables: [
      { title: 'Código-Fonte 100% Desbloqueado', desc: 'Zero paywall ou marcas d’água: Node.js, Express, React SPA e SQLite/PostgreSQL.' },
      { title: 'Firmware ESP32 Nativo C++', desc: 'Código pronto para PlatformIO com bibliotecas WiFi/MQTT e diagrama Wokwi JSON.' },
      { title: 'Infraestrutura Docker & Mosquitto', desc: 'Containers docker-compose.yml prontos para deploy local ou em VPS.' },
      { title: 'Scripts de Inicialização 1-Clique', desc: 'Lançadores executáveis para Windows (.bat) e Linux/macOS (.sh).' }
    ],
    specs: {
      aiModels: 'Gemini 2.5 Flash + NVIDIA Nemotron Dedicados',
      esp32Support: true,
      wokwiSupport: true,
      dockerSupport: true,
      telemetry: true,
      whiteLabel: false,
      commercialRights: '100% seus: venda, licencie ou hospede sem royalties',
      supportLevel: 'Suporte de ativação via WhatsApp',
      billingType: 'Pagamento Único (Sem renovação automática)',
      activationTime: 'Segundos após aprovação PIX/Cartão'
    },
    accentColor: '#00d4ff'
  },
  pro: {
    id: 'pro',
    name: 'Plano Pro Maker',
    subtitle: 'Makers, Devs & Projetistas Profissionais',
    price: 297,
    generations: 25,
    popular: true,
    type: 'subscription',
    badge: 'Mais Escolhido • Recomendado',
    checkoutType: 'plan_pro',
    idealFor: 'Makers, engenheiros de automação e desenvolvedores fullstack em produção contínua.',
    features: [
      '25 gerações completas por mês',
      'Desbloqueio e download ilimitado de todos os projetos',
      'Monitor de Telemetria IoT e Emulador Serial',
      'Wokwi Simulator integrado + PlatformIO C++',
      'Exportação ZIP 1-clique com Docker & Mosquitto',
      'Suporte técnico via e-mail prioritário'
    ],
    deliverables: [
      { title: '25 Gerações Mensais de Alto Desempenho', desc: 'Capacidade robusta para desenvolver até 25 sistemas completos por mês com renovação.' },
      { title: 'Monitor de Telemetria IoT & Terminal Serial', desc: 'Dashboard de telemetria MQTT em tempo real com broker integrado e logs ao vivo.' },
      { title: 'Simulador Wokwi & PlatformIO C++', desc: 'Ambiente de teste virtual do circuito e periféricos ESP32 antes de gravar a placa física.' },
      { title: 'Exportação Completa sem Limites', desc: 'Pacotes ZIP empresariais com documentação técnica, esquemático ASCII e DDL SQL.' }
    ],
    specs: {
      aiModels: 'Cluster Prioritário: Gemini 2.5 Pro & NVIDIA Nemotron',
      esp32Support: true,
      wokwiSupport: true,
      dockerSupport: true,
      telemetry: true,
      whiteLabel: false,
      commercialRights: 'Direitos comerciais e intelectuais 100% de titularidade do assinante',
      supportLevel: 'Suporte Técnico Prioritário (Fila VIP)',
      billingType: 'Assinatura Mensal (Cancele a qualquer momento a 1 clique)',
      activationTime: 'Imediata e Automática via Mercado Pago'
    },
    accentColor: '#00ff88'
  },
  agency: {
    id: 'agency',
    name: 'Plano Agency & B2B',
    subtitle: 'Escritórios, Agências e Integradores Industriais',
    price: 897,
    generations: 75,
    type: 'subscription',
    badge: 'White-Label & B2B',
    checkoutType: 'plan_agency',
    idealFor: 'Software houses, agências digitais e integradores que entregam projetos com sua própria marca.',
    features: [
      '75 gerações completas por mês',
      'Modo Agência White-label (sem marca Parvus)',
      'Exportação com branding personalizado para clientes',
      'Prioridade máxima no cluster de IA (Nemotron & Gemini)',
      'Suporte VIP via WhatsApp com Pablo (19 99465-6845)',
      'Consultoria de arquitetura para hardware e software'
    ],
    deliverables: [
      { title: 'Modo Agência White-Label Total', desc: 'Entregue o código para seus clientes finais sem qualquer menção ou marca da Parvus.' },
      { title: '75 Gerações de Alta Escala', desc: 'Volume suficiente para abastecer múltiplos clientes simultâneos e sprints acelerados.' },
      { title: 'Suporte VIP Direto no WhatsApp', desc: 'Canal direto de engenharia com Pablo (19 99465-6845) para orientações e escalonamento.' },
      { title: 'Consultoria de Arquitetura Dedicada', desc: 'Análise de viabilidade para integrações complexas de hardware, CLPs, MQTT e clouds.' }
    ],
    specs: {
      aiModels: 'Cluster Ultra: Prioridade Máxima na Fila de GPUs NVIDIA & Gemini Pro',
      esp32Support: true,
      wokwiSupport: true,
      dockerSupport: true,
      telemetry: true,
      whiteLabel: true,
      commercialRights: 'Liberdade irrestrita de revenda white-label para terceiros',
      supportLevel: 'WhatsApp VIP Dedicado 24/7 com Engenheiro',
      billingType: 'Assinatura Mensal (Faturamento com Nota Fiscal)',
      activationTime: 'Imediata com Onboarding Direto'
    },
    accentColor: '#f1c40f'
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise Custom',
    subtitle: 'Grandes Indústrias & Operações Críticas',
    price: 2497,
    generations: 150,
    type: 'subscription',
    badge: 'SLA Corporativo 24/7',
    checkoutType: 'plan_enterprise',
    idealFor: 'Indústrias 4.0, corporações e equipes com requisitos específicos de conformidade e segurança.',
    features: [
      '150 gerações corporativas por mês',
      'SLA de atendimento 24/7 com engenheiro sênior',
      'Desenvolvimento de drivers de hardware sob encomenda',
      'Hospedagem on-premise ou cloud privada dedicada',
      'Contratos e faturamento empresarial com NF-e'
    ],
    deliverables: [
      { title: '150 Gerações Corporativas Dedicadas', desc: 'Poder de computação reservado com isolamento de tenant e garantia de throughput.' },
      { title: 'SLA de Atendimento Garantido', desc: 'Tempo de resposta contratual de até 1h com engenheiro sênior de sistemas.' },
      { title: 'Drivers Customizados de Hardware', desc: 'Adaptação de firmware para protocolos industriais (Modbus RTU/TCP, CAN bus, LoRaWAN).' },
      { title: 'Faturamento Corporativo via Boleto/NF-e', desc: 'Contratos jurídicos formais com emissão de nota fiscal de serviço.' }
    ],
    specs: {
      aiModels: 'Instância Dedicada / Modelos Corporativos Sob Medida',
      esp32Support: true,
      wokwiSupport: true,
      dockerSupport: true,
      telemetry: true,
      whiteLabel: true,
      commercialRights: 'Propriedade intelectual plena e exclusiva da contratante',
      supportLevel: 'Engenheiro de Soluções Dedicado 24/7',
      billingType: 'Mensal Corporativo (Boleto, PIX ou Cartão PJ com NF-e)',
      activationTime: 'Imediata com Configuração de Contrato'
    },
    accentColor: '#a855f7'
  },
  // Aliases retrocompatíveis
  starter: {
    id: 'starter',
    name: 'Starter (Legado)',
    subtitle: 'Versão Legada',
    price: 197,
    generations: 5,
    idealFor: 'Contas legadas',
    features: ['5 gerações/mês', 'Acesso aos templates', 'Suporte padrão']
  },
  creator: {
    id: 'creator',
    name: 'Creator (Legado)',
    subtitle: 'Versão Legada',
    price: 397,
    generations: 10,
    idealFor: 'Contas legadas',
    features: ['10 gerações/mês', 'Monitor IoT', 'Modo Agência']
  },
  admin: {
    id: 'admin',
    name: 'Admin Master',
    subtitle: 'Controle de Engenharia Parvus',
    price: 0,
    generations: Number.POSITIVE_INFINITY,
    idealFor: 'Administradores do sistema',
    features: ['Gerações ilimitadas', 'Acesso total ao Command Center', 'Operação irrestrita']
  }
};

export interface PlanComparisonRow {
  category: string;
  feature: string;
  free: string | boolean;
  single_project: string | boolean;
  pro: string | boolean;
  agency: string | boolean;
  enterprise: string | boolean;
}

export const PLAN_COMPARISON_MATRIX: PlanComparisonRow[] = [
  {
    category: 'Gerações & Volume',
    feature: 'Cotas de Geração / Mês',
    free: '1 teste',
    single_project: '1 cota no mês',
    pro: '25 / mês',
    agency: '75 / mês',
    enterprise: '150+ / mês'
  },
  {
    category: 'Gerações & Volume',
    feature: 'Código Completo sem Paywall',
    free: false,
    single_project: true,
    pro: true,
    agency: true,
    enterprise: true
  },
  {
    category: 'Gerações & Volume',
    feature: 'Histórico & Armazenamento em Nuvem',
    free: '1 projeto',
    single_project: 'Permanente',
    pro: 'Ilimitado',
    agency: 'Ilimitado',
    enterprise: 'Ilimitado com Backup Dedicado'
  },
  {
    category: 'Hardware & IoT Industrial',
    feature: 'Firmware ESP32 C++ (PlatformIO)',
    free: false,
    single_project: true,
    pro: true,
    agency: true,
    enterprise: true
  },
  {
    category: 'Hardware & IoT Industrial',
    feature: 'Esquemático Wokwi JSON Integrado',
    free: false,
    single_project: true,
    pro: true,
    agency: true,
    enterprise: true
  },
  {
    category: 'Hardware & IoT Industrial',
    feature: 'Telemetria MQTT & Terminal Serial',
    free: false,
    single_project: true,
    pro: true,
    agency: true,
    enterprise: true
  },
  {
    category: 'Deploy & Produção',
    feature: 'Docker Compose & Mosquitto Broker',
    free: false,
    single_project: true,
    pro: true,
    agency: true,
    enterprise: true
  },
  {
    category: 'Deploy & Produção',
    feature: 'Lançadores 1-Clique Windows/Linux',
    free: false,
    single_project: true,
    pro: true,
    agency: true,
    enterprise: true
  },
  {
    category: 'Deploy & Produção',
    feature: 'Banco de Dados SQLite & Postgres DDL',
    free: 'Apenas DDL básico',
    single_project: true,
    pro: true,
    agency: true,
    enterprise: true
  },
  {
    category: 'Licença & Marca',
    feature: 'Direitos Comerciais 100% Livres',
    free: false,
    single_project: true,
    pro: true,
    agency: true,
    enterprise: true
  },
  {
    category: 'Licença & Marca',
    feature: 'Modo Agência White-Label (Sem marca Parvus)',
    free: false,
    single_project: false,
    pro: false,
    agency: true,
    enterprise: true
  },
  {
    category: 'Suporte & Atendimento',
    feature: 'Nível de Suporte Técnico',
    free: 'Comunidade',
    single_project: 'Ativação Rápida',
    pro: 'E-mail Prioritário',
    agency: 'WhatsApp VIP com Pablo',
    enterprise: 'Engenheiro Dedicado 24/7'
  },
  {
    category: 'Suporte & Atendimento',
    feature: 'Garantia de Aprovação Mercado Pago',
    free: '-',
    single_project: 'Aprovação Instantânea',
    pro: 'Aprovação Instantânea',
    agency: 'Aprovação Instantânea',
    enterprise: 'Aprovação Instantânea ou Faturado'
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
  || 'https://wa.me/5519994656845?text=Ol%C3%A1!%20Quero%20fazer%20upgrade%20do%20meu%20plano%20na%20Parvus%20InTelligence';

