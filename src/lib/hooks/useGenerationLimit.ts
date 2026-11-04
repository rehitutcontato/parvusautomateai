import { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { checkGenerationLimit } from '../services/generationLimitService';

export interface GenerationLimitStatus {
  allowed: boolean;
  usedThisMonth: number;
  limit: number;
  plan: string;
  remainingGenerations: number;
  hardwareRemaining: number;
  softwareRemaining: number;
  exportCreditsRemaining: number;
  canExport: boolean;
  isWhiteLabel: boolean;
  expiresAt: string | null;
  daysUntilNextInvoice: number;
  loading: boolean;
}

export function useGenerationLimit() {
  const [status, setStatus] = useState<GenerationLimitStatus>({
    allowed: false, // M14: Inicia bloqueado enquanto carrega (fail-closed)
    usedThisMonth: 0,
    limit: 0,
    plan: 'free',
    remainingGenerations: 0,
    hardwareRemaining: 0,
    softwareRemaining: 0,
    exportCreditsRemaining: 0,
    canExport: false,
    isWhiteLabel: false,
    expiresAt: null,
    daysUntilNextInvoice: 0,
    loading: true,
  });

  const refreshLimit = async () => {
    setStatus(prev => ({ ...prev, loading: true }));
    if (!supabase) {
      const localPlanRaw = (localStorage.getItem('parvus_user_plan') || 'free').toLowerCase();
      const localPlan = localPlanRaw === 'admin' ? 'free' : localPlanRaw;
      const localCotas = parseInt(localStorage.getItem('parvus_project_cotas') || '0', 10);
      const isPaidLocal = ['starter', 'single_project', 'maker', 'studio', 'corporate', 'enterprise', 'pro', 'agency'].includes(localPlan);

      if (isPaidLocal || localCotas > 0) {
        const activePlan = localPlan !== 'free' ? localPlan : 'single_project';
        const limit = activePlan === 'single_project' || activePlan === 'starter'
          ? 4
          : activePlan === 'maker' || activePlan === 'pro'
            ? 20
            : 40;
        const used = parseInt(localStorage.getItem('parvus_generations_done') || '0', 10);
        const rem = Math.max(0, limit - used);

        setStatus({
          allowed: rem > 0,
          usedThisMonth: used,
          limit,
          plan: activePlan,
          remainingGenerations: rem,
          hardwareRemaining: rem,
          softwareRemaining: rem,
          exportCreditsRemaining: 999999,
          canExport: true,
          isWhiteLabel: ['studio', 'corporate', 'enterprise', 'agency'].includes(activePlan),
          expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
          daysUntilNextInvoice: 30,
          loading: false,
        });
        return;
      }

      const guestCount = parseInt(localStorage.getItem('parvus_free_generations_done') || '0', 10);
      const allowed = guestCount < 1;
      setStatus({
        allowed,
        usedThisMonth: guestCount,
        limit: 1,
        plan: 'free',
        remainingGenerations: allowed ? 1 - guestCount : 0,
        hardwareRemaining: allowed ? 1 - guestCount : 0,
        softwareRemaining: allowed ? 1 - guestCount : 0,
        exportCreditsRemaining: 0,
        canExport: false,
        isWhiteLabel: false,
        expiresAt: null,
        daysUntilNextInvoice: 0,
        loading: false,
      });
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        const guestCount = parseInt(localStorage.getItem('parvus_free_generations_done') || '0', 10);
        const allowed = guestCount < 1;
        setStatus({
          allowed,
          usedThisMonth: guestCount,
          limit: 1,
          plan: 'free',
          remainingGenerations: allowed ? 1 - guestCount : 0,
          hardwareRemaining: allowed ? 1 - guestCount : 0,
          softwareRemaining: allowed ? 1 - guestCount : 0,
          exportCreditsRemaining: 0,
          canExport: false,
          isWhiteLabel: false,
          expiresAt: null,
          daysUntilNextInvoice: 0,
          loading: false,
        });
        return;
      }

      const result = await checkGenerationLimit(session.user.id, supabase);

      // Sincroniza o cache local com o saldo real vindo do Supabase (banco é a fonte da verdade)
      try {
        localStorage.setItem('parvus_user_plan', result.plan);
        localStorage.setItem('parvus_project_cotas', String(result.remaining));
      } catch {}

      setStatus({
        allowed: result.allowed,
        usedThisMonth: result.usedThisMonth,
        limit: result.limit,
        plan: result.plan,
        remainingGenerations: result.remaining,
        hardwareRemaining: result.hardwareRemaining ?? 0,
        softwareRemaining: result.softwareRemaining ?? result.remaining,
        exportCreditsRemaining: result.exportCreditsRemaining ?? 0,
        canExport: Boolean(result.canExport),
        isWhiteLabel: Boolean(result.isWhiteLabel),
        expiresAt: (result as any).expiresAt ?? null,
        daysUntilNextInvoice: (result as any).daysUntilNextInvoice ?? 0,
        loading: false,
      });
    } catch (e) {
      console.error(e);
      setStatus({
        allowed: false,
        usedThisMonth: 0,
        limit: 0,
        plan: 'free',
        remainingGenerations: 0,
        hardwareRemaining: 0,
        softwareRemaining: 0,
        exportCreditsRemaining: 0,
        canExport: false,
        isWhiteLabel: false,
        expiresAt: null,
        daysUntilNextInvoice: 0,
        loading: false,
      });
    }
  };

  useEffect(() => {
    refreshLimit();
    const handleAuthChange = () => {
      refreshLimit();
    };
    window.addEventListener('parvus_auth_change', handleAuthChange);
    window.addEventListener('parvus_plan_updated', handleAuthChange);
    window.addEventListener('parvus_entitlements_updated', handleAuthChange);
    return () => {
      window.removeEventListener('parvus_auth_change', handleAuthChange);
      window.removeEventListener('parvus_plan_updated', handleAuthChange);
      window.removeEventListener('parvus_entitlements_updated', handleAuthChange);
    };
  }, []);

  return { ...status, refreshLimit };
}
