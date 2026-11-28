# Arquitetura do Sistema — Como Cada Pecinha Funciona

> Raio-X técnico completo do repositório `rehitutcontato/parvusautomateai` (51k+ LOC, React 19 + TypeScript + Express + Supabase PostgreSQL + Google Gemini + NVIDIA NIM + Mercado Pago).

---

## 1. Visão Macro da Topologia (Produção Híbrida)

```text
                       ┌──────────────────────────────────────┐
                       │   Navegador do Usuário (React 19)    │
                       │  Vite SPA · Tailwind v4 · ReactFlow  │
                       │  WebGL (BlackHole + ESP32 3D)        │
                       │  WebSerial USB · Digital Twin        │
                       └──────────┬────────────────┬──────────┘
                                  │ HTTPS (JWT)    │ Direct Auth/Read (RLS)
                                  ▼                ▼
               ┌─────────────────────────┐  ┌───────────────────────────┐
               │ Backend API (Express 4) │  │  Supabase Cloud Platform  │
               │ • Render (Node CJS)     │  │  • Auth + hCaptcha        │
               │ • Vercel (/api/index)   ├──┤  • PostgreSQL + RLS       │
               │ • dbPool.ts (KeepAlive) │  │  • Supavisor Pooler :6543 │
               │ • Helmet + CORS + RL    │  │  • Atomic RPCs (FOR UPD)  │
               └─────┬─────────────┬─────┘  └───────────────────────────┘
                     │             │
        ┌────────────┘             └──────────────┐
        ▼                                         ▼
┌───────────────────────────────┐      ┌──────────────────────────────┐
│  AI Broker Híbrido (Server)   │      │  Ecossistema Externo         │
│  1. Google Gemini (@google/   │      │  • Mercado Pago V1 (PIX/Card)│
│     genai) -> 3.8-flash (65k) │      │  • Webhooks HMAC-SHA256      │
│  2. Fallback: 3.6 -> 3.1-pro  │      │  • Resend (E-mails D-7..D0)  │
│     -> 3.5-lite -> 2.5-flash  │      │  • Meta Pixel (162211378...) │
│  3. Contingência: NVIDIA NIM  │      │  • Wokwi (externo via JSON)  │
└───────────────────────────────┘      └──────────────────────────────┘
```

### Por que Front na Vercel + API no Render?
- **Vercel (`vercel.json`):** Hospeda o SPA estático com CDN global + fallback serverless em `api/index.ts` (`maxDuration: 60s`, `memory: 1024MB`) + Cron diário (`0 12 * * *` → `/api/cron/billing-reminders`).
- **Render (`dist/server.cjs` via `esbuild`):** Obrigado para gerações longas de hardware/firmware (saída até `65.536` tokens com timeout de até `600s` em `server.ts`), evitando cortes no teto de `60s` da Vercel. O front aponta para o Render via `VITE_API_URL`.

---

## 2. Pipeline Ponta a Ponta de uma Geração de Hardware (`POST /api/ai/generate-iot`)

Quando o usuário clica em **Gerar Projeto IoT** (`IotMonitor.tsx`), esta sequência exata acontece:

1. **Validação & Segurança de Entrada (`server.ts` + `promptSecurityGuard.ts`):**
   - Exige JWT Supabase válido (até em modo BYOK).
   - Rate limit: 15 req/min por IP+Usuário + teto diário (5/dia Free, 60/dia Pago).
   - `validateAndSanitizePrompt()` aplica 30+ regexes anti-jailbreak/injection (PT/EN), rejeita null-bytes, limita a 50.000 chars e anexa `IMMUTABLE_AI_SECURITY_INSTRUCTION`.
2. **Controle Atômico de Cota (`verifyServerAiEntitlement` → RPC `consume_generation_credit`):**
   - Lock `FOR UPDATE` na linha de `profiles` com `lock_timeout = 2500ms` (retorna `429` amigável se houver rajada).
   - Verifica expiração (`plano_expira_em`); se venceu, rebaixa automaticamente para `free`.
   - Debita 1 crédito. Se o pipeline de IA falhar depois, devolve o crédito automaticamente. *(Nota: corrigir o bug de `IotMonitor.tsx:1144` que hoje chama `incrementGenerationCount()` novamente no client!).*
3. **Pré-Estudo Determinístico (`industrialSizingEngine.ts`):**
   - `performIndustrialFeasibilityStudy()` analisa o briefing e a placa escolhida (ou escolhe automaticamente no Modo Pesquisador), calcula carga elétrica (+35% margem), fonte chaveada, ocupação de SRAM/Flash e BOM unitária vs. 1k.
