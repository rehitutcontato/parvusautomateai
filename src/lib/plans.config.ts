export interface PlanDefinition {
  name: string;
  price: number;
  generations: number;
  features: string[];
  badge?: string;
  popular?: boolean;
  type?: 'subscription' | 'single';
}

export const PLANS: Record<string, PlanDefinition> = {
  free: {
    name: 'Free Trial',
    price: 0,
    generations: 1,
    features: [
      '1 geração de teste de software ou IoT',
      'Acesso ao catálogo de templates básicos',
      'Preview de código limitado a 15 linhas (Paywall)',
      'Exportação ZIP bloqueada até ativação'
    ]
  },
  single_project: {
    name: 'Passe Projeto Avulso',
    price: 97,
    generations: 1,
    type: 'single',
    features: [
      'Desbloqueio vitalício de 1 projeto específico',
      'Download do código-fonte completo (sem paywall)',
      'Firmware ESP32 C++ completo + Wokwi JSON',
      'Arquivos Docker & Mosquitto inclusos',
      'Instalador 1-clique para Windows e Linux'
    ]
  },
  pro: {
    name: 'Plano Pro Maker',
    price: 297,
    generations: 25,
    popular: true,
    type: 'subscription',
    badge: 'Mais Popular',
    features: [
      '25 gerações completas por mês',
      'Desbloqueio e download ilimitado de todos os projetos',
      'Monitor de Telemetria IoT e Emulador Serial',
      'Wokwi Simulator integrado + PlatformIO C++',
      'Exportação ZIP 1-clique com Docker & Mosquitto',
      'Suporte técnico via e-mail prioritário'
    ]
  },
  agency: {
    name: 'Plano Agency & B2B',
    price: 897,
    generations: 75,
    type: 'subscription',
    badge: 'Escritórios & B2B',
    features: [
      '75 gerações completas por mês',
      'Modo Agência White-label (sem marca Parvus)',
      'Exportação com branding personalizado para clientes',
      'Prioridade máxima no cluster de IA (Nemotron & Gemini)',
      'Suporte VIP via WhatsApp com Pablo (19 99465-6845)',
      'Consultoria de arquitetura para hardware e software'
    ]
  },
  enterprise: {
    name: 'Enterprise Custom',
    price: 2497,
    generations: 200,
    type: 'subscription',
    badge: 'SLA Corporativo',
    features: [
      'Volume customizado de gerações corporativas',
      'SLA de atendimento 24/7 com engenheiro sênior',
      'Desenvolvimento de drivers de hardware sob encomenda',
      'Hospedagem on-premise ou cloud privada dedicada',
      'Contratos e faturamento empresarial com NF-e'
    ]
  },
  // Aliases retrocompatíveis
  starter: {
    name: 'Starter (Legado)',
    price: 197,
    generations: 5,
    features: ['5 gerações/mês', 'Acesso aos templates', 'Suporte padrão']
  },
  creator: {
    name: 'Creator (Legado)',
    price: 397,
    generations: 10,
    features: ['10 gerações/mês', 'Monitor IoT', 'Modo Agência']
  },
  admin: {
    name: 'Admin Master',
    price: 0,
    generations: 999999,
    features: ['Gerações ilimitadas', 'Acesso total ao Command Center', 'Operação irrestrita']
  }
};

export const UPGRADE_WHATSAPP_URL = 'https://wa.me/5519994656845?text=Ol%C3%A1!%20Quero%20fazer%20upgrade%20do%20meu%20plano%20na%20Parvus%20InTelligence';
