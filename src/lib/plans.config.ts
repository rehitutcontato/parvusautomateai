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
  hardwareGenerations?: number;
  softwareGenerations?: number;
  exportCredits?: number;
  seats?: number | string;
  features: string[];
  idealFor: string;
  badge?: string;
  popular?: boolean;
  type?: 'subscription' | 'single';
  checkoutType?: 'single_project_unlock' | 'plan_studio' | 'plan_pro' | 'plan_corporate' | 'plan_agency' | 'plan_enterprise';
  deliverables?: PlanDeliverable[];
  specs?: PlanTechnicalSpecs;
  accentColor?: string;
}

/** Preço configurável padrão para Cota Avulsa de Exportação e Revisão */
export const DEFAULT_SINGLE_PROJECT_PRICE = 49.00;

export const PLANS: Record<string, PlanDefinition> = {
  free: {
    id: 'free',
    name: 'Plano Free Trial',
    subtitle: 'Degustação e Teste de Conceito',
    price: 0,
    generations: 1,
    hardwareGenerations: 0,
    softwareGenerations: 1,
    exportCredits: 0,
    type: 'single',
    idealFor: 'Engenheiros, arquitetos de sistemas e líderes técnicos que desejam validar o motor determinístico e inspecionar a arquitetura antes de contratar.',
    features: [
      '1 geração inicial para experimentar o compilador de engenharia',
      'Acesso à visualização do código-fonte e topologia de nós',
      'Download do pacote compactado (.ZIP) bloqueado no modo Free',
      'Iterações e revisões extras bloqueadas até contratação de plano corporativo'
    ],
    deliverables: [
      { title: '1 Geração de Demonstração', desc: 'Experimente a criação de arquiteturas e valide a completude técnica do motor Parvus.' },
      { title: 'Inspeção de Código e Topologia', desc: 'Visualização completa da árvore de nós, esquemático e componentes na tela.' },
      { title: 'Exportação Bloqueada', desc: 'Pacote de download ZIP bloqueado até a contratação de plano corporativo.' }
    ],
    specs: {
      aiModels: 'Gemini 2.5 Flash (Fila Padrão)',
      esp32Support: false,
      wokwiSupport: false,
      dockerSupport: false,
      telemetry: false,
      whiteLabel: false,
      commercialRights: 'Apenas para fins de avaliação técnica institucional',
      supportLevel: 'Documentação da Comunidade',
      billingType: 'Gratuito Vitalício (1 uso de degustação)',
      activationTime: 'Imediata no Cadastro'
    },
    accentColor: '#94a3b8'
  },

  single_project: {
    id: 'single_project',
    name: 'Cota Avulsa de Exportação e Revisão',
    subtitle: 'Exportação Completa + 6 Gerações (3 Hardware + 3 Software)',
    price: DEFAULT_SINGLE_PROJECT_PRICE,
    generations: 6,
    hardwareGenerations: 3,
    softwareGenerations: 3,
    exportCredits: 1,
    type: 'single',
    badge: 'Sob Demanda • Sem Mensalidade',
    checkoutType: 'single_project_unlock',
    idealFor: 'Engenheiros de campo, consultores e integradores que precisam validar e entregar um sistema pontual sob demanda.',
    features: [
      'Exportação completa liberada do pacote compactado (.ZIP)',
      '6 gerações completas de saldo (3 dedicadas a Hardware/IoT e 3 dedicadas a Software)',
      'Download 100% desbloqueado sem paywall ou marcas d’água',
      'Firmware ESP32 C++ nativo auditado + diagrama Wokwi JSON',
      'Backend Node.js Express, broker MQTT, containers Docker e scripts .bat/.sh',
      'Direitos comerciais 100% seus: venda, implante ou licencie sem royalties'
    ],
    deliverables: [
      { title: 'Exportação .ZIP Desbloqueada', desc: 'Download do código-fonte completo: React SPA, Node.js, SQL DDL e esquemáticos.' },
      { title: '6 Gerações de Saldo (3 HW + 3 SW)', desc: 'Folga robusta para criar a topologia e realizar revisões e refinamentos técnicos.' },
      { title: 'Firmware ESP32 C++ & Wokwi', desc: 'Código nativo para PlatformIO com bibliotecas WiFi/MQTT e simulação gráfica.' },
      { title: 'Scripts de Inicialização 1-Clique', desc: 'Lançadores executáveis para Windows (.bat) e Linux/macOS (.sh) com banco de dados embutido.' }
    ],
    specs: {
      aiModels: 'Gemini 2.5 Flash + NVIDIA Nemotron Dedicados',
      esp32Support: true,
      wokwiSupport: true,
      dockerSupport: true,
      telemetry: true,
      whiteLabel: false,
      commercialRights: '100% seus: venda, implante ou licencie sem royalties',
      supportLevel: 'Suporte de ativação via WhatsApp',
      billingType: 'Pagamento Único (Sem renovação automática)',
      activationTime: 'Segundos após aprovação PIX/Cartão'
    },
    accentColor: 'var(--fg-1)'
  },

  studio: {
    id: 'studio',
    name: 'Studio Integrador',
    subtitle: 'Engenharia Dedicada & Prototipagem Acelerada',
    price: 1290,
    generations: 25,
    hardwareGenerations: 25,
    softwareGenerations: 25,
    exportCredits: 25,
    seats: 1,
    type: 'subscription',
    badge: '1 Assento de Engenharia',
    checkoutType: 'plan_pro',
    idealFor: 'Integradores de automação, projetistas de firmware e estúdios de desenvolvimento IoT.',
    features: [
      '25 gerações e revisões completas mensais',
      '1 assento de engenharia dedicado',
      'Desbloqueio e exportação ZIP ilimitada de todos os projetos',
      'Esteira completa de código C++ para PlatformIO e ESP-IDF',
      'Esquemáticos livres de conflito elétrico e simulação Wokwi',
      'Painéis locais de diagnóstico via WebSerial API',
      'Pontes de telemetria MQTT e servidores Docker prontos para implantação',
      '100% de soberania sobre o código-fonte gerado sem royalties'
    ],
    deliverables: [
      { title: '25 Gerações e Revisões Mensais', desc: 'Capacidade robusta para projetar e revisar até 25 sistemas completos por mês.' },
      { title: 'Esteira C++ PlatformIO & Wokwi', desc: 'Firmware nativo auditado e esquema de ligação virtual sem risco de curto elétrico.' },
      { title: 'Painel Local WebSerial & Telemetria', desc: 'Interface de calibração direta via navegador via porta serial e broker MQTT.' },
      { title: 'Servidor Conteinerizado Docker', desc: 'Infraestrutura Docker pronta para deploy local ou em servidores em nuvem.' }
    ],
    specs: {
      aiModels: 'Cluster Dedicado: Gemini 2.5 Pro & NVIDIA Nemotron',
      esp32Support: true,
      wokwiSupport: true,
      dockerSupport: true,
      telemetry: true,
      whiteLabel: false,
      commercialRights: '100% de titularidade industrial e comercial do contratante',
      supportLevel: 'Suporte Especializado de Engenharia Prioritário',
      billingType: 'Assinatura Mensal Corporativa',
      activationTime: 'Imediata via Mercado Pago (PIX / Cartão)'
    },
    accentColor: '#38bdf8'
  },

  corporate: {
    id: 'corporate',
    name: 'Corporate Squad',
    subtitle: 'Fábricas de Software, Integradores B2B & Consultorias',
    price: 2890,
    generations: 80,
    hardwareGenerations: 80,
    softwareGenerations: 80,
    exportCredits: 80,
    seats: 5,
    popular: true,
    type: 'subscription',
    badge: 'Mais Escolhido • 5 Assentos',
    checkoutType: 'plan_agency',
    idealFor: 'Fábricas de software, integradores B2B de alto valor e squads corporativas de engenharia.',
    features: [
      '80 gerações e revisões completas mensais',
      '5 assentos de engenharia para squads colaborativas',
      'Exportação White-Label nos documentos, manuais e código (sem marca Parvus)',
      'Suporte a protocolos industriais avançados (Modbus RTU/TCP, CAN bus, WebSerial, LoRaWAN)',
      'Esteira automatizada de código C++ PlatformIO, esquemáticos e Wokwi',
      'Pontes de telemetria industrial de alta taxa e containers Docker',
      'Prioridade máxima na fila do cluster de síntese neural',
      'Canal VIP direto de engenharia via WhatsApp com SLA prioritário'
    ],
    deliverables: [
      { title: '80 Gerações e Revisões Mensais', desc: 'Volume escalável para múltiplos projetos industriais e clientes simultâneos.' },
      { title: '5 Assentos de Engenharia', desc: 'Acesso simultâneo para projetistas, desenvolvedores e engenheiros de automação.' },
      { title: 'Documentação Técnica 100% White-Label', desc: 'Manuais em PDF, esquemas e código livres de qualquer menção à Parvus para entrega aos clientes.' },
      { title: 'Protocolos Industriais Avançados', desc: 'Integração homologada para Modbus, CAN, WebSerial e infraestruturas IoT.' }
    ],
    specs: {
      aiModels: 'Cluster Ultra Dedicado com Prioridade Máxima na Fila',
      esp32Support: true,
      wokwiSupport: true,
      dockerSupport: true,
      telemetry: true,
      whiteLabel: true,
      commercialRights: 'Direitos plenos de comercialização e entrega White-Label a clientes finais',
      supportLevel: 'Canal Direto VIP de Engenharia & SLA Prioritário',
      billingType: 'Assinatura Mensal Corporativa com NF-e',
      activationTime: 'Imediata com Setup Assistido'
    },
    accentColor: 'var(--ok)'
  },

  enterprise: {
    id: 'enterprise',
    name: 'Industrial Enterprise',
    subtitle: 'Indústrias Críticas, Centros de P&D & Grandes Operações',
    price: 6900,
    generations: 250,
    hardwareGenerations: 250,
    softwareGenerations: 250,
    exportCredits: 250,
    seats: 'Ilimitados',
    type: 'subscription',
    badge: 'Governança & P&D Ilimitado',
    checkoutType: 'plan_enterprise',
    idealFor: 'Indústrias de manufatura, centros de pesquisa e desenvolvimento (P&D) e corporações de grande porte.',
    features: [
      '250 gerações e sínteses industriais completas por mês',
      'Assentos de engenharia ilimitados para equipes de P&D e centros de pesquisa',
      'Prioridade máxima no cluster de processamento neural',
      'Padronização de componentes homologados da indústria e bibliotecas proprietárias',
      'Exportação 100% White-Label com customização total de relatórios',
      'SLA contratual de resposta dedicado de até 1h com engenheiro sênior',
      'Governança corporativa, auditoria de segurança e contratos formais com NF-e',
      'Drivers industriais customizados e pontes com SCADA, MES e ERPs',
      'Ambientes de implantação sob medida: Cloud Privada Dedicada ou On-Premise'
    ],
    deliverables: [
      { title: '250 Gerações Industriais Mensais', desc: 'Poder de computação reservado com isolamento de tenant e garantia de throughput.' },
      { title: 'Assentos Ilimitados de P&D', desc: 'Liberdade para toda a equipe corporativa de pesquisa, engenharia e inovação.' },
      { title: 'Componentes Homologados da Indústria', desc: 'Padronização de catálogo segundo normas industriais vigentes.' },
      { title: 'SLA Dedicado de 1h & Governança', desc: 'Atendimento contratual prioritário com engenheiro sênior de sistemas.' }
    ],
    specs: {
      aiModels: 'Instância Isolada / Modelos Corporativos Sob Medida',
      esp32Support: true,
      wokwiSupport: true,
      dockerSupport: true,
      telemetry: true,
      whiteLabel: true,
      commercialRights: 'Propriedade intelectual exclusiva e irrestrita da contratante',
      supportLevel: 'SLA Contratual Dedicado 24/7 com Arquiteto Chefe',
      billingType: 'Faturamento Corporativo Mensal / Anual com NF-e',
      activationTime: 'Imediata com Configuração de Contrato'
    },
    accentColor: '#f1c40f'
  },

  // Aliases retrocompatíveis para o código existente
  pro: {
    id: 'pro',
    name: 'Studio Integrador',
    subtitle: 'Engenharia Dedicada & Prototipagem Acelerada',
    price: 1290,
    generations: 25,
    hardwareGenerations: 25,
    softwareGenerations: 25,
    exportCredits: 25,
    seats: 1,
    type: 'subscription',
    badge: '1 Assento de Engenharia',
    checkoutType: 'plan_pro',
    idealFor: 'Integradores de automação e projetistas de firmware.',
    features: [
      'Até 25 gerações e revisões mensais',
      '1 assento de engenharia dedicado',
      'Esteira completa de código PlatformIO & Wokwi',
      'Painéis locais via WebSerial API e MQTT'
    ]
  },
  agency: {
    id: 'agency',
    name: 'Corporate Squad',
    subtitle: 'Fábricas de Software & Integradores B2B',
    price: 2890,
    generations: 80,
    hardwareGenerations: 80,
    softwareGenerations: 80,
    exportCredits: 80,
    seats: 5,
    popular: true,
    type: 'subscription',
    badge: 'Mais Escolhido • 5 Assentos',
    checkoutType: 'plan_agency',
    idealFor: 'Fábricas de software e integradores B2B.',
    features: [
      'Até 80 gerações e revisões mensais',
      '5 assentos de engenharia',
      'Documentação 100% White-Label sem marca Parvus',
      'Protocolos industriais avançados (Modbus, CAN, WebSerial)'
    ]
  },
  squad: {
    id: 'squad',
    name: 'Corporate Squad',
    subtitle: 'Fábricas de Software & Integradores B2B',
    price: 2890,
    generations: 80,
    hardwareGenerations: 80,
    softwareGenerations: 80,
    exportCredits: 80,
    seats: 5,
    popular: true,
    type: 'subscription',
    badge: 'Mais Escolhido • 5 Assentos',
    checkoutType: 'plan_agency',
    idealFor: 'Fábricas de software e integradores B2B.',
    features: [
      'Até 80 gerações e revisões mensais',
      '5 assentos de engenharia',
      'Documentação 100% White-Label sem marca Parvus'
    ]
  },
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
  studio: string | boolean;
  corporate: string | boolean;
  enterprise: string | boolean;
}