4. **Resolução do Provedor IA (`aiBrokerHelper.ts`):**
   - `resolveServerApiKeys()` isola chaves BYOK das chaves de servidor (CISO CRÍTICO-02).
   - `resolveAiProviderPriority()` escolhe **Google Gemini** como primário (`gemini-3.8-flash`, `GEMINI_MAX_OUTPUT_TOKENS = 65536`, `thinkingLevel: 'low'`) com fallback encadeado até `gemini-2.5-flash` e, por último, **NVIDIA NIM** (`meta/llama-3.3-70b-instruct`, fast-abort em 401/403/410).
5. **Stage 1 — Síntese Estruturada + Reparo JSON (`jsonRepairHelper.ts`):**
   - Modelo gera o JSON completo do projeto (componentes, pinagem, esquema, firmware, backend, regras FSM).
   - `safeJsonParseWithRepair()` corta preâmbulos markdown e usa `jsonrepair` para garantir parse mesmo em JSON malformado.
6. **Reparo Estrutural & Auditoria Elétrica (`iotRepairHelper.ts` + `iotAuditorHelper.ts`):**
   - `repairIncompleteIotProject()` preenche lacunas, aplica 7 categorias de domínio (`scale`, `weather`, `energy`, `tank`, `access`, `medical`, `generic`), gera `ensureSimulationContract()`, `platformio.ini` (varrendo `#include`s via AST), `config.h`, `tabela_pinagem.csv` e manual.
   - `auditIotProjectConsistency()` + `harmonizeProjectPins()` executam as regras A–L (zero mock, zero strapping pin `0/2/12/15`, zero ADC2 com Wi-Fi, I2C obrigatório em sensores específicos, Watchdog + Active-Low safe boot).
7. **Stage 2 (Condicional) — Síntese C++ Pura:**
   - Disparado automaticamente se `!audit.zero_mock_aprovado || !audit.conformidade_pinagem || codeStr.length < 350 || !codeStr.includes('void loop')`, instruindo o modelo com 22 regras rígidas de C++ bare-metal.
8. **Reflexão Cognitiva & Auto-Cura Final (`industrialThinker.ts`):**
   - `runIndustrialThinkerReflectionAndHealing()` injeta protocolo bidirecional USB (`processSerialUsbCommands()`), garante campos JSON (`device_id`, `uptime_s`), injeta calibração DC dinâmica de 64 amostras em sensores AC e sincroniza dependências.
9. **Entrega & Paywall Server-Side (`applyServerPaywall`):**
   - Se o usuário é Free (ou projeto bloqueado), retorna visualização completa na tela mas trunca código exportável / trava endpoint `/api/projects/:id/export` até assinatura.

---

## 3. Mapa Completo das 32 Rotas HTTP da API

### Saúde & Telemetria IoT
- `GET /api/health/db-pool` — Métricas em tempo real de sockets Keep-Alive, instâncias Supabase cacheadas e pool (`dbPool.ts`).
- `POST /api/iot/telemetry` & `/api/v1/iot/telemetry` — Ingestão de telemetria física (`device_id` + `x-device-token` sanitizado; buffer em memória de 50 frames + `iot_devices`).
- `GET /api/iot/telemetry` & `/api/iot/telemetry/:deviceId` — Leitura de telemetria isolada por dispositivo (bloqueia curingas `latest`/`all`).
- `POST /api/iot/command` — Enfileira comando de atuador (requer JWT ou `x-device-token` registrado ≥ 8 chars).

### Inteligência Artificial
- `POST /api/ai/generate-iot` *(aliases `/api/generate`, `/api/generate-iot`)* — Pipeline completo de Hardware/IoT (com estorno de crédito em erro).
- `POST /api/ai/simulate-iot` — Emulador serial autoritativo de 10 ciclos JSON (`consumeCredit = false`).
- `POST /api/ai/generate` — Proxy geral para classificação, frontend HTML, backend Node/SQL e análise de lacunas *(pendente adicionar estorno em erro e evitar débito em classificação)*.
- *(Rotas referenciadas por `hardwareOrchestrator.ts` ainda inexistentes em `server.ts`: `/api/ai/repair-iot-block`, `/api/ai/clarify-iot`).*

### Conta, Projetos, Showroom & Exportação
- `GET /api/me/entitlements` — Fonte autoritativa de plano, limites, uso, expiração, `daysUntilNextInvoice` e `canExportZip`.
- `GET /api/projects/:id` — Retorna projeto (público se showroom; owner/admin via JWT caso contrário, com paywall server-side).
- `POST /api/projects` — Salva projeto travando `user_id = identity.userId` (anti-IDOR; impede cliente setar `is_unlocked` ou `is_showroom`).
- `GET /api/projects/:id/export` — Monta e faz stream do `.ZIP` completo (`buildCompleteProjectZipBuffer`) verificando pagamento/desbloqueio.
- `GET /api/showroom` — Lista catálogo público (DB + fallback `CURATED_SHOWROOM_PROJECTS`).

