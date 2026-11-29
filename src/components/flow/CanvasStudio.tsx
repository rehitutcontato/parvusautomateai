/**
 * @file CanvasStudio.tsx
 * @description Ambiente interativo de edição arquitetural viva com ReactFlow (Canvas Studio).
 * Suporta Drag and Drop da paleta, conexões tipadas, inspector lateral,
 * sincronização bidirecional com a IA e compilação para código de produção.
 */

import React, { useRef, useCallback, useMemo, useState } from 'react';
import ReactFlow, { 
  ReactFlowProvider, 
  Controls, 
  Background, 
  MiniMap, 
  ReactFlowInstance,
  NodeTypes
} from 'reactflow';
import 'reactflow/dist/style.css';

import { CustomNode } from './nodes/CustomNode';
import { NodePalette } from './NodePalette';
import { InspectorDrawer } from './InspectorDrawer';
import { 
  FlowAST, 
  FlowCompilationResult, 
  NodeType, 
  FlowNodeData, 
  WorkspaceMode 
} from '../../lib/flow/types';
import { useFlowStore } from '../../lib/flow/useFlowStore';
import { 
  Sparkles, 
  Play, 
  Download, 
  Upload, 
  Trash2, 
  Layers, 
  CheckCircle2, 
  Check, 
  Network, 
  SlidersHorizontal,
  RefreshCw,
  Box,
  FileCode
} from 'lucide-react';

interface CanvasStudioProps {
  initialAST?: FlowAST;
  activeMode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
  onCompileAndSync?: (compiled: FlowCompilationResult) => void;
  onASTChange?: (ast: FlowAST) => void;
  onRequestAiRegeneration?: () => void;
  projectName?: string;
}

const nodeTypes: NodeTypes = {
  trigger: CustomNode,
  webhook_notify: CustomNode,
  backend_route: CustomNode,
  auth_jwt: CustomNode,
  cache_redis: CustomNode,
  worker_queue: CustomNode,
  database: CustomNode,
  service_ai: CustomNode,
  iot_device: CustomNode,
  frontend_ui: CustomNode,
  default: CustomNode
};

