# Banco de Dados (Supabase/PostgreSQL), Pagamentos, Pooling e Segurança

---

## 1. Schema do Banco de Dados (13 Migrações: `20261016` → `20261107`)

### 1.1 Tabelas Principais (`public.*`)
1. **`profiles`:** Conta do usuário, `plano` (`free`, `starter`, `maker`, `studio`, `admin`), `subscription_status` (`inactive`, `active`, `expired`), `plano_expira_em`, `current_period_end`, `geracoes_limite`, `geracoes_usadas_mes`, contadores legados HW/SW, `exportacoes_limite`, `empresa_assentos`, `is_whitelabel`, `gemini_key_propria`, `terms_accepted*`, `whatsapp_contato`.
2. **`projects`:** Projetos salvos com separação de paywall (`preview_metadata` vs. `full_source_payload`), `is_unlocked`, `is_showroom`, `user_id`.
3. **`transactions`:** Pedidos PIX/Cartão com índice `UNIQUE` em `mp_payment_id`, `tipo`, `ciclo`, `status`, `valor`, `valor_original`, `cupom_code`, `payment_method`, `installments`, `qr_code*`, `user_name/email/phone`, `expires_at`, `approved_at`, `refunded_at`, `mp_fee`, `metadata`.
4. **`webhook_events`:** Registro forense de webhooks recebidos do Mercado Pago (`mp_payment_id`, `payload`, `processed_at`, `received_at`).
5. **`generation_log`:** Schema pronto (`user_id`, `type`, `model`, `tokens_in`, `tokens_out`, `cost_brl`, `status`) — **ainda sem inserts no backend** (prioridade P1 para medir custo real de IA).
6. **`notification_log`:** Deduplicação de lembretes D-7/D-3/D-1/D0 enviados pelo cron Resend.
7. **`launch_campaigns`, `promotional_coupons`, `coupon_redemptions`:** Gestão de campanhas e cupons com trava antifraude (`user_id` + `email` + `ip_address`).
8. **`iot_devices`:** Registro de placas conectadas (`device_id`, `device_token`, `dados_atuais`, `last_seen`).
9. **`security_audit_logs`:** Trilha de auditoria (consentimentos legais, revogações, webhooks inválidos, ações admin).
10. **`marketplace_listings` & `marketplace_purchases`:** Tabelas legadas de marketplace.

### 1.2 RPCs Atômicas & Triggers
- **`consume_generation_credit(p_user_id, p_is_hardware, p_consume)`:** `SECURITY DEFINER`, trava anti-BOLA/IDOR, `SET LOCAL lock_timeout = '2500ms'`, `statement_timeout = '6000ms'`, lock de linha `FOR UPDATE`, retorna `429` em `lock_not_available`, expira automaticamente planos vencidos (`now() > plano_expira_em`).
- **`get_user_billing_status(p_user_id)`:** Consulta autoritativa de plano + `days_until_next_invoice` + auto-expiração (com guarda anti-BOLA).
- **`record_checkout_transaction(...)` & `confirm_and_persist_payment(...)`:** Persistência e ativação atômica de pagamento com `parvus.trusted_rpc = 'true'`. **[ALERTA P0: Ver Seção 4!]**
- **`trg_protect_profile_entitlements`:** Bloqueia `INSERT`/`UPDATE` malicioso de `plano`, `role`, `is_admin` e cotas vindo do navegador (força `free` no INSERT e preserva `OLD.*` no UPDATE fora de `service_role`/RPC confiável).
- **`trg_prevent_project_unlock_tampering`:** Impede cliente de forjar `is_unlocked = true` ou `is_showroom = true`.
- **`handle_new_user_v3`:** Cria perfil no signup e aplica bônus se houver campanha ativa.

---

## 2. Arquitetura de Connection Pooling ("A Regra dos 30 Usuários")

Implementada em `src/lib/dbPool.ts` + migração `20261107000000_database_connection_pooling_and_resilience.sql`:
- **Problema Resolvido:** Em Serverless (Vercel), 30 cliques simultâneos abrem 30 lambdas que esgotam o `max_connections` (60–100) do PostgreSQL ou empilham locks `FOR UPDATE` indefinidos.
- **Soluções Ativas:**
  1. **Singletons por container:** `adminClientSingleton` e `anonClientSingleton` + cache LRU de 100 instâncias (TTL 5 min) para clientes JWT de usuário.
  2. **Agentes HTTP/HTTPS Keep-Alive:** `maxSockets: 10` (serverless) / `25` (Node/Render), `keepAliveMsecs: 5s/30s`, fail-fast de `12s` via `AbortController` e drenagem graciosa em `SIGTERM`/`SIGINT`.
  3. **Normalizador PgBouncer/Supavisor:** Reescreve automaticamente porta `5432` → **`6543`** com `?pgbouncer=true&sslmode=require&connection_limit=2` em serverless.
  4. **Timeouts Defensivos por Role no Postgres:** `anon`/`authenticated` (`statement_timeout = 8s`, `idle_in_transaction = 4s`, `lock_timeout = 3s`); `service_role` (`10s / 5s / 4s`); `consume_generation_credit` local (`2.5s` lock → `429`).
  5. **Índices de Alta Concorrência:** Em `profiles(email)`, `profiles(plano, plano_expira_em)`, `transactions(user_id, status, created_at)`, `webhook_events(processed_at)`, `generation_log` e `iot_devices`.

