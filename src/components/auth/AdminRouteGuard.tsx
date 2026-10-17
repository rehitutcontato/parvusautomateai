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
        <Loader2 size={36} className="text-[#00ff88] animate-spin mb-3" />
        <p className="text-xs font-mono text-gray-400 tracking-wider uppercase">
          Auditando privilégios administrativos...
        </p>
      </div>
    );
  }

  if (!session || !isAdmin) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[var(--pv-bg-app)] text-[var(--pv-text-main)] text-center min-h-[400px]">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mb-4 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
          <Shield size={32} />
        </div>
        <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-wider">
          Acesso Restrito ao Painel Executivo
        </h3>
        <p className="text-xs text-gray-400 max-w-md mb-6 leading-relaxed">
          Esta área é exclusiva para administradores da plataforma Parvus InTelligence. Faça login com uma conta administrativa autorizada para gerenciar o Command Center, finanças e usuários.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {onNavigateHome && (
            <button
              onClick={onNavigateHome}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer font-mono"
            >
              <ArrowLeft size={14} /> Voltar para o App
            </button>
          )}
          {!session && onRequireLogin && (
            <button
              onClick={onRequireLogin}
              className="px-5 py-2 rounded-xl bg-[#00ff88] hover:bg-[#00dd77] text-black text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer font-mono shadow-md"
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
