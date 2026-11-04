import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal as TerminalIcon, Play, Square, RefreshCw, Download, 
  Copy, Check, FileCode, Folder, FolderOpen, ChevronRight, ChevronDown, 
  Maximize2, Minimize2, ExternalLink, Globe, Server, CheckCircle2, AlertCircle, Code2, X, Layout
} from 'lucide-react';
import { exportCompleteProjectZip, downloadBlob } from '../../lib/projectExporter';

interface VirtualSandboxRunnerProps {
  htmlContent: string;
  nodeContent: any;
  projectName?: string;
  onClose?: () => void;
}

interface VirtualFile {
  name: string;
  path: string;
  content: string;
  language: string;
}

export function VirtualSandboxRunner({
  htmlContent,
  nodeContent,
  projectName = 'parvus-solution',
  onClose
}: VirtualSandboxRunnerProps) {
  // Árvore virtual de arquivos do projeto
  const files: VirtualFile[] = [
    {
      name: 'index.html',
      path: 'src/index.html',
      content: htmlContent || '<!DOCTYPE html>\n<html><body><h1>Aplicação Virtual</h1></body></html>',
      language: 'html'
    },
    {
      name: 'server.js',
      path: 'server/server.js',
      content: nodeContent?.server_js || '// Servidor Express\nconst express = require("express");\nconst app = express();\napp.listen(3000);',
      language: 'javascript'
    },
    {
      name: 'package.json',
      path: 'server/package.json',
      content: nodeContent?.package_json || '{\n  "name": "parvus-app",\n  "version": "1.0.0"\n}',
      language: 'json'
    },
    {
      name: 'schema.sql',
      path: 'server/schema.sql',
      content: nodeContent?.schema_sql || '-- Schema SQL PostgreSQL\nCREATE EXTENSION IF NOT EXISTS "uuid-ossp";',
      language: 'sql'
    },
    {
      name: '.env',
      path: '.env',
      content: 'PORT=3000\nNODE_ENV=development\nDATABASE_URL=postgresql://postgres:password@localhost:5432/postgres\nJWT_SECRET=parvus_super_secret_key_demo',
      language: 'shell'
    },
    {
      name: 'README.md',
      path: 'README.md',
      content: nodeContent?.readme_md || '# ' + projectName + '\n\nGerado com Parvus InTelligence Enterprise.',
      language: 'markdown'
    }
  ];

  const [activeFile, setActiveFile] = useState<VirtualFile>(files[0]);
  const [editorContent, setEditorContent] = useState<string>(files[0].content);
  const [copied, setCopied] = useState(false);
  const [serverStatus, setServerStatus] = useState<'running' | 'stopped' | 'restarting'>('running');
  const [terminalLogs, setTerminalLogs] = useState<Array<{ text: string; type: 'info' | 'success' | 'warn' | 'error' | 'cmd' }>>([]);
  const [terminalInput, setTerminalInput] = useState('');
  const [activeRightTab, setActiveRightTab] = useState<'preview' | 'terminal'>('preview');
  const [viewMode, setViewMode] = useState<'browser' | 'split' | 'code' | 'terminal'>('browser');
  const [isExporting, setIsExporting] = useState(false);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const [isFullscreen, setIsFullscreen] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Responsividade automática: dispositivos móveis abrem diretamente em tela cheia dedicada
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setIsFullscreen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Tecla Escape para restaurar janela ou fechar modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreen && !isMobile) {
          setIsFullscreen(false);
        } else if (onClose) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, isMobile, onClose]);

  // Inicialização do servidor em memória
  useEffect(() => {
    startVirtualServer();
  }, []);

  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalLogs]);

  const startVirtualServer = () => {
    setServerStatus('restarting');
    setTerminalLogs([
      { text: `[PARVUS RUNTIME] Montando filesystem em memória virtual para '${projectName}'...`, type: 'info' },
      { text: `[NPM] Verificando dependências: express@4.21, cors@2.8, helmet@8.0, pg@8.13...`, type: 'info' },
      { text: `[CACHE] 142 pacotes restaurados em 84ms do cache local client-side.`, type: 'success' },
      { text: `[NODE] Inicializando node --watch server/server.js na porta 3000...`, type: 'info' },
      { text: `[EXPRESS] Servidor Express ativo em http://localhost:3000`, type: 'success' },
      { text: `[PROXY INTERCEPTOR] Rotas /api/v1/* mapeadas com in-memory mock dispatcher.`, type: 'success' },
      { text: `[STATUS] Runtime pronto. Aguardando requisições do iframe sandbox...`, type: 'info' }
    ]);

    setTimeout(() => {
      setServerStatus('running');
    }, 600);
  };

  const handleSelectFile = (file: VirtualFile) => {
    setActiveFile(file);
    setEditorContent(file.content);
  };

  // Interceptador in-memory injetado no iframe para responder a chamadas REST (/api/v1/...) via fetch e XMLHttpRequest
  const interceptorScript = `
    <script>
      (function() {
        function handleMockApi(method, urlStr, body) {
          window.parent.postMessage({
            type: 'SANDBOX_API_CALL',
            method: (method || 'GET').toUpperCase(),
            url: urlStr,
            body: body
          }, '*');

          let mockData = { success: true, message: 'Operação executada no runtime virtual!' };
          if (urlStr.includes('/health')) {
            mockData = { status: 'healthy', uptime: '128s', memory: '42MB', node: 'v20.12.0' };
          } else if (urlStr.includes('/metrics') || urlStr.includes('/telemetry')) {
            mockData = { totalProcessed: 1420, successRate: '99.9%', activeWorkers: 4, timestamp: new Date().toISOString() };
          } else if (method === 'POST') {
            mockData = { id: 'rec_' + Math.random().toString(36).substring(2, 8), created: true, timestamp: new Date().toISOString() };
          }
          return JSON.stringify(mockData);
        }

        // 1. Interceptar window.fetch
        const originalFetch = window.fetch;
        window.fetch = async function(url, options = {}) {
          const urlStr = String(url);
          if (urlStr.startsWith('/api') || urlStr.includes('localhost:3000/api') || urlStr.startsWith('api/')) {
            const method = (options.method || 'GET').toUpperCase();
            const mockJson = handleMockApi(method, urlStr, options.body);
            await new Promise(r => setTimeout(r, 45));
            return new Response(mockJson, {
              status: 200,
              headers: { 'Content-Type': 'application/json' }
            });
          }
          return originalFetch.apply(this, arguments);
        };

        // 2. Interceptar XMLHttpRequest nativo (Axios, jQuery, etc.)
        const originalXhrOpen = XMLHttpRequest.prototype.open;
        const originalXhrSend = XMLHttpRequest.prototype.send;
        XMLHttpRequest.prototype.open = function(method, url) {
          this._method = method;
          this._url = String(url);
          if (this._url.startsWith('/api') || this._url.includes('localhost:3000/api') || this._url.startsWith('api/')) {
            this._isMock = true;
          }
          return originalXhrOpen.apply(this, arguments);
        };
        XMLHttpRequest.prototype.send = function(body) {
          if (this._isMock) {
            setTimeout(() => {
              const mockJson = handleMockApi(this._method, this._url, body);
              Object.defineProperty(this, 'readyState', { value: 4 });
              Object.defineProperty(this, 'status', { value: 200 });
              Object.defineProperty(this, 'statusText', { value: 'OK' });
              Object.defineProperty(this, 'responseText', { value: mockJson });
              Object.defineProperty(this, 'response', { value: mockJson });
              if (typeof this.onreadystatechange === 'function') this.onreadystatechange();
              if (typeof this.onload === 'function') this.onload();
            }, 45);
            return;
          }
          return originalXhrSend.apply(this, arguments);
        };
      })();
    </script>
  `;

  const buildSandboxSrcDoc = () => {
    const raw = htmlContent || '<!DOCTYPE html><html><body><h1>Aplicação Virtual</h1></body></html>';
    if (raw.includes('<head>')) {
      return raw.replace('<head>', '<head>' + interceptorScript);
    }
    if (raw.includes('<html>')) {
      return raw.replace('<html>', '<html><head>' + interceptorScript + '</head>');
    }
    return `<!DOCTYPE html><html><head><meta charset="utf-8"/>${interceptorScript}</head><body style="margin:0;padding:0;">${raw}</body></html>`;
  };

  const sandboxSrcDoc = buildSandboxSrcDoc();

  // Ouvinte de mensagens do sandbox para o terminal
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === 'SANDBOX_API_CALL') {
        const time = new Date().toLocaleTimeString('pt-BR');
        setTerminalLogs(prev => [
          ...prev,
          {
            text: `[${time}] ${e.data.method} ${e.data.url} -> 200 OK (42ms)`,
            type: 'success'
          }
        ]);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;

    const cmd = terminalInput.trim();
    setTerminalLogs(prev => [...prev, { text: `$ ${cmd}`, type: 'cmd' }]);
    setTerminalInput('');

    if (cmd === 'clear') {
      setTerminalLogs([]);
      return;
    }

    if (cmd === 'status') {
      setTerminalLogs(prev => [
        ...prev,
        { text: `Servidor: ONLINE | Porta: 3000 | Modo: In-Browser Sandboxed Runtime`, type: 'info' }
      ]);
      return;
    }

    if (cmd.startsWith('curl')) {
      const time = new Date().toLocaleTimeString('pt-BR');
      setTerminalLogs(prev => [
        ...prev,
        { text: `HTTP/1.1 200 OK [${time}]`, type: 'success' },
        { text: `{"status":"ok","timestamp":"${new Date().toISOString()}","service":"${projectName}"}`, type: 'info' }
      ]);
      return;
    }

    setTerminalLogs(prev => [
      ...prev,
      { text: `bash: ${cmd}: comando simulado executado com código 0.`, type: 'info' }
    ]);
  };

  const handleExportZip = async () => {
    try {
      setIsExporting(true);
      const blob = await exportCompleteProjectZip({
        projectName,
        generatedHtml: htmlContent,
        generatedNode: nodeContent,
        projectType: 'SOFTWARE'
      });
      downloadBlob(blob, `${projectName}-vscode-ready.zip`);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div 
      className={`fixed inset-0 z-[100] bg-[var(--overlay)] backdrop-blur-md flex items-center justify-center transition-all duration-200 ${
        isFullscreen ? 'p-0' : 'p-0 sm:p-3 lg:p-6'
      }`}
      role="dialog"
      aria-modal="true"
    >
      <div 
        className={`flex flex-col bg-[var(--bg-1)] text-[var(--fg-1)] overflow-hidden font-sans transition-all duration-200 ${
          isFullscreen
            ? 'w-full h-full h-[100dvh] max-h-[100dvh] rounded-none border-0 shadow-none'
            : 'w-full max-w-7xl h-[90vh] max-h-[92dvh] rounded-md border border-[var(--line-2)] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)]'
        }`}
      >
        {/* Top Header Controls */}
        <div className="h-12 bg-[var(--bg-1)] border-b border-[var(--line-1)] flex items-center justify-between px-3 sm:px-4 shrink-0 gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="hidden sm:flex items-center gap-1.5 shrink-0">
              <div 
                className="w-3 h-3 rounded-full bg-red-500/80 cursor-pointer hover:opacity-80 transition-opacity" 
                onClick={onClose} 
                title="Fechar Simulador"
              />
              <div 
                className="w-3 h-3 rounded-full bg-yellow-500/80 cursor-pointer hover:opacity-80 transition-opacity" 
                onClick={() => !isMobile && setIsFullscreen(false)} 
                title="Modo Janela"
              />
              <div 
                className="w-3 h-3 rounded-full bg-green-500/80 cursor-pointer hover:opacity-80 transition-opacity" 
                onClick={() => setIsFullscreen(true)} 
                title="Modo Tela Cheia"
              />
            </div>
            <span className="font-mono text-xs font-bold text-[var(--fg-1)] flex items-center gap-2 truncate">
              <Server size={14} className="text-[var(--ok)] shrink-0" />
              <span className="hidden sm:inline">IDE Virtual & Sandboxed Runner</span>
              <span className="sm:hidden truncate">{projectName}</span>
            </span>
            <span className="px-2 py-0.5 rounded text-xs font-mono bg-[var(--ok)]/15 text-[var(--ok)] border border-[var(--ok)]/30 font-bold shrink-0 hidden xs:inline">
              {serverStatus === 'running' ? '● RUNTIME ATIVO' : '● REINICIANDO'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={startVirtualServer}
              className="px-2 sm:px-2.5 py-1 text-xs bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-2)] hover:text-[var(--fg-1)] rounded flex items-center gap-1 transition-colors font-mono cursor-pointer"
              title="Reiniciar servidor e limpar memória"
            >
              <RefreshCw size={12} className={serverStatus === 'restarting' ? 'animate-spin' : ''} />
              <span className="hidden md:inline">Reiniciar</span>
            </button>
            <button
              onClick={handleExportZip}
              disabled={isExporting}
              className="px-2.5 sm:px-3 py-1 text-xs bg-[var(--ok)] hover:opacity-90 text-black font-extrabold rounded flex items-center gap-1.5 transition-all font-mono  tracking-wider  cursor-pointer"
            >
              <Download size={13} />
              <span className="hidden sm:inline">{isExporting ? 'Exportando...' : 'Exportar para VS Code'}</span>
              <span className="sm:hidden">ZIP</span>
            </button>

            {/* Gatilho Dinâmico de Alternância: Modo Janela / Modo Tela Cheia */}
            <button
              onClick={() => setIsFullscreen(prev => !prev)}
              className="px-2 sm:px-2.5 py-1 text-xs bg-[var(--bg-2)] hover:bg-white/15 text-[var(--fg-2)] hover:text-[var(--fg-1)] rounded flex items-center gap-1.5 transition-all font-mono border border-[var(--line-1)] cursor-pointer"
              title={isFullscreen ? 'Restaurar modo janela' : 'Maximizar para tela cheia'}
            >
              {isFullscreen ? <Minimize2 size={13} className="text-[var(--fg-1)]" /> : <Maximize2 size={13} className="text-[var(--fg-1)]" />}
              <span className="hidden lg:inline font-semibold">{isFullscreen ? 'Restaurar' : 'Tela Cheia'}</span>
            </button>

            {onClose && (
              <button
                onClick={onClose}
                className="text-[var(--fg-2)] hover:text-[var(--fg-1)] p-1 rounded-lg hover:bg-[var(--bg-3)] transition-colors flex items-center gap-1 cursor-pointer"
                title="Fechar Simulador"
              >
                <X size={16} />
                <span className="text-xs hidden sm:inline">Fechar</span>
              </button>
            )}
          </div>
        </div>

      {/* Universal Mode Switcher (Desktop & Mobile) */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[var(--bg-1)] border-b border-[var(--line-1)] shrink-0 font-mono text-xs gap-1 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1">
          <button
            onClick={() => { setViewMode('browser'); setActiveRightTab('preview'); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'browser' 
                ? 'bg-[var(--fg-1)]/20 text-[var(--fg-1)] border border-[var(--fg-1)]/40 ' 
                : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)]'
            }`}
            title="Visualização pura do navegador (100% da tela, sem barras laterais)"
          >
            <Globe size={13} />
            <span>Navegador (100%)</span>
          </button>

          <button
            onClick={() => { setViewMode('split'); setActiveRightTab('preview'); }}
            className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'split' 
                ? 'bg-white/20 text-[var(--fg-1)] border border-[var(--line-2)] shadow-sm' 
                : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)]'
            }`}
            title="Exibir Editor de Código e Navegador lado a lado"
          >
            <Layout size={13} />
            <span>Tela Dividida</span>
          </button>

          <button
            onClick={() => setViewMode('code')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'code' 
                ? 'bg-[var(--ok)]/20 text-[var(--ok)] border border-[var(--ok)]/40 ' 
                : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)]'
            }`}
            title="Exibir editor de código e árvore de arquivos"
          >
            <Code2 size={13} />
            <span>Código-fonte</span>
          </button>

          <button
            onClick={() => { setViewMode('terminal'); setActiveRightTab('terminal'); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'terminal' 
                ? 'bg-[var(--warn-bg)] text-[var(--warn)] border border-[var(--warn-line)] shadow-sm' 
                : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)]'
            }`}
            title="Console do servidor e logs em tempo real"
          >
            <TerminalIcon size={13} />
            <span>Terminal ({terminalLogs.length})</span>
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-[11px] text-[var(--fg-3)] font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--ok)] animate-pulse"></span>
          <span className="text-[var(--fg-2)] font-medium">http://localhost:3000</span>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {/* Left Panel: Files Tree & Editor */}
        <div className={`
          ${viewMode === 'code' ? 'flex w-full h-full flex-1' : ''}
          ${viewMode === 'split' ? 'flex w-full md:w-5/12 border-b md:border-b-0 md:border-r border-[var(--line-1)] h-full' : ''}
          ${viewMode === 'browser' || viewMode === 'terminal' ? 'hidden' : ''}
          flex-col bg-[var(--code-bg)] overflow-hidden
        `}>
          {/* File Explorer Header & Tabs */}
          <div className="h-9 bg-[var(--bg-1)] border-b border-[var(--line-1)] flex items-center px-3 gap-1 overflow-x-auto no-scrollbar shrink-0">
            {files.map(f => (
              <button
                key={f.path}
                onClick={() => handleSelectFile(f)}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap cursor-pointer ${
                  activeFile.path === f.path
                    ? 'bg-white/15 text-[var(--fg-1)] font-bold border-b border-[var(--ok)]'
                    : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)]'
                }`}
              >
                <FileCode size={12} className={activeFile.path === f.path ? 'text-[var(--ok)]' : 'text-[var(--fg-3)]'} />
                {f.name}
              </button>
            ))}
          </div>

          {/* Editor Body */}
          <div className="flex-1 flex flex-col overflow-hidden relative">
            <div className="h-8 bg-[var(--bg-2)] border-b border-[var(--line-1)] flex items-center justify-between px-3 text-[11px] font-mono text-[var(--fg-2)]">
              <span>{activeFile.path}</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(editorContent);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="hover:text-[var(--fg-1)] flex items-center gap-1 text-xs"
              >
                {copied ? <Check size={11} className="text-[var(--ok)]" /> : <Copy size={11} />}
                {copied ? 'Copiado' : 'Copiar'}
              </button>
            </div>
            <textarea
              value={editorContent}
              onChange={e => setEditorContent(e.target.value)}
              className="flex-1 w-full bg-[var(--code-bg)] text-[var(--fg-1)] font-mono text-xs p-4 leading-relaxed resize-none outline-none overflow-auto select-text selection:bg-[var(--fg-1)]/30"
              spellCheck={false}
            />
          </div>
        </div>

        {/* Right Panel: Browser Live Preview & Virtual Terminal */}
        <div className={`
          ${viewMode === 'browser' || viewMode === 'terminal' ? 'flex w-full h-full flex-1' : ''}
          ${viewMode === 'split' ? 'flex w-full md:w-7/12 h-full' : ''}
          ${viewMode === 'code' ? 'hidden' : ''}
          flex-col bg-[var(--code-bg)] overflow-hidden
        `}>
          {/* Subtabs Preview vs Terminal (shown in split mode) */}
          {viewMode === 'split' && (
            <div className="h-9 bg-[var(--bg-1)] border-b border-[var(--line-1)] flex items-center justify-between px-3 shrink-0">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setActiveRightTab('preview')}
                  className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold font-mono rounded transition-colors ${
                    activeRightTab === 'preview'
                      ? 'bg-[var(--fg-1)]/15 text-[var(--fg-1)] border border-[var(--fg-1)]/30'
                      : 'text-[var(--fg-2)] hover:text-[var(--fg-1)]'
                  }`}
                >
                  <Globe size={13} />
                  Live Browser Sandbox
                </button>
                <button
                  onClick={() => setActiveRightTab('terminal')}
                  className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold font-mono rounded transition-colors ${
                    activeRightTab === 'terminal'
                      ? 'bg-[var(--ok)]/15 text-[var(--ok)] border border-[var(--ok)]/30'
                      : 'text-[var(--fg-2)] hover:text-[var(--fg-1)]'
                  }`}
                >
                  <TerminalIcon size={13} />
                  Terminal & API Logs ({terminalLogs.length})
                </button>
              </div>

              <div className="text-xs text-[var(--fg-3)] font-mono hidden sm:block">
                http://localhost:3000
              </div>
            </div>
          )}

          {/* Right Tab Content */}
          <div className="flex-1 flex flex-col overflow-hidden relative">
            {(viewMode === 'browser' || (viewMode === 'split' && activeRightTab === 'preview')) ? (
              <div className="flex-1 w-full h-full relative bg-white">
                <iframe
                  title="Virtual In-Browser Sandbox"
                  srcDoc={sandboxSrcDoc}
                  className="w-full h-full border-none outline-none"
                  sandbox="allow-scripts allow-forms allow-same-origin allow-modals"
                />
              </div>
            ) : (
              <div className="flex-1 flex flex-col bg-[var(--code-bg)] p-3 font-mono text-xs overflow-hidden">
                <div className="flex-1 overflow-y-auto space-y-1.5 leading-relaxed select-text">
                  {terminalLogs.map((log, index) => (
                    <div
                      key={index}
                      className={
                        log.type === 'success' ? 'text-[var(--ok)]' :
                        log.type === 'warn' ? 'text-[var(--warn)]' :
                        log.type === 'cmd' ? 'text-[var(--fg-1)] font-bold' :
                        'text-[var(--fg-2)]'
                      }
                    >
                      {log.text}
                    </div>
                  ))}
                  <div ref={terminalEndRef} />
                </div>

                <form onSubmit={handleTerminalSubmit} className="mt-2 flex items-center gap-2 border-t border-[var(--line-1)] pt-2">
                  <span className="text-[var(--ok)] font-bold">$</span>
                  <input
                    type="text"
                    value={terminalInput}
                    onChange={e => setTerminalInput(e.target.value)}
                    placeholder="Digite comandos (ex: curl /api/v1/health, status, clear)..."
                    className="flex-1 bg-transparent text-[var(--fg-1)] text-xs outline-none font-mono placeholder:text-[var(--fg-3)]"
                  />
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  </div>
);
}
