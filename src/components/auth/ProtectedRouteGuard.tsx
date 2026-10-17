import React from 'react';
import { Shield, Lock, Loader2 } from 'lucide-react';

interface ProtectedRouteGuardProps {
  session: any;
  checkingAuth: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onRequireLogin?: () => void;
}

export function ProtectedRouteGuard({
  session,
  checkingAuth,
  children,
  fallback,
  onRequireLogin,
}: ProtectedRouteGuardProps) {
  if (checkingAuth) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[400px]">
        <Loader2 size={36} className="text-[#00ff88] animate-spin mb-3" />
        <p className="text-xs font-mono text-gray-400 tracking-wider uppercase">
          Verificando credenciais de acesso...
        </p>
      </div>
    );
  }

  if (!session) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[var(--pv-bg-app)] text-[var(--pv-text-main)] text-center min-h-[400px]">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 shadow-[0_0_30px_rgba(245,158,11,0.2)]">
          <Lock size={32} />
        </div>
        <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-wider">
          Autenticação Necessária
        </h3>
        <p className="text-xs text-gray-400 max-w-md mb-6 leading-relaxed">
          Esta funcionalidade requer uma conta ativa na plataforma Parvus. Faça login ou crie sua conta para continuar.
        </p>
        {onRequireLogin && (
          <button
            onClick={onRequireLogin}
            className="px-6 py-2.5 rounded-xl bg-[#00ff88] hover:bg-[#00dd77] text-black font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-lg font-mono"
          >
            Entrar / Criar Conta
          </button>
        )}
      </div>
    );
  }

  return <>{children}</>;
}
