/**
 * @file ArchitectureFlowCanvas.tsx
 * @description Visualizador Topológico da Arquitetura do Sistema Parvus InTelligence com ReactFlow.
 * Sincronizado dinamicamente com o FlowAST real do projeto gerado (sem mockups ou nós estáticos dissociados).
 * Inclui gaveta lateral com endpoints expostos, arquivo fonte, variáveis de ambiente e compilador bidirecional.
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap, 
  Handle, 
  Position, 
  MarkerType, 
  NodeProps,
  useNodesState,
  useEdgesState,
  Edge,
  Node,
  NodeTypes
} from 'reactflow';
import 'reactflow/dist/style.css';
import { 
  Cpu, Server, Database, Globe, Radio, Shield, Zap, X, 
  Code2, ExternalLink, ChevronRight, Layers, ArrowRight,
  Sparkles, FileCode, Plus, Trash2, Key, CheckCircle2, ChevronDown
} from 'lucide-react';
import { FlowAST, FlowNode, FlowEdge, HttpMethod } from '../../lib/flow/types';
import { synthesizeProjectTopology } from '../../lib/flow/compiler';

// Componente de Nó Topológico Dinâmico
function DynamicTopologyNode({ data }: NodeProps) {
  const category = data.category || 'backend_route';
  const label = data.label || data.title || 'Nó Arquitetural';
  const description = data.description || '';
  const sourceFile = data.sourceFile || data.config?.sourceFile;
  const exposedEndpoints = data.exposedEndpoints || data.config?.exposedEndpoints || [];

  const themeConfig: Record<string, { border: string; badge: string; tag: string; icon: React.ComponentType<{ size?: number }> }> = {
    frontend_ui: { border: 'border-[var(--line-2)]', badge: 'bg-[var(--bg-3)] text-[var(--fg-1)]', tag: 'UI / FRONTEND', icon: Globe },
    backend_route: { border: 'border-[var(--fg-1)]/70', badge: 'bg-[var(--fg-1)]/20 text-[var(--fg-1)]', tag: 'API ROUTE', icon: Server },
    auth_jwt: { border: 'border-[var(--info-line)]', badge: 'bg-[var(--info-bg)] text-[var(--info)]', tag: 'AUTH JWT', icon: Shield },
    trigger: { border: 'border-[var(--ok-line)]', badge: 'bg-[var(--ok-bg)] text-[var(--ok)]', tag: 'TRIGGER / EXTRACTION', icon: Zap },
    webhook_notify: { border: 'border-[var(--ok-line)]', badge: 'bg-[var(--ok-bg)] text-[var(--ok)]', tag: 'WEBHOOK NOTIFY', icon: Zap },
    database: { border: 'border-[var(--line-1)]', badge: 'bg-[var(--bg-2)] text-[var(--fg-2)]', tag: 'PERSISTENCE', icon: Database },
    service_ai: { border: 'border-[var(--warn-line)]', badge: 'bg-[var(--warn-bg)] text-[var(--warn)]', tag: 'DIAGNOSTICS & IA', icon: Sparkles },
    worker_queue: { border: 'border-[var(--line-2)]', badge: 'bg-[var(--bg-3)] text-[var(--fg-1)]', tag: 'WORKER QUEUE', icon: Server },
    cache_redis: { border: 'border-[var(--warn-line)]', badge: 'bg-[var(--warn-bg)] text-[var(--warn)]', tag: 'CACHE MEMORY', icon: Layers },
    iot_device: { border: 'border-[var(--warn-line)]', badge: 'bg-[var(--warn-bg)] text-[var(--warn)]', tag: 'HARDWARE IOT', icon: Cpu }
  };

  const theme = themeConfig[category] || { 
    border: 'border-[var(--fg-1)]/70', 
    badge: 'bg-[var(--fg-1)]/20 text-[var(--fg-1)]', 
    tag: 'MÓDULO', 
    icon: Server 
  };
  const Icon = theme.icon;

  return (
    <div className={`bg-[var(--bg-1)] border-2 ${theme.border} rounded-md p-4  min-w-[270px] max-w-[320px] text-left transition-all hover:scale-[1.02] cursor-pointer`}>
      <Handle type="target" position={Position.Left} className="!bg-[var(--fg-1)] !w-3 !h-3" />
      <Handle type="source" position={Position.Right} className="!bg-[var(--ok)] !w-3 !h-3" />
      <Handle type="target" position={Position.Top} className="!bg-[var(--bg-2)] !w-3 !h-3" />
      <Handle type="source" position={Position.Bottom} className="!bg-[var(--warn)] !w-3 !h-3" />
      
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${theme.badge}`}>
            <Icon size={16} />
          </div>
          <div>
            <span className="text-xs font-mono  font-bold tracking-wider block text-[var(--fg-1)]/50">
              {theme.tag}
            </span>
            <span className="text-xs font-extrabold text-[var(--fg-1)] font-display line-clamp-1">
              {label}
            </span>
          </div>
        </div>
        <div className="w-2 h-2 rounded-full bg-[var(--ok)] "></div>
      </div>

      {/* Description */}
      {description && (
        <p className="text-xs text-[var(--fg-2)] mb-2.5 line-clamp-2 leading-relaxed">
          {description}
        </p>
      )}

      {/* Details Box */}
      <div className="space-y-1 font-mono text-xs text-[var(--fg-2)]">
        {sourceFile && (
          <div className="bg-[var(--bg-2)] px-2 py-1 rounded border border-[var(--line-1)] flex items-center justify-between">
            <span className="text-[var(--fg-2)]">Arquivo:</span>
            <span className="text-[var(--fg-1)] font-bold truncate max-w-[140px]">{sourceFile}</span>
          </div>
        )}
        {exposedEndpoints.length > 0 && (
          <div className="bg-[var(--bg-2)] px-2 py-1 rounded border border-[var(--line-1)] space-y-0.5">
            <span className="text-[var(--fg-2)] block text-xs ">Endpoints Expostos:</span>
            {exposedEndpoints.slice(0, 2).map((ep: any, i: number) => (
              <div key={i} className="text-[var(--ok)] font-bold truncate">
                {ep.method} {ep.path}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface ArchitectureFlowCanvasProps {
  projectTitle?: string;
  projectType?: string;
  nodeData?: any;
  iotProject?: any;
  flowAST?: FlowAST;
  onUpdateFlowAST?: (ast: FlowAST) => void;
  onCompileAndSync?: () => void;
  onOpenSandbox?: () => void;
  onNavigateToSoftware?: () => void;
  onNavigateToMonitor?: () => void;
  onNavigateToHardware?: () => void;
}

export function ArchitectureFlowCanvas({
  projectTitle = 'Sistema Parvus Enterprise',
  projectType = 'SOFTWARE',
  nodeData,
  iotProject,
  flowAST,
  onUpdateFlowAST,
  onCompileAndSync,
  onOpenSandbox,
  onNavigateToSoftware,
  onNavigateToMonitor,
  onNavigateToHardware
}: ArchitectureFlowCanvasProps) {
  const [selectedNode, setSelectedNode] = useState<any | null>(null);
  const [newRouteMethod, setNewRouteMethod] = useState<HttpMethod>('POST');
  const [newRoutePath, setNewRoutePath] = useState('');
  const [newRouteDesc, setNewRouteDesc] = useState('');
  const [compileFeedback, setCompileFeedback] = useState<string | null>(null);

  // Sintetiza topologia viva a partir do projeto atual se AST não fornecido
  const currentAST = useMemo<FlowAST>(() => {
    if (flowAST && flowAST.nodes && flowAST.nodes.length > 0) {
      return flowAST;
    }
    if (nodeData?.flow_ast && nodeData.flow_ast.nodes && nodeData.flow_ast.nodes.length > 0) {
      return nodeData.flow_ast;
    }
    return synthesizeProjectTopology(
      nodeData?.title || projectTitle,
      projectType,
      nodeData?.files
    );
  }, [flowAST, nodeData, projectTitle, projectType]);

  const nodeTypes: NodeTypes = useMemo(() => ({
    dynamicTopologyNode: DynamicTopologyNode,
    frontend_ui: DynamicTopologyNode,
    backend_route: DynamicTopologyNode,
    auth_jwt: DynamicTopologyNode,
    trigger: DynamicTopologyNode,
    webhook_notify: DynamicTopologyNode,
    database: DynamicTopologyNode,
    service_ai: DynamicTopologyNode,
    worker_queue: DynamicTopologyNode,
    cache_redis: DynamicTopologyNode,
    iot_device: DynamicTopologyNode,
    default: DynamicTopologyNode
  }), []);

  // Converte nós do AST para nós do ReactFlow
  const initialNodes: Node[] = useMemo(() => {
    return currentAST.nodes.map(n => ({
      id: n.id,
      type: n.type || 'dynamicTopologyNode',
      position: n.position || { x: 100, y: 150 },
      data: {
        ...n.data,
        label: n.data.label,
        category: n.data.category,
        description: n.data.description,
        sourceFile: n.data.sourceFile || n.data.config?.sourceFile,
        exposedEndpoints: n.data.exposedEndpoints || n.data.config?.exposedEndpoints || [],
        envVars: n.data.envVars || n.data.config?.envVars || []
      }
    }));
  }, [currentAST]);

  const initialEdges: Edge[] = useMemo(() => {
    return currentAST.edges.map(e => ({
      id: e.id,
      source: e.source,
      target: e.target,
      animated: e.animated ?? true,
      style: e.style || { stroke: 'var(--ok)', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--ok)' },
      data: e.data
    }));
  }, [currentAST]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Sincroniza estado de nós caso currentAST mude externamente
  useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  const onNodeClick = useCallback((_: any, node: any) => {
    setSelectedNode(node);
  }, []);

  // Adiciona nova rota ao nó selecionado
  const handleAddRouteToSelectedNode = () => {
    if (!selectedNode || !newRoutePath.trim()) return;

    const currentEps = selectedNode.data?.exposedEndpoints || [];
    const newEp = {
      method: newRouteMethod,
      path: newRoutePath.trim(),
      description: newRouteDesc.trim() || undefined
    };
    const updatedEndpoints = [...currentEps, newEp];

    // Atualiza nó localmente no ReactFlow
    setNodes(prev => prev.map(n => {
      if (n.id === selectedNode.id) {
        return {
          ...n,
          data: {
            ...n.data,
            exposedEndpoints: updatedEndpoints
          }
        };
      }
      return n;
    }));

    // Atualiza nó selecionado na gaveta
    setSelectedNode((prev: any) => ({
      ...prev,
      data: {
        ...prev.data,
        exposedEndpoints: updatedEndpoints
      }
    }));

    // Se callback para AST disponível, notifica
    if (onUpdateFlowAST) {
      const updatedAST: FlowAST = {
        ...currentAST,
        nodes: currentAST.nodes.map(n => {
          if (n.id === selectedNode.id) {
            return {
              ...n,
              data: {
                ...n.data,
                exposedEndpoints: updatedEndpoints,
                config: {
                  ...n.data.config,
                  exposedEndpoints: updatedEndpoints
                }
              }
            };
          }
          return n;
        })
      };
      onUpdateFlowAST(updatedAST);
    }

    setNewRoutePath('');
    setNewRouteDesc('');
  };

  const [showAddBlockDropdown, setShowAddBlockDropdown] = useState(false);

  const handleAddFunctionalBlock = (blockType: 'auth_jwt' | 'database' | 'webhook_notify' | 'cache_redis' | 'worker_queue') => {
    const blockConfigs: Record<string, any> = {
      auth_jwt: {
        id: `block-auth-${Date.now()}`,
        type: 'auth_jwt',
        label: 'Auth JWT Controller',
        description: 'Autenticação e RBAC com tokens JWT e middleware defensivo.',
        category: 'auth_jwt',
        sourceFile: 'server.js',
        exposedEndpoints: [{ method: 'POST', path: '/api/v1/auth/login' }],
        envVars: [{ name: 'JWT_SECRET', value: 'secret_parvus_jwt_token' }]
      },
      database: {
        id: `block-sqlite-${Date.now()}`,
        type: 'database',
        label: 'SQLite Local Store',
        description: 'Armazenamento persistente local com consultas SQL transacionais.',
        category: 'database',
        sourceFile: 'server.js',
        exposedEndpoints: [
          { method: 'GET', path: '/api/v1/records' },
          { method: 'POST', path: '/api/v1/records' }
        ],
        envVars: [{ name: 'DB_FILE', value: './data/database.sqlite' }]
      },
      webhook_notify: {
        id: `block-notify-${Date.now()}`,
        type: 'webhook_notify',
        label: 'Webhook Notifier',
        description: 'Disparo HTTP POST externo para alertas e eventos.',
        category: 'webhook_notify',
        sourceFile: 'server.js',
        exposedEndpoints: [{ method: 'POST', path: '/api/v1/notifications/webhook' }],
        envVars: [{ name: 'WEBHOOK_URL', value: 'https://discord.com/api/webhooks/exemplo' }]
      },
      cache_redis: {
        id: `block-cache-${Date.now()}`,
        type: 'cache_redis',
        label: 'Cache Redis / Memory',
        description: 'Camada de cache em memória para baixa latência.',
        category: 'cache_redis',
        sourceFile: 'server.js',
        exposedEndpoints: [{ method: 'GET', path: '/api/v1/cache/stats' }],
        envVars: [{ name: 'CACHE_TTL_SECONDS', value: '300' }]
      },
      worker_queue: {
        id: `block-worker-${Date.now()}`,
        type: 'worker_queue',
        label: 'Background Worker',
        description: 'Fila de processamento assíncrono para tarefas em segundo plano.',
        category: 'worker_queue',
        sourceFile: 'server.js',
        exposedEndpoints: [
          { method: 'POST', path: '/api/v1/queue/jobs' },
          { method: 'GET', path: '/api/v1/queue/jobs' }
        ],
        envVars: [{ name: 'WORKER_CONCURRENCY', value: '4' }]
      }
    };

    const cfg = blockConfigs[blockType];
    if (!cfg) return;

    const posX = 150 + (nodes.length % 3) * 320;
    const posY = 180 + Math.floor(nodes.length / 3) * 240;

    const newNode: Node = {
      id: cfg.id,
      type: 'dynamicTopologyNode',
      position: { x: posX, y: posY },
      data: {
        label: cfg.label,
        category: cfg.category,
        description: cfg.description,
        sourceFile: cfg.sourceFile,
        exposedEndpoints: cfg.exposedEndpoints,
        envVars: cfg.envVars,
        config: {
          sourceFile: cfg.sourceFile,
          moduleName: cfg.label,
          exposedEndpoints: cfg.exposedEndpoints,
          envVars: cfg.envVars
        }
      }
    };

    const updatedNodes = [...nodes, newNode];
    setNodes(updatedNodes);

    if (onUpdateFlowAST) {
      const updatedAST: FlowAST = {
        ...currentAST,
        nodes: updatedNodes.map(n => ({
          id: n.id,
          type: n.data?.category || 'backend_route',
          position: n.position,
          data: n.data
        }))
      };
      onUpdateFlowAST(updatedAST);
    }

    setShowAddBlockDropdown(false);
  };

  const handleCompileClick = () => {
    if (onCompileAndSync) {
      onCompileAndSync();
    }
    setCompileFeedback(`Topologia compilada com sucesso: ${nodes.length} nós sincronizados!`);
    setTimeout(() => setCompileFeedback(null), 3000);
  };

  return (
    <div className="w-full h-full relative bg-[var(--code-bg)] flex overflow-hidden">
      {/* Toast de Compilação */}
      {compileFeedback && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 flex items-center space-x-2 px-4 py-2 rounded-xl bg-[var(--ok)]/20 border border-[var(--ok)]/40 text-[var(--ok)] text-xs font-semibold shadow-2xl backdrop-blur-xl animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4" />
          <span>{compileFeedback}</span>
        </div>
      )}

      {/* Canvas */}
      <div className="flex-1 w-full h-full relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          onNodeClick={onNodeClick}
          fitView
          className="bg-[var(--code-bg)]"
        >
          <Background color="#161b26" gap={20} size={1.5} />
          <Controls className="!bg-[var(--bg-2)] !border-[var(--line-1)] !fill-white" />
          <MiniMap 
            nodeColor={(n) => {
              const cat = n.data?.category || n.type;
              if (cat === 'frontend_ui') return 'var(--fg-2)';
              if (cat === 'backend_route' || cat === 'auth_jwt') return 'var(--info)';
              if (cat === 'trigger' || cat === 'webhook_notify') return 'var(--ok)';
              if (cat === 'database') return 'var(--fg-3)';
              if (cat === 'service_ai' || cat === 'cache_redis') return 'var(--warn)';
              if (cat === 'iot_device') return 'var(--warn)';
              return 'var(--fg-1)';
            }}
            className="!bg-[var(--bg-1)] !border-[var(--line-1)] rounded-xl overflow-hidden" 
          />
        </ReactFlow>

        {/* Barra Flutuante de Topologia e Ações */}
        <div className="absolute top-2 sm:top-4 left-2 sm:left-4 right-2 sm:right-4 flex items-center justify-between pointer-events-none gap-2">
          <div className="bg-[var(--overlay)] backdrop-blur-md border border-[var(--line-1)] px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-xl font-mono text-xs sm:text-[11px] text-[var(--fg-2)] flex items-center gap-1.5 sm:gap-2.5 pointer-events-auto shadow-xl max-w-[55%] sm:max-w-none">
            <div className="w-2 h-2 rounded-full bg-[var(--ok)] animate-pulse shrink-0"></div>
            <span className="font-bold text-[var(--fg-1)]  tracking-wider truncate">{currentAST.name}</span>
            <span className="text-[var(--fg-1)]/40 hidden sm:inline">•</span>
            <span className="text-[var(--fg-1)] font-bold shrink-0">{nodes.length} nós</span>
            <span className="text-[var(--fg-1)]/40 hidden md:inline">•</span>
            <span className="text-[var(--fg-1)]/60 hidden md:inline">Topologia v2.0</span>
          </div>

          <div className="pointer-events-auto flex items-center space-x-2">
            {/* Dropdown Adicionar Bloco Funcional */}
            <div className="relative">
              <button
                onClick={() => setShowAddBlockDropdown(prev => !prev)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-3)] hover:bg-[var(--line-2)] text-[var(--fg-1)] font-bold text-xs  tracking-wider transition-all cursor-pointer border border-[var(--line-1)] shadow-lg"
              >
                <Plus size={14} className="text-[var(--ok)]" />
                <span className="hidden sm:inline">+ Bloco Funcional</span>
                <span className="sm:hidden">+ Bloco</span>
                <ChevronDown size={12} className="text-[var(--fg-1)]/60" />
              </button>

              {showAddBlockDropdown && (
                <div className="absolute top-full mt-2 right-0 w-64 bg-[var(--bg-1)]/98 backdrop-blur-xl border border-[var(--line-2)] rounded-xl p-1.5 shadow-2xl z-50 animate-in fade-in space-y-1">
                  <button
                    onClick={() => handleAddFunctionalBlock('auth_jwt')}
                    className="w-full text-left p-2 rounded-lg hover:bg-[var(--bg-2)] transition-colors flex items-center space-x-2.5 text-xs text-[var(--fg-1)] cursor-pointer"
                  >
                    <div className="p-1 rounded bg-[var(--info-bg)] text-[var(--info)]">
                      <Shield size={14} />
                    </div>
                    <div>
                      <span className="font-bold block text-[var(--info)]">Autenticação JWT</span>
                      <span className="text-xs text-[var(--fg-1)]/50 block">Login, registro e proteção de rotas</span>
                    </div>
                  </button>
                  <button
                    onClick={() => handleAddFunctionalBlock('database')}
                    className="w-full text-left p-2 rounded-lg hover:bg-[var(--bg-2)] transition-colors flex items-center space-x-2.5 text-xs text-[var(--fg-1)] cursor-pointer"
                  >
                    <div className="p-1 rounded bg-[var(--bg-2)] text-[var(--fg-2)]">
                      <Database size={14} />
                    </div>
                    <div>
                      <span className="font-bold block text-[var(--fg-2)]">Banco SQLite Local</span>
                      <span className="text-xs text-[var(--fg-1)]/50 block">Persistência atômica em disco</span>
                    </div>
                  </button>
                  <button
                    onClick={() => handleAddFunctionalBlock('webhook_notify')}
                    className="w-full text-left p-2 rounded-lg hover:bg-[var(--bg-2)] transition-colors flex items-center space-x-2.5 text-xs text-[var(--fg-1)] cursor-pointer"
                  >
                    <div className="p-1 rounded bg-[var(--ok)]/20 text-[var(--ok)]">
                      <Zap size={14} />
                    </div>
                    <div>
                      <span className="font-bold block text-[var(--ok)]">Webhook Notifier</span>
                      <span className="text-xs text-[var(--fg-1)]/50 block">Disparador de alertas externos</span>
                    </div>
                  </button>
                  <button
                    onClick={() => handleAddFunctionalBlock('cache_redis')}
                    className="w-full text-left p-2 rounded-lg hover:bg-[var(--bg-2)] transition-colors flex items-center space-x-2.5 text-xs text-[var(--fg-1)] cursor-pointer"
                  >
                    <div className="p-1 rounded bg-[var(--warn-bg)] text-[var(--warn)]">
                      <Layers size={14} />
                    </div>
                    <div>
                      <span className="font-bold block text-[var(--warn)]">Cache Redis / Memória</span>
                      <span className="text-xs text-[var(--fg-1)]/50 block">Cache de alta velocidade com TTL</span>
                    </div>
                  </button>
                  <button
                    onClick={() => handleAddFunctionalBlock('worker_queue')}
                    className="w-full text-left p-2 rounded-lg hover:bg-[var(--bg-2)] transition-colors flex items-center space-x-2.5 text-xs text-[var(--fg-1)] cursor-pointer"
                  >
                    <div className="p-1 rounded bg-[var(--info-bg)] text-[var(--info)]">
                      <Server size={14} />
                    </div>
                    <div>
                      <span className="font-bold block text-[var(--info)]">Background Worker</span>
                      <span className="text-xs text-[var(--fg-1)]/50 block">Fila de processamento assíncrono</span>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={handleCompileClick}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[var(--ok)] to-[var(--fg-1)] text-black font-extrabold text-xs  tracking-wider  hover:opacity-95 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Compilar Código</span>
            </button>
          </div>
        </div>
      </div>

      {/* Drawer Lateral Direito com Propriedades do Nó Selecionado */}
      {selectedNode && (
        <aside className="fixed md:relative inset-y-0 right-0 w-full sm:w-80 md:w-96 max-w-full h-full h-[100dvh] md:h-full bg-[var(--bg-1)]/98 backdrop-blur-2xl border-l border-[var(--line-1)] p-4 sm:p-5 flex flex-col justify-between shrink-0 animate-in slide-in-from-right duration-200 z-50 md:z-10 overflow-y-auto shadow-2xl">
          <div className="space-y-4">
            {/* Header da Gaveta */}
            <div className="flex items-center justify-between border-b border-[var(--line-1)] pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-[var(--ok)]  tracking-wider block">
                  Propriedades do Nó
                </span>
                <span className="text-xs font-mono text-[var(--fg-1)]/40">
                  ID: {selectedNode.id}
                </span>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-[var(--fg-2)] hover:text-[var(--fg-1)] p-1 rounded hover:bg-[var(--bg-2)] transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Identificação */}
            <div>
              <h3 className="text-[var(--fg-1)] font-extrabold text-base font-display">
                {selectedNode.data?.label || selectedNode.data?.title || 'Componente'}
              </h3>
              <p className="text-xs text-[var(--fg-2)] mt-1 leading-relaxed">
                {selectedNode.data?.description || 'Nó arquitetural integrado ao pipeline de execução.'}
              </p>
            </div>

            {/* Arquivo Fonte */}
            {selectedNode.data?.sourceFile && (
              <div className="bg-[var(--bg-2)] p-3 rounded-xl border border-[var(--line-1)] space-y-1 font-mono text-xs">
                <span className="text-[var(--fg-2)] block text-xs  font-bold flex items-center space-x-1">
                  <FileCode size={12} className="text-[var(--info)]" />
                  <span>Arquivo Fonte Vinculado:</span>
                </span>
                <span className="text-[var(--fg-1)] font-bold block">
                  {selectedNode.data.sourceFile}
                </span>
              </div>
            )}

            {/* Endpoints Expostos */}
            <div className="bg-[var(--bg-2)] p-3 rounded-xl border border-[var(--line-1)] space-y-2 font-mono text-xs">
              <span className="text-[var(--fg-2)] block text-xs  font-bold flex items-center space-x-1">
                <Globe size={12} className="text-[var(--ok)]" />
                <span>Endpoints Expostos ({selectedNode.data?.exposedEndpoints?.length || 0}):</span>
              </span>

              {selectedNode.data?.exposedEndpoints && selectedNode.data.exposedEndpoints.length > 0 ? (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {selectedNode.data.exposedEndpoints.map((ep: any, idx: number) => (
                    <div key={idx} className="bg-[var(--bg-2)] px-2 py-1.5 rounded border border-[var(--line-1)] flex items-center justify-between text-[11px]">
                      <div className="flex items-center space-x-2 truncate">
                        <span className={`px-1 py-0.2 rounded text-xs font-bold ${
                          ep.method === 'GET' ? 'bg-[var(--ok)]/20 text-[var(--ok)]' :
                          ep.method === 'POST' ? 'bg-[var(--fg-1)]/20 text-[var(--fg-1)]' :
                          ep.method === 'DELETE' ? 'bg-[#ef4444]/20 text-[var(--err)]' :
                          'bg-[var(--warn-bg)] text-[var(--warn)]'
                        }`}>
                          {ep.method}
                        </span>
                        <span className="text-[var(--fg-1)] truncate">{ep.path}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[var(--fg-1)]/40 italic">Sem endpoints REST expostos.</p>
              )}

              {/* Formulário: Adicionar Rota / Nova Função */}
              <div className="pt-2 border-t border-[var(--line-1)] space-y-2">
                <span className="text-xs font-bold text-[var(--fg-1)]/70  block">
                  Adicionar Rota / Nova Função:
                </span>
                <div className="grid grid-cols-3 gap-1">
                  <select
                    value={newRouteMethod}
                    onChange={e => setNewRouteMethod(e.target.value as HttpMethod)}
                    className="col-span-1 bg-[var(--bg-2)] border border-[var(--line-1)] rounded px-1.5 py-1 text-xs text-[var(--fg-1)] font-mono"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                    <option value="PATCH">PATCH</option>
                  </select>
                  <input
                    type="text"
                    value={newRoutePath}
                    placeholder="/api/media/custom"
                    onChange={e => setNewRoutePath(e.target.value)}
                    className="col-span-2 bg-[var(--bg-2)] border border-[var(--line-1)] rounded px-2 py-1 text-xs text-[var(--fg-1)] font-mono"
                  />
                </div>
                <input
                  type="text"
                  value={newRouteDesc}
                  placeholder="Descrição da rota"
                  onChange={e => setNewRouteDesc(e.target.value)}
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded px-2 py-1 text-xs text-[var(--fg-1)]"
                />
                <button
                  onClick={handleAddRouteToSelectedNode}
                  className="w-full py-1.5 rounded-lg bg-[var(--ok)]/15 hover:bg-[var(--ok)]/25 text-[var(--ok)] border border-[var(--ok)]/30 font-bold text-xs  tracking-wider flex items-center justify-center space-x-1 transition-all cursor-pointer"
                >
                  <Plus size={12} />
                  <span>Adicionar Rota ao Nó</span>
                </button>
              </div>
            </div>

            {/* Variáveis de Ambiente */}
            {selectedNode.data?.envVars && selectedNode.data.envVars.length > 0 && (
              <div className="bg-[var(--bg-2)] p-3 rounded-xl border border-[var(--line-1)] space-y-1.5 font-mono text-xs">
                <span className="text-[var(--fg-2)] block text-xs  font-bold flex items-center space-x-1">
                  <Key size={12} className="text-[var(--warn)]" />
                  <span>Variáveis de Ambiente:</span>
                </span>
                <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                  {selectedNode.data.envVars.map((env: any, idx: number) => (
                    <div key={idx} className="bg-[var(--bg-2)] px-2 py-1 rounded border border-[var(--line-1)] text-xs flex items-center justify-between">
                      <span className="text-[var(--warn)] font-bold">{env.name}</span>
                      <span className="text-[var(--fg-1)]/60 text-xs truncate max-w-[120px]">{env.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ações Rápidas de Navegação */}
            <div className="space-y-2 pt-2 border-t border-[var(--line-1)]">
              {onOpenSandbox && (
                <button
                  onClick={onOpenSandbox}
                  className="w-full py-2 px-3 bg-[var(--ok)]/15 hover:bg-[var(--ok)]/25 text-[var(--ok)] border border-[var(--ok)]/40 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Code2 size={14} /> Executar no Sandbox Virtual
                </button>
              )}
            </div>
          </div>

          <button
            onClick={() => setSelectedNode(null)}
            className="w-full mt-4 py-2 bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-2)] text-xs font-bold font-mono rounded-xl transition-colors  tracking-wider cursor-pointer"
          >
            Fechar Inspecionador
          </button>
        </aside>
      )}
    </div>
  );
}
