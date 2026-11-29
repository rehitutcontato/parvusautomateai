import React, { useState } from 'react';
import { X, Copy, Check, Download, ExternalLink, Database, ShieldCheck, Cpu } from 'lucide-react';
import { extractOrGenerateSqlSchema } from '../../lib/sqlSchemaHelper';

interface SqlSchemaModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectName?: string;
  problemDescription?: string;
  projectType?: string;
  generatedNode?: any;
}

export function SqlSchemaModal({
  isOpen,
  onClose,
  projectName = 'Projeto Parvus',
  problemDescription = '',
  projectType = 'SOFTWARE',
  generatedNode
}: SqlSchemaModalProps) {
  const [activeSubTab, setActiveSubTab] = useState<'sql' | 'guide'>('sql');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const sqlContent = extractOrGenerateSqlSchema({
    titulo: projectName,
    problema: problemDescription,
    tipo: projectType,
    nodeGerado: generatedNode
  });

  const handleCopy = () => {
    navigator.clipboard.writeText(sqlContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([sqlContent], { type: 'text/sql' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(projectName || 'parvus').toLowerCase().replace(/\s+/g, '_')}_schema.sql`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[var(--overlay)] backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-[var(--bg-1)] border border-[var(--line-2)] w-full max-w-4xl rounded-md shadow-2xl flex flex-col max-h-[92vh] overflow-hidden text-[var(--fg-1)] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--line-1)] flex items-center justify-between bg-[var(--bg-2)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--fg-1)]/10 border border-[var(--fg-1)]/30 flex items-center justify-center">
              <Database className="text-[var(--fg-1)]" size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--fg-1)] flex items-center gap-2">
                Esquema SQL & Supabase (PostgreSQL)
                <span className="text-xs px-2 py-0.5 rounded bg-[var(--fg-1)]/15 text-[var(--fg-1)] font-mono font-bold">
                  RLS ATIVADO
                </span>
              </h2>
              <p className="text-xs text-[var(--fg-2)]">
                DDL de banco de dados com chaves UUID, triggers de auditoria e políticas Row Level Security
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-[var(--fg-2)] hover:text-[var(--fg-1)] p-2 rounded-lg hover:bg-[var(--bg-2)] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab switch */}
        <div className="px-6 pt-3 flex gap-2 border-b border-[var(--line-1)] bg-[var(--bg-2)]">
          <button
            onClick={() => setActiveSubTab('sql')}
            className={`px-4 py-2 text-xs font-bold  tracking-wider border-b-2 transition-all ${
              activeSubTab === 'sql'
                ? 'border-[var(--fg-1)] text-[var(--fg-1)] bg-[var(--fg-1)]/5'
                : 'border-transparent text-[var(--fg-2)] hover:text-[var(--fg-1)]'
            }`}
          >
            Script SQL Completo
          </button>
          <button
            onClick={() => setActiveSubTab('guide')}
            className={`px-4 py-2 text-xs font-bold  tracking-wider border-b-2 transition-all ${
              activeSubTab === 'guide'
                ? 'border-[var(--fg-1)] text-[var(--fg-1)] bg-[var(--fg-1)]/5'
                : 'border-transparent text-[var(--fg-2)] hover:text-[var(--fg-1)]'
            }`}
          >
            Como Executar no Supabase
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 font-mono text-xs">
          {activeSubTab === 'sql' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[var(--fg-2)] font-sans">
                  Pronto para execução no Supabase SQL Editor ou PostgreSQL 14+:
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={handleCopy}
                    className="px-3 py-1.5 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)] text-xs font-bold hover:bg-[var(--bg-3)] text-[var(--fg-1)] flex items-center gap-1.5 transition-colors"
                  >
                    {copied ? <Check size={13} className="text-[var(--ok)]" /> : <Copy size={13} />}
                    {copied ? 'Copiado!' : 'Copiar SQL'}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="px-3 py-1.5 rounded-lg bg-[var(--fg-1)]/10 border border-[var(--fg-1)]/30 text-xs font-bold hover:bg-[var(--fg-1)]/20 text-[var(--fg-1)] flex items-center gap-1.5 transition-colors"
                  >
                    <Download size={13} />
                    Baixar .sql
                  </button>
                </div>
              </div>

              <div className="bg-[var(--code-bg)] border border-[var(--line-1)] rounded-xl p-4 overflow-x-auto text-[var(--fg-1)] leading-relaxed max-h-[55vh]">
                <pre>{sqlContent}</pre>
              </div>
            </div>
          ) : (
            <div className="font-sans space-y-6 text-sm text-[var(--fg-2)]">
              <div className="p-4 bg-[var(--fg-1)]/10 border border-[var(--fg-1)]/20 rounded-xl">
                <h3 className="font-bold text-[var(--fg-1)] text-base mb-2 flex items-center gap-2">
                  <ShieldCheck className="text-[var(--fg-1)]" />
                  Passo a Passo para Implantação no Supabase
                </h3>
                <p className="text-xs text-[var(--fg-2)]">
                  O script acima cria automaticamente as tabelas, índices de pesquisa em JSONB, triggers de data e ativa Row Level Security (RLS) para proteger os dados por usuário.
                </p>
              </div>

              <ol className="space-y-4 list-decimal list-inside text-xs leading-relaxed">
                <li className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-lg">
                  <strong className="text-[var(--fg-1)]">Acesse o seu Projeto Supabase:</strong>
                  <p className="mt-1 text-[var(--fg-2)]">
                    Faça login no painel do Supabase (<a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="text-[var(--fg-1)] underline inline-flex items-center gap-1">supabase.com/dashboard <ExternalLink size={10} /></a>) e entre no seu projeto.
                  </p>
                </li>
                <li className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-lg">
                  <strong className="text-[var(--fg-1)]">Abra a ferramenta SQL Editor:</strong>
                  <p className="mt-1 text-[var(--fg-2)]">
                    No menu lateral esquerdo, clique no ícone de terminal <strong>"SQL Editor"</strong> e em seguida em <strong>"New Query"</strong>.
                  </p>
                </li>
                <li className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-lg">
                  <strong className="text-[var(--fg-1)]">Cole e Execute o Script:</strong>
                  <p className="mt-1 text-[var(--fg-2)]">
                    Copie o script SQL da aba anterior, cole no editor e clique no botão verde <strong>"Run"</strong> (ou pressione Ctrl + Enter).
                  </p>
                </li>
                <li className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-lg">
                  <strong className="text-[var(--fg-1)]">Conexão Automática:</strong>
                  <p className="mt-1 text-[var(--fg-2)]">
                    Após executar, seu banco de dados estará 100% pronto para atender o frontend e o microsserviço Node.js com segurança empresarial de nível bancário.
                  </p>
                </li>
              </ol>

              <div className="pt-2">
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-extrabold text-xs tracking-wider hover:opacity-90 transition-all"
                >
                  Abrir Dashboard do Supabase <ExternalLink size={14} />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[var(--line-1)] bg-[var(--bg-2)] flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-[var(--fg-2)] hover:text-[var(--fg-1)]  tracking-wider"
          >
            Fechar
          </button>
          
          <button
            onClick={handleCopy}
            className="px-6 py-2.5 rounded-xl bg-[var(--ok)] text-black font-extrabold text-xs  tracking-wider flex items-center gap-2 hover:scale-[1.02]  transition-all"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'SQL Copiado com Sucesso!' : 'Copiar Script SQL'}
          </button>
        </div>
      </div>
    </div>
  );
}
