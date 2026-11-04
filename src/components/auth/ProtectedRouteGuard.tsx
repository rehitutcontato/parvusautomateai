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
        <Loader2 size={36} className="text-[var(--ok)] animate-spin mb-3" />
        <p className="text-xs font-mono text-[var(--fg-2)] tracking-wider ">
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
        <div className="w-16 h-16 rounded-md bg-[var(--warn-bg)] border border-[var(--warn-line)] flex items-center justify-center text-[var(--warn)] mb-4 ">
          <Lock size={32} />
        </div>
        <h3 className="text-xl font-bold text-[var(--fg-1)] mb-2  tracking-wider">
          Autenticação Necessária
        </h3>
        <p className="text-xs text-[var(--fg-2)] max-w-md mb-6 leading-relaxed">
          Esta funcionalidade requer uma conta ativa na plataforma Parvus. Faça login ou crie sua conta para continuar.
        </p>
        {onRequireLogin && (
          <button
            onClick={onRequireLogin}
            className="px-6 py-2.5 rounded-xl bg-[var(--ok)] hover:opacity-90 text-black font-bold text-xs  tracking-wider transition-colors cursor-pointer shadow-lg font-mono"
          >
            Entrar / Criar Conta
          </button>
        )}
      </div>
    );
  }

  return <>{children}</>;
}
