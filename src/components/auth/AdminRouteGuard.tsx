import React from 'react';
import { Shield, Loader2, ArrowLeft } from 'lucide-react';

interface AdminRouteGuardProps {
  session: any;
  isAdmin: boolean;
  checkingAuth: boolean;
  children: React.ReactNode;
  onNavigateHome?: () => void;
  onRequireLogin?: () => void;
}

/**
 * AdminRouteGuard:
 * Bloqueia 100% da montagem da árvore de componentes filhos (e consequentemente
 * todos os useEffects e chamadas ao Supabase de dentro do Admin) até que a sessão
 * esteja validada e o status de isAdmin seja rigorosamente verdadeiro.
 */
export function AdminRouteGuard({
  session,
  isAdmin,
  checkingAuth,
  children,
  onNavigateHome,
  onRequireLogin,
}: AdminRouteGuardProps) {
  if (checkingAuth) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[400px]">
        <Loader2 size={36} className="text-[var(--ok)] animate-spin mb-3" />
        <p className="text-xs font-mono text-[var(--fg-2)] tracking-wider ">
          Auditando privilégios administrativos...
        </p>
      </div>
    );
  }

  if (!session || !isAdmin) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[var(--pv-bg-app)] text-[var(--pv-text-main)] text-center min-h-[400px]">
        <div className="w-16 h-16 rounded-md bg-[var(--err-bg)] border border-[var(--err-line)] flex items-center justify-center text-[var(--err)] mb-4 ">
          <Shield size={32} />
        </div>
        <h3 className="text-xl font-bold text-[var(--fg-1)] mb-2  tracking-wider">
          Acesso Restrito ao Painel Executivo
        </h3>
        <p className="text-xs text-[var(--fg-2)] max-w-md mb-6 leading-relaxed">
          Esta área é exclusiva para administradores da plataforma Parvus InTelligence. Faça login com uma conta administrativa autorizada para gerenciar o Command Center, finanças e usuários.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {onNavigateHome && (
            <button
              onClick={onNavigateHome}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-3)] hover:bg-white/20 text-[var(--fg-1)] text-xs font-bold  tracking-wider transition-colors cursor-pointer font-mono"
            >
              <ArrowLeft size={14} /> Voltar para o App
            </button>
          )}
          {!session && onRequireLogin && (
            <button
              onClick={onRequireLogin}
              className="px-5 py-2 rounded-xl bg-[var(--ok)] hover:opacity-90 text-black text-xs font-bold  tracking-wider transition-colors cursor-pointer font-mono shadow-md"
            >
              Fazer Login Admin
            </button>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
