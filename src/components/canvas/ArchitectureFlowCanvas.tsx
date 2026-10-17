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
    frontend_ui: { border: 'border-pink-500/70', badge: 'bg-pink-500/20 text-pink-400', tag: 'UI / FRONTEND', icon: Globe },
    backend_route: { border: 'border-[#00d4ff]/70', badge: 'bg-[#00d4ff]/20 text-[#00d4ff]', tag: 'API ROUTE', icon: Server },
    auth_jwt: { border: 'border-[#38bdf8]/70', badge: 'bg-[#38bdf8]/20 text-[#38bdf8]', tag: 'AUTH JWT', icon: Shield },
    trigger: { border: 'border-[#00ff88]/70', badge: 'bg-[#00ff88]/20 text-[#00ff88]', tag: 'TRIGGER / EXTRACTION', icon: Zap },
    webhook_notify: { border: 'border-[#00ff88]/70', badge: 'bg-[#00ff88]/20 text-[#00ff88]', tag: 'WEBHOOK NOTIFY', icon: Zap },
    database: { border: 'border-purple-500/70', badge: 'bg-purple-500/20 text-purple-300', tag: 'PERSISTENCE', icon: Database },
    service_ai: { border: 'border-amber-500/70', badge: 'bg-amber-500/20 text-amber-300', tag: 'DIAGNOSTICS & IA', icon: Sparkles },
    worker_queue: { border: 'border-pink-500/70', badge: 'bg-pink-500/20 text-pink-300', tag: 'WORKER QUEUE', icon: Server },
    cache_redis: { border: 'border-amber-500/70', badge: 'bg-amber-500/20 text-amber-300', tag: 'CACHE MEMORY', icon: Layers },
    iot_device: { border: 'border-[#ff6600]/70', badge: 'bg-[#ff6600]/20 text-[#ff6600]', tag: 'HARDWARE IOT', icon: Cpu }
  };

  const theme = themeConfig[category] || { 
    border: 'border-[#00d4ff]/70', 
    badge: 'bg-[#00d4ff]/20 text-[#00d4ff]', 
    tag: 'MÓDULO', 
    icon: Server 
  };
  const Icon = theme.icon;

  return (
    <div className={`bg-[#0c0e17] border-2 ${theme.border} rounded-2xl p-4 shadow-[0_0_25px_rgba(0,0,0,0.6)] min-w-[270px] max-w-[320px] text-left transition-all hover:scale-[1.02] cursor-pointer`}>
      <Handle type="target" position={Position.Left} className="!bg-[#00d4ff] !w-3 !h-3" />
      <Handle type="source" position={Position.Right} className="!bg-[#00ff88] !w-3 !h-3" />
      <Handle type="target" position={Position.Top} className="!bg-purple-500 !w-3 !h-3" />
      <Handle type="source" position={Position.Bottom} className="!bg-[#fbbf24] !w-3 !h-3" />
      
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${theme.badge}`}>
            <Icon size={16} />
          </div>
          <div>
            <span className="text-[9px] font-mono uppercase font-bold tracking-wider block text-white/50">
              {theme.tag}
            </span>
            <span className="text-xs font-extrabold text-white font-display line-clamp-1">
              {label}
            </span>
          </div>
        </div>
        <div className="w-2 h-2 rounded-full bg-[#00ff88] shadow-[0_0_8px_#00ff88]"></div>
      </div>

      {/* Description */}
      {description && (
        <p className="text-[10px] text-gray-400 mb-2.5 line-clamp-2 leading-relaxed">
          {description}
        </p>
      )}

      {/* Details Box */}
      <div className="space-y-1 font-mono text-[9px] text-gray-300">
        {sourceFile && (
          <div className="bg-black/40 px-2 py-1 rounded border border-white/5 flex items-center justify-between">
            <span className="text-gray-400">Arquivo:</span>
            <span className="text-cyan-300 font-bold truncate max-w-[140px]">{sourceFile}</span>
          </div>
        )}
        {exposedEndpoints.length > 0 && (
          <div className="bg-black/40 px-2 py-1 rounded border border-white/5 space-y-0.5">
            <span className="text-gray-400 block text-[8px] uppercase">Endpoints Expostos:</span>
            {exposedEndpoints.slice(0, 2).map((ep: any, i: number) => (
              <div key={i} className="text-[#00ff88] font-bold truncate">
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
      style: e.style || { stroke: '#00ff88', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#00ff88' },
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
    <div className="w-full h-full relative bg-[#07080c] flex overflow-hidden">
      {/* Toast de Compilação */}
      {compileFeedback && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#00ff88]/20 border border-[#00ff88]/40 text-[#00ff88] text-xs font-semibold shadow-2xl backdrop-blur-xl animate-in fade-in duration-200">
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
          className="bg-[#07080c]"
        >
          <Background color="#161b26" gap={20} size={1.5} />
          <Controls className="!bg-[#0f111a] !border-white/10 !fill-white" />
          <MiniMap 
            nodeColor={(n) => {
              const cat = n.data?.category || n.type;
              if (cat === 'frontend_ui') return '#ec4899';
              if (cat === 'backend_route' || cat === 'auth_jwt') return '#00d4ff';
              if (cat === 'trigger' || cat === 'webhook_notify') return '#00ff88';
              if (cat === 'database') return '#a855f7';
              if (cat === 'service_ai' || cat === 'cache_redis') return '#f59e0b';
              if (cat === 'iot_device') return '#ff6600';
              return '#00d4ff';
            }}
            className="!bg-[#0c0e17] !border-white/10 rounded-xl overflow-hidden" 
          />
        </ReactFlow>

        {/* Barra Flutuante de Topologia e Ações */}
        <div className="absolute top-2 sm:top-4 left-2 sm:left-4 right-2 sm:right-4 flex items-center justify-between pointer-events-none gap-2">
          <div className="bg-black/80 backdrop-blur-md border border-white/10 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-xl font-mono text-[10px] sm:text-[11px] text-gray-300 flex items-center gap-1.5 sm:gap-2.5 pointer-events-auto shadow-xl max-w-[55%] sm:max-w-none">
            <div className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse shrink-0"></div>
            <span className="font-bold text-white uppercase tracking-wider truncate">{currentAST.name}</span>
            <span className="text-white/40 hidden sm:inline">•</span>
            <span className="text-[#00d4ff] font-bold shrink-0">{nodes.length} nós</span>
            <span className="text-white/40 hidden md:inline">•</span>
            <span className="text-white/60 hidden md:inline">Topologia v2.0</span>
          </div>

          <div className="pointer-events-auto flex items-center space-x-2">
            {/* Dropdown Adicionar Bloco Funcional */}
            <div className="relative">
              <button
                onClick={() => setShowAddBlockDropdown(prev => !prev)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer border border-white/10 shadow-lg"
              >
                <Plus size={14} className="text-[#00ff88]" />
                <span className="hidden sm:inline">+ Bloco Funcional</span>
                <span className="sm:hidden">+ Bloco</span>
                <ChevronDown size={12} className="text-white/60" />
              </button>

              {showAddBlockDropdown && (
                <div className="absolute top-full mt-2 right-0 w-64 bg-[#0b0c14]/98 backdrop-blur-xl border border-white/15 rounded-xl p-1.5 shadow-2xl z-50 animate-in fade-in space-y-1">
                  <button
                    onClick={() => handleAddFunctionalBlock('auth_jwt')}
                    className="w-full text-left p-2 rounded-lg hover:bg-white/5 transition-colors flex items-center space-x-2.5 text-xs text-white cursor-pointer"
                  >
                    <div className="p-1 rounded bg-[#38bdf8]/20 text-[#38bdf8]">
                      <Shield size={14} />
                    </div>
                    <div>
                      <span className="font-bold block text-[#38bdf8]">Autenticação JWT</span>
                      <span className="text-[10px] text-white/50 block">Login, registro e proteção de rotas</span>
                    </div>
                  </button>
                  <button
                    onClick={() => handleAddFunctionalBlock('database')}
                    className="w-full text-left p-2 rounded-lg hover:bg-white/5 transition-colors flex items-center space-x-2.5 text-xs text-white cursor-pointer"
                  >
                    <div className="p-1 rounded bg-purple-500/20 text-purple-400">
                      <Database size={14} />
                    </div>
                    <div>
                      <span className="font-bold block text-purple-300">Banco SQLite Local</span>
                      <span className="text-[10px] text-white/50 block">Persistência atômica em disco</span>
                    </div>
                  </button>
                  <button
                    onClick={() => handleAddFunctionalBlock('webhook_notify')}
                    className="w-full text-left p-2 rounded-lg hover:bg-white/5 transition-colors flex items-center space-x-2.5 text-xs text-white cursor-pointer"
                  >
                    <div className="p-1 rounded bg-[#00ff88]/20 text-[#00ff88]">
                      <Zap size={14} />
                    </div>
                    <div>
                      <span className="font-bold block text-[#00ff88]">Webhook Notifier</span>
                      <span className="text-[10px] text-white/50 block">Disparador de alertas externos</span>
                    </div>
                  </button>
                  <button
                    onClick={() => handleAddFunctionalBlock('cache_redis')}
                    className="w-full text-left p-2 rounded-lg hover:bg-white/5 transition-colors flex items-center space-x-2.5 text-xs text-white cursor-pointer"
                  >
                    <div className="p-1 rounded bg-amber-500/20 text-amber-400">
                      <Layers size={14} />
                    </div>
                    <div>
                      <span className="font-bold block text-amber-300">Cache Redis / Memória</span>
                      <span className="text-[10px] text-white/50 block">Cache de alta velocidade com TTL</span>
                    </div>
                  </button>
                  <button
                    onClick={() => handleAddFunctionalBlock('worker_queue')}
                    className="w-full text-left p-2 rounded-lg hover:bg-white/5 transition-colors flex items-center space-x-2.5 text-xs text-white cursor-pointer"
                  >
                    <div className="p-1 rounded bg-pink-500/20 text-pink-400">
                      <Server size={14} />
                    </div>
                    <div>
                      <span className="font-bold block text-pink-300">Background Worker</span>
                      <span className="text-[10px] text-white/50 block">Fila de processamento assíncrono</span>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={handleCompileClick}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#00ff88] to-[#00d4ff] text-black font-extrabold text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(0,255,136,0.3)] hover:opacity-95 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Compilar Código</span>
            </button>
          </div>
        </div>
      </div>

      {/* Drawer Lateral Direito com Propriedades do Nó Selecionado */}
      {selectedNode && (
        <aside className="fixed md:relative inset-y-0 right-0 w-full sm:w-80 md:w-96 max-w-full h-full h-[100dvh] md:h-full bg-[#0b0c14]/98 backdrop-blur-2xl border-l border-white/10 p-4 sm:p-5 flex flex-col justify-between shrink-0 animate-in slide-in-from-right duration-200 z-50 md:z-10 overflow-y-auto shadow-2xl">
          <div className="space-y-4">
            {/* Header da Gaveta */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#00ff88] uppercase tracking-wider block">
                  Propriedades do Nó
                </span>
                <span className="text-xs font-mono text-white/40">
                  ID: {selectedNode.id}
                </span>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-gray-400 hover:text-white p-1 rounded hover:bg-white/5 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Identificação */}
            <div>
              <h3 className="text-white font-extrabold text-base font-display">
                {selectedNode.data?.label || selectedNode.data?.title || 'Componente'}
              </h3>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                {selectedNode.data?.description || 'Nó arquitetural integrado ao pipeline de execução.'}
              </p>
            </div>

            {/* Arquivo Fonte */}
            {selectedNode.data?.sourceFile && (
              <div className="bg-[#121420] p-3 rounded-xl border border-white/5 space-y-1 font-mono text-xs">
                <span className="text-gray-400 block text-[10px] uppercase font-bold flex items-center space-x-1">
                  <FileCode size={12} className="text-[#38bdf8]" />
                  <span>Arquivo Fonte Vinculado:</span>
                </span>
                <span className="text-cyan-300 font-bold block">
                  {selectedNode.data.sourceFile}
                </span>
              </div>
            )}

            {/* Endpoints Expostos */}
            <div className="bg-[#121420] p-3 rounded-xl border border-white/5 space-y-2 font-mono text-xs">
              <span className="text-gray-400 block text-[10px] uppercase font-bold flex items-center space-x-1">
                <Globe size={12} className="text-[#00ff88]" />
                <span>Endpoints Expostos ({selectedNode.data?.exposedEndpoints?.length || 0}):</span>
              </span>

              {selectedNode.data?.exposedEndpoints && selectedNode.data.exposedEndpoints.length > 0 ? (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {selectedNode.data.exposedEndpoints.map((ep: any, idx: number) => (
                    <div key={idx} className="bg-black/40 px-2 py-1.5 rounded border border-white/5 flex items-center justify-between text-[11px]">
                      <div className="flex items-center space-x-2 truncate">
                        <span className={`px-1 py-0.2 rounded text-[9px] font-bold ${
                          ep.method === 'GET' ? 'bg-[#00ff88]/20 text-[#00ff88]' :
                          ep.method === 'POST' ? 'bg-[#00d4ff]/20 text-[#00d4ff]' :
                          ep.method === 'DELETE' ? 'bg-[#ef4444]/20 text-[#f87171]' :
                          'bg-[#fbbf24]/20 text-[#fbbf24]'
                        }`}>
                          {ep.method}
                        </span>
                        <span className="text-white truncate">{ep.path}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] text-white/40 italic">Sem endpoints REST expostos.</p>
              )}

              {/* Formulário: Adicionar Rota / Nova Função */}
              <div className="pt-2 border-t border-white/10 space-y-2">
                <span className="text-[9px] font-bold text-white/70 uppercase block">
                  Adicionar Rota / Nova Função:
                </span>
                <div className="grid grid-cols-3 gap-1">
                  <select
                    value={newRouteMethod}
                    onChange={e => setNewRouteMethod(e.target.value as HttpMethod)}
                    className="col-span-1 bg-black/50 border border-white/10 rounded px-1.5 py-1 text-[10px] text-white font-mono"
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
                    className="col-span-2 bg-black/50 border border-white/10 rounded px-2 py-1 text-[10px] text-white font-mono"
                  />
                </div>
                <input
                  type="text"
                  value={newRouteDesc}
                  placeholder="Descrição da rota"
                  onChange={e => setNewRouteDesc(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded px-2 py-1 text-[10px] text-white"
                />
                <button
                  onClick={handleAddRouteToSelectedNode}
                  className="w-full py-1.5 rounded-lg bg-[#00ff88]/15 hover:bg-[#00ff88]/25 text-[#00ff88] border border-[#00ff88]/30 font-bold text-[9px] uppercase tracking-wider flex items-center justify-center space-x-1 transition-all cursor-pointer"
                >
                  <Plus size={12} />
                  <span>Adicionar Rota ao Nó</span>
                </button>
              </div>
            </div>

            {/* Variáveis de Ambiente */}
            {selectedNode.data?.envVars && selectedNode.data.envVars.length > 0 && (
              <div className="bg-[#121420] p-3 rounded-xl border border-white/5 space-y-1.5 font-mono text-xs">
                <span className="text-gray-400 block text-[10px] uppercase font-bold flex items-center space-x-1">
                  <Key size={12} className="text-[#fbbf24]" />
                  <span>Variáveis de Ambiente:</span>
                </span>
                <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                  {selectedNode.data.envVars.map((env: any, idx: number) => (
                    <div key={idx} className="bg-black/40 px-2 py-1 rounded border border-white/5 text-[10px] flex items-center justify-between">
                      <span className="text-[#fbbf24] font-bold">{env.name}</span>
                      <span className="text-white/60 text-[9px] truncate max-w-[120px]">{env.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ações Rápidas de Navegação */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              {onOpenSandbox && (
                <button
                  onClick={onOpenSandbox}
                  className="w-full py-2 px-3 bg-[#00ff88]/15 hover:bg-[#00ff88]/25 text-[#00ff88] border border-[#00ff88]/40 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Code2 size={14} /> Executar no Sandbox Virtual
                </button>
              )}
            </div>
          </div>

          <button
            onClick={() => setSelectedNode(null)}
            className="w-full mt-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold font-mono rounded-xl transition-colors uppercase tracking-wider cursor-pointer"
          >
            Fechar Inspecionador
          </button>
        </aside>
      )}
    </div>
  );
}
