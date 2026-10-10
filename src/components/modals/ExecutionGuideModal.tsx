import React, { useState } from 'react';
import {
  X,
  Download,
  Terminal,
  Monitor,
  HardDrive,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Layers,
  Play
} from 'lucide-react';

interface ExecutionGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDownloadZip: () => void;
  projectName?: string;
}

export const ExecutionGuideModal: React.FC<ExecutionGuideModalProps> = ({
  isOpen,
  onClose,
  onDownloadZip,
  projectName = 'Meu Sistema'
}) => {
  const [activeTab, setActiveTab] = useState<'1click' | 'vscode' | 'docker'>('1click');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-[#0d0f17] border border-[#00ff88]/30 rounded-2xl shadow-[0_0_50px_rgba(0,255,136,0.15)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Glow de fundo */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#00ff88]/10 blur-[90px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#0066ff]/10 blur-[90px] pointer-events-none"></div>

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between p-4 sm:p-5 border-b border-white/10 bg-[#090b12]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00ff88]/15 border border-[#00ff88]/40 flex items-center justify-center text-[#00ff88] shadow-[0_0_15px_rgba(0,255,136,0.2)]">
              <Play size={20} className="fill-[#00ff88]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white tracking-wide">
                  Como Executar Seu Sistema
                </h2>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#00ff88]/15 border border-[#00ff88]/40 text-[#00ff88] tracking-wider">
                  Launcher 1-Clique
                </span>
              </div>
              <p className="text-xs text-gray-400 font-sans mt-0.5">
                {projectName} • Pronto para rodar no localhost com persistência local de dados
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        {/* CTA Principal de Download */}
        <div className="relative z-10 p-4 sm:p-5 bg-gradient-to-r from-[#00ff88]/10 via-[#0066ff]/10 to-transparent border-b border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#00ff88] font-bold text-xs uppercase tracking-wider">
              <Sparkles size={14} /> Passo 1 Obrigatório
            </div>
            <div className="text-sm sm:text-base font-extrabold text-white mt-0.5">
              Baixe o Pacote do Sistema (.ZIP)
            </div>
            <div className="text-xs text-gray-400 mt-0.5">
              Inclui tudo: Frontend SPA, Backend Express sanitizado, arquivos de dados e launchers automáticos.
            </div>
          </div>

          <button
            onClick={() => {
              onDownloadZip();
            }}
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#00ff88] hover:bg-[#00ff88]/90 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,255,136,0.4)] transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer shrink-0"
          >
            <Download size={16} />
            <span>BAIXAR SISTEMA COMPLETO (.ZIP)</span>
          </button>
        </div>

        {/* Abas de Modo de Execução */}
        <div className="relative z-10 flex border-b border-white/10 bg-[#07090e] px-4 pt-2 gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('1click')}
            className={`px-4 py-2.5 text-xs font-bold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === '1click'
                ? 'border-[#00ff88] text-[#00ff88] bg-[#00ff88]/5'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <Monitor size={14} />
            <span>1-Clique (Recomendado)</span>
          </button>

          <button
            onClick={() => setActiveTab('vscode')}
            className={`px-4 py-2.5 text-xs font-bold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'vscode'
                ? 'border-[#0066ff] text-[#00d4ff] bg-[#0066ff]/5'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <Terminal size={14} />
            <span>VS Code / Terminal</span>
          </button>

          <button
            onClick={() => setActiveTab('docker')}
            className={`px-4 py-2.5 text-xs font-bold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'docker'
                ? 'border-purple-500 text-purple-400 bg-purple-500/5'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <Layers size={14} />
            <span>Docker & Nuvem</span>
          </button>
        </div>

        {/* Conteúdo das Abas */}
        <div className="relative z-10 p-4 sm:p-6 overflow-y-auto space-y-4">
          {activeTab === '1click' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Passo 1 */}
                <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4 flex flex-col justify-between hover:border-white/20 transition-colors">
                  <div>
                    <div className="w-7 h-7 rounded-lg bg-white/10 text-white font-black text-xs flex items-center justify-center mb-3">
                      1
                    </div>
                    <div className="text-white font-bold text-sm mb-1">
                      Descompacte o ZIP
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Clique no botão acima para baixar e extraia o arquivo em qualquer pasta (ex: Documentos ou Downloads).
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/5 text-[11px] text-[#00ff88] font-mono flex items-center gap-1">
                    <CheckCircle2 size={12} /> Pasta pronta
                  </div>
                </div>

                {/* Passo 2 */}
                <div className="bg-[#00ff88]/[0.04] border border-[#00ff88]/30 rounded-xl p-4 flex flex-col justify-between shadow-[0_0_20px_rgba(0,255,136,0.05)]">
                  <div>
                    <div className="w-7 h-7 rounded-lg bg-[#00ff88] text-black font-black text-xs flex items-center justify-center mb-3">
                      2
                    </div>
                    <div className="text-white font-bold text-sm mb-1">
                      Clique 2x no Launcher
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      Dê 2 cliques no arquivo:
                      <code className="block mt-1.5 p-1.5 rounded bg-black/60 text-[#00ff88] font-mono font-bold text-[11px] border border-[#00ff88]/30 text-center">
                        INICIAR_SISTEMA.bat
                      </code>
                      <span className="text-[10px] text-gray-400 mt-1 block">
                        (No Mac/Linux, execute <code>./iniciar.sh</code>)
                      </span>
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/5 text-[11px] text-[#00ff88] font-mono flex items-center gap-1">
                    <CheckCircle2 size={12} /> Abre no navegador
                  </div>
                </div>

                {/* Passo 3 */}
                <div className="bg-[#0066ff]/[0.04] border border-[#0066ff]/30 rounded-xl p-4 flex flex-col justify-between shadow-[0_0_20px_rgba(0,102,255,0.05)]">
                  <div>
                    <div className="w-7 h-7 rounded-lg bg-[#0066ff] text-white font-black text-xs flex items-center justify-center mb-3">
                      3
                    </div>
                    <div className="text-white font-bold text-sm mb-1">
                      Fixe na Área de Trabalho
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      Dê 2 cliques no arquivo:
                      <code className="block mt-1.5 p-1.5 rounded bg-black/60 text-[#00d4ff] font-mono font-bold text-[11px] border border-[#0066ff]/30 text-center">
                        CRIAR_ATALHO_AREA_DE_TRABALHO.bat
                      </code>
                      <span className="text-[10px] text-gray-400 mt-1 block">
                        Cria um atalho na sua Área de Trabalho para abrir com 1 clique sempre!
                      </span>
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/5 text-[11px] text-[#00d4ff] font-mono flex items-center gap-1">
                    <CheckCircle2 size={12} /> Acesso rápido
                  </div>
                </div>
              </div>

              {/* Box de Persistência */}
              <div className="bg-[#111420] border border-white/10 rounded-xl p-4 flex items-start gap-3.5">
                <div className="p-2.5 rounded-lg bg-[#00ff88]/10 text-[#00ff88] shrink-0">
                  <HardDrive size={20} />
                </div>
                <div>
                  <div className="text-white font-bold text-sm flex items-center gap-2">
                    Persistência Local Real de Dados
                    <span className="text-[10px] font-mono bg-[#00ff88]/20 text-[#00ff88] px-2 py-0.5 rounded">
                      data/database.json
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                    O sistema já vem configurado com gravação automática em disco local. Qualquer cadastro, cálculo ou alteração que você fizer no localhost é persistido automaticamente no arquivo <code className="text-gray-300">data/database.json</code> e nunca se perde ao fechar ou reiniciar o sistema!
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'vscode' && (
            <div className="space-y-4">
              <div className="bg-[#07090e] border border-white/10 rounded-xl p-4 font-mono text-xs">
                <div className="text-gray-500 mb-2">// Execução via Terminal / VS Code:</div>
                <div className="space-y-2 text-gray-300">
                  <p className="text-gray-400">1. Abra a pasta do projeto no VS Code:</p>
                  <pre className="p-2.5 rounded-lg bg-black/60 border border-white/10 text-[#00ff88]">
                    code .
                  </pre>

                  <p className="text-gray-400 mt-3">2. Instale as dependências:</p>
                  <pre className="p-2.5 rounded-lg bg-black/60 border border-white/10 text-white">
                    npm install
                  </pre>

                  <p className="text-gray-400 mt-3">3. Inicie o servidor Node.js:</p>
                  <pre className="p-2.5 rounded-lg bg-black/60 border border-white/10 text-[#00d4ff]">
                    npm run dev
                  </pre>

                  <p className="text-gray-400 mt-3">4. Acesse no navegador:</p>
                  <pre className="p-2.5 rounded-lg bg-black/60 border border-white/10 text-yellow-400">
                    http://localhost:3000
                  </pre>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-xs text-green-300 flex items-center gap-2">
                <CheckCircle2 size={16} className="shrink-0" />
                <span>
                  O código do <code>server.js</code> foi 100% blindado e pré-validado para evitar qualquer erro de sintaxe ou destructuring.
                </span>
              </div>
            </div>
          )}

          {activeTab === 'docker' && (
            <div className="space-y-4">
              <div className="bg-[#07090e] border border-white/10 rounded-xl p-4 font-mono text-xs">
                <div className="text-gray-500 mb-2">// Execução via Docker Compose:</div>
                <pre className="p-2.5 rounded-lg bg-black/60 border border-white/10 text-[#00ff88]">
                  docker compose up --build
                </pre>
                <p className="text-xs text-gray-400 mt-3">
                  Sobe o frontend, backend Node.js e banco de dados PostgreSQL containerizados na porta 3000.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                  <div className="font-bold text-white mb-1">Railway / Render</div>
                  <p className="text-gray-400">
                    O arquivo <code>package.json</code> já contém o script <code>"start": "node server.js"</code> configurado para deploy imediato.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
                  <div className="font-bold text-white mb-1">Supabase Migrations</div>
                  <p className="text-gray-400">
                    O script <code>schema.sql</code> e a pasta <code>supabase/migrations/</code> contêm o DDL completo de banco de dados.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between p-4 bg-[#090b12] border-t border-white/10">
          <div className="text-[11px] text-gray-400 font-sans">
            Dúvidas? Consulte o arquivo <code className="text-white">COMO_EXECUTAR_LEIA_ME.txt</code> dentro do ZIP.
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              Continuar no Preview
            </button>
            <button
              onClick={() => {
                onDownloadZip();
              }}
              className="px-4 py-2 rounded-xl bg-[#00ff88] text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#00ff88]/90 transition-colors cursor-pointer"
            >
              <Download size={14} />
              <span>Baixar ZIP</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