### Monetização, Checkout, Webhooks, Cupons, Legal & Cron
- `POST /api/checkout/mercadopago` — Gera pagamento PIX (Mercado Pago V1, `X-Idempotency-Key`, rate limit 15/10min).
- `POST /api/checkout/card` — Processa cartão tokenizado (MercadoPago.js).
- `POST /api/checkout/simulate-approval` — Mock de dev (`403` bloqueado em produção).
- `GET /api/checkout/status/:paymentId` — Consulta MP como fonte da verdade e executa `applyPaymentApproval()` idempotente.
- `POST /api/webhooks/mercadopago` — Valida HMAC-SHA256 `x-signature` (fail-closed em prod), valida valor mínimo, aprova ou revoga (`refunded`/`cancelled`/`charged_back`) e registra em `webhook_events`.
- `GET /api/campaign/active` & `POST /api/coupons/redeem` — Campanha ativa e resgate de cupons com triplo antifraude (`user_id` + `email` + IP, rate limit 6/5min).
- `POST /api/legal/consent` — Grava aceite jurídico SHA-256 + Hash INPI SHA-512.
- `GET /api/cron/billing-reminders` — Protegido por `CRON_SECRET` (`timingSafeEqual`); dispara avisos D-7/D-3/D-1/D0 via Resend.
- `POST /api/tools/simulate-webhook` — Teste HMAC local (`403` em prod, proteção SSRF).

### Administração (`requireAdminAuth` — JWT Master Admin ou Header `x-admin-secret` ≥ 24 chars)
- `GET /api/admin/metrics` (suporta `?demo=true` apenas para apresentações comerciais; padrão lê DB real)
- `GET /api/admin/users`, `POST /api/admin/update-user`, `POST /api/admin/users/quick-action`, `POST /api/admin/vip-unlock`
- `GET/POST/DELETE /api/admin/campaign`, `/api/admin/coupons`, `/api/admin/coupons/:id`
- `GET/POST /api/admin/unlock-project`, `/api/admin/showroom-projects`, `/api/admin/toggle-showroom`
- `GET/POST /api/admin/dashboard`, `/api/admin/confirm-purchase`, `/api/admin/process-listing` (legado marketplace)

---

## 4. Variáveis de Ambiente Obrigatórias (Produção)

| Variável | Camada | Obrigatória | Papel |
| :--- | :---: | :---: | :--- |
| `NODE_ENV` | Servidor | Sim (`production`) | Ativa fail-closed de webhooks, bloqueia mocks/dev admin e restringe CORS. |
| `GEMINI_API_KEY` | Servidor | Sim | Motor IA principal (`gemini-3.8-flash`). |
| `AI_PROVIDER` | Servidor | Opcional (`gemini`) | Força provedor primário (`gemini` ou `nvidia`). |
| `NVIDIA_API_KEY` | Servidor | Opcional | Contingência automática caso Gemini falhe. |
| `SUPABASE_URL` / `VITE_SUPABASE_URL` | Serv / Front | Sim | Endpoint do projeto Supabase. |
| `VITE_SUPABASE_ANON_KEY` | Front | Sim | Chave pública sujeita a RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | Servidor | **Crítica** | Nunca prefixar `VITE_`; obrigatória para persistir pagamentos e quotas. |
| `DATABASE_URL` | Servidor | Recomendado | Supavisor/PgBouncer porta **6543** com `?pgbouncer=true`. |
| `MP_ACCESS_TOKEN` / `VITE_MP_PUBLIC_KEY` | Serv / Front | Sim | Credenciais **de produção** (`APP_USR-...`) do Mercado Pago. |
| `MP_WEBHOOK_SECRET` | Servidor | **Crítica** | Assinatura secreta HMAC-SHA256 dos webhooks MP. |
| `APP_URL` / `CORS_ALLOWED_ORIGIN` / `VITE_API_URL` | Serv / Front | Sim | Domínios oficiais (`parvusintelligence.com` + URL Render). |
| `RESEND_API_KEY` / `CRON_SECRET` | Servidor | Recomendado | Disparos automáticos de renovação D-7..D0. |
| `ADMIN_SECRET_KEY` | Servidor | Opcional (≥ 24 chars) | Acesso alternativo de automação ao painel admin (header `x-admin-secret`). |
