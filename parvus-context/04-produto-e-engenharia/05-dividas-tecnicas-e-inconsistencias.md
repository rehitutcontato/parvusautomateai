# Backlog Cirúrgico de Dívidas Técnicas, Bugs e Inconsistências (Pronto para Execução)

> Lista priorizada extraída da auditoria estática completa de **27/11/2026** sobre `rehitutcontato/parvusautomateai`.
> **Instrução para Agentes Programadores na Nuvem:** Pegue os itens na ordem **P0 → P1 → P2**. Ao resolver qualquer item, marque `[RESOLVIDO — YYYY-MM-DD — commit <hash>]`.

---

## P0 — CRÍTICOS (Segurança, Dinheiro e Quebra de Experiência — Fazer Primeiro)

| ID | Problema | Onde Está | Ação Exata |
| :---: | :--- | :--- | :--- |
| **P0-01** | **Auto-upgrade gratuito via RPC pública** (`confirm_and_persist_payment` e `record_checkout_transaction` com `GRANT EXECUTE TO anon, authenticated` sem checar `service_role`) | `supabase/migrations/20261106020000_fix_payment_persistence_and_starter_plan.sql` L683-687 | Criar nova migração fazendo `REVOKE ... FROM PUBLIC, anon, authenticated` e `GRANT ... TO service_role` + adicionar guarda `IF v_jwt_role <> 'service_role'` dentro da função. Revogar `anon` de `consume_generation_credit` (`20261107000000:288`). |
| **P0-02** | **Toggle Anual Quebrado no Checkout** (usuário escolhe Anual, Pixel registra valor anual, mas `PixCheckoutModal` cobra mensal) | `PricingCheckoutSection.tsx`, `LandingPage.tsx`, `PixCheckoutModal.tsx` | Passar `billingCycle: 'monthly' \| 'annual'` em `onOpenCheckout(type, title, cycle)` até `PixCheckoutModal` e enviar `billingCycle` ao backend (`/api/checkout/mercadopago` e `/api/checkout/card`). |
| **P0-03** | **Débito Duplo / Quíntuplo de Créditos** (Hardware debita 2 créditos por projeto; Software/Híbrido debita 4–5 créditos; Free user leva `402` no `handleAnalyze`) | `IotMonitor.tsx` L1088 & L1144; `App.tsx` L1227, L1761, L2820; `server.ts` `/api/ai/generate` | (1) Remover `incrementGenerationCount()` duplicado no client quando o backend já debitou; (2) Não cobrar crédito em etapas auxiliares (`handleAnalyze` / classificação); (3) Consolidar 1 geração de projeto = exatamente 1 crédito debitado no servidor + estorno automático em erro também em `/api/ai/generate`. |
| **P0-04** | **Colisão de Identificadores `plan_pro` vs `PLANS.pro`** (`PLANS.pro` = R$ 297 `plan_maker`, mas `getOfferPrice('pro')` = R$ 549 Studio Lab!) | `src/lib/pricing.ts` L183-199, `src/lib/plans.config.ts` L129-190 | Unificar chaves canônicas (`plan_starter`, `plan_pro_builder`, `plan_studio_lab`) mantendo mapa explícito e documentado para aliases legados sem ambiguidade. |
| **P0-05** | **Produção Fail-Open em Memória no Checkout** (`if (sb)` cai silenciosamente para `inMemoryTransactions` se `SUPABASE_SERVICE_ROLE_KEY` faltar) | `src/lib/monetizationRoutes.ts`, `src/lib/monetizationService.ts` | Em `NODE_ENV === 'production'`, se `getSupabaseAdmin(true)` for `null`, retornar HTTP `503` imediatamente em checkout e webhook. |
| **P0-06** | **Requisito de Login + Telefone no Checkout Avulso + hCaptcha Inline** (`single_project_unlock` ainda aceita `anon_*`, fallback de telefone grava nº do fundador e signup inline no `PixCheckoutModal` não usa hCaptcha) | `monetizationRoutes.ts` L634, `Auth.tsx`, `PixCheckoutModal.tsx` | Exigir JWT autenticado em todo checkout, remover fallback `SUPPORT_WHATSAPP_PHONE`, exigir WhatsApp no signup e incluir hCaptcha no modal inline. |
| **P0-07** | **Exportação Bloqueada Após Plano Expirar** (projetos já pagos perdem acesso ao `.ZIP` se o usuário não baixou antes do vencimento) | `20261106020000`, `generationLimitService.ts`, `monetizationRoutes.ts` | Adicionar coluna `projects.exportavel boolean` marcada como `true` na geração paga; `canExport` checa `project.exportavel` (bloqueando apenas novas gerações quando `expired`, e revogando `exportavel` apenas em estorno/chargeback). |

---

## P1 — ALTOS (Honestidade de Produto, Custo Real, LGPD e Consistência)