export const PLAN_COMPARISON_MATRIX: PlanComparisonRow[] = [
  {
    category: 'Gerações & Volume',
    feature: 'Cotas de Geração e Revisão',
    free: '1 teste (Software)',
    single_project: '6 cotas (3 HW + 3 SW)',
    studio: '25 / mês',
    corporate: '80 / mês',
    enterprise: '250 / mês'
  },
  {
    category: 'Gerações & Volume',
    feature: 'Exportação Completa (.ZIP) Desbloqueada',
    free: false,
    single_project: true,
    studio: true,
    corporate: true,
    enterprise: true
  },
  {
    category: 'Gerações & Volume',
    feature: 'Assentos de Engenharia Inclusos',
    free: 'Individual',
    single_project: 'Individual',
    studio: '1 Assento',
    corporate: '5 Assentos',
    enterprise: 'Ilimitados (Equipe P&D)'
  },
  {
    category: 'Hardware & IoT Industrial',
    feature: 'Geração de Hardware & Firmware ESP32 C++',
    free: false,
    single_project: true,
    studio: true,
    corporate: true,
    enterprise: true
  },
  {
    category: 'Hardware & IoT Industrial',
    feature: 'Esquemáticos sem Conflito & Simulação Wokwi',
    free: 'Visualização',
    single_project: true,
    studio: true,
    corporate: true,
    enterprise: true
  },
  {
    category: 'Hardware & IoT Industrial',
    feature: 'Painéis Locais via WebSerial API & MQTT',
    free: false,
    single_project: true,
    studio: true,
    corporate: true,
    enterprise: true
  },
  {
    category: 'Hardware & IoT Industrial',
    feature: 'Servidores Docker & Pontes de Telemetria',
    free: false,
    single_project: true,
    studio: true,
    corporate: true,
    enterprise: true
  },
  {
    category: 'Hardware & IoT Industrial',
    feature: 'Protocolos Industriais (Modbus, CAN, LoRaWAN)',
    free: false,
    single_project: 'Básico',
    studio: 'Básico',
    corporate: 'Avançado Homologado',
    enterprise: 'Customizado sob Demanda'
  },
  {
    category: 'Governança & Entrega B2B',
    feature: 'Exportação White-Label (Sem marca Parvus)',
    free: false,
    single_project: false,
    studio: false,
    corporate: true,
    enterprise: true
  },
  {
    category: 'Governança & Entrega B2B',
    feature: 'Padronização de Componentes da Indústria',
    free: 'Básico',
    single_project: 'Padrão',
    studio: 'Catálogo Padrão',
    corporate: 'Catálogo Industrial',
    enterprise: 'Homologação Customizada'
  },
  {
    category: 'Governança & Entrega B2B',
    feature: 'SLA de Atendimento Dedicado',
    free: 'Comunidade',
    single_project: 'Ativação Rápida',
    studio: 'Fila Prioritária',
    corporate: 'Canal VIP WhatsApp',
    enterprise: 'Dedicado até 1h (24/7)'
  },
  {
    category: 'Governança & Entrega B2B',
    feature: 'Contrato Corporativo & Emissão de NF-e',
    free: false,
    single_project: 'Recibo',
    studio: true,
    corporate: true,
    enterprise: true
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
