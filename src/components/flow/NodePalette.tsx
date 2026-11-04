/**
 * @file NodePalette.tsx
 * @description Barra lateral retrátil de paleta de nós manuais para o Canvas Studio (ReactFlow).
 * Permite arrastar e soltar (Drag and Drop) ou adicionar blocos funcionais ao canvas com 1 clique.
 */

import React, { useState } from 'react';
import { 
  Zap, 
  Server, 
  Database, 
  Sparkles, 
  HardDrive, 
  Layout as LayoutIcon, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Search,
  Layers,
  Shield
} from 'lucide-react';
import { NodeType, FlowNodeData } from '../../lib/flow/types';

interface NodePaletteProps {
  onAddNode: (type: NodeType, position?: { x: number; y: number }, initialData?: Partial<FlowNodeData>) => void;
}

interface PaletteItem {
  id: string;
  type: NodeType;
  label: string;
  description: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  bgClass: string;
  defaultData: Partial<FlowNodeData>;
}

const PALETTE_ITEMS: PaletteItem[] = [
  // 5 BLOCOS FUNCIONAIS REAIS (Master Prompt Parvus)
  {
    id: 'block-auth-jwt',
    type: 'auth_jwt',
    label: 'Auth JWT & RBAC',
    description: 'Middleware de autenticação JWT, endpoint /api/v1/auth/login e validação de tokens Bearer.',
    badge: 'AUTH',
    icon: Shield,
    colorClass: 'text-[var(--info)]',
    bgClass: 'bg-[var(--info-bg)] border-[var(--info-line)]',
    defaultData: {
      label: 'Auth JWT Controller',
      description: 'Emissão de tokens JWT e verificação criptográfica de sessão.',
      category: 'auth_jwt',
      sourceFile: 'server.js',
      exposedEndpoints: [
        { method: 'POST', path: '/api/v1/auth/login', description: 'Autenticação de usuário e emissão de JWT' },
        { method: 'GET', path: '/api/v1/auth/me', description: 'Perfil autenticado' }
      ],
      envVars: [
        { name: 'JWT_SECRET', value: 'parvus_super_secret_jwt_key_2026', description: 'Chave HMAC de assinatura' }
      ],
      config: {
        sourceFile: 'server.js',
        moduleName: 'AuthJwtModule',
        exposedEndpoints: [
          { method: 'POST', path: '/api/v1/auth/login', description: 'Autenticação de usuário e emissão de JWT' },
          { method: 'GET', path: '/api/v1/auth/me', description: 'Perfil autenticado' }
        ],
        envVars: [
          { name: 'JWT_SECRET', value: 'parvus_super_secret_jwt_key_2026', description: 'Chave HMAC de assinatura' }
        ]
      }
    }
  },
  {
    id: 'block-db-sqlite',
    type: 'database',
    label: 'SQLite Database',
    description: 'Banco relacional local com schema estruturado e persistência atômica em disco.',
    badge: 'SQLITE',
    icon: Database,
    colorClass: 'text-[var(--fg-1)]',
    bgClass: 'bg-[var(--bg-3)] border-[var(--line-2)]',
    defaultData: {
      label: 'SQLite Local Store',
      description: 'Armazenamento persistente local com consultas SQL transacionais.',
      category: 'database',
      sourceFile: 'server.js',
      exposedEndpoints: [
        { method: 'GET', path: '/api/v1/records', description: 'Consulta registros na tabela' },
        { method: 'POST', path: '/api/v1/records', description: 'Inserção de novos registros' }
      ],
      envVars: [
        { name: 'DB_FILE', value: './data/database.sqlite', description: 'Caminho do arquivo do banco SQLite' }
      ],
      config: {
        sourceFile: 'server.js',
        moduleName: 'SqliteStore',
        dbTable: 'records',
        dbOperation: 'SELECT',
        exposedEndpoints: [
          { method: 'GET', path: '/api/v1/records', description: 'Consulta registros na tabela' },
          { method: 'POST', path: '/api/v1/records', description: 'Inserção de novos registros' }
        ],
        envVars: [
          { name: 'DB_FILE', value: './data/database.sqlite', description: 'Caminho do arquivo do banco SQLite' }
        ]
      }
    }
  },
  {
    id: 'block-notify-webhook',
    type: 'webhook_notify',
    label: 'Webhook Notifier',
    description: 'Disparo HTTP POST externo para alertas, eventos e integrações de terceiros com retry.',
    badge: 'WEBHOOK',
    icon: Zap,
    colorClass: 'text-[var(--ok)]',
    bgClass: 'bg-[var(--ok)]/10 border-[var(--ok)]/30',
    defaultData: {
      label: 'Webhook Notifier',
      description: 'Dispara notificações para endpoints remotos com payload estruturado.',
      category: 'webhook_notify',
      sourceFile: 'server.js',
      exposedEndpoints: [
        { method: 'POST', path: '/api/webhooks/dispatch', description: 'Dispara notificação externa' }
      ],
      envVars: [
        { name: 'WEBHOOK_TARGET_URL', value: 'https://api.external.com/hook', description: 'URL de destino para webhooks' }
      ],
      config: {
        sourceFile: 'server.js',
        moduleName: 'WebhookNotifier',
        webhookPath: '/api/webhooks/dispatch',
        exposedEndpoints: [
          { method: 'POST', path: '/api/webhooks/dispatch', description: 'Dispara notificação externa' }
        ],
        envVars: [
          { name: 'WEBHOOK_TARGET_URL', value: 'https://api.external.com/hook', description: 'URL de destino para webhooks' }
        ]
      }
    }
  },
  {
    id: 'block-cache-redis',
    type: 'cache_redis',
    label: 'Cache Redis / Memory',
    description: 'Armazenamento chave-valor de alta velocidade em memória com expiração por TTL.',
    badge: 'CACHE',
    icon: Layers,
    colorClass: 'text-[var(--warn)]',
    bgClass: 'bg-[var(--warn-bg)] border-[var(--warn-line)]',
    defaultData: {
      label: 'Cache Redis & Memory',
      description: 'Reduz latência guardando respostas frequentes com invalidação automática.',
      category: 'cache_redis',
      sourceFile: 'server.js',
      exposedEndpoints: [
        { method: 'GET', path: '/api/v1/cache/stats', description: 'Estatísticas de hits e misses do cache' }
      ],
      envVars: [
        { name: 'CACHE_TTL_SECONDS', value: '300', description: 'Tempo de expiração dos dados em cache' }
      ],
      config: {
        sourceFile: 'server.js',
        moduleName: 'CacheManager',
        exposedEndpoints: [
          { method: 'GET', path: '/api/v1/cache/stats', description: 'Estatísticas de hits e misses do cache' }
        ],
        envVars: [
          { name: 'CACHE_TTL_SECONDS', value: '300', description: 'Tempo de expiração dos dados em cache' }
        ]
      }
    }
  },
  {
    id: 'block-worker-queue',
    type: 'worker_queue',
    label: 'Background Worker',
    description: 'Fila de processamento assíncrono para tarefas pesadas sem bloquear o loop de eventos.',
    badge: 'WORKER',
    icon: Server,
    colorClass: 'text-[var(--fg-1)]',
    bgClass: 'bg-[var(--bg-3)] border-[var(--line-2)]',
    defaultData: {
      label: 'Background Worker Queue',
      description: 'Gerencia e consome tarefas assíncronas com rastreamento de status.',
      category: 'worker_queue',
      sourceFile: 'server.js',
      exposedEndpoints: [
        { method: 'POST', path: '/api/v1/queue/jobs', description: 'Enfileira nova tarefa assíncrona' },
        { method: 'GET', path: '/api/v1/queue/jobs', description: 'Consulta tarefas ativas e concluídas' }
      ],
      envVars: [
        { name: 'WORKER_CONCURRENCY', value: '4', description: 'Número máximo de jobs simultâneos' }
      ],
      config: {
        sourceFile: 'server.js',
        moduleName: 'WorkerQueue',
        exposedEndpoints: [
          { method: 'POST', path: '/api/v1/queue/jobs', description: 'Enfileira nova tarefa assíncrona' },
          { method: 'GET', path: '/api/v1/queue/jobs', description: 'Consulta tarefas ativas e concluídas' }
        ],
        envVars: [
          { name: 'WORKER_CONCURRENCY', value: '4', description: 'Número máximo de jobs simultâneos' }
        ]
      }
    }
  },

  // TRIGGERS
  {
    id: 'trigger-webhook',
    type: 'trigger',
    label: 'Webhook HTTP',
    description: 'Ponto de entrada de requisições POST com validação HMAC.',
    badge: 'POST',
    icon: Zap,
    colorClass: 'text-[var(--ok)]',
    bgClass: 'bg-[var(--ok)]/10 border-[var(--ok)]/30',
    defaultData: {
      label: 'Webhook HTTP Ingest',
      description: 'Recebe webhooks externos via POST.',
      config: {
        triggerType: 'webhook',
        webhookPath: '/api/v1/webhook',
        httpMethod: 'POST'
      }
    }
  },
  {
    id: 'trigger-cron',
    type: 'trigger',
    label: 'Cron Scheduler',
    description: 'Agendamento recorrente de tarefas automatizadas.',
    badge: 'CRON',
    icon: Zap,
    colorClass: 'text-[var(--ok)]',
    bgClass: 'bg-[var(--ok)]/10 border-[var(--ok)]/30',
    defaultData: {
      label: 'Agendador Cron',
      description: 'Executa a rotina a cada 5 minutos.',
      config: {
        triggerType: 'cron',
        cronExpression: '*/5 * * * *'
      }
    }
  },

  // BACKEND ROUTES
  {
    id: 'route-rest',
    type: 'backend_route',
    label: 'Rota Express REST',
    description: 'Endpoint REST com tratamento de erros e validação.',
    badge: 'ROUTE',
    icon: Server,
    colorClass: 'text-[var(--fg-1)]',
    bgClass: 'bg-[var(--fg-1)]/10 border-[var(--fg-1)]/30',
    defaultData: {
      label: 'Endpoint REST Express',
      description: 'Endpoint de processamento de regras de negócio.',
      config: {
        routePath: '/api/v1/resource',
        routeMethod: 'POST',
        controllerName: 'ResourceController'
      }
    }
  },

  // DATABASE
  {
    id: 'db-supabase',
    type: 'database',
    label: 'Supabase CRUD',
    description: 'Operação de leitura ou gravação com Row Level Security.',
    badge: 'SQL',
    icon: Database,
    colorClass: 'text-[var(--fg-1)]',
    bgClass: 'bg-[var(--bg-3)] border-[var(--line-2)]',
    defaultData: {
      label: 'Supabase Repository',
      description: 'Gravação segura com isolamento de tenant.',
      config: {
        dbTable: 'records',
        dbOperation: 'INSERT',
        rlsPolicy: 'auth.uid() = user_id'
      }
    }
  },

  // SERVICE AI
  {
    id: 'ai-gemini',
    type: 'service_ai',
    label: 'Motor de IA Gemini',
    description: 'Inferência multimodal e geração com Google Gemini 3.8.',
    badge: 'GEMINI',
    icon: Sparkles,
    colorClass: 'text-[var(--warn)]',
    bgClass: 'bg-[var(--warn-bg)] border-[var(--warn-line)]',
    defaultData: {
      label: 'Cognitive Engine Gemini',
      description: 'Análise semântica e tomada de decisão autônoma.',
      config: {
        aiModel: 'gemini-3.8-flash',
        temperature: 0.2,
        outputFormat: 'json'
      }
    }
  },
  {
    id: 'ai-nvidia',
    type: 'service_ai',
    label: 'NVIDIA NIM Nemotron',
    description: 'Modelo de raciocínio de alta precisão via NVIDIA NIM API.',
    badge: 'NIM',
    icon: Sparkles,
    colorClass: 'text-[var(--warn)]',
    bgClass: 'bg-[var(--warn-bg)] border-[var(--warn-line)]',
    defaultData: {
      label: 'NVIDIA Nemotron AI',
      description: 'Raciocínio complexo para regras industriais.',
      config: {
        aiModel: 'nvidia/llama-3.1-nemotron-70b-instruct',
        temperature: 0.1,
        outputFormat: 'json'
      }
    }
  },

  // IOT DEVICE
  {
    id: 'iot-esp32',
    type: 'iot_device',
    label: 'Placa ESP32 Wi-Fi',
    description: 'Nó microcontrolado para telemetria e relés físicos.',
    badge: 'ESP32',
    icon: HardDrive,
    colorClass: 'text-[var(--warn)]',
    bgClass: 'bg-[var(--warn-bg)] border-[var(--warn-line)]',
    defaultData: {
      label: 'ESP32 Industrial Node',
      description: 'Controlador de atuadores e leitura de sensores.',
      config: {
        boardType: 'esp32',
        baudRate: 115200,
        gpioPins: [
          { pin: 4, mode: 'OUTPUT', component: 'Relé de Comando', label: 'RELAY_1' },
          { pin: 34, mode: 'ANALOG_IN', component: 'Sensor Analógico', label: 'ADC_1' }
        ]
      }
    }
  },

  // FRONTEND UI
  {
    id: 'ui-dashboard',
    type: 'frontend_ui',
    label: 'Dashboard de Controle',
    description: 'Painel com gráficos de telemetria e botões de ação.',
    badge: 'DASHBOARD',
    icon: LayoutIcon,
    colorClass: 'text-[var(--fg-1)]',
    bgClass: 'bg-[var(--bg-3)] border-[var(--line-2)]',
    defaultData: {
      label: 'Painel de Telemetria',
      description: 'Interface de monitoramento em tempo real.',
      config: {
        uiComponentType: 'dashboard_card',
        uiTitle: 'Painel Central'
      }
    }
  }
];