export const CanvasStudioInner: React.FC<CanvasStudioProps> = ({
  initialAST,
  activeMode,
  onModeChange,
  onCompileAndSync,
  onASTChange,
  onRequestAiRegeneration,
  projectName = 'Parvus InTelligence Studio'
}) => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [syncToast, setSyncToast] = useState<string | null>(null);
  const [showAstJsonModal, setShowAstJsonModal] = useState<boolean>(false);

  const {
    nodes,
    edges,
    selectedNode,
    inspectorOpen,
    isCompiling,
    onNodesChange,
    onEdgesChange,
    onConnect,
    selectNode,
    closeInspector,
    addNode,
    updateNodeData,
    updateNodeConfig,
    removeNode,
    duplicateNode,
    applyAutoLayout,
    exportAST,
    loadAST,
    compile,
    clearCanvas
  } = useFlowStore(initialAST, onASTChange);

  // Drag and Drop da Paleta para o Canvas
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!reactFlowWrapper.current || !reactFlowInstance) return;

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const type = event.dataTransfer.getData('application/reactflow-type') as NodeType;
      const dataStr = event.dataTransfer.getData('application/reactflow-data');

      if (!type) return;

      let initialData: Partial<FlowNodeData> | undefined = undefined;
      try {
        if (dataStr) initialData = JSON.parse(dataStr);
      } catch (err) {
        console.warn('Falha ao decodificar dados do nó solto:', err);
      }

      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top
      });

      addNode(type, position, initialData);
    },
    [reactFlowInstance, addNode]
  );

  // Manipulador de Compilação e Sincronização com o Workspace
  const handleCompileAndSync = useCallback(() => {
    const compiled = compile();
    if (onCompileAndSync) {
      onCompileAndSync(compiled);
    }
    const nodesCount = compiled.ast.nodes.length;
    setSyncToast(`Arquitetura re-compilada com sucesso: ${nodesCount} módulos integrados ao código-fonte`);
    setTimeout(() => setSyncToast(null), 3500);
  }, [compile, onCompileAndSync]);

  // Exportar AST em arquivo .json
  const handleExportJson = useCallback(() => {
    const ast = exportAST();
    const blob = new Blob([JSON.stringify(ast, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `parvus-flow-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [exportAST]);

  // Importar AST de arquivo .json
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleImportJson = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      try {
        const parsed = JSON.parse(event.target?.result as string) as FlowAST;
        loadAST(parsed);
        setSyncToast('Arquivo FlowAST carregado no Canvas com sucesso!');
        setTimeout(() => setSyncToast(null), 3000);
      } catch (err) {
        alert('Erro ao carregar o arquivo JSON do FlowAST.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }, [loadAST]);

  return (
    <div className="relative w-full h-full flex-1 min-h-0 min-h-[380px] md:min-h-[550px] flex flex-col bg-[var(--code-bg)] border border-[var(--line-1)] rounded-md overflow-hidden shadow-2xl">
      {/* Toast de Notificação */}
      {syncToast && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 flex items-center space-x-2 px-4 py-2 rounded-xl bg-[var(--ok)]/20 border border-[var(--ok)]/40 text-[var(--ok)] text-xs font-semibold shadow-2xl backdrop-blur-xl animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4" />
          <span>{syncToast}</span>
        </div>
      )}

      {/* Toolbar Superior do Studio */}
      <header className="h-14 px-3 sm:px-4 bg-[var(--code-bg)]/90 backdrop-blur-xl border-b border-[var(--line-1)] flex items-center justify-between z-30 shrink-0 gap-2 overflow-x-auto no-scrollbar">
        {/* Esquerda: Seletor Dual Mode & Título */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Network className="w-5 h-5 text-[var(--ok)]" />
            <div>
              <h2 className="text-xs font-extrabold text-[var(--fg-1)] tracking-wider  flex items-center space-x-1.5">
                <span>CANVAS STUDIO</span>
                <span className="text-xs px-1.5 py-0.2 rounded bg-[var(--ok)]/15 text-[var(--ok)] border border-[var(--ok)]/30 font-mono">
                  v2.0
                </span>
              </h2>
              <span className="text-xs text-[var(--fg-1)]/40 block">
                {nodes.length} nós • {edges.length} conexões ativas
              </span>
            </div>
          </div>

          {/* Seletor Dual Mode */}
          <div className="flex items-center p-0.5 rounded-lg bg-white/[0.04] border border-[var(--line-1)]">
            <button
              onClick={() => onModeChange('express')}
              className={`px-3 py-1 rounded-md text-xs font-bold tracking-wider  transition-all ${
                activeMode === 'express'
                  ? 'bg-white/15 text-[var(--fg-1)] shadow-sm'
                  : 'text-[var(--fg-1)]/40 hover:text-[var(--fg-1)]'
              }`}
            >
              Modo Express
            </button>
            <button
              onClick={() => onModeChange('studio')}
              className={`px-3 py-1 rounded-md text-xs font-bold tracking-wider  transition-all ${
                activeMode === 'studio'
                  ? 'bg-[var(--ok)]/20 text-[var(--ok)] border border-[var(--ok)]/40 shadow-sm'
                  : 'text-[var(--fg-1)]/40 hover:text-[var(--fg-1)]'
              }`}
            >
              Modo Studio
            </button>
          </div>
        </div>

        {/* Direita: Ações Rápidas de Engenharia */}
        <div className="flex items-center space-x-2">
          {/* Auto-Layout */}
          <button
            onClick={applyAutoLayout}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-1)]/80 hover:text-[var(--fg-1)] text-xs font-semibold transition-colors border border-[var(--line-1)]"
            title="Organizar nós automaticamente em camadas lógicas"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--fg-1)]" />
            <span className="hidden sm:inline">Auto-Layout</span>
          </button>

          {/* Inspecionar AST JSON */}
          <button
            onClick={() => setShowAstJsonModal(true)}
            className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-1)]/70 hover:text-[var(--fg-1)] text-xs transition-colors"
            title="Inspecionar AST JSON da Arquitetura"
          >
            <FileCode className="w-3.5 h-3.5 text-[var(--info)]" />
            <span className="hidden md:inline">Inspecionar AST</span>
          </button>

          {/* Exportar AST */}
          <button
            onClick={handleExportJson}
            className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-1)]/70 hover:text-[var(--fg-1)] text-xs transition-colors"
            title="Exportar FlowAST em JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Exportar JSON</span>
          </button>

          {/* Importar AST */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-1)]/70 hover:text-[var(--fg-1)] text-xs transition-colors"
            title="Carregar FlowAST de um JSON"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Importar</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportJson}
            accept=".json"
            className="hidden"
          />

          {/* Limpar Canvas */}
          <button
            onClick={clearCanvas}
            className="p-1.5 rounded-lg text-[var(--fg-1)]/40 hover:text-[var(--err)] hover:bg-[var(--bg-2)] transition-colors"
            title="Limpar Canvas"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {/* Sincronizar e Compilar para Produção */}
          <button
            onClick={handleCompileAndSync}
            disabled={isCompiling}
            className="flex items-center space-x-2 px-4 py-1.5 rounded-lg bg-gradient-to-r from-[var(--ok)] to-[var(--fg-1)] text-black text-xs font-extrabold  tracking-wider hover:opacity-95  transition-all disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Compilar Código</span>
          </button>
        </div>
      </header>

      {/* Área Central de Trabalho com Flex */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Barra Lateral: Paleta de Nós Manuais */}
        <NodePalette onAddNode={addNode} />

        {/* Área Central: ReactFlow Canvas */}
        <div className="flex-1 h-full relative" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={(_, node) => selectNode(node.id)}
            onPaneClick={() => closeInspector()}
            fitView
            proOptions={{ hideAttribution: true }}
            className="bg-[var(--code-bg)]"
          >
            <Background color="#161b26" gap={24} size={1.2} />
            <Controls className="bg-[var(--code-bg)]/90 border border-[var(--line-1)] rounded-xl text-[var(--fg-1)] shadow-xl overflow-hidden fill-white" />
            <MiniMap
              nodeColor={node => {
                const cat = node.data?.category;
                if (cat === 'trigger' || cat === 'webhook_notify') return 'var(--ok)';
                if (cat === 'backend_route' || cat === 'auth_jwt') return 'var(--fg-1)';
                if (cat === 'database') return 'var(--info)';
                if (cat === 'service_ai' || cat === 'cache_redis') return 'var(--warn)';
                if (cat === 'worker_queue') return 'var(--fg-2)';
                if (cat === 'iot_device') return 'var(--err)';
                return 'var(--fg-3)';
              }}
              maskColor="rgba(5, 6, 8, 0.85)"
              className="bg-[var(--code-bg)]/95 border border-[var(--line-1)] rounded-xl shadow-2xl"
            />
          </ReactFlow>
        </div>

        {/* Gaveta Lateral Direita: Inspetor de Propriedades */}
        <InspectorDrawer
          node={selectedNode}
          isOpen={inspectorOpen}
          onClose={closeInspector}
          onUpdateData={updateNodeData}
          onUpdateConfig={updateNodeConfig}
          onDuplicate={duplicateNode}
          onRemove={removeNode}
        />
      </div>

      {/* Modal de Inspeção de AST JSON */}
      {showAstJsonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--overlay)] backdrop-blur-md animate-in fade-in">
          <div className="bg-[var(--bg-1)] border border-[var(--line-2)] rounded-md w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-[var(--line-1)] flex items-center justify-between bg-[var(--bg-2)]">
              <div className="flex items-center space-x-2">
                <FileCode className="w-5 h-5 text-[var(--info)]" />
                <div>
                  <h3 className="text-sm font-extrabold text-[var(--fg-1)]  tracking-wider">
                    Studio AST — Árvore Sintática da Aplicação
                  </h3>
                  <span className="text-xs text-[var(--fg-1)]/40">
                    {nodes.length} nós funcionais • {edges.length} conexões mapeadas
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(exportAST(), null, 2));
                    setSyncToast('JSON do AST copiado para a área de transferência!');
                    setTimeout(() => setSyncToast(null), 3000);
                  }}
                  className="px-3 py-1 bg-[var(--bg-3)] hover:bg-white/15 text-[var(--fg-1)] text-xs font-bold rounded-lg transition-colors cursor-pointer"
                >
                  Copiar JSON
                </button>
                <button
                  onClick={() => setShowAstJsonModal(false)}
                  className="p-1.5 rounded-lg text-[var(--fg-1)]/50 hover:text-[var(--fg-1)] hover:bg-[var(--bg-3)] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 rotate-45" />
                </button>
              </div>
            </div>
            <div className="flex-1 p-4 overflow-auto bg-[var(--code-bg)] font-mono text-xs text-[var(--fg-1)]">
              <pre><code>{JSON.stringify(exportAST(), null, 2)}</code></pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const CanvasStudio: React.FC<CanvasStudioProps> = props => {
  return (
    <ReactFlowProvider>
      <CanvasStudioInner {...props} />
    </ReactFlowProvider>
  );
};
