// ============================================================================
// PARVUS INTELLIGENCE V2.0 - MONETIZATION, CHECKOUT & PAYWALL ROUTES
// ============================================================================

import express from "express";
import crypto from "crypto";
import rateLimit from "express-rate-limit";
import {
  inMemoryTransactions,
  inMemoryAuditLogs,
  inMemoryWebhookLogs,
  inMemoryProjects,
  inMemoryProfiles,
  inMemoryCoupons,
  inMemoryCouponRedemptions,
  inMemoryLaunchCampaign,
  setInMemoryLaunchCampaign,
  getSupabaseAdmin,
  getPersistentWriteDb,
  persistWebhookEvent,
  PERSISTENCE_UNAVAILABLE_MESSAGE,
  isProductionEnv,
  logSecurityEvent,
  generateQrCodeSvg,
  applyServerPaywall,
  buildCompleteProjectZipBuffer,
  TransactionRecord,
  ProjectRecord,
  UserProfileRecord,
  PromotionalCouponRecord,
  LaunchCampaignRecord
} from "./monetizationService";
import { ensureSimulationContract } from "./iotRepairHelper";
import { CURATED_SHOWROOM_PROJECTS } from "./showroomData";
import {
  getOfferPrice,
  getExpectedMinimumPrice as getPricingExpectedMin,
  PRICING_CONFIG,
  isKnownOfferType,
  resolveCanonicalPlanKey,
  resolveProfilePlanColumn,
  getPlanRank,
  normalizeBillingCycle,
  getPlanGenerationLimit
} from "./pricing";
import { sendRenewalReminderEmail } from "./renewalNotificationService";

export const monetizationRouter = express.Router();

// ----------------------------------------------------------------------------
// HELPERS DE PRODUÇÃO
// ----------------------------------------------------------------------------
function hasRealMercadoPago(): boolean {
  const t = process.env.MP_ACCESS_TOKEN?.trim();
  return Boolean(t && t !== 'SUA_CHAVE_AQUI' && !t.startsWith('YOUR_') && t.length > 20);
}

/** URL pública https do site (Mercado Pago rejeita localhost em notification_url). */
function getPublicAppUrl(): string | null {
  let url = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (!url && process.env.RENDER_EXTERNAL_URL) url = process.env.RENDER_EXTERNAL_URL.trim().replace(/\/+$/, '');
  if (!url && process.env.VERCEL_PROJECT_PRODUCTION_URL) url = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return url.startsWith('https://') ? url : null;
}

async function fetchMpPayment(paymentId: string): Promise<any | null> {
  const token = process.env.MP_ACCESS_TOKEN?.trim();
  if (!token) return null;
  try {
    const r = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return r.ok ? await r.json() : null;
  } catch (e) {
    console.error('[MP] Falha ao consultar pagamento', paymentId, e);
    return null;
  }
}

export const MASTER_ADMIN_EMAIL = 'rehitutcontato@gmail.com';

/** Retorna o valor mínimo esperado em R$ para cada modalidade comercial (M5) */
export function getExpectedMinimumPrice(tipo?: string, billingCycle?: string): number {
  return getPricingExpectedMin(tipo, billingCycle);
}

/** Valida a assinatura x-signature do webhook (M5: fail-closed em produção sem MP_WEBHOOK_SECRET). */
export function verifyMpWebhookSignature(req: express.Request, dataId: string): boolean {
  const secret = process.env.MP_WEBHOOK_SECRET?.trim();
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      console.error('[SECURITY M5] MP_WEBHOOK_SECRET ausente em produção. Rejeitando webhook por segurança (fail-closed).');
      return false;
    }
    return true; // apenas em desenvolvimento sem segredo configurado
  }
  const sigHeader = String(req.headers['x-signature'] || '');
  const requestId = String(req.headers['x-request-id'] || '');
  const parts = Object.fromEntries(sigHeader.split(',').map(p => p.trim().split('=') as [string, string]));
  if (!parts.ts || !parts.v1) return false;
  const manifest = `id:${String(dataId).toLowerCase()};request-id:${requestId};ts:${parts.ts};`;
  const expected = crypto.createHmac('sha256', secret).update(manifest).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(parts.v1));
  } catch {
    return false;
  }
}

const processedApprovedPayments = new Set<string>();

/** Extrai o IP real do cliente com suporte a proxies, Cloudflare e cabeçalhos padrão */
export function extractClientIp(req: express.Request): string {
  if (req.ip) return req.ip;
  const cfIp = req.headers['cf-connecting-ip'];
  if (typeof cfIp === 'string' && cfIp.trim()) return cfIp.trim();
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) return realIp.trim();
  const sock = req.socket?.remoteAddress;
  return String(sock || '127.0.0.1').replace(/^.*:/, '');
}

/**
 * Atualiza o perfil no Supabase de forma auto-regenerativa (Graceful Schema Degradation).
 * Se colunas granulares não existirem no schema cache do PostgREST (PGRST204),
 * remove iterativamente as colunas ausentes e garante que a atualização seja concluída sem falhas.
 */
export async function safeUpdateSupabaseProfile(sb: any, targetId: string, updates: Record<string, any>) {
  if (!sb || !targetId) return { success: false, error: 'Supabase ou targetId ausente' };
  const currentUpdates: Record<string, any> = { ...updates };

  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      const { error } = await sb.from('profiles').update(currentUpdates).eq('id', targetId);
      if (!error) return { success: true };

      const msg = error.message || '';
      console.warn(`[SAFE PROFILE UPDATE] Tentativa ${attempt + 1}: ${msg}`);

      // Detecta erro PGRST204: Could not find the 'xyz' column of 'profiles' in the schema cache
      const colMatch = msg.match(/Could not find the '([^']+)' column/i) || msg.match(/column "([^"]+)" of relation "profiles" does not exist/i);
      if (colMatch && colMatch[1]) {
        const missingCol = colMatch[1];
        delete currentUpdates[missingCol];
        continue;
      }

      // Se falhou por outro motivo e ainda tem colunas não-universais, tenta o conjunto estritamente seguro
      if (attempt === 0) {
        const coreFallback: Record<string, any> = {
          updated_at: new Date().toISOString()
        };
        if (updates.plano !== undefined) coreFallback.plano = updates.plano;
        if (updates.geracoes_limite !== undefined) coreFallback.geracoes_limite = updates.geracoes_limite;
        if (updates.geracoes_usadas_mes !== undefined) coreFallback.geracoes_usadas_mes = updates.geracoes_usadas_mes;
        const { error: coreErr } = await sb.from('profiles').update(coreFallback).eq('id', targetId);
        if (!coreErr) return { success: true };
      }

      return { success: false, error: error.message };
    } catch (err: any) {
      console.error('[SAFE PROFILE UPDATE] Exceção na atualização do perfil:', err);
      return { success: false, error: err.message };
    }
  }

  return { success: false, error: 'Excedido número de tentativas de degradação de schema' };
}