export const NodePalette: React.FC<NodePaletteProps> = ({ onAddNode }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = PALETTE_ITEMS.filter(item => 
    item.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.badge.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const onDragStart = (event: React.DragEvent, item: PaletteItem) => {
    event.dataTransfer.setData('application/reactflow-type', item.type);
    event.dataTransfer.setData('application/reactflow-data', JSON.stringify(item.defaultData));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside
      className={`relative z-20 flex flex-col bg-[var(--bg-1)]/95 backdrop-blur-xl border-r border-[var(--line-1)] transition-all duration-300 ${
        collapsed ? 'w-12' : 'w-72'
      }`}
    >
      {/* Botão de Toggle da Barra */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-4 z-30 p-1 rounded-full bg-[var(--bg-2)] border border-[var(--line-2)] text-[var(--fg-1)]/70 hover:text-[var(--fg-1)] shadow-lg hover:bg-[var(--bg-3)] transition-colors"
        title={collapsed ? 'Expandir Paleta de Nós' : 'Recolher Paleta'}
      >
        {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>

      {/* Header */}
      <div className="p-3.5 border-b border-[var(--line-1)] flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Layers className="w-4 h-4 text-[var(--ok)]" />
          {!collapsed && (
            <div>
              <h3 className="text-xs font-bold text-[var(--fg-1)] tracking-wide ">
                Blocos Funcionais
              </h3>
              <p className="text-xs text-[var(--fg-1)]/40">Arraste ou clique para adicionar</p>
            </div>
          )}
        </div>
      </div>

      {!collapsed && (
        <>
          {/* Campo de Busca */}
          <div className="p-2.5 border-b border-[var(--line-1)]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--fg-1)]/40 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filtrar nós funcionais..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-[var(--fg-1)] placeholder-white/30 focus:outline-none focus:border-[var(--ok)]/50"
              />
            </div>
          </div>

          {/* Lista de Blocos */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
            {filteredItems.map(item => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  draggable
                  onDragStart={e => onDragStart(e, item)}
                  className={`p-2.5 rounded-xl border ${item.bgClass} cursor-grab active:cursor-grabbing hover:scale-[1.01] transition-all group`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center space-x-2">
                      <Icon className={`w-3.5 h-3.5 ${item.colorClass}`} />
                      <span className="text-xs font-bold text-[var(--fg-1)] group-hover:text-[var(--fg-1)] transition-colors">
                        {item.label}
                      </span>
                    </div>
                    <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-[var(--bg-2)] text-[var(--fg-1)]/60">
                      {item.badge}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--fg-1)]/60 mb-2 leading-relaxed">
                    {item.description}
                  </p>

                  <div className="flex items-center justify-between pt-1 border-t border-[var(--line-1)]">
                    <span className="text-xs font-mono text-[var(--fg-1)]/30 ">
                      Drag & Drop
                    </span>
                    <button
                      onClick={() => onAddNode(item.type, undefined, item.defaultData)}
                      className="flex items-center space-x-1 px-2 py-0.5 rounded-md bg-[var(--bg-2)] hover:bg-[var(--ok)]/20 hover:text-[var(--ok)] text-xs text-[var(--fg-2)] font-semibold transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Adicionar</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {collapsed && (
        <div className="flex-1 flex flex-col items-center py-4 space-y-3">
          {PALETTE_ITEMS.slice(0, 6).map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onAddNode(item.type, undefined, item.defaultData)}
                title={item.label}
                className="p-2 rounded-lg bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-1)]/70 hover:text-[var(--fg-1)] transition-colors"
              >
                <Icon className={`w-4 h-4 ${item.colorClass}`} />
              </button>
            );
          })}
        </div>
      )}
    </aside>
  );
};