| ID | Problema | Onde Está | Ação Exata |
| :---: | :--- | :--- | :--- |
| **P1-01** | **Instrumentar `generation_log` com Custo Real de IA** (tabela existe mas nunca recebe linhas; painel admin mistura R$ 4,00 e R$ 0,18) | `server.ts`, `monetizationRoutes.ts` (`/api/admin/metrics`) | Capturar `usageMetadata` (tokens in/out) do Gemini/NVIDIA após cada chamada, calcular custo BRL exato e inserir em `generation_log`; alimentar dashboard admin com dados reais. |
| **P1-02** | **Implementar White-Label Real no PDF (Studio Lab R$ 549)** | `src/lib/pdfDocumentationHelper.ts` | Adicionar flag `whiteLabel: boolean` omitindo `Parvus InTelligence Enterprise` da capa e rodapés quando o usuário for Studio Lab. |
| **P1-03** | **Alinhar Promessa de "3 Assentos" no Studio Lab** | `src/lib/plans.config.ts`, `supabase/migrations/` | Ou implementar tabela `team_members` + convites (até 3 e-mails dividindo o pool de 40 gerações), ou ajustar a copy do plano temporariamente até a entrega. |
| **P1-04** | **Corrigir Meta Pixel LGPD em `index.html`** (dispara `fbq('init')` e `PageView` antes do consentimento de cookies) | `index.html` L253-273, `src/lib/metaPixel.ts` | Só inicializar `fbq` após `hasAnalyticsConsent() === true` (ou mover `init` para `metaPixel.ts` acionado pelo banner LGPD). |
| **P1-05** | **Limpar Preços e Textos Legados (R$ 1.290 / 2.890 / 6.900 / NF-e)** | `monetizationService.ts` (`applyServerPaywall`), `monetizationRoutes.ts` (donut, abandoned-cart WhatsApp, `vip-unlock`, `quick-action`), `DOCUMENTACAO_SISTEMA.md`, 10 ocorrências de "NF-e" | Ler tudo de `PRICING_CONFIG`, trocar "NF-e" por "NFS-e", atualizar `isMonthlyPlan` para incluir `plan_maker`/`plan_starter`/`plan_studio` e atualizar `DOCUMENTACAO_SISTEMA.md`. |
| **P1-06** | **Sincronizar Promessas de Velocidade & Corrigir Showcase Anti-Slop** | `index.html`, `llms.txt`, `LandingPage.tsx`, `RealOutputSection.tsx`, `InvestorProposalTerminal.tsx` | (1) Unificar tempo para "em poucos minutos"; (2) Corrigir snippet de `RealOutputSection.tsx` (remover `GPIO 2` strapping e `while(...) delay(100)`); (3) Adicionar input de `dias` em `InvestorProposalTerminal.tsx` (ou remover `[Dias]` da mensagem); (4) Remover `SnakeGame.tsx` da Landing Page. |
| **P1-07** | **Corrigir `esquema.svg` Standalone Exportado** | `src/lib/schematicSvgHelper.ts` | Embutir cores hexadecimais explícitas (ou `<style>` com fallback `:root`) no SVG exportado no `.ZIP` para renderizar perfeitamente ao abrir direto no navegador. |
| **P1-08** | **Honestidade no Botão de Gravação USB (`WebSerialTerminal.tsx`)** | `src/components/iot/WebSerialTerminal.tsx` L201-230 | Enquanto `esptool-js` real não estiver integrado, renomear/deixar claro que o terminal atual faz **Monitoramento & Comandos USB Serial em Tempo Real**, e que a gravação é feita via PlatformIO/Arduino IDE (até o Flasher WebSerial entrar no H3). |
| **P1-09** | **Cron de Conciliação de Pagamentos (`/api/cron/reconcile`)** | `vercel.json`, `monetizationRoutes.ts` | Rodar a cada 10–15 min buscando `transactions` com status `pending` das últimas 48h, consultando MP e aprovando automaticamente caso algum webhook tenha falhado. |

---

## P2 — MÉDIOS (Qualidade Visual, DX e Higiene de Código)

| ID | Problema | Onde Está | Ação Exata |
| :---: | :--- | :--- | :--- |
| **P2-01** | **Dívida de Colorimetria do Tema Claro (Mineral/Paper)** (~2.000 classes dark hardcoded em ~30 arquivos) | `IotMonitor.tsx` (97 fundos), `App.tsx` (64), `IotSoftware.tsx` (37), `UpgradeModal.tsx` (24), `InspectorDrawer.tsx` (20) etc. | Executar migração linha a linha seguindo `AUDITORIA_COLORIMETRIA_MINERAL.md` e validar com varredura `rg` + Playwright (luminância ≥ 0.15 no claro). |
| **P2-02** | **`ALLOWED_AI_MODELS` desatualizado em `server.ts`** | `server.ts` | Incluir `gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-3.1-pro-preview`, `gemini-3.5-flash-lite` e `meta/llama-3.3-70b-instruct` na allowlist para evitar fallback silencioso. |
| **P2-03** | **Rotas Órfãs em `hardwareOrchestrator.ts`** | `src/lib/hardwareOrchestrator.ts` | Implementar `/api/ai/repair-iot-block` e `/api/ai/clarify-iot` em `server.ts` ou redirecioná-las para `/api/ai/generate` (sem cobrar crédito extra). |
| **P2-04** | **Auto-Save do `IotMonitor.tsx` tenta `is_unlocked: true` pelo Client** | `src/components/iot/IotMonitor.tsx` L1191 | Remover `is_unlocked: true` do insert client-side (deixar o backend/trigger definir conforme o plano do usuário). |
| **P2-05** | **Limpar Vulnerabilidades `npm audit` & Erros `tsc --noEmit`** | `package.json`, `hardwareOrchestrator.ts`, `App.tsx`, `scripts/` | Rodar `npm audit fix`, corrigir tipagem para `npm run lint` passar com 0 erros e manter `npm test` 100% verde. |
| **P2-06** | **Implementar Assinatura Automática Cartão (MP `preapproval`)** | `monetizationRoutes.ts`, `PixCheckoutModal.tsx` | Habilitar cobrança recorrente automática no cartão (mantendo PIX com renovação manual + régua D-5/D-1/D0) para derrubar churn involuntário. |