---

## 3. Fluxo de Pagamentos (Mercado Pago Transparente)

1. **Criação (PIX / Cartão):** Servidor calcula preço exclusivamente via `getOfferPrice()` (`src/lib/pricing.ts`) — cliente nunca envia valor. Chama MP V1 com `X-Idempotency-Key` e grava `pending` em `transactions`.
2. **Confirmação Autoritativa:**
   - **Webhook (`POST /api/webhooks/mercadopago`):** Valida assinatura HMAC-SHA256 `x-signature` com `timingSafeEqual` (**fail-closed** em produção), busca status oficial na API do MP, checa `paidAmount + 0.01 >= expectedMin` e chama `applyPaymentApproval()` idempotente (`mp_payment_id` único).
   - **Polling (`GET /api/checkout/status/:paymentId`):** Consulta API MP e executa o mesmo caminho idempotente.
3. **Revogação (Estorno / Chargeback):** Status `refunded`, `cancelled` ou `charged_back` dispara `applyPaymentRevocation()`, removendo acesso e registrando evento forense.
4. **Lembretes de Renovação:** Cron diário (`12:00 UTC`) em `/api/cron/billing-reminders` envia e-mails via Resend (D-7, D-3, D-1, D0) sem duplicar (`notification_log`).

---

## 4. Segurança AppSec (Hardening CISO) & Vulnerabilidade P0 Recém-Detectada

### Controles Aprovados (Auditoria CISO 06/11/2026)
- Isolamento de iframes de preview (`allow-same-origin` removido).
- Rotas `/backup` e `/restore` nos projetos gerados protegidas por `authenticateToken`.
- Rate limiting de cupons (6 req / 5 min por IP), checkout (15 / 10 min) e IA (15 / min + teto diário).
- BYOK 100% isolado das chaves de servidor (`aiBrokerHelper.ts`).
- Sanitização de filtros PostgREST (`sanitizePostgrestFilterToken`), proteção anti-CRLF em `Content-Disposition`, anti-Zip-Slip e anti-CMD-injection em `.bat`/`.sh`.
- Redação automática de PII (`maskSensitiveLog`: chaves API, tokens, senhas, cartões, CPF, telefones BR).
- CORS restrito com `maxAge: 86400`, Helmet + HSTS preload, hCaptcha no login/signup principal.

### ALERTA P0 CRÍTICO — DESCOBERTO NA AUDITORIA DE 27/11/2026
> [!CAUTION]
> **Vulnerabilidade de Auto-Upgrade Gratuito via RPC Pública (`confirm_and_persist_payment`):**
> Na migração `supabase/migrations/20261106020000_fix_payment_persistence_and_starter_plan.sql` (linhas 683–687):
> ```sql
> GRANT EXECUTE ON FUNCTION public.record_checkout_transaction(...) TO anon, authenticated, service_role;
> GRANT EXECUTE ON FUNCTION public.confirm_and_persist_payment(...) TO anon, authenticated, service_role;
> ```
> Como `confirm_and_persist_payment` é `SECURITY DEFINER`, ativa `set_config('parvus.trusted_rpc', 'true', true)` (passando pelo trigger de proteção) e **não valida se quem chamou é `service_role`**, qualquer usuário autenticado (ou anônimo) pode chamar `supabase.rpc('confirm_and_persist_payment', ...)` pelo console do navegador e ativar o **Plano Studio Lab Anual (R$ 5.490) de graça**!
>
> **Correção imediata (10 linhas SQL):**
> ```sql
> REVOKE ALL ON FUNCTION public.confirm_and_persist_payment(text, uuid, text, text, numeric, text, text, text) FROM PUBLIC, anon, authenticated;
> GRANT EXECUTE ON FUNCTION public.confirm_and_persist_payment(text, uuid, text, text, numeric, text, text, text) TO service_role;
> REVOKE ALL ON FUNCTION public.record_checkout_transaction(text, uuid, text, text, text, text, text, text, numeric, text, integer, text, text, text, jsonb) FROM PUBLIC, anon, authenticated;
> GRANT EXECUTE ON FUNCTION public.record_checkout_transaction(text, uuid, text, text, text, text, text, text, numeric, text, integer, text, text, text, jsonb) TO service_role;
> ```
> Além disso, revogar `anon` em `consume_generation_credit` (`20261107000000:288`).