/** Aplica a aprovação (desbloqueia projeto / ativa plano) de forma estritamente idempotente. */
export async function applyPaymentApproval(
  paymentId: string,
  info: { projectId?: string; userId?: string; tipo?: string; userEmail?: string; billingCycle?: 'monthly' | 'annual' | string }
) {
  const txn = inMemoryTransactions.get(paymentId);
  const projectId = info.projectId || txn?.project_id;
  const userId = info.userId || txn?.user_id;
  const tipo = info.tipo || txn?.tipo;
  const userEmail = info.userEmail || txn?.user_email;
  const rawCycle = info.billingCycle || (txn?.metadata as any)?.billing_cycle || 'monthly';
  const durationDays = rawCycle === 'annual' ? 365 : 30;

  // Idempotência em memória: evita que webhook + polling creditem 2x a mesma compra
  const alreadyProcessedInMemory = processedApprovedPayments.has(String(paymentId));
  processedApprovedPayments.add(String(paymentId));

  if (txn) {
    txn.status = 'approved';
    txn.updated_at = new Date().toISOString();
  }

  if (projectId && inMemoryProjects.has(projectId)) {
    const p = inMemoryProjects.get(projectId)!;
    p.is_unlocked = true;
    p.unlocked_at = new Date().toISOString();
  }

  if (alreadyProcessedInMemory) {
    return { success: true, projectId, userId, tipo, duplicate: true };
  }

  if (userId) {
    const existingMemProf = inMemoryProfiles.get(userId) || {
      id: userId,
      email: userEmail || `${userId}@parvus.local`,
      nome: userId,
      plano: 'free',
      role: 'user',
      geracoes_usadas_mes: 0,
      geracoes_limite: 1,
      is_admin: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const canonicalKey = resolveCanonicalPlanKey(tipo);
    const cfg = PRICING_CONFIG[canonicalKey];
    const newPlanColumn = resolveProfilePlanColumn(tipo);
    const newRank = getPlanRank(canonicalKey);
    const currentPlan = String(existingMemProf.plano || 'free').toLowerCase();
    const currentExp = existingMemProf.plano_expira_em;
    const hasActivePeriod = Boolean(
      currentExp && !isNaN(new Date(currentExp).getTime()) && new Date(currentExp).getTime() > Date.now()
    );
    const currentRank = hasActivePeriod ? getPlanRank(currentPlan) : 0;

    let baseTimeMs = Date.now();
    let finalPlan = newPlanColumn;
    let finalLimit: number = cfg.totalGenerationsPool;
    let finalSeats: number = typeof cfg.seats === 'number' ? cfg.seats : 1;
    let finalWhiteLabel: boolean = Boolean(cfg.whiteLabel);

    if (hasActivePeriod && currentRank === newRank) {
      baseTimeMs = Math.max(Date.now(), new Date(currentExp!).getTime());
    } else if (hasActivePeriod && currentRank > newRank) {
      finalPlan = currentPlan as any;
      finalLimit = Math.max(Number(existingMemProf.geracoes_limite || 0), cfg.totalGenerationsPool);
      finalSeats = Math.max(Number(existingMemProf.empresa_assentos || 1), finalSeats);
      finalWhiteLabel = Boolean(existingMemProf.is_whitelabel || finalWhiteLabel);
      baseTimeMs = Math.max(Date.now(), new Date(currentExp!).getTime());
    }

    const expiraEm = new Date(baseTimeMs + durationDays * 86400000).toISOString();
    existingMemProf.plano = finalPlan;
    existingMemProf.plano_expira_em = expiraEm;
    existingMemProf.geracoes_limite = finalLimit;
    existingMemProf.creditos_hardware_limite = finalLimit;
    existingMemProf.creditos_software_limite = finalLimit;
    existingMemProf.exportacoes_limite = finalLimit;
    existingMemProf.empresa_assentos = finalSeats;
    existingMemProf.is_whitelabel = finalWhiteLabel;
    existingMemProf.geracoes_usadas_mes = 0;
    existingMemProf.updated_at = new Date().toISOString();
    inMemoryProfiles.set(userId, existingMemProf);
  }

  const sb = await getSupabaseAdmin();
  if (sb) {
    try {
      // 1. Executa a RPC atômica SECURITY DEFINER para garantir gravação em transactions + profiles
      //    mesmo quando o backend opera com anon key ou quando a transação ainda não existia no banco.
      const rpcAmount = txn?.valor || getOfferPrice(tipo || 'single_project_unlock', rawCycle === 'annual' ? 'annual' : 'monthly').amount;
      let rpcCredited = false;
      try {
        const { data: rpcData, error: rpcErr } = await sb.rpc('confirm_and_persist_payment', {
          p_mp_payment_id: String(paymentId),
          p_user_id: userId && !String(userId).startsWith('anon_') ? userId : null,
          p_user_email: userEmail || null,
          p_tipo: tipo || 'single_project_unlock',
          p_valor: rpcAmount,
          p_billing_cycle: rawCycle,
          p_project_id: projectId || null,
          p_payment_method: (txn?.metadata as any)?.payment_method || 'pix'
        });
        if (!rpcErr && rpcData && (rpcData as any).success) {
          rpcCredited = true;
        }
      } catch {
        // Continua para o fallback direto abaixo caso a migration RPC ainda não tenha sido aplicada
      }

      // 2. Fallback direto resiliente em transactions e profiles
      const { data: existingTxn } = await sb
        .from('transactions')
        .select('id, status, metadata')
        .eq('mp_payment_id', String(paymentId))
        .maybeSingle();

      const wasAlreadyApprovedInDb = Boolean(
        existingTxn &&
        existingTxn.status === 'approved' &&
        (existingTxn.metadata as any)?.profile_credited === true
      );

      if (!existingTxn) {
        await sb.from('transactions').insert({
          user_id: userId && !String(userId).startsWith('anon_') ? userId : null,
          project_id: projectId || null,
          mp_payment_id: String(paymentId),
          tipo: tipo || 'single_project_unlock',
          status: 'approved',
          valor: rpcAmount,
          user_email: userEmail || null,
          approved_at: new Date().toISOString(),
          metadata: { billing_cycle: rawCycle, profile_credited: true },
          updated_at: new Date().toISOString()
        });
      } else if (existingTxn.status !== 'approved') {
        await sb
          .from('transactions')
          .update({
            status: 'approved',
            approved_at: new Date().toISOString(),
            metadata: { ...(existingTxn.metadata || {}), profile_credited: true },
            updated_at: new Date().toISOString()
          })
          .eq('mp_payment_id', String(paymentId));
      }

      if (projectId) {
        await sb
          .from('projects')
          .update({ is_unlocked: true, exportavel: true, unlocked_at: new Date().toISOString() })
          .eq('id', projectId);
      }

      if (!wasAlreadyApprovedInDb && !rpcCredited) {
        const mesAtual = new Date().toISOString().slice(0, 7);

        let targetProfile: any = null;
        if (userId && !String(userId).startsWith('anon_')) {
          const { data } = await sb
            .from('profiles')
            .select('id, plano, plano_expira_em, current_period_end, geracoes_limite, geracoes_usadas_mes, creditos_hardware_limite, creditos_software_limite, exportacoes_limite, empresa_assentos, is_whitelabel')
            .eq('id', userId)
            .maybeSingle();
          if (!data) {
            const { data: legacy } = await sb
              .from('profiles')
              .select('id, plano, plano_expira_em, geracoes_limite, geracoes_usadas_mes')
              .eq('id', userId)
              .maybeSingle();
            targetProfile = legacy;
          } else {
            targetProfile = data;
          }
        }
        if (!targetProfile && userEmail) {
          const { data } = await sb
            .from('profiles')
            .select('id, plano, plano_expira_em, current_period_end, geracoes_limite, geracoes_usadas_mes, creditos_hardware_limite, creditos_software_limite, exportacoes_limite, empresa_assentos, is_whitelabel')
            .eq('email', userEmail)
            .maybeSingle();
          if (!data) {
            const { data: legacy } = await sb
              .from('profiles')
              .select('id, plano, plano_expira_em, geracoes_limite, geracoes_usadas_mes')
              .eq('email', userEmail)
              .maybeSingle();
            targetProfile = legacy;
          } else {
            targetProfile = data;
          }
        }

        if (targetProfile) {
          const canonicalKey = resolveCanonicalPlanKey(tipo);
          const cfg = PRICING_CONFIG[canonicalKey];
          const newPlanColumn = resolveProfilePlanColumn(tipo);
          const newRank = getPlanRank(canonicalKey);
          const currentPlan = String(targetProfile.plano || 'free').toLowerCase();
          const currentExp = targetProfile.plano_expira_em || targetProfile.current_period_end;
          const hasActivePeriod = Boolean(currentExp && !isNaN(new Date(currentExp).getTime()) && new Date(currentExp).getTime() > Date.now());
          const currentRank = hasActivePeriod ? getPlanRank(currentPlan) : 0;

          // Extensão justa na renovação antecipada + proteção contra downgrade acidental (Starter não encolhe Pro/Studio ativo)
          let baseTimeMs = Date.now();
          let finalPlan = newPlanColumn;
          let finalLimit: number = cfg.totalGenerationsPool;
          let finalSeats: number = typeof cfg.seats === 'number' ? cfg.seats : 1;
          let finalWhiteLabel: boolean = Boolean(cfg.whiteLabel);

          if (hasActivePeriod && currentRank === newRank) {
            baseTimeMs = Math.max(Date.now(), new Date(currentExp).getTime());
          } else if (hasActivePeriod && currentRank > newRank) {
            finalPlan = currentPlan as any;
            finalLimit = Math.max(Number(targetProfile.geracoes_limite || 0), cfg.totalGenerationsPool);
            finalSeats = Math.max(Number(targetProfile.empresa_assentos || 1), finalSeats);
            finalWhiteLabel = Boolean(targetProfile.is_whitelabel || finalWhiteLabel);
            baseTimeMs = Math.max(Date.now(), new Date(currentExp).getTime());
          }

          const expiraEm = new Date(baseTimeMs + durationDays * 86400000).toISOString();

          await safeUpdateSupabaseProfile(sb, targetProfile.id, {
            plano: finalPlan,
            subscription_status: 'active',
            plano_expira_em: expiraEm,
            current_period_end: expiraEm,
            geracoes_limite: finalLimit,
            creditos_hardware_limite: finalLimit,
            creditos_software_limite: finalLimit,
            exportacoes_limite: finalLimit,
            empresa_assentos: finalSeats,
            is_whitelabel: finalWhiteLabel,
            geracoes_usadas_mes: 0,
            creditos_hardware_usados: 0,
            creditos_software_usados: 0,
            mes_referencia: mesAtual,
            updated_at: new Date().toISOString()
          });
        }
      }
    } catch (dbErr) {
      console.error('[MP] Erro ao persistir aprovação no Supabase:', dbErr);
    }
  }
  return { success: true, projectId, userId, tipo };
}

/** Revoga aprovação de pagamento (estorno, cancelamento, contestação) de forma idempotente preservando status exato (AUD2-01 / P0-07) */
export async function applyPaymentRevocation(
  paymentId: string,
  info: { projectId?: string; userId?: string; tipo?: string; reason?: 'refunded' | 'charged_back' | 'cancelled' }
) {
  const txn = inMemoryTransactions.get(paymentId);
  const projectId = info.projectId || txn?.project_id;
  const userId = info.userId || txn?.user_id;
  const tipo = info.tipo || txn?.tipo;
  const exactStatus: 'refunded' | 'charged_back' | 'cancelled' =
    info.reason === 'refunded' || info.reason === 'charged_back' ? info.reason : 'cancelled';
  const nowIso = new Date().toISOString();

  processedApprovedPayments.delete(String(paymentId));

  if (txn) {
    txn.status = exactStatus;
    txn.updated_at = nowIso;
  }

  // P0-07: Revoga exportavel e is_unlocked EXCLUSIVAMENTE em estorno/chargeback/cancelamento
  if (projectId && inMemoryProjects.has(projectId)) {
    const p = inMemoryProjects.get(projectId)!;
    p.is_unlocked = false;
    p.exportavel = false;
    p.updated_at = nowIso;
  }

  if (userId && inMemoryProfiles.has(userId)) {
    const prof = inMemoryProfiles.get(userId)!;
    prof.plano = 'free';
    prof.subscription_status = exactStatus;
    prof.plano_expira_em = null;
    prof.geracoes_limite = 1;
    prof.creditos_hardware_limite = 1;
    prof.creditos_software_limite = 1;
    prof.exportacoes_limite = 0;
    prof.empresa_assentos = 1;
    prof.is_whitelabel = false;
    prof.updated_at = nowIso;
  }

  const sb = await getSupabaseAdmin();
  if (sb) {
    try {
      const txnUpdate: Record<string, any> = { status: exactStatus, updated_at: nowIso };
      if (exactStatus === 'refunded' || exactStatus === 'charged_back') {
        txnUpdate.refunded_at = nowIso;
      }
      await sb
        .from('transactions')
        .update(txnUpdate)
        .eq('mp_payment_id', String(paymentId));

      if (projectId) {
        await sb
          .from('projects')
          .update({ is_unlocked: false, exportavel: false, updated_at: nowIso })
          .eq('id', projectId);
      }

      if (userId && !String(userId).startsWith('anon_')) {
        await safeUpdateSupabaseProfile(sb, userId, {
          plano: 'free',
          subscription_status: exactStatus,
          plano_expira_em: null,
          current_period_end: null,
          geracoes_limite: 1,
          creditos_hardware_limite: 1,
          creditos_software_limite: 1,
          exportacoes_limite: 0,
          empresa_assentos: 1,
          is_whitelabel: false,
          updated_at: nowIso
        });
      }
    } catch (e) {
      console.error('[MP] Erro ao revogar pagamento no Supabase:', e);
    }
  }
  return { projectId, userId, tipo, status: exactStatus };
}

// ----------------------------------------------------------------------------
// 0. ENTITLEMENTS E COTAS DO USUÁRIO LOGADO (FONTE DA VERDADE SERVER-SIDE - L4 / C2 / P0-07 / AUD2-02)
// ----------------------------------------------------------------------------
monetizationRouter.get("/api/me/entitlements", async (req, res) => {
  try {
    const authHeader = String(req.headers["authorization"] || "").trim();
    if (!authHeader.toLowerCase().startsWith("bearer ")) {
      return res.status(401).json({ success: false, error: "Token JWT ausente." });
    }
    const jwt = authHeader.slice(7).trim();
    const sb = await getSupabaseAdmin();
    if (!sb) {
      return res.status(503).json({ success: false, error: "Supabase indisponível no servidor." });
    }

    const { data: userData, error: userErr } = await sb.auth.getUser(jwt);
    if (userErr || !userData?.user) {
      return res.status(401).json({ success: false, error: "Sessão inválida ou expirada." });
    }

    const userId = userData.user.id;
    const email = (userData.user.email || "").toLowerCase().trim();
    const isMasterAdmin = email === "rehitutcontato@gmail.com";

    let profile: any = null;
    const { data: granularProf, error: profErr } = await sb
      .from("profiles")
      .select("plano, subscription_status, geracoes_usadas_mes, geracoes_limite, creditos_hardware_limite, creditos_hardware_usados, creditos_software_limite, creditos_software_usados, exportacoes_limite, exportacoes_usadas, is_whitelabel, empresa_assentos, plano_expira_em, current_period_end, mp_preapproval_id, mp_preapproval_status, is_admin, role")
      .eq("id", userId)
      .maybeSingle();

    if (profErr || !granularProf) {
      const { data: legacyProf } = await sb
        .from("profiles")
        .select("plano, geracoes_usadas_mes, geracoes_limite, is_whitelabel, plano_expira_em, is_admin, role")
        .eq("id", userId)
        .maybeSingle();
      profile = legacyProf;
    } else {
      profile = granularProf;
    }

    if (isMasterAdmin) {
      return res.json({
        success: true,
        userId,
        email,
        plan: "admin",
        subscriptionStatus: "active",
        isAdmin: true,
        isUnlimited: true,
        limit: null,
        usedThisMonth: profile?.geracoes_usadas_mes || 0,
        remaining: null,
        hardwareLimit: 999999,
        hardwareUsed: profile?.creditos_hardware_usados || 0,
        hardwareRemaining: 999999,
        softwareLimit: 999999,
        softwareUsed: profile?.creditos_software_usados || 0,
        softwareRemaining: 999999,
        exportCreditsLimit: 999999,
        exportCreditsUsed: profile?.exportacoes_usadas || 0,
        exportCreditsRemaining: 999999,
        canExport: true,
        hasExportableProjects: true,
        isWhiteLabel: true,
        seats: 999,
        trialExpiresAt: null,
        daysUntilNextInvoice: 999
      });
    }

    let rawPlan = (profile?.plano || "free").toLowerCase();
    const rawExp = profile?.plano_expira_em || profile?.current_period_end || null;
    const expiraAt = rawExp ? new Date(rawExp) : null;
    const isExpired = Boolean(expiraAt && !isNaN(expiraAt.getTime()) && new Date() > expiraAt);
    const daysUntilNextInvoice = (expiraAt && !isNaN(expiraAt.getTime()) && expiraAt > new Date())
      ? Math.max(0, Math.ceil((expiraAt.getTime() - Date.now()) / 86400000))
      : 0;

    if (isExpired && rawPlan !== 'admin' && rawPlan !== 'free') {
      rawPlan = 'free';
      try {
        await sb.from('profiles').update({
          plano: 'free',
          subscription_status: 'expired',
          geracoes_limite: 1,
          creditos_hardware_limite: 1,
          creditos_software_limite: 1,
          exportacoes_limite: 0,
          updated_at: new Date().toISOString()
        }).eq('id', userId);
      } catch {
        // Ignora erro de update defensivamente
      }
    }

    // P1-03: Verifica se o usuário free é membro ativo de uma equipe Studio Lab
    let teamOwnerProfile: any = null;
    if (rawPlan === 'free') {
      try {
        const { data: membership } = await sb
          .from('team_members')
          .select('owner_id')
          .or(`member_user_id.eq.${userId},member_email.eq.${email}`)
          .eq('status', 'active')
          .limit(1)
          .maybeSingle();
        if (membership?.owner_id) {
          const { data: ownerProf } = await sb
            .from('profiles')
            .select('plano, plano_expira_em, current_period_end, geracoes_limite, geracoes_usadas_mes, is_whitelabel')
            .eq('id', membership.owner_id)
            .maybeSingle();
          const ownerExp = ownerProf?.plano_expira_em || ownerProf?.current_period_end;
          const ownerActive = Boolean(ownerProf && (!ownerExp || new Date(ownerExp) > new Date()));
          if (ownerActive && ['studio', 'studio_lab', 'corporate', 'agency', 'enterprise', 'admin'].includes(String(ownerProf?.plano || '').toLowerCase())) {
            teamOwnerProfile = ownerProf;
            rawPlan = 'studio';
          }
        }
      } catch {
        // Tabela team_members opcional antes da migration ser aplicada
      }
    }

    const safePlan = rawPlan === "admin" ? "free" : rawPlan;
    const effectiveProfile = teamOwnerProfile || profile;

    // AUD2-02: Cotas ancoradas estritamente no ciclo pago (sem reset mágico no dia 1 do calendário)
    const defaultPlanLimit = getPlanGenerationLimit(safePlan);
    const limit = safePlan === "free" ? 1 : (typeof effectiveProfile?.geracoes_limite === "number" ? effectiveProfile.geracoes_limite : defaultPlanLimit);
    const usedThisMonth = typeof effectiveProfile?.geracoes_usadas_mes === "number" ? effectiveProfile.geracoes_usadas_mes : 0;

    const hardwareLimit = typeof effectiveProfile?.creditos_hardware_limite === "number"
      ? effectiveProfile.creditos_hardware_limite
      : limit;
    const hardwareUsed = typeof effectiveProfile?.creditos_hardware_usados === "number"
      ? effectiveProfile.creditos_hardware_usados
      : usedThisMonth;

    const softwareLimit = typeof effectiveProfile?.creditos_software_limite === "number"
      ? effectiveProfile.creditos_software_limite
      : limit;
    const softwareUsed = typeof effectiveProfile?.creditos_software_usados === "number"
      ? effectiveProfile.creditos_software_usados
      : usedThisMonth;

    const isPlanEntitled = !isExpired && ["starter", "single_project", "cota_avulsa", "maker", "pro_builder", "studio", "studio_lab", "corporate", "enterprise", "pro", "agency", "squad"].includes(safePlan);
    const exportCreditsLimit = typeof effectiveProfile?.exportacoes_limite === "number"
      ? effectiveProfile.exportacoes_limite
      : (isPlanEntitled ? limit : 0);
    const exportCreditsUsed = typeof effectiveProfile?.exportacoes_usadas === "number"
      ? effectiveProfile.exportacoes_usadas
      : 0;

    const remaining = Math.max(0, limit - usedThisMonth);
    const hardwareRemaining = Math.max(0, Math.min(remaining, hardwareLimit - hardwareUsed));
    const softwareRemaining = Math.max(0, Math.min(remaining, softwareLimit - softwareUsed));
    const exportCreditsRemaining = isPlanEntitled ? Math.max(1, exportCreditsLimit - exportCreditsUsed) : Math.max(0, exportCreditsLimit - exportCreditsUsed);
    const canExport = isPlanEntitled || exportCreditsRemaining > 0;
    const isWhiteLabel = Boolean(!isExpired && (effectiveProfile?.is_whitelabel || ["studio", "studio_lab", "corporate", "enterprise", "agency", "squad"].includes(safePlan)));

    return res.json({
      success: true,
      userId,
      email,
      plan: safePlan,
      subscriptionStatus: isExpired ? "expired" : (profile?.subscription_status || (isPlanEntitled ? "active" : "inactive")),
      isAdmin: false,
      isUnlimited: false,
      isTeamMember: Boolean(teamOwnerProfile),
      limit,
      usedThisMonth,
      remaining,
      hardwareLimit,
      hardwareUsed,
      hardwareRemaining,
      softwareLimit,
      softwareUsed,
      softwareRemaining,
      exportCreditsLimit,
      exportCreditsUsed,
      exportCreditsRemaining,
      canExport,
      isWhiteLabel,
      seats: profile?.empresa_assentos || (isWhiteLabel ? PRICING_CONFIG.studio.seats : 1),
      mpPreapprovalId: profile?.mp_preapproval_id || null,
      mpPreapprovalStatus: profile?.mp_preapproval_status || null,
      trialExpiresAt: rawExp,
      daysUntilNextInvoice
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------------------------------------------------------------
// 1. CHECKOUT MERCADO PAGO (PIX REAL OU MOCK SE CREDENCIAIS AUSENTES)
// ----------------------------------------------------------------------------
// Rate Limiter exclusivo para criação de checkouts financeiros (ALTO-02)
const checkoutRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Muitas tentativas de geração de checkout detectadas neste IP. Para sua segurança, aguarde alguns minutos antes de tentar novamente."
  }
});

/** Normaliza telefone brasileiro para formato E.164 (+55DD9XXXXXXXX) ou retorna null se inválido (P0-06) */
export function normalizeBrazilianWhatsApp(raw?: unknown): string | null {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return null;
  let local = digits;
  if (local.startsWith('55') && (local.length === 12 || local.length === 13)) {
    local = local.slice(2);
  }
  if (local.length < 10 || local.length > 11) return null;
  const ddd = Number(local.slice(0, 2));
  if (!Number.isFinite(ddd) || ddd < 11 || ddd > 99) return null;
  return `+55${local}`;
}

/** Autentica rigorosamente o comprador via Bearer JWT em TODOS os checkouts (P0-06) */
async function authenticateCheckoutUser(req: express.Request): Promise<{
  ok: boolean;
  status?: number;
  error?: string;
  userId?: string;
  email?: string;
  phone?: string | null;
  name?: string;
}> {
  const authHeader = String(req.headers['authorization'] || '').trim();
  if (!authHeader.toLowerCase().startsWith('bearer ')) {
    return {
      ok: false,
      status: 401,
      error: 'Autenticação obrigatória: faça login ou crie sua conta antes de gerar o pagamento.'
    };
  }
  const jwt = authHeader.slice(7).trim();
  if (!jwt || jwt.startsWith('nvapi-') || jwt.startsWith('AIzaSy')) {
    return { ok: false, status: 401, error: 'Token de sessão inválido para checkout.' };
  }

  // Fallback exclusivo para suítes automatizadas fora de produção
  if (process.env.NODE_ENV !== 'production' && jwt.startsWith('test_token_')) {
    const testId = jwt.replace('test_token_', '');
    const mem = inMemoryProfiles.get(testId);
    if (mem) {
      return {
        ok: true,
        userId: testId,
        email: (mem.email || '').trim().toLowerCase(),
        phone: normalizeBrazilianWhatsApp(mem.whatsapp_contato),
        name: mem.nome || 'Cliente Teste'
      };
    }
  }

  const sbAdmin = await getSupabaseAdmin();
  if (!sbAdmin) {
    if (isProductionEnv()) {
      return { ok: false, status: 503, error: PERSISTENCE_UNAVAILABLE_MESSAGE };
    }
    return { ok: false, status: 401, error: 'Sessão não verificada.' };
  }

  try {
    const { data: authData, error: authErr } = await sbAdmin.auth.getUser(jwt);
    if (authErr || !authData?.user) {
      return { ok: false, status: 401, error: 'Sessão expirada ou inválida. Faça login novamente.' };
    }
    const uid = authData.user.id;
    const email = (authData.user.email || '').trim().toLowerCase();
    const metaPhone = (authData.user.user_metadata as any)?.whatsapp_contato || (authData.user.user_metadata as any)?.phone;
    const metaName = (authData.user.user_metadata as any)?.full_name || (authData.user.user_metadata as any)?.nome || '';

    let profilePhone: string | null = normalizeBrazilianWhatsApp(metaPhone);
    let profileName: string = String(metaName || '').trim();

    try {
      const { data: prof } = await sbAdmin
        .from('profiles')
        .select('nome, whatsapp_contato')
        .eq('id', uid)
        .maybeSingle();
      if (prof?.whatsapp_contato) {
        const parsed = normalizeBrazilianWhatsApp(prof.whatsapp_contato);
        if (parsed) profilePhone = parsed;
      }
      if (prof?.nome && !profileName) {
        profileName = String(prof.nome).trim();
      }
    } catch {
      // Coluna opcional em ambientes legados
    }

    return {
      ok: true,
      userId: uid,
      email,
      phone: profilePhone,
      name: profileName
    };
  } catch {
    return { ok: false, status: 401, error: 'Falha ao validar sessão autenticada.' };
  }
}

monetizationRouter.post("/api/checkout/mercadopago", checkoutRateLimiter, async (req, res) => {
  const reqId = crypto.randomUUID().substring(0, 8);
  try {
    const {
      type: rawType,
      tipo,
      projectId,
      planId,
      userName,
      userPhone: rawUserPhone,
      billingCycle = 'monthly'
    } = req.body || {};

    const type = String(tipo || rawType || (planId ? 'plan_' + planId : 'plan_starter')).trim();

    // P0-04: Rejeita modalidades inválidas explicitamente
    if (!isKnownOfferType(type)) {
      return res.status(400).json({
        success: false,
        error: `Modalidade de plano inválida: '${type}'. Utilize plan_starter, plan_pro_builder ou plan_studio_lab.`
      });
    }

    // P0-06: Exige JWT autenticado em TODOS os checkouts (incluindo Starter / single_project_unlock)
    const authUser = await authenticateCheckoutUser(req);
    if (!authUser.ok || !authUser.userId) {
      return res.status(authUser.status || 401).json({
        success: false,
        error: authUser.error || 'Autenticação obrigatória para gerar checkout.'
      });
    }

    // P0-05: Fail-closed absoluto em produção se banco de dados / Service Role estiver indisponível
    const persistDb = await getPersistentWriteDb();
    if (isProductionEnv() && !persistDb) {
      console.error(`[CHECKOUT ${reqId}] BLOQUEADO (P0-05 Fail-Closed): SUPABASE_SERVICE_ROLE_KEY ausente em produção.`);
      return res.status(503).json({
        success: false,
        error: PERSISTENCE_UNAVAILABLE_MESSAGE
      });
    }

    const effectiveUserId = authUser.userId;
    const effectiveUserEmail = authUser.email || 'cliente@parvusintelligence.com';

    // P0-06: Telefone real do comprador (JAMAIS grava o número do fundador como fallback!)
    const normalizedBodyPhone = normalizeBrazilianWhatsApp(rawUserPhone);
    const userPhone = normalizedBodyPhone || authUser.phone || null;
    if (isProductionEnv() && !userPhone) {
      return res.status(400).json({
        success: false,
        code: 'WHATSAPP_REQUIRED',
        error: 'Informe um número de WhatsApp brasileiro válido (com DDD) para prosseguir com o checkout.'
      });
    }
    if (normalizedBodyPhone && !authUser.phone && persistDb) {
      try {
        await persistDb.from('profiles').update({ whatsapp_contato: normalizedBodyPhone }).eq('id', effectiveUserId);
      } catch {
        // Atualização oportunista de telefone no perfil
      }
    }

    const safeUserName = (typeof userName === 'string' && userName.trim())
      ? userName.trim()
      : (authUser.name || 'Cliente Parvus');
    const nameParts = safeUserName.split(/\s+/);
    const firstName = nameParts[0] || 'Cliente';
    const lastName = nameParts.slice(1).join(' ') || 'Parvus';

    // P0-02: Ciclo mensal ou anual propagado de ponta a ponta
    const normalizedCycle: 'monthly' | 'annual' = normalizeBillingCycle(billingCycle);
    const offer = getOfferPrice(type, normalizedCycle);
    const amount = offer.amount;
    const description = offer.description;

    const mpAccessToken = process.env.MP_ACCESS_TOKEN?.trim();
    const hasRealMpCredentials = hasRealMercadoPago();

    let paymentId: string;
    let qrCode: string;
    let qrCodeBase64: string;
    let isMock = true;

    if (hasRealMpCredentials) {
      try {
        console.log(`[CHECKOUT ${reqId}] Chamando API oficial do Mercado Pago V1 (${type}/${normalizedCycle}, R$ ${amount})...`);
        const mpRes = await fetch("https://api.mercadopago.com/v1/payments", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${mpAccessToken}`,
            "X-Idempotency-Key": crypto.randomUUID()
          },
          body: JSON.stringify({
            transaction_amount: amount,
            description,
            payment_method_id: "pix",
            payer: {
              email: effectiveUserEmail,
              first_name: firstName,
              last_name: lastName
            },
            ...(getPublicAppUrl() ? { notification_url: `${getPublicAppUrl()}/api/webhooks/mercadopago` } : {}),
            metadata: {
              user_id: effectiveUserId,
              project_id: projectId,
              tipo: type,
              billing_cycle: normalizedCycle,
              user_email: effectiveUserEmail
            }
          })
        });

        const mpData = await mpRes.json();
        if (mpRes.ok && mpData.id) {
          isMock = false;
          paymentId = String(mpData.id);
          qrCode = mpData.point_of_interaction?.transaction_data?.qr_code || '';
          qrCodeBase64 = mpData.point_of_interaction?.transaction_data?.qr_code_base64
            ? `data:image/png;base64,${mpData.point_of_interaction.transaction_data.qr_code_base64}`
            : generateQrCodeSvg(qrCode || paymentId);
          console.log(`[CHECKOUT ${reqId}] PIX real gerado com sucesso no Mercado Pago. ID: ${paymentId}`);
        } else {
          console.error(`[CHECKOUT ${reqId}] Mercado Pago recusou a cobrança PIX:`, mpData.message, JSON.stringify(mpData.cause || []));
          return res.status(502).json({
            success: false,
            error: `O Mercado Pago não conseguiu gerar o PIX (${mpData.message || mpRes.status}). Tente novamente em instantes.`
          });
        }
      } catch (err: any) {
        console.error(`[CHECKOUT ${reqId}] Falha de rede com Mercado Pago (PIX):`, err.message);
        return res.status(502).json({
          success: false,
          error: 'Falha de comunicação com o Mercado Pago. Tente novamente em instantes.'
        });
      }
    } else {
      if (isProductionEnv()) {
        console.error(`[CHECKOUT ${reqId}] Tentativa de simulação PIX em produção bloqueada (sem credenciais MP).`);
        return res.status(503).json({
          success: false,
          error: 'Processamento de pagamentos PIX temporariamente indisponível no ambiente de produção. Utilize outro método ou contate o suporte.'
        });
      }
      console.log(`[CHECKOUT ${reqId}] Modo Simulação/Mock ativo (sem credenciais MP no ambiente).`);
      paymentId = `mock_pay_${crypto.randomUUID().substring(0, 10)}`;
      qrCode = `00020126580014br.gov.bcb.pix0136parvus-pix-mock520400005303986540${amount.toFixed(2)}5802BR5919PARVUS_INTELLIGENCE6014SANTA_BARBARA62070503***6304${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      qrCodeBase64 = generateQrCodeSvg(qrCode);
    }

    const transaction: TransactionRecord = {
      id: 'txn_' + crypto.randomUUID().substring(0, 8),
      user_id: effectiveUserId,
      project_id: projectId,
      mp_payment_id: paymentId,
      tipo: type,
      status: 'pending',
      valor: amount,
      ciclo: normalizedCycle,
      qr_code: qrCode,
      qr_code_base64: qrCodeBase64,
      user_name: safeUserName,
      user_email: effectiveUserEmail,
      user_phone: userPhone || undefined,
      metadata: { is_mock: isMock, plan_id: planId, billing_cycle: normalizedCycle },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    inMemoryTransactions.set(paymentId, transaction);

    const sb = persistDb;
    if (sb) {
      let persistedOk = false;
      try {
        try {
          const { data: rpcRec, error: rpcRecErr } = await sb.rpc('record_checkout_transaction', {
            p_mp_payment_id: paymentId,
            p_user_id: effectiveUserId,
            p_user_email: effectiveUserEmail,
            p_user_name: safeUserName,
            p_user_phone: userPhone,
            p_project_id: projectId || null,
            p_tipo: type,
            p_status: 'pending',
            p_valor: amount,
            p_payment_method: 'pix',
            p_installments: 1,
            p_ciclo: normalizedCycle,
            p_qr_code: qrCode,
            p_qr_code_base64: qrCodeBase64,
            p_metadata: { is_mock: isMock, plan_id: planId, billing_cycle: normalizedCycle, user_name: safeUserName, user_email: effectiveUserEmail }
          });
          if (!rpcRecErr && rpcRec && (rpcRec as any).success) {
            persistedOk = true;
          }
        } catch {
          // Tenta insert direto abaixo
        }

        if (!persistedOk) {
          const { error: insErr } = await sb.from('transactions').insert({
            user_id: effectiveUserId,
            project_id: projectId || null,
            mp_payment_id: paymentId,
            tipo: type,
            status: 'pending',
            valor: amount,
            valor_original: amount,
            ciclo: normalizedCycle,
            payment_method: 'pix',
            qr_code: qrCode,
            qr_code_base64: qrCodeBase64,
            user_name: safeUserName,
            user_email: effectiveUserEmail,
            user_phone: userPhone,
            expires_at: new Date(Date.now() + 30 * 60000).toISOString(),
            metadata: { is_mock: isMock, plan_id: planId, billing_cycle: normalizedCycle, user_name: safeUserName, user_email: effectiveUserEmail }
          });
          if (!insErr) {
            persistedOk = true;
          } else {
            console.error(`[CHECKOUT ${reqId}] Falha ao persistir transação PIX:`, insErr.message);
          }
        }
      } catch (dbErr: any) {
        console.error(`[CHECKOUT ${reqId}] Exceção na persistência PIX:`, dbErr?.message);
      }

      if (isProductionEnv() && !persistedOk) {
        return res.status(503).json({
          success: false,
          error: PERSISTENCE_UNAVAILABLE_MESSAGE
        });
      }
    }

    await logSecurityEvent('PIX_CHECKOUT_INITIATED', effectiveUserId, req.ip, req.headers['user-agent'], {
      paymentId,
      type,
      billingCycle: normalizedCycle,
      amount,
      isMock
    });

    res.json({
      success: true,
      is_mock: isMock,
      payment_id: paymentId,
      status: 'pending',
      amount,
      billing_cycle: normalizedCycle,
      description,
      qr_code: qrCode,
      qr_code_base64: qrCodeBase64,
      expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString()
    });
  } catch (error: any) {
    console.error(`Erro ao criar checkout Mercado Pago:`, error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------------------------------
// 1.5 CHECKOUT CARTÃO DE CRÉDITO (MENSAL 1X, ANUAL ATÉ 3X OU ASSINATURA RECORRENTE PREAPPROVAL P2-06)
// ----------------------------------------------------------------------------
monetizationRouter.post("/api/checkout/card", checkoutRateLimiter, async (req, res) => {
  const reqId = crypto.randomUUID().substring(0, 8);
  try {
    const {
      type: rawType,
      tipo,
      projectId,
      planId,
      userName,
      userPhone: rawUserPhone,
      installments = 1,
      docType = 'CPF',
      docNumber = '',
      token: rawToken,
      cardToken,
      paymentMethodId,
      issuerId,
      billingCycle = 'monthly',
      recurring = false
    } = req.body || {};

    const type = String(tipo || rawType || (planId ? 'plan_' + planId : 'plan_starter')).trim();
    const token = rawToken || cardToken;

    if (!isKnownOfferType(type)) {
      return res.status(400).json({
        success: false,
        error: `Modalidade de plano inválida: '${type}'.`
      });
    }

    // P0-06: Exige JWT autenticado em TODOS os checkouts de cartão
    const authUser = await authenticateCheckoutUser(req);
    if (!authUser.ok || !authUser.userId) {
      return res.status(authUser.status || 401).json({
        success: false,
        error: authUser.error || 'Autenticação obrigatória para realizar pagamento com cartão.'
      });
    }

    // P0-05: Fail-closed absoluto em produção se banco de dados / Service Role estiver indisponível
    const persistDbCard = await getPersistentWriteDb();
    if (isProductionEnv() && !persistDbCard) {
      console.error(`[CHECKOUT CARD ${reqId}] BLOQUEADO (P0-05 Fail-Closed): SUPABASE_SERVICE_ROLE_KEY ausente em produção.`);
      return res.status(503).json({
        success: false,
        error: PERSISTENCE_UNAVAILABLE_MESSAGE
      });
    }

    const effectiveUserId = authUser.userId;
    const effectiveUserEmail = authUser.email || 'cliente@parvusintelligence.com';
    const normalizedBodyPhone = normalizeBrazilianWhatsApp(rawUserPhone);
    const userPhone = normalizedBodyPhone || authUser.phone || null;

    if (isProductionEnv() && !userPhone) {
      return res.status(400).json({
        success: false,
        code: 'WHATSAPP_REQUIRED',
        error: 'Informe um número de WhatsApp brasileiro válido (com DDD) para prosseguir com o pagamento.'
      });
    }
    if (normalizedBodyPhone && !authUser.phone && persistDbCard) {
      try {
        await persistDbCard.from('profiles').update({ whatsapp_contato: normalizedBodyPhone }).eq('id', effectiveUserId);
      } catch {}
    }

    const safeUserName = (typeof userName === 'string' && userName.trim())
      ? userName.trim()
      : (authUser.name || 'Cliente Parvus');

    const normalizedCycleCard: 'monthly' | 'annual' = normalizeBillingCycle(billingCycle);
    const offerCard = getOfferPrice(type, normalizedCycleCard);
    const amount = offerCard.amount;
    const description = offerCard.description;

    // P1-05: Planos mensais são 1x à vista; planos anuais permitem até 3x
    const isMonthlyCycle = normalizedCycleCard === 'monthly';
    const requestedInstallments = Math.max(1, parseInt(String(installments), 10) || 1);
    const finalInstallments = isMonthlyCycle ? 1 : Math.min(requestedInstallments, 3);

    const mpAccessToken = process.env.MP_ACCESS_TOKEN?.trim();
    const hasRealMpCredentials = hasRealMercadoPago();

    let paymentId: string;
    let preapprovalId: string | undefined;
    let status: 'approved' | 'in_process' | 'rejected' = 'approved';
    let statusDetail = 'accredited';
    let isMock = true;

    if (hasRealMpCredentials) {
      if (!token || !paymentMethodId) {
        return res.status(400).json({
          success: false,
          error: 'Token do cartão ausente. Recarregue a página e tente novamente.'
        });
      }

      const cleanDoc = String(docNumber || '').replace(/\D/g, '');

      // P2-06: Assinatura recorrente automática no cartão via Mercado Pago Preapproval API
      if (Boolean(recurring) && isMonthlyCycle) {
        console.log(`[CHECKOUT CARD ${reqId}] Criando assinatura recorrente MP Preapproval (${type}, R$ ${amount}/mês)...`);
        let preRes: Response;
        try {
          preRes = await fetch("https://api.mercadopago.com/preapproval", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${mpAccessToken}`,
              "X-Idempotency-Key": crypto.randomUUID()
            },
            body: JSON.stringify({
              reason: description,
              external_reference: `${effectiveUserId}:${offerCard.checkoutType}:monthly`,
              payer_email: effectiveUserEmail,
              card_token_id: token,
              auto_recurring: {
                frequency: 1,
                frequency_type: 'months',
                transaction_amount: amount,
                currency_id: 'BRL'
              },
              back_url: `${getPublicAppUrl() || 'https://parvusintelligence.com'}/configuracoes`,
              status: 'authorized'
            })
          });
        } catch (err: any) {
          console.error(`[CHECKOUT CARD ${reqId}] Falha de rede ao criar assinatura MP:`, err.message);
          return res.status(502).json({ success: false, error: 'Falha de comunicação com o Mercado Pago. Tente novamente.' });
        }

        const preData: any = await preRes.json();
        if (!preRes.ok || !preData.id) {
          console.error(`[CHECKOUT CARD ${reqId}] Mercado Pago recusou preapproval:`, preData.message, JSON.stringify(preData.cause || []));
          return res.status(502).json({
            success: false,
            error: `O Mercado Pago não ativou a assinatura recorrente (${preData.message || preRes.status}).`
          });
        }

        isMock = false;
        preapprovalId = String(preData.id);
        paymentId = `pre_${preapprovalId}`;
        status = preData.status === 'authorized' ? 'approved' : preData.status === 'pending' ? 'in_process' : 'rejected';
        statusDetail = preData.status || 'authorized';
      } else {
        console.log(`[CHECKOUT CARD ${reqId}] Enviando cobrança de cartão ao Mercado Pago (${type} / ${normalizedCycleCard}, ${finalInstallments}x, R$ ${amount})...`);
        let mpRes: Response;
        try {
          mpRes = await fetch("https://api.mercadopago.com/v1/payments", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${mpAccessToken}`,
              "X-Idempotency-Key": crypto.randomUUID()
            },
            body: JSON.stringify({
              transaction_amount: amount,
              token,
              description,
              installments: finalInstallments,
              payment_method_id: paymentMethodId,
              ...(issuerId ? { issuer_id: Number(issuerId) } : {}),
              statement_descriptor: 'PARVUS INTELLIGENCE',
              payer: {
                email: effectiveUserEmail,
                identification: { type: docType, number: cleanDoc }
              },
              ...(getPublicAppUrl() ? { notification_url: `${getPublicAppUrl()}/api/webhooks/mercadopago` } : {}),
              metadata: { user_id: effectiveUserId, project_id: projectId, tipo: type, billing_cycle: normalizedCycleCard, user_email: effectiveUserEmail }
            })
          });
        } catch (err: any) {
          console.error(`[CHECKOUT CARD ${reqId}] Falha de rede com Mercado Pago:`, err.message);
          return res.status(502).json({ success: false, error: 'Falha de comunicação com o Mercado Pago. Tente novamente.' });
        }

        const mpData: any = await mpRes.json();
        if (!mpRes.ok || !mpData.id) {
          console.error(`[CHECKOUT CARD ${reqId}] Mercado Pago recusou:`, mpData.message, JSON.stringify(mpData.cause || []));
          return res.status(502).json({
            success: false,
            error: `O Mercado Pago não processou o cartão (${mpData.message || mpRes.status}).`
          });
        }

        isMock = false;
        paymentId = String(mpData.id);
        status = mpData.status === 'approved' ? 'approved' : mpData.status === 'in_process' || mpData.status === 'pending' ? 'in_process' : 'rejected';
        statusDetail = mpData.status_detail || mpData.status;
        console.log(`[CHECKOUT CARD ${reqId}] Pagamento ${paymentId} => ${mpData.status} (${statusDetail})`);
      }
    } else {
      if (isProductionEnv()) {
        console.error(`[CHECKOUT CARD ${reqId}] Tentativa de simulação em produção bloqueada (sem credenciais MP).`);
        return res.status(503).json({
          success: false,
          error: 'Processamento de cartão temporariamente indisponível no ambiente de produção. Utilize o pagamento via PIX ou contate o suporte.'
        });
      }
      isMock = true;
      paymentId = `card_sim_${crypto.randomUUID().substring(0, 10)}`;
      if (Boolean(recurring) && isMonthlyCycle) {
        preapprovalId = `pre_sim_${crypto.randomUUID().substring(0, 8)}`;
      }
      status = 'approved';
      statusDetail = 'accredited';
    }

    const transaction: TransactionRecord = {
      id: 'txn_' + crypto.randomUUID().substring(0, 8),
      user_id: effectiveUserId,
      project_id: projectId,
      mp_payment_id: paymentId,
      mp_preapproval_id: preapprovalId,
      tipo: type,
      status: status === 'approved' ? 'approved' : status === 'rejected' ? 'rejected' : 'pending',
      valor: amount,
      ciclo: normalizedCycleCard,
      qr_code: '',
      qr_code_base64: '',
      user_name: safeUserName,
      user_email: effectiveUserEmail,
      user_phone: userPhone || undefined,
      metadata: {
        is_mock: isMock,
        plan_id: planId,
        billing_cycle: normalizedCycleCard,
        payment_method: preapprovalId ? 'credit_card_recurring' : 'credit_card',
        installments: finalInstallments,
        recurring: Boolean(recurring && isMonthlyCycle),
        mp_preapproval_id: preapprovalId,
        status_detail: statusDetail
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    inMemoryTransactions.set(paymentId, transaction);

    const sb = persistDbCard;
    if (sb) {
      let persistedOk = false;
      try {
        try {
          const { data: rpcRec, error: rpcRecErr } = await sb.rpc('record_checkout_transaction', {
            p_mp_payment_id: paymentId,
            p_user_id: effectiveUserId,
            p_user_email: effectiveUserEmail,
            p_user_name: safeUserName,
            p_user_phone: userPhone,
            p_project_id: projectId || null,
            p_tipo: type,
            p_status: transaction.status,
            p_valor: amount,
            p_payment_method: preapprovalId ? 'credit_card_recurring' : 'credit_card',
            p_installments: finalInstallments,
            p_ciclo: normalizedCycleCard,
            p_qr_code: '',
            p_qr_code_base64: '',
            p_metadata: transaction.metadata
          });
          if (!rpcRecErr && rpcRec && (rpcRec as any).success) {
            persistedOk = true;
          }
        } catch {}

        if (!persistedOk) {
          const { error: insErr } = await sb.from('transactions').insert({
            user_id: effectiveUserId,
            project_id: projectId || null,
            mp_payment_id: paymentId,
            mp_preapproval_id: preapprovalId || null,
            tipo: type,
            status: transaction.status,
            valor: amount,
            valor_original: amount,
            ciclo: normalizedCycleCard,
            payment_method: preapprovalId ? 'credit_card_recurring' : 'credit_card',
            installments: finalInstallments,
            user_name: safeUserName,
            user_email: effectiveUserEmail,
            user_phone: userPhone,
            approved_at: status === 'approved' ? new Date().toISOString() : null,
            metadata: transaction.metadata
          });
          if (!insErr) persistedOk = true;
          else console.error(`[CHECKOUT CARD ${reqId}] Falha ao registrar transação de cartão:`, insErr.message);
        }

        if (preapprovalId) {
          try {
            await sb.from('profiles').update({
              mp_preapproval_id: preapprovalId,
              mp_preapproval_status: status === 'approved' ? 'authorized' : 'pending',
              updated_at: new Date().toISOString()
            }).eq('id', effectiveUserId);
          } catch {}
        }
      } catch (dbErr: any) {
        console.error(`[CHECKOUT CARD ${reqId}] Falha de conexão:`, dbErr);
        if (isProductionEnv()) {
          return res.status(503).json({ success: false, error: PERSISTENCE_UNAVAILABLE_MESSAGE });
        }
      }
      if (isProductionEnv() && !persistedOk) {
        return res.status(503).json({ success: false, error: PERSISTENCE_UNAVAILABLE_MESSAGE });
      }
    }

    if (status === 'approved') {
      await applyPaymentApproval(paymentId, {
        projectId,
        userId: effectiveUserId,
        tipo: type,
        userEmail: effectiveUserEmail,
        billingCycle: normalizedCycleCard
      });

      await logSecurityEvent('CARD_PAYMENT_APPROVED', effectiveUserId, req.ip, req.headers['user-agent'], {
        paymentId,
        preapprovalId,
        projectId,
        type,
        billingCycle: normalizedCycleCard,
        amount,
        installments: finalInstallments,
        recurring: Boolean(recurring && isMonthlyCycle)
      });
    }

    res.json({
      success: true,
      payment_id: paymentId,
      preapproval_id: preapprovalId,
      status,
      status_detail: statusDetail,
      billing_cycle: normalizedCycleCard,
      installments: finalInstallments,
      recurring: Boolean(recurring && isMonthlyCycle),
      is_unlocked: status === 'approved',
      is_mock: isMock,
      transaction
    });
  } catch (error: any) {
    console.error("Erro no checkout de cartão:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------------------------------
// 2. SIMULAÇÃO DE APROVAÇÃO IMEDIATA (BOTÃO DE TESTE PARA DESENVOLVIMENTO)
// ----------------------------------------------------------------------------
monetizationRouter.post("/api/checkout/simulate-approval", async (req, res) => {
  try {
    // M4: Em produção ou com credenciais reais do Mercado Pago, simulação é estritamente proibida.
    if (process.env.NODE_ENV === 'production' || hasRealMercadoPago()) {
      return res.status(403).json({ success: false, error: "Simulação desabilitada em produção." });
    }
    const { payment_id, projectId } = req.body || {};
    if (!payment_id) {
      return res.status(400).json({ success: false, error: "payment_id é obrigatório." });
    }

    // M4: Busca transação original no banco ou em memória e ignora userId/type vindos do body se a transação existir
    let txn = inMemoryTransactions.get(String(payment_id));
    if (!txn) {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data: dbTxn } = await sb
          .from('transactions')
          .select('*')
          .eq('mp_payment_id', String(payment_id))
          .maybeSingle();
        if (dbTxn) {
          txn = {
            id: dbTxn.id,
            user_id: dbTxn.user_id,
            project_id: dbTxn.project_id,
            mp_payment_id: dbTxn.mp_payment_id,
            tipo: dbTxn.tipo,
            status: dbTxn.status,
            valor: Number(dbTxn.valor || 97),
            qr_code: dbTxn.qr_code || '',
            qr_code_base64: '',
            user_email: dbTxn.user_email,
            created_at: dbTxn.created_at,
            updated_at: dbTxn.updated_at
          };
          inMemoryTransactions.set(String(payment_id), txn);
        }
      }
    }

    if (!txn) {
      return res.status(404).json({
        success: false,
        error: "Transação PIX de origem não encontrada para simulação."
      });
    }

    const targetProjectId = txn.project_id || projectId;
    const targetUserId = txn.user_id;
    const targetType = txn.tipo;

    await applyPaymentApproval(String(payment_id), {
      projectId: targetProjectId,
      userId: targetUserId,
      tipo: targetType,
      userEmail: txn.user_email
    });

    await logSecurityEvent('PIX_PAYMENT_APPROVED_SIMULATION', targetUserId, req.ip, req.headers['user-agent'], {
      payment_id,
      projectId: targetProjectId,
      type: targetType
    });

    res.json({
      success: true,
      status: 'approved',
      message: 'Pagamento PIX simulado e aprovado com sucesso!',
      transaction: txn
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------------------------------
// 3. CONSULTA DE STATUS DE TRANSAÇÃO (POLLING DO MODAL)
// ----------------------------------------------------------------------------
monetizationRouter.get("/api/checkout/status/:paymentId", async (req, res) => {
  try {
    const paymentId = req.params.paymentId;
    let txn = inMemoryTransactions.get(paymentId);
    let mpStatus: string | undefined;

    // Pagamentos reais: o Mercado Pago é a fonte da verdade (funciona sem webhook e em serverless)
    if (hasRealMercadoPago() && /^\d+$/.test(paymentId) && txn?.status !== 'approved') {
      const mpPayment = await fetchMpPayment(paymentId);
      if (mpPayment) {
        mpStatus = mpPayment.status;
        if (mpPayment.status === 'approved') {
          const md = mpPayment.metadata || {};
          const expectedMin = getExpectedMinimumPrice(md.tipo, md.billing_cycle === 'annual' ? 'annual' : 'monthly');
          const paidAmount = Number(mpPayment.transaction_amount || 0);
          if (paidAmount + 0.01 >= expectedMin) {
            await applyPaymentApproval(paymentId, {
              projectId: md.project_id,
              userId: md.user_id,
              tipo: md.tipo,
              userEmail: md.user_email || mpPayment.payer?.email,
              billingCycle: md.billing_cycle
            });
            txn = inMemoryTransactions.get(paymentId) || txn;
            const safeTxn = txn ? {
              id: txn.id,
              status: txn.status,
              tipo: txn.tipo,
              valor: txn.valor,
              created_at: txn.created_at,
              updated_at: txn.updated_at
            } : null;
            return res.json({
              success: true,
              status: 'approved',
              is_unlocked: true,
              transaction: safeTxn
            });
          }
        }
        if (['cancelled', 'rejected', 'expired'].includes(mpPayment.status)) {
          const safeTxn = txn ? {
            id: txn.id,
            status: txn.status,
            tipo: txn.tipo,
            valor: txn.valor,
            created_at: txn.created_at,
            updated_at: txn.updated_at
          } : null;
          return res.json({ success: true, status: mpPayment.status, is_unlocked: false, transaction: safeTxn });
        }
      }
    }

    // Se estiver no Supabase
    if (!txn || txn.status === 'pending') {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data } = await sb.from('transactions').select('*').eq('mp_payment_id', paymentId).single();
        if (data) {
          if (!txn) {
            txn = {
              id: data.id,
              user_id: data.user_id,
              project_id: data.project_id,
              mp_payment_id: data.mp_payment_id,
              tipo: data.tipo,
              status: data.status,
              valor: Number(data.valor),
              qr_code: data.qr_code || '',
              qr_code_base64: '',
              created_at: data.created_at,
              updated_at: data.updated_at
            };
            inMemoryTransactions.set(paymentId, txn);
          } else {
            txn.status = data.status;
          }
        }
      }
    }

    const isUnlocked = txn?.status === 'approved';
    const safeTxn = txn ? {
      id: txn.id,
      status: txn.status,
      tipo: txn.tipo,
      valor: txn.valor,
      created_at: txn.created_at,
      updated_at: txn.updated_at
    } : null;

    res.json({
      success: true,
      status: txn?.status || mpStatus || 'pending',
      is_unlocked: isUnlocked,
      transaction: safeTxn
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------------------------------
// 4. WEBHOOK OFICIAL MERCADO PAGO
// ----------------------------------------------------------------------------
monetizationRouter.post("/api/webhooks/mercadopago", async (req, res) => {
  const start = Date.now();
  try {
    const body = req.body || {};
    const paymentId = body.data?.id || req.query["data.id"] || (body.type === 'payment' ? body.id : undefined) || req.query.id;
    const eventType = String(body.type || body.action || (req.query.type as string) || "payment.updated");

    console.log(`[WEBHOOK MERCADO PAGO] Recebido: ${eventType} para Resource ID: ${paymentId}`);

    const webhookRecord: any = {
      id: 'wh_' + crypto.randomUUID().substring(0, 8),
      source: 'mercadopago',
      event_type: eventType,
      payment_id: paymentId ? String(paymentId) : undefined,
      status: 'received',
      latency_ms: Date.now() - start,
      received_at: new Date().toISOString(),
      payload: body
    };
    inMemoryWebhookLogs.unshift(webhookRecord);
    if (inMemoryWebhookLogs.length > 50) inMemoryWebhookLogs.pop();

    // P0-05: Fail-closed em produção se persistência/service_role faltar (retorna 503 para MP reenviar depois!)
    if (isProductionEnv()) {
      const persistDbWh = await getPersistentWriteDb();
      if (!persistDbWh) {
        console.error('[WEBHOOK MERCADO PAGO] BLOQUEADO (P0-05 Fail-Closed): SUPABASE_SERVICE_ROLE_KEY ausente em produção.');
        return res.status(503).json({ success: false, error: PERSISTENCE_UNAVAILABLE_MESSAGE });
      }
    }

    const persistWh = (extra: { status?: string; signature_ok?: boolean | null; processed?: boolean } = {}) =>
      persistWebhookEvent({
        event_type: eventType,
        payment_id: paymentId ? String(paymentId) : undefined,
        status: extra.status ?? webhookRecord.status,
        signature_ok: extra.signature_ok ?? null,
        latency_ms: Date.now() - start,
        payload: body,
        processed: extra.processed
      });

    if (!paymentId) {
      await persistWh({ status: 'no_payment_id' });
      return res.status(200).json({ success: true, processed: false });
    }

    const realMode = hasRealMercadoPago();

    if ((realMode || isProductionEnv()) && !verifyMpWebhookSignature(req, String(paymentId))) {
      webhookRecord.status = 'invalid_signature';
      console.warn(`[WEBHOOK MERCADO PAGO] Assinatura inválida para ${paymentId}. Ignorado.`);
      await logSecurityEvent('WEBHOOK_INVALID_SIGNATURE', undefined, req.ip, req.headers['user-agent'], { paymentId });
      await persistWh({ status: 'invalid_signature', signature_ok: false });
      return res.status(401).json({ success: false, error: 'invalid signature' });
    }

    // P2-06: Suporte a webhooks de assinatura recorrente (subscription_preapproval / subscription_authorized_payment)
    if (eventType.includes('preapproval') || eventType.includes('subscription_authorized_payment')) {
      const mpAccessToken = process.env.MP_ACCESS_TOKEN?.trim();
      if (realMode && mpAccessToken) {
        try {
          const endpoint = eventType.includes('authorized_payment')
            ? `https://api.mercadopago.com/authorized_payments/${encodeURIComponent(String(paymentId))}`
            : `https://api.mercadopago.com/preapproval/${encodeURIComponent(String(paymentId))}`;
          const preRes = await fetch(endpoint, {
            headers: { Authorization: `Bearer ${mpAccessToken}` }
          });
          if (!preRes.ok) {
            await persistWh({ status: 'preapproval_lookup_failed', signature_ok: true });
            return res.status(500).json({ success: false, error: 'preapproval lookup failed' });
          }
          const preData: any = await preRes.json();
          const extRef = String(preData.external_reference || '');
          const [refUserId, refTipo, refCycle] = extRef.split(':');
          const preStatus = String(preData.status || '').toLowerCase();

          if (preStatus === 'authorized' || preStatus === 'approved' || preStatus === 'processed') {
            await applyPaymentApproval(`pre_${paymentId}`, {
              userId: refUserId || undefined,
              tipo: refTipo || 'plan_starter',
              userEmail: preData.payer_email || undefined,
              billingCycle: refCycle === 'annual' ? 'annual' : 'monthly'
            });
            webhookRecord.status = 'subscription_approved';
            await persistWh({ status: 'subscription_approved', signature_ok: true, processed: true });
          } else if (['cancelled', 'paused', 'rejected'].includes(preStatus)) {
            const sbSub = await getSupabaseAdmin(isProductionEnv());
            if (sbSub && refUserId) {
              await sbSub.from('profiles').update({
                mp_preapproval_status: preStatus,
                subscription_status: preStatus === 'cancelled' ? 'cancelled' : 'past_due',
                updated_at: new Date().toISOString()
              }).eq('id', refUserId);
            }
            webhookRecord.status = `subscription_${preStatus}`;
            await persistWh({ status: webhookRecord.status, signature_ok: true, processed: true });
          } else {
            await persistWh({ status: `subscription_${preStatus || 'pending'}`, signature_ok: true, processed: true });
          }
          return res.status(200).json({ success: true, processed: true });
        } catch (preErr: any) {
          console.error('[WEBHOOK PREAPPROVAL] Erro:', preErr?.message);
          return res.status(500).json({ success: false, error: 'preapproval webhook error' });
        }
      }
      await persistWh({ status: 'subscription_noop', signature_ok: true, processed: true });
      return res.status(200).json({ success: true, processed: true });
    }

    let isApproved = false;
    let revocationReason: 'refunded' | 'charged_back' | 'cancelled' | null = null;
    let metadata: any = {};

    if (realMode) {
      // Consulta única à API do Mercado Pago (sem chamada duplicada!)
      const paymentData = await fetchMpPayment(String(paymentId));
      if (!paymentData) {
        await persistWh({ status: 'lookup_failed', signature_ok: true });
        return res.status(500).json({ success: false, error: 'payment lookup failed' });
      }
      metadata = paymentData.metadata || {};
      const expectedMin = getExpectedMinimumPrice(metadata.tipo, metadata.billing_cycle === 'annual' ? 'annual' : 'monthly');
      const paidAmount = Number(paymentData.transaction_amount || 0);
      const currencyId = String(paymentData.currency_id || 'BRL').toUpperCase();

      if (paymentData.status === 'approved') {
        if (currencyId !== 'BRL') {
          webhookRecord.status = 'currency_mismatch';
          await logSecurityEvent('WEBHOOK_CURRENCY_MISMATCH', metadata.user_id, req.ip, req.headers['user-agent'], {
            paymentId,
            currencyId
          });
          await persistWh({ status: 'currency_mismatch', signature_ok: true });
          return res.status(400).json({ success: false, error: 'currency mismatch' });
        }
        if (paidAmount + 0.01 < expectedMin) {
          webhookRecord.status = 'amount_mismatch';
          console.error(`[SECURITY M5] Valor pago (${paidAmount}) inferior ao preço do plano (${expectedMin}) para ${paymentId}.`);
          await logSecurityEvent('WEBHOOK_AMOUNT_MISMATCH', metadata.user_id, req.ip, req.headers['user-agent'], {
            paymentId,
            paidAmount,
            expectedMin,
            tipo: metadata.tipo
          });
          await persistWh({ status: 'amount_mismatch', signature_ok: true });
          return res.status(400).json({ success: false, error: 'amount mismatch' });
        }
        isApproved = true;
      } else if (['refunded', 'charged_back', 'cancelled'].includes(paymentData.status)) {
        revocationReason = paymentData.status as 'refunded' | 'charged_back' | 'cancelled';
      } else {
        webhookRecord.status = paymentData.status || 'pending';
        await persistWh({ status: webhookRecord.status, signature_ok: true, processed: true });
      }
    } else if (!isProductionEnv()) {
      isApproved = inMemoryTransactions.has(String(paymentId)) && body.status === 'approved';
      if (!isApproved && body.status && ['refunded', 'charged_back', 'cancelled'].includes(body.status)) {
        revocationReason = body.status;
      }
    }

    if (isApproved) {
      const applied = await applyPaymentApproval(String(paymentId), {
        projectId: metadata.project_id,
        userId: metadata.user_id,
        tipo: metadata.tipo,
        billingCycle: metadata.billing_cycle
      });
      webhookRecord.status = 'approved';
      await persistWh({ status: 'approved', signature_ok: true, processed: true });
      await logSecurityEvent('PAYMENT_APPROVED_WEBHOOK', applied.userId, req.ip, req.headers['user-agent'], {
        paymentId,
        projectId: applied.projectId,
        tipo: applied.tipo
      });
    } else if (revocationReason) {
      await applyPaymentRevocation(String(paymentId), {
        projectId: metadata.project_id,
        userId: metadata.user_id,
        tipo: metadata.tipo,
        reason: revocationReason
      });
      webhookRecord.status = revocationReason;
      await persistWh({ status: revocationReason, signature_ok: true, processed: true });
      await logSecurityEvent('PAYMENT_REVOKED_WEBHOOK', metadata.user_id, req.ip, req.headers['user-agent'], {
        paymentId,
        status: revocationReason,
        projectId: metadata.project_id,
        tipo: metadata.tipo
      });
    }

    res.status(200).json({ success: true, processed: true });
  } catch (err: any) {
    console.error("Erro no processamento do webhook:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------------------------------------------------------------
// BLINDAGEM DE AUTORIZAÇÃO SERVER-SIDE (ZERO CONFIANÇA NO CLIENTE)
// ----------------------------------------------------------------------------
export interface RequestIdentity {
  userId?: string;
  email?: string;
  isPaid: boolean;
  isAdmin: boolean;
  isAuthenticated: boolean;
  exportCreditsRemaining?: number;
  isWhiteLabel?: boolean;
  plan?: string;
}

export async function resolveRequestIdentity(req: express.Request): Promise<RequestIdentity> {
  const authHeader = String(req.headers['authorization'] || '').trim();
  const rawAdminKey = String(req.headers['x-admin-key'] || '').trim();
  const configuredSecret = process.env.ADMIN_SECRET_KEY?.trim();

  if (
    configuredSecret &&
    configuredSecret !== 'parvus_admin_secret_2026' &&
    configuredSecret.length >= 24 &&
    rawAdminKey
  ) {
    const bufA = Buffer.from(rawAdminKey);
    const bufB = Buffer.from(configuredSecret);
    if (bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB)) {
      return {
        userId: 'master_admin',
        email: MASTER_ADMIN_EMAIL,
        isPaid: true,
        isAdmin: true,
        isAuthenticated: true,
        exportCreditsRemaining: 999999,
        isWhiteLabel: true,
        plan: 'admin'
      };
    }
  }

  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      // Fallback para suítes automatizadas fora de produção
      if (!isProductionEnv() && token.startsWith('test_token_')) {
        const testId = token.replace('test_token_', '');
        const mem = inMemoryProfiles.get(testId);
        if (mem) {
          const isAdmin = (mem.email || '').toLowerCase().trim() === MASTER_ADMIN_EMAIL;
          const memPlan = (mem.plano || 'free').toLowerCase();
          const exp = mem.plano_expira_em ? new Date(mem.plano_expira_em) : null;
          const isExpired = Boolean(exp && !isNaN(exp.getTime()) && new Date() > exp);
          const isPaid = isAdmin || (!isExpired && ['starter', 'single_project', 'cota_avulsa', 'maker', 'pro_builder', 'studio', 'studio_lab', 'corporate', 'enterprise', 'pro', 'agency', 'squad'].includes(memPlan));
          const isWhiteLabel = isAdmin || (!isExpired && Boolean(mem.is_whitelabel || ['studio', 'studio_lab', 'corporate', 'enterprise', 'agency', 'squad'].includes(memPlan)));
          const expLim = isExpired ? 0 : Number(mem.exportacoes_limite || 0);
          const expUsed = Number(mem.exportacoes_usadas || 0);
          return {
            userId: testId,
            email: (mem.email || '').toLowerCase().trim(),
            isPaid,
            isAdmin,
            isAuthenticated: true,
            exportCreditsRemaining: Math.max(0, expLim - expUsed),
            isWhiteLabel,
            plan: isExpired && !isAdmin ? 'free' : memPlan
          };
        }
      }

      const sb = await getSupabaseAdmin();
      if (sb) {
        try {
          const { data: { user }, error } = await sb.auth.getUser(token);
          if (user && !error) {
            const userEmail = (user.email || '').trim().toLowerCase();
            const isAdmin = userEmail === MASTER_ADMIN_EMAIL;
            let isPaid = isAdmin;
            let exportCreditsRemaining = isAdmin ? 999999 : 0;
            let isWhiteLabel = isAdmin;
            let userPlan = isAdmin ? 'admin' : 'free';

            try {
              const { data: profile } = await sb
                .from('profiles')
                .select('plano, role, is_admin, plano_expira_em, current_period_end, exportacoes_limite, exportacoes_usadas, is_whitelabel')
                .eq('id', user.id)
                .single();
              if (profile) {
                const rawExp = profile.plano_expira_em || profile.current_period_end || null;
                const expDate = rawExp ? new Date(rawExp) : null;
                const isExpired = Boolean(!isAdmin && expDate && !isNaN(expDate.getTime()) && new Date() > expDate);

                userPlan = isExpired ? 'free' : (profile.plano || 'free').toLowerCase();
                isWhiteLabel = Boolean(isAdmin || (!isExpired && (profile.is_whitelabel || ['studio', 'studio_lab', 'corporate', 'enterprise', 'agency', 'squad'].includes(userPlan))));
                if (!isExpired && ['starter', 'single_project', 'cota_avulsa', 'maker', 'pro_builder', 'studio', 'studio_lab', 'corporate', 'enterprise', 'pro', 'agency', 'squad'].includes(userPlan)) {
                  isPaid = true;
                }
                const expLim = isExpired ? 0 : (typeof profile.exportacoes_limite === 'number' ? profile.exportacoes_limite : 0);
                const expUsed = typeof profile.exportacoes_usadas === 'number' ? profile.exportacoes_usadas : 0;
                exportCreditsRemaining = Math.max(0, expLim - expUsed);
              }
            } catch {
              // fallback seguro
            }

            return {
              userId: user.id,
              email: userEmail,
              isPaid,
              isAdmin,
              isAuthenticated: true,
              exportCreditsRemaining,
              isWhiteLabel,
              plan: userPlan
            };
          }
        } catch {
          // Token inválido ou expirado
        }
      }
    }
  }

  // 3. Fallback de teste local (NODE_ENV !== 'production') estritamente para perfis em memória
  // NUNCA aceita 'rehitutcontato@gmail.com' ou 'master_admin' via header spoofing sem JWT/secret
  if (process.env.NODE_ENV !== 'production') {
    const testUserId = req.headers['x-user-id'] as string;
    const testUserEmail = String(req.headers['x-user-email'] || '').trim().toLowerCase();

    // Bloqueia tentativa de spoofing de admin por header
    if (testUserEmail === MASTER_ADMIN_EMAIL || testUserId === 'master_admin') {
      return {
        userId: testUserId,
        email: testUserEmail,
        isPaid: false,
        isAdmin: false,
        isAuthenticated: false
      };
    }

    if (testUserId && inMemoryProfiles.has(testUserId)) {
      const prof = inMemoryProfiles.get(testUserId)!;
      const profEmail = (prof.email || '').trim().toLowerCase();
      const isAdmin = profEmail === MASTER_ADMIN_EMAIL;
      const isPaid = isAdmin || ['starter', 'single_project', 'cota_avulsa', 'maker', 'studio', 'pro', 'agency', 'enterprise'].includes((prof.plano || '').toLowerCase());
      return {
        userId: prof.id || testUserId,
        email: profEmail,
        isPaid,
        isAdmin,
        isAuthenticated: true
      };
    }
  }

  return {
    isPaid: false,
    isAdmin: false,
    isAuthenticated: false
  };
}

export async function verifyUserAuthorization(userId?: string, userEmail?: string): Promise<{ isPaid: boolean; isAdmin: boolean }> {
  if (!userId) return { isPaid: false, isAdmin: false };
  if (userId && inMemoryProfiles.has(userId)) {
    const prof = inMemoryProfiles.get(userId)!;
    const isPaid = ['starter', 'single_project', 'cota_avulsa', 'maker', 'studio', 'pro', 'agency', 'enterprise'].includes((prof.plano || '').toLowerCase());
    return { isPaid, isAdmin: false };
  }
  return { isPaid: false, isAdmin: false };
}

export function extractBearerToken(req: express.Request): string | undefined {
  const authHeader = String(req.headers['authorization'] || '').trim();
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }
  return (req as any).adminToken || undefined;
}

export async function requireAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const isDevOrTest = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';
  const configuredSecret = process.env.ADMIN_SECRET_KEY?.trim() || (isDevOrTest ? 'dev_admin_secret_key_super_secure_32chars' : undefined);

  // Rejeita chave admin passada por query string para não vazar em logs (H6)
  if (req.query?.admin_key) {
    return res.status(403).json({
      success: false,
      error: "Acesso negado: Chave de admin por query string é proibida. Utilize estritamente o header HTTP 'x-admin-key'."
    });
  }

  const providedKey = String(req.headers['x-admin-key'] || '').trim();
  const authHeader = String(req.headers['authorization'] || '').trim();

  // Rejeita explicitamente o segredo legado vazado (Fase 0 / C3)
  if (providedKey === 'parvus_admin_secret_2026') {
    return res.status(403).json({
      success: false,
      error: "Acesso negado: Chave legada revogada por política de segurança."
    });
  }

  // 1. Chave de automação server-to-server com comparação em tempo constante contra timing attacks (B2)
  if (configuredSecret && providedKey) {
    const bufA = Buffer.from(providedKey);
    const bufB = Buffer.from(configuredSecret);
    if (bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB)) {
      return next();
    }
  }

  // 2. Validação por JWT Bearer Token real do Supabase (exclusivo para MASTER_ADMIN_EMAIL)
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (isDevOrTest && token === 'mock_admin_token') {
      return next();
    }
    const sb = await getSupabaseAdmin(false, token);
    if (sb && token) {
      try {
        const { data: { user } } = await sb.auth.getUser(token);
        if (user && (user.email || '').trim().toLowerCase() === MASTER_ADMIN_EMAIL) {
          (req as any).adminToken = token;
          (req as any).adminUser = user;
          return next();
        }
      } catch {
        // segue para rejeição
      }
    }
  }

  // 3. Em ambiente local estritamente de desenvolvimento/testes, permite acesso se passar header de dev
  if (isDevOrTest) {
    const headerEmail = String(req.headers['x-user-email'] || '').trim().toLowerCase();
    if (headerEmail === MASTER_ADMIN_EMAIL && req.headers['x-dev-admin'] === 'true') {
      return next();
    }
  }

  return res.status(403).json({
    success: false,
    error: "Acesso negado: Rota restrita ao Master Admin autenticado via JWT."
  });
}

// ----------------------------------------------------------------------------
// 5. SERVER-SIDE PAYWALL: DETALHES DE PROJETO (ISOLAMENTO MULTI-TENANT & IDOR GUARD)
// ----------------------------------------------------------------------------
monetizationRouter.get("/api/projects/:id", async (req, res) => {
  try {
    const projectId = req.params.id;
    const identity = await resolveRequestIdentity(req);

    let project = inMemoryProjects.get(projectId);

    if (!project) {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data } = await sb.from('projects').select('*').eq('id', projectId).single();
        if (data) {
          project = {
            id: data.id,
            user_id: data.user_id,
            titulo: data.titulo,
            tipo: data.tipo,
            complexidade: data.complexidade,
            preview_metadata: data.preview_metadata || {},
            full_source_payload: data.full_source_payload || {},
            is_unlocked: Boolean(data.is_unlocked),
            is_showroom: Boolean(data.is_showroom),
            unlocked_at: data.unlocked_at,
            created_at: data.created_at,
            updated_at: data.updated_at
          };
          inMemoryProjects.set(projectId, project);
        }
      }
    }

    if (!project) {
      const curated = CURATED_SHOWROOM_PROJECTS.find(p => p.id === projectId);
      if (curated) {
        project = {
          ...curated,
          created_at: curated.created_at || (curated as any).data || new Date().toISOString(),
          updated_at: curated.updated_at || (curated as any).data || new Date().toISOString()
        } as ProjectRecord;
      }
    }

    if (!project) {
      return res.status(404).json({ success: false, error: "Projeto não encontrado." });
    }

    // Purga e sincronização reativa de simulação para projetos IoT
    const isIotProject = project.tipo === 'iot' || 
      Boolean(project.full_source_payload?.placa) || 
      Boolean(project.full_source_payload?.simulation_and_telemetry_contract) ||
      Boolean(project.preview_metadata?.simulation_and_telemetry_contract) ||
      Boolean(project.full_source_payload?.componentes);

    if (isIotProject) {
      const sanitizedContract = ensureSimulationContract(project.full_source_payload || project);
      if (project.full_source_payload) {
        project.full_source_payload.simulation_and_telemetry_contract = sanitizedContract;
      }
      if (project.preview_metadata) {
        project.preview_metadata.simulation_and_telemetry_contract = sanitizedContract;
      }
    }

    const isShowroom = Boolean(project.is_showroom);
    const isOwner = Boolean(identity.isAuthenticated && identity.userId && project.user_id === identity.userId);
    const isUnlocked = Boolean(project.is_unlocked || identity.isPaid || identity.isAdmin);

    // MODO SHOWROOM (DIRETRIZ ARQUITETURAL):
    // Inspeção total liberada (leitura de código, nós, simulador e telemetria)
    // Trava estrita apenas para exportação de pacotes e ferramentas de edição
    if (isShowroom) {
      return res.json({
        success: true,
        project: {
          ...project,
          is_unlocked: isUnlocked,
          is_showroom: true,
          read_only: !identity.isAdmin && !isOwner,
          paywall_active: false
        }
      });
    }

    // PROJETO PRIVADO (NÃO-SHOWROOM):
    // IDOR / BOLA GUARD: Rejeita usuários não-autenticados ou que não sejam donos nem Master Admin
    if (!identity.isAuthenticated || !identity.userId) {
      return res.status(401).json({
        success: false,
        code: 'UNAUTHORIZED',
        error: "Autenticação necessária para acessar projetos privados."
      });
    }

    if (!isOwner && !identity.isAdmin) {
      await logSecurityEvent('BOLA_ATTEMPT_PROJECT_ACCESS', identity.userId, req.ip, req.headers['user-agent'], {
        projectId,
        targetOwner: project.user_id,
        requesterId: identity.userId
      });
      return res.status(403).json({
        success: false,
        code: 'ACCESS_DENIED_NOT_OWNER',
        error: "Acesso negado: este projeto pertence a outro usuário."
      });
    }

    // Avaliação de Paywall Server-side para projetos próprios não desbloqueados
    if (!isUnlocked) {
      // Trunca todos os códigos em 15 linhas + aviso de paywall
      const truncatedProject = {
        ...project,
        is_unlocked: false,
        paywall_active: true,
        preview_metadata: {
          ...project.preview_metadata,
          server_js_preview: applyServerPaywall(project.full_source_payload?.nodeGerado?.server_js, 15),
          index_html_preview: applyServerPaywall(project.full_source_payload?.htmlGerado, 15),
          codigo_placa_preview: applyServerPaywall(project.full_source_payload?.nodeGerado?.codigo_placa, 15),
        },
        full_source_payload: {
          ...project.full_source_payload,
          htmlGerado: applyServerPaywall(project.full_source_payload?.htmlGerado, 15),
          nodeGerado: {
            ...project.full_source_payload?.nodeGerado,
            server_js: applyServerPaywall(project.full_source_payload?.nodeGerado?.server_js, 15),
            package_json: applyServerPaywall(project.full_source_payload?.nodeGerado?.package_json, 15),
            codigo_placa: applyServerPaywall(project.full_source_payload?.nodeGerado?.codigo_placa, 15)
          }
        }
      };
      return res.json({ success: true, project: truncatedProject });
    }

    // Projeto desbloqueado ou usuário pagante: entrega completa
    res.json({
      success: true,
      project: {
        ...project,
        is_unlocked: true,
        paywall_active: false
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Salvar / atualizar projeto (Blindagem contra Overwrite e Tampering de Showroom/Unlocked)
monetizationRouter.post("/api/projects", async (req, res) => {
  try {
    const identity = await resolveRequestIdentity(req);

    // Autenticação obrigatória (impede criação anônima descontrolada ou spoofing de user_id)
    if (!identity.isAuthenticated || !identity.userId) {
      return res.status(401).json({
        success: false,
        code: 'UNAUTHORIZED',
        error: "Autenticação obrigatória para salvar ou atualizar projetos."
      });
    }

    const {
      id = 'proj_' + crypto.randomUUID().substring(0, 8),
      titulo = 'Automação Parvus Space',
      tipo = 'SOFTWARE',
      complexidade = 'INTERMEDIARIO',
      htmlGerado,
      nodeGerado,
      preview_metadata,
      full_source_payload,
      is_showroom = false,
      isShowroom = false
    } = req.body || {};

    // Verifica se projeto já existe para impedir sobrescrita por terceiros (IDOR/Overwriting)
    let existingProject = inMemoryProjects.get(id);
    if (!existingProject) {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data } = await sb.from('projects').select('id, user_id, is_unlocked, is_showroom, created_at').eq('id', id).single();
        if (data) existingProject = data as any;
      }
    }

    if (existingProject) {
      const isOwner = existingProject.user_id === identity.userId;
      if (!isOwner && !identity.isAdmin) {
        await logSecurityEvent('PROJECT_TAMPERING_ATTEMPT', identity.userId, req.ip, req.headers['user-agent'], {
          projectId: id,
          existingOwner: existingProject.user_id,
          requesterId: identity.userId
        });
        return res.status(403).json({
          success: false,
          code: 'ACCESS_DENIED_NOT_OWNER',
          error: "Acesso negado: você não tem permissão para modificar projetos de outro usuário."
        });
      }
    }

    // Regras estritas de integridade:
    // 1. O proprietário do registro é SEMPRE a identidade autenticada
    const effectiveUserId = identity.userId;

    // 2. Apenas o Master Admin tem permissão para publicar projetos no Showroom
    const targetShowroom = identity.isAdmin
      ? Boolean(is_showroom || isShowroom)
      : (existingProject ? Boolean(existingProject.is_showroom) : false);

    // 3. is_unlocked e exportavel não podem ser forjados pelo cliente: concedidos somente por plano pago, compra prévia ou admin (P0-07)
    let targetUnlocked = false;
    if (existingProject && (existingProject.is_unlocked || existingProject.exportavel)) {
      targetUnlocked = true;
    } else if (identity.isPaid || identity.isAdmin) {
      targetUnlocked = true;
    }

    const fullSource = full_source_payload || { htmlGerado, nodeGerado };
    const previewMeta = preview_metadata || {
      titulo,
      tipo,
      resumo: nodeGerado?.readme_md?.substring(0, 200) || titulo,
      has_firmware: Boolean(nodeGerado?.codigo_placa)
    };

    const project: ProjectRecord = {
      id,
      user_id: effectiveUserId,
      titulo,
      tipo,
      complexidade,
      preview_metadata: previewMeta,
      full_source_payload: fullSource,
      is_unlocked: targetUnlocked,
      exportavel: targetUnlocked,
      is_showroom: targetShowroom,
      created_at: existingProject?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    inMemoryProjects.set(id, project);

    const sb = await getSupabaseAdmin();
    if (sb && !effectiveUserId.startsWith('anon_')) {
      try {
        const { error: upsertErr } = await sb.from('projects').upsert({
          id,
          user_id: effectiveUserId,
          titulo,
          tipo,
          complexidade,
          preview_metadata: previewMeta,
          full_source_payload: fullSource,
          is_unlocked: targetUnlocked,
          exportavel: targetUnlocked,
          is_showroom: targetShowroom,
          updated_at: new Date().toISOString()
        });
        if (upsertErr && /exportavel/i.test(upsertErr.message || '')) {
          await sb.from('projects').upsert({
            id,
            user_id: effectiveUserId,
            titulo,
            tipo,
            complexidade,
            preview_metadata: previewMeta,
            full_source_payload: fullSource,
            is_unlocked: targetUnlocked,
            is_showroom: targetShowroom,
            updated_at: new Date().toISOString()
          });
        }
      } catch {
        // Falha tratada
      }
    }

    // ALTO-02: Se o projeto não estiver desbloqueado e não for showroom, trunca full_source_payload na resposta da API
    const returnedProject = (!targetUnlocked && !targetShowroom)
      ? {
          ...project,
          paywall_active: true,
          preview_metadata: {
            ...project.preview_metadata,
            server_js_preview: applyServerPaywall(project.full_source_payload?.nodeGerado?.server_js, 15),
            index_html_preview: applyServerPaywall(project.full_source_payload?.htmlGerado, 15),
            codigo_placa_preview: applyServerPaywall(project.full_source_payload?.nodeGerado?.codigo_placa, 15),
          },
          full_source_payload: {
            ...project.full_source_payload,
            htmlGerado: applyServerPaywall(project.full_source_payload?.htmlGerado, 15),
            nodeGerado: {
              ...project.full_source_payload?.nodeGerado,
              server_js: applyServerPaywall(project.full_source_payload?.nodeGerado?.server_js, 15),
              package_json: applyServerPaywall(project.full_source_payload?.nodeGerado?.package_json, 15),
              codigo_placa: applyServerPaywall(project.full_source_payload?.nodeGerado?.codigo_placa, 15)
            }
          }
        }
      : project;

    res.json({ success: true, id, project: returnedProject });
  } catch (error: any) {
    res.status(500).json({ success: false, error: "Erro interno ao salvar o projeto." });
  }
});

// ----------------------------------------------------------------------------
// 6. SERVER-SIDE PAYWALL: EXPORTAÇÃO ZIP (ISOLAMENTO MULTI-TENANT, P0-07 & WHITE-LABEL P1-02)
// ----------------------------------------------------------------------------
monetizationRouter.get("/api/projects/:id/export", async (req, res) => {
  try {
    const projectId = req.params.id;
    const identity = await resolveRequestIdentity(req);

    let project = inMemoryProjects.get(projectId);

    if (!project) {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data } = await sb.from('projects').select('*').eq('id', projectId).single();
        if (data) {
          project = {
            id: data.id,
            user_id: data.user_id,
            titulo: data.titulo,
            tipo: data.tipo,
            complexidade: data.complexidade,
            preview_metadata: data.preview_metadata || {},
            full_source_payload: data.full_source_payload || {},
            is_unlocked: Boolean(data.is_unlocked),
            exportavel: Boolean(data.exportavel ?? data.is_unlocked),
            is_showroom: Boolean(data.is_showroom),
            unlocked_at: data.unlocked_at,
            created_at: data.created_at,
            updated_at: data.updated_at
          };
          inMemoryProjects.set(projectId, project);
        }
      }
    }

    if (!project) {
      const curated = CURATED_SHOWROOM_PROJECTS.find(p => p.id === projectId);
      if (curated) {
        project = {
          ...curated,
          created_at: curated.created_at || (curated as any).data || new Date().toISOString(),
          updated_at: curated.updated_at || (curated as any).data || new Date().toISOString()
        } as ProjectRecord;
      }
    }

    if (!project) {
      return res.status(404).json({ success: false, error: "Projeto não encontrado para exportação." });
    }

    const isShowroom = Boolean(project.is_showroom);
    const isOwner = Boolean(identity.isAuthenticated && identity.userId && project.user_id === identity.userId);

    if (!isShowroom) {
      if (!identity.isAuthenticated || !identity.userId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          error: "Autenticação necessária para exportar projetos privados."
        });
      }
      if (!isOwner && !identity.isAdmin) {
        await logSecurityEvent('BOLA_ATTEMPT_PROJECT_EXPORT', identity.userId, req.ip, req.headers['user-agent'], {
          projectId,
          targetOwner: project.user_id,
          requesterId: identity.userId
        });
        return res.status(403).json({
          success: false,
          code: 'ACCESS_DENIED_NOT_OWNER',
          error: "Acesso negado: você não é o proprietário deste projeto."
        });
      }
    }

    const hasExportQuota = (identity.exportCreditsRemaining || 0) > 0;
    // P0-07: Projetos já marcados como exportavel=true (ou is_unlocked=true) continuam exportáveis mesmo após plano expirar!
    const isAuthorized = Boolean(project.exportavel || project.is_unlocked || identity.isPaid || identity.isAdmin || hasExportQuota);

    if (!isAuthorized) {
      await logSecurityEvent('PAYWALL_BLOCKED_EXPORT', project.user_id, req.ip, req.headers['user-agent'], {
        projectId,
        userId: identity.userId,
        email: identity.email,
        isShowroom
      });

      return res.status(403).json({
        success: false,
        code: isShowroom ? 'SHOWROOM_EXPORT_LOCKED' : 'EXPORT_LOCKED_FREE_PLAN',
        error: isShowroom
          ? `Acesso restrito: Este é um projeto do Showroom oficial. Para exportar pacotes completos (.ZIP), assine o ${PRICING_CONFIG.starter.name} (R$ ${PRICING_CONFIG.starter.priceMonthly}/mês), ${PRICING_CONFIG.pro.name} (R$ ${PRICING_CONFIG.pro.priceMonthly}/mês) ou ${PRICING_CONFIG.studio.name} (R$ ${PRICING_CONFIG.studio.priceMonthly}/mês).`
          : `Acesso bloqueado: O Plano Free permite apenas visualização na tela. Para exportar o pacote ZIP completo com código-fonte, assine o ${PRICING_CONFIG.starter.name} (R$ ${PRICING_CONFIG.starter.priceMonthly}/mês), ${PRICING_CONFIG.pro.name} (R$ ${PRICING_CONFIG.pro.priceMonthly}/mês) ou ${PRICING_CONFIG.studio.name} (R$ ${PRICING_CONFIG.studio.priceMonthly}/mês).`
      });
    }

    if (!project.is_unlocked && !project.exportavel && !identity.isAdmin && !identity.isPaid && hasExportQuota) {
      project.is_unlocked = true;
      project.exportavel = true;
      project.unlocked_at = new Date().toISOString();
      inMemoryProjects.set(projectId, project);

      if (identity.userId) {
        if (inMemoryProfiles.has(identity.userId)) {
          const prof = inMemoryProfiles.get(identity.userId)!;
          prof.exportacoes_usadas = (prof.exportacoes_usadas || 0) + 1;
          prof.updated_at = new Date().toISOString();
        }
        const sb = await getSupabaseAdmin();
        if (sb && !identity.userId.startsWith('anon_')) {
          try {
            const { data: pData } = await sb.from('profiles').select('exportacoes_usadas').eq('id', identity.userId).single();
            const currUsed = Number(pData?.exportacoes_usadas || 0);
            await sb.from('profiles').update({
              exportacoes_usadas: currUsed + 1,
              updated_at: new Date().toISOString()
            }).eq('id', identity.userId);

            await sb.from('projects').update({
              is_unlocked: true,
              exportavel: true,
              unlocked_at: new Date().toISOString()
            }).eq('id', projectId);
          } catch (e) {
            console.error('[EXPORT] Erro ao descontar cota de exportação no Supabase:', e);
          }
        }
      }
    }

    // P1-02: Exportação 100% White-Label para assinantes Studio Lab / Admin
    const zipBuffer = await buildCompleteProjectZipBuffer(project, {
      whiteLabel: Boolean(identity.isWhiteLabel)
    });
    const safeFilename = `${(project.titulo || 'parvus-project').toLowerCase().replace(/[^a-z0-9_-]/g, '-')}.zip`;

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    res.setHeader('Content-Length', zipBuffer.length);
    res.send(zipBuffer);
  } catch (error: any) {
    console.error("Erro na exportação ZIP do projeto:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------------------------------
// 6.5 CONSOLIDAÇÃO DO DASHBOARD ADMIN (DADOS DO MARKETPLACE E FINANÇAS)
// ----------------------------------------------------------------------------
monetizationRouter.get("/api/admin/dashboard", requireAdminAuth, async (req, res) => {
  try {
    const sb = await getSupabaseAdmin();
    let pendingListings: any[] = [];
    let pendingPurchases: any[] = [];
    let allPurchases: any[] = [];

    if (sb) {
      const [lRes, ppRes, apRes] = await Promise.all([
        sb.from('marketplace_listings').select('*').eq('status', 'pending'),
        sb.from('marketplace_purchases').select('*, marketplace_listings(*)').eq('status', 'pending_payment'),
        sb.from('marketplace_purchases').select('*, marketplace_listings(*)').order('created_at', { ascending: false })
      ]);
      if (Array.isArray(lRes.data)) pendingListings = lRes.data;
      if (Array.isArray(ppRes.data)) pendingPurchases = ppRes.data;
      if (Array.isArray(apRes.data)) allPurchases = apRes.data;
    }

    const total = allPurchases
      .filter((p: any) => p.status === 'paid' || p.status === 'download_used')
      .reduce((acc: number, cur: any) => acc + (Number(cur.preco_pago) || 0), 0);

    res.json({
      success: true,
      pendingListings,
      pendingPurchases,
      allPurchases,
      total
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

monetizationRouter.post("/api/admin/confirm-purchase", requireAdminAuth, async (req, res) => {
  try {
    const { purchaseId } = req.body || {};
    if (!purchaseId) {
      return res.status(400).json({ success: false, error: "purchaseId é obrigatório." });
    }
    const sb = await getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('marketplace_purchases')
        .update({ status: 'paid', paid_at: new Date().toISOString() })
        .eq('id', purchaseId)
        .select();
      if (error) throw error;
      return res.json({ success: true, data });
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

monetizationRouter.post("/api/admin/process-listing", requireAdminAuth, async (req, res) => {
  try {
    const { listingId, action, updateData } = req.body || {};
    if (!listingId || !action) {
      return res.status(400).json({ success: false, error: "listingId e action são obrigatórios." });
    }
    const sb = await getSupabaseAdmin();
    if (sb) {
      if (action === 'approve') {
        // Whitelist estrita de campos atualizáveis (previne Mass Assignment)
        const allowedKeys = ['titulo', 'descricao', 'preco', 'categoria', 'tags', 'destaque'] as const;
        const safeUpdate: Record<string, any> = {
          status: 'approved',
          approved_at: new Date().toISOString()
        };
        if (updateData && typeof updateData === 'object') {
          for (const k of allowedKeys) {
            if (updateData[k] !== undefined) safeUpdate[k] = updateData[k];
          }
        }
        const { data, error } = await sb
          .from('marketplace_listings')
          .update(safeUpdate)
          .eq('id', listingId)
          .select();
        if (error) throw error;
        return res.json({ success: true, data });
      } else {
        const { data, error } = await sb
          .from('marketplace_listings')
          .update({ status: 'rejected' })
          .eq('id', listingId)
          .select();
        if (error) throw error;
        return res.json({ success: true, data });
      }
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------------------------------------------------------------
// 7. PAINEL ADMIN "PARVUS COMMAND CENTER" - MÉTRICAS REAIS DE PRODUÇÃO + PRÉVIA DEMO
// ----------------------------------------------------------------------------
monetizationRouter.get("/api/admin/metrics", requireAdminAuth, async (req, res) => {
  try {
    const isDemo = req.query.demo === 'true';

    // MODO PRÉVIA DEMO EXECUTIVA (Escala de ~R$ 1.28M para apresentações comerciais)
    if (isDemo) {
      const now = Date.now();
      const doubleAreaDemo = [];
      for (let i = 29; i >= 0; i--) {
        const dayDate = new Date(now - i * 86400000);
        const dateLabel = `${dayDate.getDate().toString().padStart(2, '0')}/${(dayDate.getMonth() + 1).toString().padStart(2, '0')}`;
        const wave = 1 + Math.sin(i / 2.5) * 0.35 + ((29 - i) * 0.025);
        const pixCount = Math.round(95 * wave);
        const receitaDia = Math.round(pixCount * 445);
        doubleAreaDemo.push({
          data: dateLabel,
          receita: receitaDia,
          volumePix: pixCount
        });
      }

      const stackedBarsDemo = [
        { mes: 'Nov', receita: 142000, custoIa: 6800, margem: 135200 },
        { mes: 'Dez', receita: 189500, custoIa: 8900, margem: 180600 },
        { mes: 'Jan', receita: 215400, custoIa: 10200, margem: 205200 },
        { mes: 'Fev', receita: 248000, custoIa: 11500, margem: 236500 },
        { mes: 'Mar', receita: 274600, custoIa: 12900, margem: 261700 },
        { mes: 'Abr', receita: 315450, custoIa: 14400, margem: 301050 }
      ];

      const funnelDemo = [
        { etapa: '1. Visitantes Únicos', valor: 84500, porcentagem: '100%' },
        { etapa: '2. Projetos Gerados', valor: 19420, porcentagem: '23.0%' },
        { etapa: '3. Checkout PIX Aberto', valor: 6410, porcentagem: '7.6%' },
        { etapa: '4. PIX Pago & Desbloqueado', valor: 4154, porcentagem: '4.9%' }
      ];

      const donutDemo = [
        { name: `${PRICING_CONFIG.starter.name} (R$ ${PRICING_CONFIG.starter.priceMonthly})`, value: 194000, fill: '#a1a1aa' },
        { name: `${PRICING_CONFIG.pro.name} (R$ ${PRICING_CONFIG.pro.priceMonthly})`, value: 653400, fill: '#ededed' },
        { name: `${PRICING_CONFIG.studio.name} (R$ ${PRICING_CONFIG.studio.priceMonthly})`, value: 537550, fill: '#3ecf8e' }
      ];

      return res.json({
        success: true,
        mode: 'demo_preview',
        kpis: {
          faturamento_bruto: 1384950.00,
          taxa_conversao_pix: 64.8,
          margem_liquida: 95.3,
          total_projetos: 19420,
          projetos_desbloqueados: 16380,
          taxa_desbloqueio: 84.3,
          crescimento_mensal: 24.6
        },
        charts: {
          doubleArea: doubleAreaDemo,
          stackedBars: stackedBarsDemo,
          funnel: funnelDemo,
          donut: donutDemo
        },
        tools: {
          abandoned_carts: [],
          recent_webhooks: inMemoryWebhookLogs.slice(0, 15),
          security_audit_logs: inMemoryAuditLogs.slice(0, 25)
        }
      });
    }

    // MODO NUVEM FUNCIONAL (100% DADOS REAIS DO BANCO DE PRODUÇÃO SUPABASE + FINOPS generation_log P1-01)
    const token = extractBearerToken(req);
    const sb = await getSupabaseAdmin(false, token);
    let dbTxns: any[] = [];
    let dbProjects: any[] = [];
    let dbProfiles: any[] = [];
    let dbAuditLogs: any[] = [];
    let dbGenerationLogs: any[] = [];
    let dbWebhookEvents: any[] = [];

    if (sb) {
      const [txnsRes, projsRes, profsRes, logsRes, genLogsRes, whRes] = await Promise.all([
        sb.from('transactions').select('*').order('created_at', { ascending: false }),
        sb.from('projects').select('id, user_id, is_unlocked, created_at'),
        sb.from('profiles').select('id, email, nome, plano, geracoes_usadas_mes, geracoes_limite, created_at'),
        sb.from('security_audit_logs').select('*').order('created_at', { ascending: false }).limit(25),
        sb.from('generation_log').select('custo_brl, tokens_in, tokens_out, model, ok, created_at').order('created_at', { ascending: false }).limit(5000),
        sb.from('webhook_events').select('id, source, event_type, mp_payment_id, result, latency_ms, received_at, payload').order('received_at', { ascending: false }).limit(15)
      ]);
      if (Array.isArray(txnsRes.data)) dbTxns = txnsRes.data;
      if (Array.isArray(projsRes.data)) dbProjects = projsRes.data;
      if (Array.isArray(profsRes.data)) dbProfiles = profsRes.data;
      if (Array.isArray(logsRes.data)) dbAuditLogs = logsRes.data;
      if (Array.isArray(genLogsRes.data)) dbGenerationLogs = genLogsRes.data;
      if (Array.isArray(whRes.data)) dbWebhookEvents = whRes.data;
    }

    const txnMap = new Map<string, any>();
    for (const t of dbTxns) {
      const key = String(t.mp_payment_id || t.id);
      if (!key.includes('seed')) txnMap.set(key, t);
    }
    for (const [k, t] of inMemoryTransactions.entries()) {
      if (!String(k).includes('seed') && !txnMap.has(String(k))) {
        txnMap.set(String(k), t);
      }
    }

    const allTxns = Array.from(txnMap.values());
    const approvedTxns = allTxns.filter(t => t.status === 'approved');
    const pendingTxns = allTxns.filter(t => t.status === 'pending');

    // 1. KPI Real: Faturamento Bruto Aprovado
    const grossRevenueTotal = approvedTxns.reduce((acc, t) => acc + Number(t.valor || 0), 0);

    // 2. KPI Real: Taxa de Conversão PIX
    const totalPixEmitted = allTxns.length;
    const pixConversionRate = totalPixEmitted > 0
      ? Number(((approvedTxns.length / totalPixEmitted) * 100).toFixed(1))
      : 0;

    // 3. KPI Real: Margem Líquida alimentada por generation_log real (P1-01)
    const hasRealGenLogs = dbGenerationLogs.length > 0;
    const realAiCostTotal = hasRealGenLogs
      ? Number(dbGenerationLogs.reduce((acc, row) => acc + Number(row.custo_brl || 0), 0).toFixed(2))
      : Number((dbProfiles.reduce((acc, p) => acc + Number(p.geracoes_usadas_mes || 0), 0) * (Number(process.env.AI_COST_PER_GENERATION_BRL) > 0 ? Number(process.env.AI_COST_PER_GENERATION_BRL) : 1.0)).toFixed(2));
    const netProfit = Math.max(0, grossRevenueTotal - realAiCostTotal);
    const netMargin = grossRevenueTotal > 0
      ? Number(((netProfit / grossRevenueTotal) * 100).toFixed(1))
      : 0;

    // 4. KPI Real: Total de Projetos & Taxa de Desbloqueio no banco
    const projMap = new Map<string, any>();
    for (const p of dbProjects) projMap.set(String(p.id), p);
    for (const [k, p] of inMemoryProjects.entries()) {
      if (!projMap.has(String(k))) projMap.set(String(k), p);
    }
    const allProjects = Array.from(projMap.values());
    const totalProjectsCount = allProjects.length;
    const unlockedProjectsCount = allProjects.filter(p => Boolean(p.is_unlocked)).length;
    const unlockRate = totalProjectsCount > 0
      ? Number(((unlockedProjectsCount / totalProjectsCount) * 100).toFixed(1))
      : 0;

    // Gráfico 1 Real: Área Dupla (Últimos 30 dias reais)
    const doubleAreaChart = [];
    const now = Date.now();
    for (let i = 29; i >= 0; i--) {
      const dayDate = new Date(now - i * 86400000);
      const dayIsoPrefix = dayDate.toISOString().slice(0, 10);
      const dateLabel = `${dayDate.getDate().toString().padStart(2, '0')}/${(dayDate.getMonth() + 1).toString().padStart(2, '0')}`;

      const dayTxns = allTxns.filter(t => String(t.created_at || '').startsWith(dayIsoPrefix));
      const dayApproved = dayTxns.filter(t => t.status === 'approved');
      const receitaDia = dayApproved.reduce((acc, t) => acc + Number(t.valor || 0), 0);

      doubleAreaChart.push({
        data: dateLabel,
        receita: Number(receitaDia.toFixed(2)),
        volumePix: dayTxns.length
      });
    }

    // Gráfico 2 Real: Barras Empilhadas (Últimos 6 meses reais usando generation_log — P1-01)
    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const stackedBarsChart = [];
    const currentDate = new Date();
    const fallbackUnitCost = Number(process.env.AI_COST_PER_GENERATION_BRL) > 0 ? Number(process.env.AI_COST_PER_GENERATION_BRL) : 1.0;
    for (let m = 5; m >= 0; m--) {
      const d = new Date(currentDate.getFullYear(), currentDate.getMonth() - m, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = monthNames[d.getMonth()];

      const monthApproved = approvedTxns.filter(t => String(t.created_at || '').startsWith(ym));
      const receitaMes = monthApproved.reduce((acc, t) => acc + Number(t.valor || 0), 0);
      const monthGenLogs = dbGenerationLogs.filter(g => String(g.created_at || '').startsWith(ym));
      const projsMes = allProjects.filter(p => String(p.created_at || '').startsWith(ym)).length;
      const custoIaMes = monthGenLogs.length > 0
        ? Number(monthGenLogs.reduce((acc, g) => acc + Number(g.custo_brl || 0), 0).toFixed(2))
        : Number((projsMes * fallbackUnitCost).toFixed(2));
      const margemMes = Math.max(0, Number((receitaMes - custoIaMes).toFixed(2)));

      stackedBarsChart.push({
        mes: label,
        receita: receitaMes,
        custoIa: custoIaMes,
        margem: margemMes
      });
    }

    // Gráfico 3 Real: Funil de Conversão
    const totalUsersCount = dbProfiles.length;
    const baseFunnel = Math.max(totalUsersCount, totalProjectsCount, totalPixEmitted, 1);
    const conversionFunnel = [
      {
        etapa: '1. Usuários Cadastrados',
        valor: totalUsersCount,
        porcentagem: `${Math.min(100, Number(((totalUsersCount / baseFunnel) * 100).toFixed(1)))}%`
      },
      {
        etapa: '2. Projetos Gerados',
        valor: totalProjectsCount,
        porcentagem: `${Math.min(100, Number(((totalProjectsCount / baseFunnel) * 100).toFixed(1)))}%`
      },
      {
        etapa: '3. Checkouts PIX Emitidos',
        valor: totalPixEmitted,
        porcentagem: `${Math.min(100, Number(((totalPixEmitted / baseFunnel) * 100).toFixed(1)))}%`
      },
      {
        etapa: '4. PIX Pago & Aprovado',
        valor: approvedTxns.length,
        porcentagem: `${Math.min(100, Number(((approvedTxns.length / baseFunnel) * 100).toFixed(1)))}%`
      }
    ];

    // Gráfico 4 Real: Donut por Modalidade Comercial (P1-05: PRICING_CONFIG SSOT)
    let revStarter = 0;
    let revProBuilder = 0;
    let revStudioLab = 0;
    for (const t of approvedTxns) {
      const canonical = resolveCanonicalPlanKey(t.tipo);
      const val = Number(t.valor || 0);
      if (canonical === 'studio') revStudioLab += val;
      else if (canonical === 'pro') revProBuilder += val;
      else revStarter += val;
    }

    const modalityDonut = [
      { name: `${PRICING_CONFIG.starter.name} (R$ ${PRICING_CONFIG.starter.priceMonthly})`, value: revStarter, fill: '#a1a1aa' },
      { name: `${PRICING_CONFIG.pro.name} (R$ ${PRICING_CONFIG.pro.priceMonthly})`, value: revProBuilder, fill: '#ededed' },
      { name: `${PRICING_CONFIG.studio.name} (R$ ${PRICING_CONFIG.studio.priceMonthly})`, value: revStudioLab, fill: '#3ecf8e' }
    ];

    // Recuperação de Carrinho Abandonado PIX (P1-05: nomes reais de PRICING_CONFIG + NFS-e)
    const abandonedCarts = pendingTxns.map(t => {
      const rawPhone = (t.user_phone || '').replace(/\D/g, '');
      const canonical = resolveCanonicalPlanKey(t.tipo);
      const planTitle = PRICING_CONFIG[canonical].name;
      const greeting = `Olá ${t.user_name || ''}! Notamos que você iniciou a assinatura do "${planTitle}" na Parvus Intelligence, mas o PIX ainda não foi confirmado. Posso te ajudar com a emissão da NFS-e ou tirar alguma dúvida técnica?`;
      const waUrl = rawPhone
        ? `https://wa.me/${rawPhone.startsWith('55') ? rawPhone : '55' + rawPhone}?text=${encodeURIComponent(greeting)}`
        : '';

      return {
        id: t.id || t.mp_payment_id,
        user_name: t.user_name || t.user_email || 'Usuário',
        user_email: t.user_email || 'Não informado',
        user_phone: t.user_phone || 'Sem telefone',
        valor: Number(t.valor || 0),
        tipo: t.tipo,
        mp_payment_id: t.mp_payment_id,
        created_at: t.created_at,
        whatsapp_recovery_url: waUrl
      };
    });

    const combinedAuditLogs = dbAuditLogs.length > 0 ? dbAuditLogs : inMemoryAuditLogs.slice(0, 25);
    const combinedWebhooks = dbWebhookEvents.length > 0
      ? dbWebhookEvents.map(w => ({
          id: w.id,
          source: w.source || 'mercadopago',
          event_type: w.event_type || 'payment.updated',
          payment_id: w.mp_payment_id,
          status: w.result || 'processed',
          latency_ms: w.latency_ms || 0,
          received_at: w.received_at,
          payload: w.payload
        }))
      : inMemoryWebhookLogs.slice(0, 15);

    res.json({
      success: true,
      mode: 'cloud_production',
      kpis: {
        faturamento_bruto: grossRevenueTotal,
        taxa_conversao_pix: pixConversionRate,
        margem_liquida: netMargin,
        custo_ia_total_brl: realAiCostTotal,
        custo_ia_fonte: hasRealGenLogs ? 'generation_log' : 'estimativa',
        total_projetos: totalProjectsCount,
        projetos_desbloqueados: unlockedProjectsCount,
        taxa_desbloqueio: unlockRate,
        crescimento_mensal: 0
      },
      charts: {
        doubleArea: doubleAreaChart,
        stackedBars: stackedBarsChart,
        funnel: conversionFunnel,
        donut: modalityDonut
      },
      tools: {
        abandoned_carts: abandonedCarts,
        recent_webhooks: combinedWebhooks,
        security_audit_logs: combinedAuditLogs
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------------------------------
// 8. FERRAMENTA ADMIN: LIBERAÇÃO VIP MANUAL DE USUÁRIO (1 CLIQUE)
// ----------------------------------------------------------------------------
monetizationRouter.post("/api/admin/vip-unlock", requireAdminAuth, async (req, res) => {
  try {
    const { userId, plano = 'studio' } = req.body || {};
    if (!userId) {
      return res.status(400).json({ success: false, error: "userId é obrigatório." });
    }

    const token = extractBearerToken(req);
    const sb = await getSupabaseAdmin(false, token);

    if (plano === 'admin') {
      let targetEmail = '';
      const memUser = inMemoryProfiles.get(userId);
      if (memUser) targetEmail = memUser.email || '';
      if (!targetEmail && sb) {
        const { data } = await sb.from('profiles').select('email').eq('id', userId).maybeSingle();
        if (data) targetEmail = data.email || '';
        if (!targetEmail && sb.auth?.admin) {
          try {
            const { data: authUser } = await sb.auth.admin.getUserById(userId);
            if (authUser?.user?.email) targetEmail = authUser.user.email;
          } catch {}
        }
      }
      if (targetEmail.trim().toLowerCase() !== MASTER_ADMIN_EMAIL) {
        return res.status(400).json({
          success: false,
          error: `O plano e privilégios de Admin são exclusivos do email oficial ${MASTER_ADMIN_EMAIL}.`
        });
      }
    }

    const normalizedPlan = plano === 'admin' || plano === 'free' ? plano : resolveProfilePlanColumn(plano);
    const newLimit = getPlanGenerationLimit(normalizedPlan);
    const isWhiteLabelPlan = normalizedPlan === 'studio' || normalizedPlan === 'admin';
    const seatCount = normalizedPlan === 'studio' ? PRICING_CONFIG.studio.seats : normalizedPlan === 'admin' ? 10 : 1;

    const memUser = inMemoryProfiles.get(userId);
    if (memUser) {
      memUser.plano = normalizedPlan;
      memUser.geracoes_limite = newLimit;
      memUser.creditos_hardware_limite = newLimit;
      memUser.creditos_software_limite = newLimit;
      memUser.exportacoes_limite = newLimit;
      memUser.is_whitelabel = isWhiteLabelPlan;
      memUser.empresa_assentos = seatCount;
      memUser.is_admin = normalizedPlan === 'admin';
      memUser.role = normalizedPlan === 'admin' ? 'admin' : 'user';
      memUser.updated_at = new Date().toISOString();
    }

    if (sb) {
      const { data: existingProf } = await sb.from('profiles').select('id, email, nome').eq('id', userId).maybeSingle();
      if (!existingProf) {
        let email = '';
        let nome = '';
        if (sb.auth?.admin) {
          try {
            const { data: authUser } = await sb.auth.admin.getUserById(userId);
            if (authUser?.user) {
              email = authUser.user.email || '';
              nome = authUser.user.user_metadata?.nome || authUser.user.user_metadata?.name || email.split('@')[0];
            }
          } catch {}
        }
        const { error: upsertErr } = await sb.from('profiles').upsert({
          id: userId,
          email: email || undefined,
          nome: nome || undefined,
          plano: normalizedPlan,
          geracoes_limite: newLimit,
          geracoes_usadas_mes: 0,
          is_admin: normalizedPlan === 'admin',
          role: normalizedPlan === 'admin' ? 'admin' : 'user',
          updated_at: new Date().toISOString()
        }, { onConflict: 'id' });
        if (upsertErr) {
          console.error('[ADMIN VIP UNLOCK UPSERT ERROR]', upsertErr);
          return res.status(500).json({ success: false, error: upsertErr.message });
        }
      } else {
        const updateRes = await safeUpdateSupabaseProfile(sb, userId, {
          plano: normalizedPlan,
          geracoes_limite: newLimit,
          creditos_hardware_limite: newLimit,
          creditos_software_limite: newLimit,
          exportacoes_limite: newLimit,
          is_whitelabel: isWhiteLabelPlan,
          empresa_assentos: seatCount,
          is_admin: normalizedPlan === 'admin',
          role: normalizedPlan === 'admin' ? 'admin' : 'user',
          updated_at: new Date().toISOString()
        });
        if (!updateRes.success) {
          console.error('[ADMIN VIP UNLOCK UPDATE ERROR]', updateRes.error);
          return res.status(500).json({ success: false, error: updateRes.error });
        }
      }
    }

    await logSecurityEvent('ADMIN_VIP_OVERRIDE', userId, req.ip, req.headers['user-agent'], {
      newPlan: plano,
      newLimit
    });

    res.json({
      success: true,
      message: `Usuário ${userId} promovido com sucesso para o plano ${plano.toUpperCase()} com limite de ${newLimit} gerações!`
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------------------------------
// 8.1 LISTAGEM DE USUÁRIOS ADMIN (DADOS REAIS DO SUPABASE COM CONSOLIDAÇÃO TOTAL)
// ----------------------------------------------------------------------------
monetizationRouter.get("/api/admin/users", requireAdminAuth, async (req, res) => {
  try {
    const token = extractBearerToken(req);
    const sb = await getSupabaseAdmin(false, token);
    let allUsers: any[] = [];
    const userMap = new Map<string, any>();

    if (sb) {
      // 1. Busca perfis na tabela public.profiles
      try {
        const { data: profiles, error: profError } = await sb
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (!profError && Array.isArray(profiles)) {
          for (const p of profiles) {
            userMap.set(p.id, p);
          }
        } else if (profError) {
          console.warn('[ADMIN USERS] Erro ao buscar profiles com ordenação:', profError);
          const { data: fallbackProfiles } = await sb.from('profiles').select('*');
          if (Array.isArray(fallbackProfiles)) {
            for (const p of fallbackProfiles) {
              userMap.set(p.id, p);
            }
          }
        }
      } catch (e) {
        console.warn('[ADMIN USERS] Exceção ao consultar tabela profiles:', e);
      }

      // 2. Se service role estiver ativo, busca também de auth.users para garantir que cadastros sem profile apareçam
      if (sb.auth?.admin?.listUsers) {
        try {
          const { data: authData, error: authError } = await sb.auth.admin.listUsers();
          if (!authError && authData && Array.isArray(authData.users)) {
            for (const au of authData.users) {
              if (!userMap.has(au.id)) {
                const isMaster = (au.email || '').trim().toLowerCase() === MASTER_ADMIN_EMAIL;
                const synProfile = {
                  id: au.id,
                  email: au.email || '',
                  nome: au.user_metadata?.nome || au.user_metadata?.name || (au.email ? au.email.split('@')[0] : 'Usuário'),
                  whatsapp_contato: au.user_metadata?.phone || au.user_metadata?.whatsapp || '',
                  plano: isMaster ? 'admin' : 'free',
                  role: isMaster ? 'admin' : 'user',
                  geracoes_limite: isMaster ? 999999 : 1,
                  geracoes_usadas_mes: 0,
                  is_admin: isMaster,
                  created_at: au.created_at || new Date().toISOString(),
                  updated_at: au.updated_at || new Date().toISOString()
                };
                try {
                  await sb.from('profiles').upsert(synProfile, { onConflict: 'id' });
                } catch {}
                userMap.set(au.id, synProfile);
              } else {
                const existing = userMap.get(au.id);
                if (!existing.email && au.email) existing.email = au.email;
                if (!existing.nome && (au.user_metadata?.nome || au.user_metadata?.name)) {
                  existing.nome = au.user_metadata?.nome || au.user_metadata?.name;
                }
              }
            }
          }
        } catch (e) {
          console.warn('[ADMIN USERS] auth.admin.listUsers não disponível:', e);
        }
      }

      allUsers = Array.from(userMap.values());
    }

    // 3. Fallback em memória (para testes e ambiente local)
    if (allUsers.length === 0 && inMemoryProfiles.size > 0) {
      allUsers = Array.from(inMemoryProfiles.values());
    }

    const realUsers = allUsers
      .filter((u: any) => !String(u.id || '').startsWith('user_demo_'))
      .map((u: any) => {
        // MÉDIO-01: Jamais expor chaves privadas BYOK (gemini_key_propria) na listagem administrativa via rede
        const { gemini_key_propria, ...safeUser } = u || {};
        return {
          ...safeUser,
          has_custom_api_key: Boolean(gemini_key_propria)
        };
      });
    return res.json({ success: true, users: realUsers, source: sb ? 'supabase' : 'memory' });
  } catch (error: any) {
    console.error('[ADMIN USERS CRITICAL ERROR]', error);
    return res.status(500).json({ success: false, users: [], error: error.message });
  }
});

// ----------------------------------------------------------------------------
// 8.2 EDIÇÃO CUSTOMIZADA DE USUÁRIO ADMIN
// ----------------------------------------------------------------------------
// ----------------------------------------------------------------------------
// 8.2 EDIÇÃO CUSTOMIZADA DE USUÁRIO ADMIN
// ----------------------------------------------------------------------------
monetizationRouter.post("/api/admin/update-user", requireAdminAuth, async (req, res) => {
  try {
    const {
      userId,
      plano,
      limite,
      nome,
      whatsapp_contato,
      creditos_hardware_limite,
      creditos_software_limite,
      exportacoes_limite,
      plano_expira_em,
      is_whitelabel
    } = req.body || {};

    if (!userId) {
      return res.status(400).json({ success: false, error: "userId é obrigatório." });
    }

    const token = extractBearerToken(req);
    const sb = await getSupabaseAdmin(false, token);

    // Proteção estrita do papel Admin: exclusivo do MASTER_ADMIN_EMAIL
    if (plano === 'admin' || req.body?.is_admin === true) {
      let targetEmail = '';
      const memUser = inMemoryProfiles.get(userId);
      if (memUser) targetEmail = memUser.email || '';
      if (!targetEmail && sb) {
        const { data } = await sb.from('profiles').select('email').eq('id', userId).maybeSingle();
        if (data) targetEmail = data.email || '';
        if (!targetEmail && sb.auth?.admin) {
          try {
            const { data: authUser } = await sb.auth.admin.getUserById(userId);
            if (authUser?.user?.email) targetEmail = authUser.user.email;
          } catch {}
        }
      }
      if (targetEmail.trim().toLowerCase() !== MASTER_ADMIN_EMAIL) {
        return res.status(400).json({
          success: false,
          error: `O papel e privilégios de Administrador são exclusivos do email oficial ${MASTER_ADMIN_EMAIL}.`
        });
      }
    }

    const memUser = inMemoryProfiles.get(userId);
    if (memUser) {
      if (plano) memUser.plano = plano;
      if (limite !== undefined) memUser.geracoes_limite = limite;
      if (creditos_hardware_limite !== undefined) memUser.creditos_hardware_limite = creditos_hardware_limite;
      if (creditos_software_limite !== undefined) memUser.creditos_software_limite = creditos_software_limite;
      if (exportacoes_limite !== undefined) memUser.exportacoes_limite = exportacoes_limite;
      if (plano_expira_em !== undefined) memUser.plano_expira_em = plano_expira_em;
      if (is_whitelabel !== undefined) memUser.is_whitelabel = is_whitelabel;
      if (nome) memUser.nome = nome;
      if (whatsapp_contato !== undefined) memUser.whatsapp_contato = whatsapp_contato;
      memUser.is_admin = plano === 'admin';
      memUser.role = plano === 'admin' ? 'admin' : 'user';
      memUser.updated_at = new Date().toISOString();
    }

    if (sb) {
      const { data: existingProf } = await sb.from('profiles').select('id, email, nome').eq('id', userId).maybeSingle();

      const updateData: any = {
        updated_at: new Date().toISOString()
      };
      if (plano) {
        updateData.plano = plano;
        updateData.is_admin = plano === 'admin';
        updateData.role = plano === 'admin' ? 'admin' : 'user';
      }
      if (limite !== undefined) updateData.geracoes_limite = limite;
      if (creditos_hardware_limite !== undefined) updateData.creditos_hardware_limite = creditos_hardware_limite;
      if (creditos_software_limite !== undefined) updateData.creditos_software_limite = creditos_software_limite;
      if (exportacoes_limite !== undefined) updateData.exportacoes_limite = exportacoes_limite;
      if (plano_expira_em !== undefined) updateData.plano_expira_em = plano_expira_em;
      if (is_whitelabel !== undefined) updateData.is_whitelabel = is_whitelabel;
      if (nome) updateData.nome = nome;
      if (whatsapp_contato !== undefined) updateData.whatsapp_contato = whatsapp_contato;

      if (!existingProf) {
        let email = '';
        let fetchedNome = '';
        if (sb.auth?.admin) {
          try {
            const { data: authUser } = await sb.auth.admin.getUserById(userId);
            if (authUser?.user) {
              email = authUser.user.email || '';
              fetchedNome = authUser.user.user_metadata?.nome || authUser.user.user_metadata?.name || email.split('@')[0];
            }
          } catch {}
        }
        const insertData = {
          id: userId,
          email: email || undefined,
          nome: nome || fetchedNome || 'Usuário',
          plano: plano || 'free',
          geracoes_limite: limite !== undefined ? limite : 1,
          creditos_hardware_limite: creditos_hardware_limite !== undefined ? creditos_hardware_limite : 0,
          creditos_software_limite: creditos_software_limite !== undefined ? creditos_software_limite : 1,
          exportacoes_limite: exportacoes_limite !== undefined ? exportacoes_limite : 0,
          geracoes_usadas_mes: 0,
          is_admin: plano === 'admin',
          role: plano === 'admin' ? 'admin' : 'user',
          whatsapp_contato: whatsapp_contato || undefined,
          updated_at: new Date().toISOString()
        };
        let { error: insertErr } = await sb.from('profiles').upsert(insertData, { onConflict: 'id' });
        if (insertErr) {
          console.warn('[ADMIN UPDATE USER INSERT] Retrying with core schema fallback:', insertErr.message);
          const coreInsert = {
            id: insertData.id,
            email: insertData.email,
            nome: insertData.nome,
            plano: insertData.plano,
            geracoes_limite: insertData.geracoes_limite,
            geracoes_usadas_mes: insertData.geracoes_usadas_mes,
            is_admin: insertData.is_admin,
            role: insertData.role,
            whatsapp_contato: insertData.whatsapp_contato,
            updated_at: insertData.updated_at
          };
          const { error: coreErr } = await sb.from('profiles').upsert(coreInsert, { onConflict: 'id' });
          if (coreErr) {
            console.error('[ADMIN UPDATE USER INSERT ERROR]', coreErr);
            return res.status(500).json({ success: false, error: coreErr.message });
          }
        }
      } else {
        const updateResult = await safeUpdateSupabaseProfile(sb, userId, updateData);
        if (!updateResult.success) {
          return res.status(500).json({ success: false, error: updateResult.error });
        }
      }
    }

    await logSecurityEvent('ADMIN_USER_UPDATED', userId, req.ip, req.headers['user-agent'], {
      plano,
      limite,
      creditos_hardware_limite,
      creditos_software_limite,
      exportacoes_limite
    });

    res.json({ success: true, message: "Usuário atualizado com sucesso!" });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------------------------------
// 8.3 AÇÕES RÁPIDAS 1-CLIQUE NA LISTAGEM DE USUÁRIOS ADMIN
// ----------------------------------------------------------------------------
monetizationRouter.post("/api/admin/users/quick-action", requireAdminAuth, async (req, res) => {
  try {
    const { userId, action } = req.body || {};
    if (!userId || !action) {
      return res.status(400).json({ success: false, error: "userId e action são obrigatórios." });
    }

    const token = extractBearerToken(req);
    const sb = await getSupabaseAdmin(false, token);

    let memUser = inMemoryProfiles.get(userId);
    let currentProfile: any = memUser;

    if (sb) {
      const { data } = await sb.from('profiles').select('*').eq('id', userId).maybeSingle();
      if (data) currentProfile = data;
    }

    if (!currentProfile && !memUser) {
      return res.status(404).json({ success: false, error: "Usuário não encontrado." });
    }

    const baseProf = currentProfile || memUser;
    let updates: any = { updated_at: new Date().toISOString() };
    let actionDescription = '';

    if (action === 'add_quota_3') {
      // Adiciona 3 gerações HW + 3 gerações SW + 3 exportações gratuitas
      const hwLim = Number(baseProf.creditos_hardware_limite || 0) + 3;
      const swLim = Number(baseProf.creditos_software_limite || 0) + 3;
      const expLim = Number(baseProf.exportacoes_limite || 0) + 3;
      const genLim = Number(baseProf.geracoes_limite || 0) + 6;

      updates.creditos_hardware_limite = hwLim;
      updates.creditos_software_limite = swLim;
      updates.exportacoes_limite = expLim;
      updates.geracoes_limite = genLim;
      actionDescription = "+3 Gerações HW, +3 SW e +3 Exportações adicionadas com sucesso!";
    } else if (action === 'unlock_export') {
      // Concede 1 cota de exportação
      const expLim = Number(baseProf.exportacoes_limite || 0) + 1;
      updates.exportacoes_limite = expLim;
      actionDescription = "1 Cota de Exportação liberada com sucesso!";
    } else if (action === 'trial_30d_studio' || action === 'trial_30d_squad') {
      // 30 dias de Plano Studio Lab (40 gerações, 3 assentos, White-Label)
      const studioLimit = PRICING_CONFIG.studio.totalGenerationsPool;
      const expireDate = new Date(Date.now() + 30 * 86400000).toISOString();
      updates.plano = 'studio';
      updates.plano_expira_em = expireDate;
      updates.is_whitelabel = true;
      updates.empresa_assentos = PRICING_CONFIG.studio.seats;
      updates.geracoes_limite = Math.max(studioLimit, Number(baseProf.geracoes_limite || 0));
      updates.creditos_hardware_limite = Math.max(studioLimit, Number(baseProf.creditos_hardware_limite || 0));
      updates.creditos_software_limite = Math.max(studioLimit, Number(baseProf.creditos_software_limite || 0));
      updates.exportacoes_limite = Math.max(studioLimit, Number(baseProf.exportacoes_limite || 0));
      actionDescription = `30 dias de Plano Studio Lab (${studioLimit} gerações, ${PRICING_CONFIG.studio.seats} assentos, White-Label) concedidos!`;
    } else {
      return res.status(400).json({ success: false, error: "Ação rápida não reconhecida." });
    }

    if (memUser) {
      Object.assign(memUser, updates);
    }
    if (sb) {
      await safeUpdateSupabaseProfile(sb, userId, updates);
    }

    await logSecurityEvent('ADMIN_USER_QUICK_ACTION', userId, req.ip, req.headers['user-agent'], {
      action,
      updates
    });

    res.json({
      success: true,
      message: actionDescription,
      updates
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------------------------------
// 8.4 GESTÃO DE CAMPANHA DE LANÇAMENTO POR DATA
// ----------------------------------------------------------------------------
/** Endpoint público para consulta de campanha ativa (usado pelo cadastro e UI) */
monetizationRouter.get("/api/campaign/active", async (_req, res) => {
  try {
    const sb = await getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from('launch_campaigns').select('*').order('created_at', { ascending: false }).limit(1).maybeSingle();
      if (!error && data) {
        setInMemoryLaunchCampaign({
          ...data,
          free_generations_hardware: data.free_hardware_credits ?? data.free_generations_hardware ?? 3,
          free_generations_software: data.free_software_credits ?? data.free_generations_software ?? 3,
          free_exports: data.free_export_credits ?? data.free_exports ?? 3,
          free_hardware_credits: data.free_hardware_credits ?? 3,
          free_software_credits: data.free_software_credits ?? 3,
          free_export_credits: data.free_export_credits ?? 3,
        });
      }
    }
    res.json({ success: true, campaign: inMemoryLaunchCampaign });
  } catch (error: any) {
    res.json({ success: true, campaign: inMemoryLaunchCampaign });
  }
});

monetizationRouter.get("/api/admin/campaign", requireAdminAuth, async (_req, res) => {
  try {
    const sb = await getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from('launch_campaigns').select('*').order('created_at', { ascending: false }).limit(1).maybeSingle();
      if (!error && data) {
        setInMemoryLaunchCampaign({
          ...data,
          free_generations_hardware: data.free_hardware_credits ?? data.free_generations_hardware ?? 3,
          free_generations_software: data.free_software_credits ?? data.free_generations_software ?? 3,
          free_exports: data.free_export_credits ?? data.free_exports ?? 3,
          free_hardware_credits: data.free_hardware_credits ?? 3,
          free_software_credits: data.free_software_credits ?? 3,
          free_export_credits: data.free_export_credits ?? 3,
        });
      }
    }
    res.json({ success: true, campaign: inMemoryLaunchCampaign });
  } catch (error: any) {
    res.json({ success: true, campaign: inMemoryLaunchCampaign });
  }
});

monetizationRouter.post("/api/admin/campaign", requireAdminAuth, async (req, res) => {
  try {
    const {
      is_active,
      start_date,
      end_date,
      free_generations_hardware,
      free_generations_software,
      free_exports,
      free_hardware_credits,
      free_software_credits,
      free_export_credits,
      nome
    } = req.body || {};

    const hwCredits = free_hardware_credits !== undefined 
      ? Number(free_hardware_credits) 
      : (free_generations_hardware !== undefined ? Number(free_generations_hardware) : (inMemoryLaunchCampaign.free_hardware_credits ?? 3));

    const swCredits = free_software_credits !== undefined 
      ? Number(free_software_credits) 
      : (free_generations_software !== undefined ? Number(free_generations_software) : (inMemoryLaunchCampaign.free_software_credits ?? 3));

    const expCredits = free_export_credits !== undefined 
      ? Number(free_export_credits) 
      : (free_exports !== undefined ? Number(free_exports) : (inMemoryLaunchCampaign.free_export_credits ?? 3));

    const updatedCampaign: LaunchCampaignRecord = {
      ...inMemoryLaunchCampaign,
      is_active: is_active !== undefined ? Boolean(is_active) : inMemoryLaunchCampaign.is_active,
      start_date: start_date !== undefined ? start_date : inMemoryLaunchCampaign.start_date,
      end_date: end_date !== undefined ? end_date : inMemoryLaunchCampaign.end_date,
      free_hardware_credits: hwCredits,
      free_software_credits: swCredits,
      free_export_credits: expCredits,
      free_generations_hardware: hwCredits,
      free_generations_software: swCredits,
      free_exports: expCredits,
      nome: nome || inMemoryLaunchCampaign.nome,
      updated_at: new Date().toISOString()
    };

    setInMemoryLaunchCampaign(updatedCampaign);

    const sb = await getSupabaseAdmin();
    if (sb) {
      try {
        const sqlPayload = {
          nome: updatedCampaign.nome,
          is_active: updatedCampaign.is_active,
          start_date: updatedCampaign.start_date,
          end_date: updatedCampaign.end_date,
          free_hardware_credits: hwCredits,
          free_software_credits: swCredits,
          free_export_credits: expCredits,
          updated_at: updatedCampaign.updated_at
        };

        const { error: upsertErr } = await sb.from('launch_campaigns').upsert(sqlPayload, { onConflict: 'nome' });
        if (upsertErr) {
          console.warn('[CAMPAIGN] Tentando update defensivo no Supabase:', upsertErr.message);
          const { error: updErr } = await sb.from('launch_campaigns').update(sqlPayload).limit(1);
          if (updErr) {
            console.warn('[CAMPAIGN] Tentando insert direto:', updErr.message);
            await sb.from('launch_campaigns').insert(sqlPayload);
          }
        }
      } catch (err: any) {
        console.warn('[CAMPAIGN] Erro ao salvar campanha no Supabase:', err?.message);
      }
    }

    await logSecurityEvent('ADMIN_CAMPAIGN_UPDATED', undefined, req.ip, req.headers['user-agent'], updatedCampaign);

    res.json({
      success: true,
      campaign: updatedCampaign,
      message: "Configuração da Campanha de Lançamento salva com sucesso!"
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------------------------------
// 8.5 CENTRAL DE CUPONS PROMOCIONAIS E VOUCHERS VIP
// ----------------------------------------------------------------------------
monetizationRouter.get("/api/admin/coupons", requireAdminAuth, async (_req, res) => {
  try {
    const sb = await getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from('promotional_coupons').select('*').order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        // Mescla sem apagar cupons recém-criados em memória
        for (const c of data) {
          inMemoryCoupons.set(c.code.toUpperCase(), c as any);
        }
      }
    }
    const coupons = Array.from(inMemoryCoupons.values());
    res.json({ success: true, coupons });
  } catch (error: any) {
    res.json({ success: true, coupons: Array.from(inMemoryCoupons.values()) });
  }
});

monetizationRouter.post("/api/admin/coupons", requireAdminAuth, async (req, res) => {
  try {
    const { code, tipo, beneficio_detalhes, max_uses = 100, expires_at } = req.body || {};
    if (!code || !tipo) {
      return res.status(400).json({ success: false, error: "Código e tipo são obrigatórios." });
    }

    const cleanCode = String(code).trim().toUpperCase();
    const couponId = crypto.randomUUID(); // UUID RFC4122 v4 canônico compatível com Supabase Postgres
    const newCoupon: PromotionalCouponRecord = {
      id: couponId,
      code: cleanCode,
      tipo: tipo as any,
      beneficio_detalhes: beneficio_detalhes || {},
      max_uses: Number(max_uses) || 100,
      current_uses: 0,
      expires_at: expires_at || new Date(Date.now() + 30 * 86400000).toISOString(),
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    inMemoryCoupons.set(cleanCode, newCoupon);

    const sb = await getSupabaseAdmin();
    if (sb) {
      try {
        const { error: insErr } = await sb.from('promotional_coupons').insert(newCoupon);
        if (insErr) {
          console.warn('[COUPONS] Tentando insert sem ID manual:', insErr.message);
          const { error: insErr2 } = await sb.from('promotional_coupons').insert({
            code: newCoupon.code,
            tipo: newCoupon.tipo,
            beneficio_detalhes: newCoupon.beneficio_detalhes,
            max_uses: newCoupon.max_uses,
            current_uses: 0,
            expires_at: newCoupon.expires_at,
            is_active: true
          });
          if (insErr2) {
            console.error('[COUPONS] Falha ao persistir cupom no Supabase:', insErr2.message);
          }
        }
      } catch (err: any) {
        console.warn('[COUPONS] Aviso ao inserir cupom no Supabase:', err?.message);
      }
    }

    await logSecurityEvent('ADMIN_COUPON_CREATED', undefined, req.ip, req.headers['user-agent'], { code: cleanCode, tipo });

    res.json({ success: true, coupon: newCoupon, message: `Cupom ${cleanCode} criado com sucesso!` });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

monetizationRouter.delete("/api/admin/coupons/:id", requireAdminAuth, async (req, res) => {
  try {
    const rawCouponId = String(req.params.id || '').trim();
    const couponId = rawCouponId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    if (!couponId) {
      return res.status(400).json({ success: false, error: "ID de cupom inválido." });
    }
    for (const [, c] of inMemoryCoupons.entries()) {
      if (c.id === couponId || c.code === couponId) {
        c.is_active = false;
        c.updated_at = new Date().toISOString();
      }
    }
    const sb = await getSupabaseAdmin();
    if (sb) {
      try {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(couponId);
        const query = sb.from('promotional_coupons').update({ is_active: false, updated_at: new Date().toISOString() });
        if (isUuid) {
          await query.eq('id', couponId);
        } else {
          await query.eq('code', couponId.toUpperCase());
        }
      } catch (err: any) {
        console.warn('[COUPONS] Aviso ao desativar cupom no Supabase:', err?.message);
      }
    }
    res.json({ success: true, message: "Cupom desativado com sucesso!" });
  } catch (error: any) {
    res.status(500).json({ success: false, error: "Erro ao desativar cupom." });
  }
});

// ----------------------------------------------------------------------------
// 8.6 RESGATE DE CUPOM PELO CLIENTE (LOGADO) COM MOTOR ANTI-FRAUDE IP/EMAIL
// ----------------------------------------------------------------------------
// Rate Limiter anti-força-bruta para resgate de vouchers e cupons
const couponRedeemLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 6,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Muitas tentativas consecutivas de resgate de cupom. Aguarde 5 minutos antes de tentar novamente."
  }
});

monetizationRouter.post("/api/coupons/redeem", couponRedeemLimiter, async (req, res) => {
  try {
    const identity = await resolveRequestIdentity(req);
    if (!identity.isAuthenticated || !identity.userId) {
      return res.status(401).json({ success: false, error: "Você precisa estar conectado para resgatar cupons." });
    }

    const { code } = req.body || {};
    if (!code) {
      return res.status(400).json({ success: false, error: "Código do cupom é obrigatório." });
    }

    const cleanCode = String(code).trim().toUpperCase();
    const clientIp = extractClientIp(req);
    const sb = await getSupabaseAdmin();

    let coupon: PromotionalCouponRecord | undefined = inMemoryCoupons.get(cleanCode);

    if (!coupon && sb) {
      const { data } = await sb.from('promotional_coupons').select('*').eq('code', cleanCode).maybeSingle();
      if (data) {
        coupon = data as any;
        inMemoryCoupons.set(cleanCode, coupon!);
      }
    }

    if (!coupon || !coupon.is_active) {
      return res.status(404).json({ success: false, error: "Cupom inválido ou inativo." });
    }

    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
      return res.status(400).json({ success: false, error: "Este cupom promocional já expirou." });
    }

    if (coupon.current_uses >= coupon.max_uses) {
      return res.status(400).json({ success: false, error: "O limite global de utilizações deste cupom foi atingido." });
    }

    // Identifica e-mail do usuário para motor anti-fraude
    let targetProfile = inMemoryProfiles.get(identity.userId);
    let userEmail = (identity.email || targetProfile?.email || (req.headers['x-user-email'] as string) || '').toLowerCase().trim();

    if (sb && (!userEmail || !targetProfile)) {
      const { data: dbProf } = await sb.from('profiles').select('*').eq('id', identity.userId).maybeSingle();
      if (dbProf) {
        targetProfile = dbProf as any;
        if (!userEmail && dbProf.email) userEmail = dbProf.email.toLowerCase().trim();
      }
    }

    // ------------------------------------------------------------------------
    // MOTOR ANTI-FRAUDE: BLOQUEIO TRIPLO (USER ID + E-MAIL + IP DA REDE)
    // ------------------------------------------------------------------------
    const userRedemptionKey = `${cleanCode}:user:${identity.userId}`;
    const emailRedemptionKey = userEmail ? `${cleanCode}:email:${userEmail}` : null;
    const ipRedemptionKey = (clientIp && clientIp !== '127.0.0.1' && clientIp !== '::1') ? `${cleanCode}:ip:${clientIp}` : null;

    // 1. Verificação em memória
    if (inMemoryCouponRedemptions.has(userRedemptionKey)) {
      return res.status(400).json({ success: false, error: "Você já resgatou este cupom anteriormente nesta conta." });
    }
    if (emailRedemptionKey && inMemoryCouponRedemptions.has(emailRedemptionKey)) {
      return res.status(400).json({ success: false, error: "Este e-mail já resgatou este cupom promocional." });
    }
    if (ipRedemptionKey && inMemoryCouponRedemptions.has(ipRedemptionKey)) {
      return res.status(400).json({
        success: false,
        error: "Este cupom promocional já foi resgatado neste dispositivo ou rede de internet. Cada cupom é limitado a um resgate por usuário/rede."
      });
    }

    // 2. Verificação no Supabase
    if (sb) {
      // Checa por user_id
      const { data: byUser } = await sb
        .from('coupon_redemptions')
        .select('id')
        .eq('coupon_id', coupon.id)
        .eq('user_id', identity.userId)
        .maybeSingle();

      if (byUser) {
        inMemoryCouponRedemptions.add(userRedemptionKey);
        return res.status(400).json({ success: false, error: "Você já resgatou este cupom anteriormente nesta conta." });
      }

      // Checa por user_email
      if (userEmail) {
        const { data: byEmail } = await sb
          .from('coupon_redemptions')
          .select('id')
          .eq('coupon_id', coupon.id)
          .eq('user_email', userEmail)
          .maybeSingle();

        if (byEmail) {
          inMemoryCouponRedemptions.add(emailRedemptionKey!);
          return res.status(400).json({ success: false, error: "Este e-mail já resgatou este cupom promocional." });
        }
      }

      // Checa por ip_address
      if (ipRedemptionKey) {
        const { data: byIp } = await sb
          .from('coupon_redemptions')
          .select('id')
          .eq('coupon_id', coupon.id)
          .eq('ip_address', clientIp)
          .maybeSingle();

        if (byIp) {
          inMemoryCouponRedemptions.add(ipRedemptionKey);
          return res.status(400).json({
            success: false,
            error: "Este cupom promocional já foi resgatado neste dispositivo ou rede de internet. Cada cupom é limitado a um resgate por usuário/rede."
          });
        }
      }
    }

    // ------------------------------------------------------------------------
    // APLICAÇÃO DOS BENEFÍCIOS DO CUPOM NO PERFIL DO USUÁRIO
    // ------------------------------------------------------------------------
    const profileUpdates: any = { updated_at: new Date().toISOString() };
    const b = coupon.beneficio_detalhes || {};

    if (coupon.tipo === 'generation_package' || coupon.tipo === 'package') {
      const hwToAdd = Number(b.hardware_credits || 0);
      const swToAdd = Number(b.software_credits || 0);
      const expToAdd = Number(b.export_credits || 0);
      const totalToAdd = hwToAdd + swToAdd;

      // Promove o usuário de 'free' para 'starter' para que o gatekeeper de paywall libere a geração
      const currentPlan = (targetProfile?.plano || 'free').toLowerCase();
      if (currentPlan === 'free' || !currentPlan) {
        profileUpdates.plano = 'starter';
      }

      profileUpdates.creditos_hardware_limite = (targetProfile?.creditos_hardware_limite || 0) + hwToAdd;
      profileUpdates.creditos_software_limite = (targetProfile?.creditos_software_limite || 0) + swToAdd;
      profileUpdates.exportacoes_limite = (targetProfile?.exportacoes_limite || 0) + expToAdd;
      profileUpdates.geracoes_limite = Math.max((targetProfile?.geracoes_limite || 0) + totalToAdd, totalToAdd);
    } else if (coupon.tipo === 'trial_plan') {
      const targetPlan = resolveProfilePlanColumn(b.plan || 'studio');
      const trialDays = Number(b.trial_days || 30);
      const defaultLimit = getPlanGenerationLimit(targetPlan);
      profileUpdates.plano = targetPlan;
      profileUpdates.plano_expira_em = new Date(Date.now() + trialDays * 86400000).toISOString();
      if (b.is_whitelabel || targetPlan === 'studio') profileUpdates.is_whitelabel = true;
      if (b.empresa_assentos) {
        profileUpdates.empresa_assentos = Number(b.empresa_assentos);
      } else if (targetPlan === 'studio') {
        profileUpdates.empresa_assentos = PRICING_CONFIG.studio.seats;
      }

      const hwCredits = Number(b.hardware_credits || defaultLimit);
      const swCredits = Number(b.software_credits || defaultLimit);
      const expCredits = Number(b.export_credits || defaultLimit);
      const unifiedLimit = Math.max(defaultLimit, hwCredits, swCredits);

      profileUpdates.creditos_hardware_limite = Math.max(hwCredits, targetProfile?.creditos_hardware_limite || 0);
      profileUpdates.creditos_software_limite = Math.max(swCredits, targetProfile?.creditos_software_limite || 0);
      profileUpdates.exportacoes_limite = Math.max(expCredits, targetProfile?.exportacoes_limite || 0);
      profileUpdates.geracoes_limite = Math.max(unifiedLimit, targetProfile?.geracoes_limite || 0);
    }

    // Persiste atualização do perfil com degradação graciosa contra falhas de schema cache
    if (targetProfile) {
      Object.assign(targetProfile, profileUpdates);
    }
    if (sb) {
      await safeUpdateSupabaseProfile(sb, identity.userId, profileUpdates);
    }

    // Incrementa contagem de usos e registra chaves anti-fraude
    coupon.current_uses += 1;
    inMemoryCouponRedemptions.add(userRedemptionKey);
    if (emailRedemptionKey) inMemoryCouponRedemptions.add(emailRedemptionKey);
    if (ipRedemptionKey) inMemoryCouponRedemptions.add(ipRedemptionKey);

    if (sb) {
      await sb.from('promotional_coupons').update({ current_uses: coupon.current_uses }).eq('id', coupon.id);
      try {
        await sb.from('coupon_redemptions').insert({
          coupon_id: coupon.id,
          user_id: identity.userId,
          user_email: userEmail || null,
          ip_address: clientIp || null,
          beneficio_aplicado: b,
          redeemed_at: new Date().toISOString()
        });
      } catch (err: any) {
        console.warn('[COUPONS] Aviso ao registrar resgate de cupom no Supabase (tentando fallback):', err?.message);
        try {
          await sb.from('coupon_redemptions').insert({
            coupon_id: coupon.id,
            user_id: identity.userId,
            redeemed_at: new Date().toISOString()
          });
        } catch {}
      }
    }

    await logSecurityEvent('COUPON_REDEEMED', identity.userId, clientIp, req.headers['user-agent'], {
      couponId: coupon.id,
      code: cleanCode,
      tipo: coupon.tipo,
      benefits: b,
      userEmail,
      clientIp
    });

    res.json({
      success: true,
      message: b.description || `Cupom ${cleanCode} ativado com sucesso!`,
      benefits: b,
      profile: profileUpdates
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------------------------------
// 9. FERRAMENTA ADMIN: DESBLOQUEIO MANUAL DE PROJETO (1 CLIQUE)
// ----------------------------------------------------------------------------
monetizationRouter.post("/api/admin/unlock-project", requireAdminAuth, async (req, res) => {
  try {
    const { projectId } = req.body || {};
    if (!projectId) {
      return res.status(400).json({ success: false, error: "projectId é obrigatório." });
    }

    const proj = inMemoryProjects.get(projectId);
    if (proj) {
      proj.is_unlocked = true;
      proj.unlocked_at = new Date().toISOString();
    }

    const token = extractBearerToken(req);
    const sb = await getSupabaseAdmin(false, token);
    if (sb) {
      await sb.from('projects').update({
        is_unlocked: true,
        unlocked_at: new Date().toISOString()
      }).eq('id', projectId);
    }

    await logSecurityEvent('ADMIN_PROJECT_UNLOCK', undefined, req.ip, req.headers['user-agent'], {
      projectId
    });

    res.json({
      success: true,
      message: `Projeto ${projectId} desbloqueado manualmente com sucesso!`
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------------------------------
// 9.1 SHOWROOM PÚBLICO E CURADORIA ADMINISTRATIVA DINÂMICA
// ----------------------------------------------------------------------------
monetizationRouter.get("/api/showroom", async (req, res) => {
  try {
    const sb = await getSupabaseAdmin();
    let showroomProjects: any[] = [];
    if (sb) {
      const { data, error } = await sb
        .from('projects')
        .select('*')
        .eq('is_showroom', true)
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data) && data.length > 0) {
        showroomProjects = data.map((p: any) => ({
          ...p,
          is_showroom: true,
          read_only: true
        }));
      }
    }

    // Mescla com projetos em memória marcados como showroom
    const memShowroom = Array.from(inMemoryProjects.values()).filter(p => Boolean(p.is_showroom));
    for (const mp of memShowroom) {
      if (!showroomProjects.some(sp => sp.id === mp.id)) {
        showroomProjects.push({ ...mp, is_showroom: true, read_only: true });
      }
    }

    // Se nenhum projeto estiver cadastrado no banco ou memória, entrega o catálogo oficial curado
    if (showroomProjects.length === 0) {
      showroomProjects = CURATED_SHOWROOM_PROJECTS.map(p => ({ ...p, read_only: true }));
    }

    res.json({ success: true, projects: showroomProjects });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message, projects: CURATED_SHOWROOM_PROJECTS });
  }
});

monetizationRouter.get("/api/admin/showroom-projects", requireAdminAuth, async (req, res) => {
  try {
    const token = extractBearerToken(req);
    const sb = await getSupabaseAdmin(false, token);
    let allProjects: any[] = [];
    if (sb) {
      const { data, error } = await sb.from('projects').select('*').order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        allProjects = data;
      }
    }

    // Mescla projetos da memória
    for (const [id, proj] of inMemoryProjects.entries()) {
      if (!allProjects.some(p => p.id === id)) {
        allProjects.push(proj);
      }
    }

    // Se a base estiver vazia, utiliza os projetos do catálogo inicial
    if (allProjects.length === 0) {
      allProjects = [...CURATED_SHOWROOM_PROJECTS];
    }

    const activeShowroom = allProjects.filter(p => Boolean(p.is_showroom));
    const availableAdminProjects = allProjects.filter(p => !p.is_showroom);

    res.json({
      success: true,
      activeShowroom,
      availableAdminProjects
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

monetizationRouter.post("/api/admin/toggle-showroom", requireAdminAuth, async (req, res) => {
  try {
    const { projectId, isShowroom } = req.body || {};
    if (!projectId) {
      return res.status(400).json({ success: false, error: "projectId é obrigatório." });
    }

    const targetShowroom = Boolean(isShowroom);

    // Atualiza em memória
    const memProj = inMemoryProjects.get(projectId);
    if (memProj) {
      memProj.is_showroom = targetShowroom;
      memProj.updated_at = new Date().toISOString();
    } else {
      const curated = CURATED_SHOWROOM_PROJECTS.find(p => p.id === projectId);
      if (curated) {
        curated.is_showroom = targetShowroom;
        inMemoryProjects.set(projectId, {
          ...curated,
          is_showroom: targetShowroom,
          created_at: curated.created_at || curated.data || new Date().toISOString(),
          updated_at: new Date().toISOString(),
          full_source_payload: curated.full_source_payload || curated.iotProject || {}
        } as ProjectRecord);
      }
    }

    const token = extractBearerToken(req);
    const sb = await getSupabaseAdmin(false, token);
    if (sb) {
      await sb.from('projects').update({
        is_showroom: targetShowroom,
        updated_at: new Date().toISOString()
      }).eq('id', projectId);
    }

    await logSecurityEvent('ADMIN_SHOWROOM_UPDATED', undefined, req.ip, req.headers['user-agent'], {
      projectId,
      is_showroom: targetShowroom
    });

    res.json({
      success: true,
      projectId,
      is_showroom: targetShowroom,
      message: targetShowroom ? "Projeto promovido ao Showroom com sucesso!" : "Projeto removido do Showroom com sucesso!"
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------------------------------
// 10. AUDITORIA JURÍDICA: REGISTRO DE CONSENTIMENTO DOS TERMOS DE USO & INPI
// ----------------------------------------------------------------------------
const legalConsentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: "Limite de registros de consentimento atingido. Tente novamente em instantes." }
});

monetizationRouter.post("/api/legal/consent", legalConsentLimiter, async (req, res) => {
  try {
    const identity = await resolveRequestIdentity(req);
    if (!identity.isAuthenticated || !identity.userId) {
      return res.status(401).json({
        success: false,
        error: "Autenticação obrigatória para registrar consentimento jurídico vinculado à conta."
      });
    }

    const {
      userEmail,
      userName,
      termsVersion = "v1.0-inpi-2026",
      termsAccepted,
      billingWhatsappConsent
    } = req.body || {};

    if (!termsAccepted) {
      return res.status(400).json({
        success: false,
        error: "O consentimento expresso dos Termos de Uso e Proteção de IP é obrigatório."
      });
    }

    const boundUserId = identity.userId;
    const boundEmail = identity.email || (typeof userEmail === 'string' ? userEmail.trim().toLowerCase() : undefined);
    const ipAddress = extractClientIp(req);
    const userAgent = req.headers["user-agent"] || "ParvusClient/Web";
    const timestamp = new Date().toISOString();

    const consentProof = {
      user_id: boundUserId,
      user_email: boundEmail,
      user_name: typeof userName === 'string' ? userName.slice(0, 120) : undefined,
      terms_version: String(termsVersion).slice(0, 64),
      inpi_sha512_hash: "8511E9075837740110EF34D6B0C4F43C8C7F64777CB8EA82A3C3604E831FEA012065D42D548BBFA36306AABBD54AF612CEA4DF8E377142D2AC3AF1F81E64838C",
      legal_acts: [
        "Lei nº 9.609/1998 (Software)",
        "Lei nº 9.279/1996 (Propriedade Industrial)",
        "Art. 184 e 195 do Código Penal (Violação Autoral & Concorrência Desleal)",
        "Art. 422 do Código Civil (Boa-fé Objetiva)"
      ],
      anti_reverse_engineering_accepted: true,
      anti_vibecoding_agreed: true,
      billing_whatsapp_consent: Boolean(billingWhatsappConsent),
      ip_address: ipAddress,
      user_agent: userAgent,
      timestamp
    };

    const proofHash = crypto
      .createHash("sha256")
      .update(JSON.stringify(consentProof))
      .digest("hex");

    await logSecurityEvent(
      "LEGAL_TERMS_ACCEPTED",
      boundUserId,
      ipAddress,
      userAgent,
      { ...consentProof, proof_hash: proofHash }
    );

    const sb = await getSupabaseAdmin();
    if (sb && boundUserId && !String(boundUserId).startsWith("anon_")) {
      const profileConsentUpdate: Record<string, any> = {
        terms_accepted: true,
        terms_accepted_at: timestamp,
        terms_version: String(termsVersion).slice(0, 64)
      };
      if (typeof billingWhatsappConsent === 'boolean') {
        profileConsentUpdate.billing_whatsapp_consent = billingWhatsappConsent;
      }
      try {
        await safeUpdateSupabaseProfile(sb, boundUserId, profileConsentUpdate);
      } catch {
        // Ignora se coluna opcional ainda não existir
      }
    }

    return res.json({
      success: true,
      message: "Consentimento jurídico e anti-engenharia reversa registrado com sucesso.",
      data: {
        proof_hash: proofHash,
        timestamp,
        terms_version: String(termsVersion).slice(0, 64)
      }
    });
  } catch (error: any) {
    console.error("[LEGAL_CONSENT] Erro ao registrar consentimento:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Helper compartilhado Fail-Closed para autorização de Crons Vercel (timingSafeEqual)
function verifyCronAuthorization(req: express.Request, res: express.Response): boolean {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret || cronSecret.length < 8) {
    res.status(503).json({ success: false, error: 'Cron job secret not configured on server (Fail-Closed).' });
    return false;
  }
  const providedSecret = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  const bufProvided = Buffer.from(providedSecret, 'utf8');
  const bufExpected = Buffer.from(cronSecret, 'utf8');
  if (bufProvided.length !== bufExpected.length || !crypto.timingSafeEqual(bufProvided, bufExpected)) {
    res.status(401).json({ success: false, error: 'Unauthorized cron trigger' });
    return false;
  }
  return true;
}

// ----------------------------------------------------------------------------
// CRON 1: AVISOS DE RENOVAÇÃO TRANSACIONAIS (D-7, D-3, D-1, D0) VIA RESEND & DB
// ----------------------------------------------------------------------------
monetizationRouter.get("/api/cron/billing-reminders", async (req, res) => {
  if (!verifyCronAuthorization(req, res)) return;

  const sb = await getSupabaseAdmin();
  if (!sb) {
    return res.status(503).json({ success: false, error: 'Database unavailable' });
  }

  try {
    const now = new Date();
    // Janela de 8 dias para que Math.floor(diffMs / 86400000) cubra integralmente D0 (0..24h), D-1, D-3 e D-7 (7d..8d)
    const eightDaysFromNow = new Date(now.getTime() + 8 * 86400000).toISOString();

    const { data: expiringProfiles, error: fetchErr } = await sb
      .from('profiles')
      .select('id, email, nome, plano, plano_expira_em, whatsapp_contato')
      .not('plano_expira_em', 'is', null)
      .gt('plano_expira_em', now.toISOString())
      .lte('plano_expira_em', eightDaysFromNow);

    if (fetchErr) {
      console.error('[CRON BILLING] Erro ao buscar perfis:', fetchErr);
      return res.status(500).json({ success: false, error: fetchErr.message });
    }

    let sentCount = 0;
    const results = [];

    for (const prof of (expiringProfiles || [])) {
      if (!prof.email || !prof.plano_expira_em) continue;
      const expDate = new Date(prof.plano_expira_em);
      const diffMs = expDate.getTime() - now.getTime();
      if (diffMs <= 0) continue;
      // Math.floor garante janela completa de 24h para D0 (<24h), D-1 (24h..48h), D-3 (72h..96h) e D-7 (168h..192h)
      const daysRemaining = Math.max(0, Math.floor(diffMs / 86400000));

      let milestone = '';
      if (daysRemaining === 7) milestone = 'D-7';
      else if (daysRemaining === 3) milestone = 'D-3';
      else if (daysRemaining === 1) milestone = 'D-1';
      else if (daysRemaining === 0) milestone = 'D0';

      if (!milestone) continue;

      const periodKey = prof.plano_expira_em.slice(0, 10);

      const { data: alreadySent } = await sb
        .from('notification_log')
        .select('id')
        .eq('user_id', prof.id)
        .eq('kind', milestone)
        .eq('channel', 'email')
        .eq('period_key', periodKey)
        .maybeSingle();

      if (alreadySent) continue;

      const offer = getOfferPrice(prof.plano);
      const appUrl = getPublicAppUrl() || 'https://parvusintelligence.com';
      const pixRenewUrl = `${appUrl}/#planos`;

      const emailResult = await sendRenewalReminderEmail({
        toEmail: prof.email,
        userName: prof.nome || prof.email.split('@')[0],
        planName: offer.description.replace('Parvus Intelligence - Assinatura ', ''),
        daysRemaining,
        renewalDateStr: expDate.toLocaleDateString('pt-BR'),
        amountBrl: offer.amount,
        pixRenewUrl
      });

      if (emailResult.success) {
        await sb.from('notification_log').insert({
          user_id: prof.id,
          kind: milestone,
          channel: 'email',
          period_key: periodKey,
          status: 'sent'
        });
        sentCount++;
        results.push({ email: prof.email, milestone, daysRemaining });
      }
    }

    return res.json({ success: true, processed: expiringProfiles?.length || 0, sent: sentCount, results });
  } catch (err: any) {
    console.error('[CRON BILLING] Falha geral:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------------------------------------------------------------
// CRON 2 (P1-09): RECONCILIAÇÃO AUTOMÁTICA DE PAGAMENTOS PENDENTES (15 MIN)
// ----------------------------------------------------------------------------
monetizationRouter.get("/api/cron/reconcile", async (req, res) => {
  if (!verifyCronAuthorization(req, res)) return;

  const sb = await getSupabaseAdmin();
  if (!sb && isProductionEnv()) {
    return res.status(503).json({ success: false, error: 'Database unavailable for reconciliation.' });
  }

  try {
    const now = Date.now();
    const cutoffIso = new Date(now - 48 * 3600000).toISOString();
    let pendingTxs: any[] = [];

    if (sb) {
      const { data, error } = await sb
        .from('transactions')
        .select('*')
        .eq('status', 'pending')
        .gte('created_at', cutoffIso)
        .order('created_at', { ascending: true })
        .limit(100);

      if (error) {
        console.error('[CRON RECONCILE] Erro ao consultar transações pendentes:', error);
        return res.status(500).json({ success: false, error: error.message });
      }
      pendingTxs = data || [];
    } else {
      pendingTxs = Array.from(inMemoryTransactions.values()).filter(
        (t) => t.status === 'pending' && new Date(t.created_at).getTime() >= now - 48 * 3600000
      );
    }

    let checked = 0;
    let approved = 0;
    let revoked = 0;
    let expired = 0;
    const errors: string[] = [];

    for (const tx of pendingTxs) {
      checked++;
      const paymentId = String(tx.mp_payment_id || '').trim();
      const createdMs = new Date(tx.created_at || now).getTime();
      const isExpiredLocally = now - createdMs > 35 * 60 * 1000;

      if (!paymentId || paymentId.startsWith('mp_sim_') || paymentId.startsWith('mp_card_sim_') || !/^\d+$/.test(paymentId)) {
        if (isExpiredLocally) {
          if (sb) {
            await sb.from('transactions').update({ status: 'expired', updated_at: new Date().toISOString() }).eq('id', tx.id);
          }
          const memTx = inMemoryTransactions.get(paymentId);
          if (memTx) {
            memTx.status = 'expired';
            memTx.updated_at = new Date().toISOString();
          }
          expired++;
        }
        continue;
      }

      try {
        const mpPayment = await fetchMpPayment(paymentId);
        if (!mpPayment) continue;

        const mpStatus = String(mpPayment.status || '').toLowerCase();
        const mpCurrency = String(mpPayment.currency_id || 'BRL').toUpperCase();
        const mpAmount = Number(mpPayment.transaction_amount || 0);
        const expectedAmount = Number(tx.valor ?? tx.amount ?? 0);
        const txTipo = tx.tipo || tx.type || mpPayment?.metadata?.tipo || mpPayment?.metadata?.type;
        const txBillingCycle =
          tx.billing_cycle ||
          tx.metadata?.billing_cycle ||
          mpPayment?.metadata?.billing_cycle ||
          'monthly';

        if (mpStatus === 'approved') {
          if (mpCurrency !== 'BRL' || (expectedAmount > 0 && mpAmount < expectedAmount * 0.99)) {
            await logSecurityEvent('RECONCILE_AMOUNT_MISMATCH', tx.user_id, extractClientIp(req), 'CronReconcile', {
              paymentId,
              expectedAmount,
              mpAmount,
              mpCurrency
            });
            continue;
          }
          const applied = await applyPaymentApproval(paymentId, {
            userId: tx.user_id,
            userEmail: tx.user_email,
            tipo: txTipo,
            billingCycle: txBillingCycle,
            projectId: tx.project_id
          });
          if (applied.success) {
            approved++;
          }
        } else if (mpStatus === 'refunded' || mpStatus === 'charged_back') {
          await applyPaymentRevocation(paymentId, {
            reason: mpStatus as 'refunded' | 'charged_back',
            tipo: txTipo,
            userId: tx.user_id,
            projectId: tx.project_id
          });
          revoked++;
        } else if (mpStatus === 'cancelled' || mpStatus === 'rejected' || mpStatus === 'expired' || isExpiredLocally) {
          const finalStatus = mpStatus === 'cancelled' || mpStatus === 'rejected' ? mpStatus : 'expired';
          if (sb) {
            await sb.from('transactions').update({ status: finalStatus, updated_at: new Date().toISOString() }).eq('id', tx.id);
          }
          const memTx = inMemoryTransactions.get(paymentId);
          if (memTx) {
            memTx.status = finalStatus as any;
            memTx.updated_at = new Date().toISOString();
          }
          expired++;
        }
      } catch (e: any) {
        errors.push(`${paymentId}: ${e?.message || 'unknown_error'}`);
      }
    }

    return res.json({
      success: true,
      checked,
      approved,
      revoked,
      expired,
      errors
    });
  } catch (err: any) {
    console.error('[CRON RECONCILE] Falha geral:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------------------------------------------------------------
// P1-03: GESTÃO DE ASSENTOS DE EQUIPE STUDIO LAB (ATÉ 3 ASSENTOS COMPARTILHADOS)
// ----------------------------------------------------------------------------
interface TeamMemberMemoryRecord {
  id: string;
  owner_id: string;
  member_user_id?: string | null;
  member_email: string;
  role: 'member' | 'admin';
  status: 'invited' | 'active' | 'revoked';
  invited_at: string;
  accepted_at?: string | null;
}

const inMemoryTeamMembers = new Map<string, TeamMemberMemoryRecord[]>();

monetizationRouter.get("/api/team/members", async (req, res) => {
  try {
    const identity = await resolveRequestIdentity(req);
    if (!identity.isAuthenticated || !identity.userId) {
      return res.status(401).json({ success: false, error: "Autenticação obrigatória para gerenciar equipe." });
    }

    const sb = await getSupabaseAdmin();
    let profile: any = inMemoryProfiles.get(identity.userId);
    if (sb) {
      const { data } = await sb.from('profiles').select('id, email, plano, empresa_assentos, plano_expira_em').eq('id', identity.userId).maybeSingle();
      if (data) profile = data;
    }

    const plan = String(profile?.plano || identity.plan || 'free').toLowerCase();
    const isPlanActive = !profile?.plano_expira_em || new Date(profile.plano_expira_em).getTime() > Date.now();
    const isStudioOwner = isPlanActive && (plan === 'studio' || plan === 'admin' || identity.isAdmin);
    const maxSeats = isStudioOwner
      ? Math.max(PRICING_CONFIG.studio.seats, Number(profile?.empresa_assentos || PRICING_CONFIG.studio.seats))
      : 1;

    let members: any[] = [];
    let membershipOwnerId: string | null = null;

    if (sb) {
      try {
        const { data: ownedRows } = await sb
          .from('team_members')
          .select('*')
          .eq('owner_id', identity.userId)
          .neq('status', 'revoked')
          .order('invited_at', { ascending: true });
        if (Array.isArray(ownedRows)) members = ownedRows;

        if (!isStudioOwner) {
          const { data: memberOf } = await sb
            .from('team_members')
            .select('owner_id, status')
            .or(`member_user_id.eq.${identity.userId}${identity.email ? `,member_email.eq.${identity.email.toLowerCase()}` : ''}`)
            .in('status', ['active', 'invited'])
            .maybeSingle();
          if (memberOf?.owner_id) {
            membershipOwnerId = memberOf.owner_id;
          }
        }
      } catch {
        // fallback para memória em ambientes sem migration aplicada
        members = (inMemoryTeamMembers.get(identity.userId) || []).filter(m => m.status !== 'revoked');
      }
    } else {
      members = (inMemoryTeamMembers.get(identity.userId) || []).filter(m => m.status !== 'revoked');
    }

    return res.json({
      success: true,
      plan,
      isStudioOwner,
      maxSeats,
      seatsUsed: 1 + members.length,
      teamOwnerId: isStudioOwner ? identity.userId : membershipOwnerId,
      members
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

monetizationRouter.post("/api/team/members", async (req, res) => {
  try {
    const identity = await resolveRequestIdentity(req);
    if (!identity.isAuthenticated || !identity.userId) {
      return res.status(401).json({ success: false, error: "Autenticação obrigatória para convidar membros." });
    }

    const sb = await getSupabaseAdmin();
    let profile: any = inMemoryProfiles.get(identity.userId);
    if (sb) {
      const { data } = await sb.from('profiles').select('id, email, plano, empresa_assentos, plano_expira_em').eq('id', identity.userId).maybeSingle();
      if (data) profile = data;
    }

    const plan = String(profile?.plano || identity.plan || 'free').toLowerCase();
    const isPlanActive = !profile?.plano_expira_em || new Date(profile.plano_expira_em).getTime() > Date.now();
    const canInvite = isPlanActive && (plan === 'studio' || plan === 'admin' || identity.isAdmin);
    if (!canInvite) {
      return res.status(403).json({
        success: false,
        error: `Gestão de equipe (${PRICING_CONFIG.studio.seats} assentos) é exclusiva do plano Studio Lab ativo.`
      });
    }

    const rawEmail = String(req.body?.email || req.body?.memberEmail || '').trim().toLowerCase();
    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return res.status(400).json({ success: false, error: "Informe um e-mail corporativo válido para convidar." });
    }

    if (identity.email && rawEmail === identity.email.toLowerCase()) {
      return res.status(400).json({ success: false, error: "Você já ocupa o assento principal (titular) do Studio Lab." });
    }

    const maxSeats = Math.max(PRICING_CONFIG.studio.seats, Number(profile?.empresa_assentos || PRICING_CONFIG.studio.seats));
    const maxInvitedMembers = Math.max(0, maxSeats - 1);

    if (sb) {
      const { data: existingRows, error: listErr } = await sb
        .from('team_members')
        .select('id, member_email, status')
        .eq('owner_id', identity.userId)
        .neq('status', 'revoked');

      if (!listErr && Array.isArray(existingRows)) {
        if (existingRows.some(r => String(r.member_email || '').toLowerCase() === rawEmail)) {
          return res.status(409).json({ success: false, error: "Este e-mail já está vinculado à sua equipe." });
        }
        if (existingRows.length >= maxInvitedMembers) {
          return res.status(403).json({
            success: false,
            error: `Limite de ${maxSeats} assentos atingido (1 titular + ${maxInvitedMembers} membros convidados). Remova um membro para convidar outro.`
          });
        }

        let memberUserId: string | null = null;
        const { data: existingMemberProf } = await sb.from('profiles').select('id').eq('email', rawEmail).maybeSingle();
        if (existingMemberProf?.id) {
          memberUserId = existingMemberProf.id;
        }

        const nowIso = new Date().toISOString();
        const { data: inserted, error: insErr } = await sb
          .from('team_members')
          .upsert({
            owner_id: identity.userId,
            member_user_id: memberUserId,
            member_email: rawEmail,
            role: 'member',
            status: memberUserId ? 'active' : 'invited',
            invited_at: nowIso,
            accepted_at: memberUserId ? nowIso : null
          }, { onConflict: 'owner_id,member_email' })
          .select('*')
          .single();

        if (insErr) {
          return res.status(500).json({ success: false, error: insErr.message });
        }

        await logSecurityEvent('TEAM_MEMBER_INVITED', identity.userId, extractClientIp(req), req.headers['user-agent'], {
          member_email: rawEmail,
          member_user_id: memberUserId
        });

        return res.status(201).json({
          success: true,
          member: inserted,
          message: memberUserId
            ? `${rawEmail} vinculado(a) imediatamente ao pool de gerações do Studio Lab!`
            : `Convite registrado para ${rawEmail}. O acesso ao pool será ativado automaticamente ao entrar na plataforma.`
        });
      }
    }

    // Fallback em memória para testes/dev sem tabela Supabase
    const memList = (inMemoryTeamMembers.get(identity.userId) || []).filter(m => m.status !== 'revoked');
    if (memList.some(m => m.member_email === rawEmail)) {
      return res.status(409).json({ success: false, error: "Este e-mail já está vinculado à sua equipe." });
    }
    if (memList.length >= maxInvitedMembers) {
      return res.status(403).json({
        success: false,
        error: `Limite de ${maxSeats} assentos atingido (1 titular + ${maxInvitedMembers} membros convidados).`
      });
    }

    let matchedMemUserId: string | null = null;
    for (const p of inMemoryProfiles.values()) {
      if ((p.email || '').toLowerCase() === rawEmail) {
        matchedMemUserId = p.id;
        break;
      }
    }

    const newRec: TeamMemberMemoryRecord = {
      id: crypto.randomUUID(),
      owner_id: identity.userId,
      member_user_id: matchedMemUserId,
      member_email: rawEmail,
      role: 'member',
      status: matchedMemUserId ? 'active' : 'invited',
      invited_at: new Date().toISOString(),
      accepted_at: matchedMemUserId ? new Date().toISOString() : null
    };
    memList.push(newRec);
    inMemoryTeamMembers.set(identity.userId, memList);

    return res.status(201).json({
      success: true,
      member: newRec,
      message: `${rawEmail} adicionado(a) à equipe Studio Lab!`
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

monetizationRouter.delete("/api/team/members/:memberId", async (req, res) => {
  try {
    const identity = await resolveRequestIdentity(req);
    if (!identity.isAuthenticated || !identity.userId) {
      return res.status(401).json({ success: false, error: "Autenticação obrigatória." });
    }

    const memberId = String(req.params.memberId || '').trim();
    if (!memberId) {
      return res.status(400).json({ success: false, error: "memberId é obrigatório." });
    }

    const sb = await getSupabaseAdmin();
    if (sb) {
      try {
        const { error } = await sb
          .from('team_members')
          .delete()
          .eq('id', memberId)
          .eq('owner_id', identity.userId);
        if (error) {
          return res.status(500).json({ success: false, error: error.message });
        }
      } catch {
        // continua limpeza em memória
      }
    }

    const memList = inMemoryTeamMembers.get(identity.userId) || [];
    inMemoryTeamMembers.set(identity.userId, memList.filter(m => m.id !== memberId));

    await logSecurityEvent('TEAM_MEMBER_REMOVED', identity.userId, extractClientIp(req), req.headers['user-agent'], { memberId });

    return res.json({ success: true, message: "Membro removido da equipe com sucesso." });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

