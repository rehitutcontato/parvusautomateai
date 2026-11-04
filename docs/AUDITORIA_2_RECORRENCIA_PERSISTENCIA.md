# Auditoria 2 — Persistência, Recorrência, Pool Único, Avisos e Telefone

> Complementa a [Auditoria de Precificação](file:///C:/Users/55199/.gemini/antigravity/brain/ab164e23-3490-4b66-b9ee-42a69c629106/AUDITORIA_PRECIFICACAO.md). Maker (R$ 249) aprovado. Nenhum código foi alterado ainda.
> Itens marcados **[verificar]** dependem de algo que não consegui confirmar só lendo o código (variáveis de ambiente de produção, policies RLS reais).

---

## 1. Por que o histórico de Pix e as vendas somem a cada atualização

### Causa raiz

O sistema usa **Maps em memória como armazenamento primário** e o banco como espaço secundário. Em [monetizationService.ts L133-137](file:///c:/Users/55199/projetos/parvusa/src/lib/monetizationService.ts#L133-L137) vivem `inMemoryTransactions`, `inMemoryAuditLogs`, `inMemoryWebhookLogs`, `inMemoryProjects` e `inMemoryProfiles`. O deploy roda em serverless (`vercel.json` → `api/index.ts`) ou reinicia o processo (`DEPLOY_PRODUCAO.md`: "Manual Deploy"). **Todo deploy ou cold start zera esses Maps.**

### Falhas encontradas

| # | Problema | Onde | Efeito |
|---|---|---|---|
| 1 | O insert no banco é condicional: `if (sb) { ... }`. Sem cliente Supabase (variável faltando), grava só em memória, sem erro. É fail-open, apesar do comentário "fail-closed". | `monetizationRoutes.ts` L790 (Pix) e L1018 (cartão) | Venda existe até o próximo deploy **[verificar** se `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` estão em produção**]** |
| 2 | O insert **descarta campos**: `user_phone`, `qr_code_base64` e `user_name` ficam só na memória. O nome e o e-mail vão em `metadata`; o telefone nunca vai ao banco. | L793-802 | Após o deploy, o Pix pendente não pode ser reexibido e o carrinho abandonado perde o telefone |
| 3 | **Logs de webhook só em memória** (`inMemoryWebhookLogs`). Não há tabela. | L1285 | Some todo o histórico de webhooks, inclusive os `invalid_signature` e `amount_mismatch` |
| 4 | O painel admin mescla banco + memória. Quando o banco retorna parcial, os KPIs mudam a cada reinício. | L2205-2214 | Faturamento e conversão incoerentes |
| 5 | **O custo de IA no painel é R$ 0,18 por geração** (hardcoded). O custo real informado é R$ 4. | L2231 | A "margem líquida" do dashboard está inflada em mais de 20x |
| 6 | Estorno e chargeback viram `status = 'cancelled'`. | L423 | Não dá para distinguir cancelado, reembolsado e chargeback |
| 7 | A tabela `transactions` só é criada em `SUPABASE_MONETIZATION_RLS.sql`, fora de `supabase/migrations/`. As migrações só fazem `ALTER ... IF EXISTS`. `project_id` é `UUID` no SQL base e `text` na migração. | `SUPABASE_MONETIZATION_RLS.sql` L74; migração `20261018` L44 | Ambiente novo nasce sem a tabela ou com tipos conflitantes |
| 8 | Compras de usuário `anon_*` gravam `user_id = null`. | L794 | Venda órfã que não dá para atribuir |
| 9 | Pix pago com o servidor fora do ar depende de o webhook ser reenviado pelo MP. Não há varredura de conciliação. | — | Venda paga e não creditada |

### Correção recomendada

1. **Produção sem banco = erro 503.** Em `NODE_ENV=production`, se `getSupabaseAdmin(true)` retornar `null`, recusar o checkout e o webhook. Os Maps em memória ficam só para testes (`NODE_ENV!=='production'`).
2. **Banco como fonte da verdade.** Ler transações e perfis do banco em todas as rotas. O Map vira cache opcional de curta duração.
3. **Migração canônica `create_transactions_and_webhook_events.sql`**:
   - `transactions`: `id uuid`, `mp_payment_id unique`, `user_id uuid null`, `tipo`, `ciclo`, `status` (`pending|approved|rejected|cancelled|refunded|charged_back|expired`), `valor`, `valor_original`, `cupom_code`, `payment_method`, `installments`, `qr_code`, `qr_code_base64`, `user_name`, `user_email`, `user_phone`, `expires_at`, `approved_at`, `refunded_at`, `metadata`.
   - `webhook_events`: `id`, `mp_payment_id`, `mp_event_id` (unique), `payload jsonb`, `signature_ok`, `result`, `received_at`, `processed_at`.
   - `generation_log`: `user_id`, `kind` (hw|sw), `source` (plan|avulso), `model`, `tokens`, `custo_brl`, `ok`, `created_at`. É a base para medir o custo real de R$ 4 e alimentar o dashboard.
4. **Insert completo** com todos os campos acima, e **falha se o banco falhar** (nada de seguir em memória).
5. **Conciliação.** Rota `/api/cron/reconcile` (Vercel Cron, a cada 10 min, protegida por `CRON_SECRET`): busca `pending` das últimas 48 h, consulta o MP e aplica `applyPaymentApproval` (já idempotente). Marca como `expired` o que passou do prazo do Pix.
6. **Dashboard:** custo = soma de `generation_log.custo_brl` (e não 0,18 por geração), receita líquida = bruto − taxa MP real (`fee_details` do pagamento) − imposto estimado.
7. **Backup:** habilitar PITR/backup diário do Supabase e exportar `transactions` semanalmente **[verificar** o plano do Supabase**]**.

> [!IMPORTANT]
> Histórico que já se perdeu em memória **não volta**, mas as vendas aprovadas continuam no Mercado Pago. Dá para reconstruir tudo com a API `GET /v1/payments/search` (script único de backfill, que o relatório lista na fase 1).

---

## 2. Assinatura recorrente: sem pagar, não gera; pode exportar

### O que o código faz hoje

| Comportamento | Onde | Problema |
|---|---|---|
| O plano vale 30 dias (`plano_expira_em = now + 30d`) e não renova sozinho. | `monetizationRoutes.ts` L208 | Não existe cobrança recorrente |
| A cota **renova por mês de calendário** (`mes_referencia`), não pela data do pagamento. | `server.ts` L894-918, `generationLimitService.ts` L137-181 | Quem paga no dia 28 recebe uma cota nova no dia 1º: **duas cotas em 4 dias** |
| `generationLimitService.ts` **não verifica `plano_expira_em`**. | L133-188 | Em um dos caminhos, plano vencido segue ativo |
| Ao vencer, `server.ts` L899 só troca `plano='free'` e **deixa os limites antigos** (25/25). | L898-905 | Quem deixou de pagar **continua gerando** com o saldo restante |
| `canExport = isRecurringPlan \|\| exportCredits > 0`. No vencimento o plano vira `free` e `canExport` vira `false`. | `generationLimitService.ts` L219-220 | A exportação some, o contrário do que você quer |

### Regras novas

**Estados da assinatura** (`profiles.subscription_status`): `active` → `past_due` (carência) → `lapsed`.

| Estado | Gerar com a cota do plano | Exportar projetos já gerados | Acesso/visualizar |
|---|---|---|---|
| `active` | Sim | Sim | Sim |
| `past_due` (carência de 3 dias) | Sim | Sim | Sim, com faixa "renove" |
| `lapsed` | **Não** | **Sim** | Sim |

- **Exportação é do projeto, não do plano.** Cada projeto ganha `exportavel boolean`, marcado como `true` **no momento da geração** quando ela é feita com crédito pago (plano ativo/carência ou avulso). A checagem de export olha o projeto e não o plano. Quem pagou por um projeto sempre baixa o ZIP.
- **Revogar e estornar** (chargeback) desmarca `exportavel` dos projetos daquele período. Isso evita reembolsar e ficar com o produto.
- **Ciclo de cobrança ancorado na data do pagamento.** `current_period_start/end`. A cota reinicia só na renovação **paga**, nunca na virada do mês. Remover os dois blocos de reset por `mes_referencia`.
- **Ao vencer:** zerar o saldo mensal do plano (`creditos_plano_usados = creditos_plano_limite`, ou limite 0). O saldo **avulso** permanece enquanto estiver na validade.
- **Decisão sugerida:** o avulso comprado separadamente **continua utilizável** depois do plano vencer (foi pago à parte).
- **Renovação:** pagamento aprovado dentro do ciclo estende `current_period_end` em +30 dias a partir do fim atual (não a partir de hoje) e reinicia a cota do plano.
- **Cartão:** Assinatura do Mercado Pago (`preapproval`) com cobrança automática e webhooks `subscription_preapproval` e `subscription_authorized_payment`. **Pix:** renovação manual com os avisos da seção 4 e link de pagamento pronto.

---

## 3. Pool único de gerações: "da mesma torneira"

### O que o código faz hoje

Há três contadores independentes: `creditos_hardware_*`, `creditos_software_*` e `geracoes_*`. O avulso soma `+3 HW +3 SW +6` e os planos atribuem `N` para hardware **e** `N` para software. Por isso o Studio "25" na prática dá 50.

Os pontos que dependem disso: `server.ts` L776-816 e L946-1035, `generationLimitService.ts` L200-212 e a RPC `consume_generation_credit` (migração `20261104`), `useGenerationLimit.ts`, `App.tsx` L3140 (`hardwareRemaining`) e `IotMonitor.tsx` (`availableCotas`).

### Modelo novo

| Campo | Significado |
|---|---|
| `creditos_plano_limite` / `creditos_plano_usados` | Pool mensal do plano (Maker 15, Studio 40, Squad 120, Enterprise 350) |
| `creditos_avulsos_saldo` | Saldo comprado em passes avulsos (4 por passe) |
| `creditos_avulsos_expira_em` | Validade do saldo avulso (90 dias após a compra, a confirmar com jurídico) |

- Hardware e software **consomem 1 crédito do mesmo pool**. Gerar um de software com saldo 4 deixa 3.
- **Ordem de consumo:** primeiro o pool mensal do plano (que expira), depois o saldo avulso.
- A RPC é única e atômica: `consume_credit(p_user uuid, p_kind text)`, com `SELECT ... FOR UPDATE`. Verifica o estado da assinatura, desconta de uma fonte e grava em `generation_log` o `kind` (`hw` ou `sw`) e a `source`.
- **Reembolso por falha da IA** devolve o crédito à **mesma fonte** de onde saiu (hoje `refund` mexe em HW/SW).
- Free: 1 crédito, apenas software (como hoje).
- **Migração de dados:** `saldo_avulso = hw_restante + sw_restante`, e planos ativos viram `limite = N` (não `2N`).
- **UI:** um único contador "3 de 4 gerações". Sai a divisão HW/SW em `App.tsx`, `IotMonitor.tsx` e `SettingsPage.tsx`.
- Se, medindo o custo, hardware se mostrar bem mais caro, dá para cobrar peso 2 no hardware sem mudar a estrutura (`p_peso int`). Por enquanto, 1 para 1, como você pediu.

---

## 4. Avisos de renovação e de crédito acabando

### Infraestrutura que falta

Não há nenhum serviço de e-mail transacional, cron ou WhatsApp automático no código (a busca por `resend`, `nodemailer`, `smtp`, `cron` não encontrou nada além de texto de prompts). Só existe o link `wa.me` manual. É preciso criar:

| Peça | Recomendação |
|---|---|
| **Agendador** | Vercel Cron (`crons` em `vercel.json`) chamando `/api/cron/billing` uma vez por dia. Protegido por `CRON_SECRET`. Alternativa: `pg_cron` no Supabase. |
| **E-mail** | Resend, Brevo ou Amazon SES. (Os e-mails do Supabase Auth servem só para login e senha.) |
| **WhatsApp** | **WhatsApp Cloud API (Meta)** com templates de utilidade aprovados: é o canal oficial e cobra por conversa. Z-API/Evolution funcionam, mas são não oficiais e **podem banir o número** de suporte. Decisão sua. |
| **No app** | Faixa fixa no topo + badge no cabeçalho com "faltam X dias" e "restam N gerações". Custa zero e funciona mesmo sem telefone. |
| **Idempotência** | Tabela `notification_log (user_id, kind, channel, period_key, sent_at, status)` com `unique (user_id, kind, channel, period_key)`. O cron pode rodar duas vezes sem duplicar. |

### Régua sugerida (planos com Pix manual; no cartão automático só avisa)

| Quando | Mensagem | Canais |
|---|---|---|
| D−7 | "Seu plano Studio renova em 7 dias" | E-mail |
| D−3 | Lembrete com botão **"Renovar agora"** (gera o Pix na hora) | E-mail + WhatsApp |
| D−1 | "Amanhã seu plano vence" | WhatsApp + faixa no app |
| D0 | "Vence hoje" | WhatsApp + e-mail |
| D+1 a D+3 | Carência (`past_due`): "você ainda pode gerar até dia X" | WhatsApp + app |
| D+4 | `lapsed`: "geração pausada; seus projetos continuam exportáveis" | E-mail + WhatsApp |
| 80% do pool usado | "Você usou 80% das gerações do mês" (oferece pacote extra) | App + e-mail |
| 100% usado | "Gerações acabaram até DD/MM" (oferece pacote extra e upgrade) | App + e-mail |
| Avulso a 15 dias de expirar | "Suas gerações avulsas expiram em 15 dias" | E-mail + WhatsApp |

Detalhes:

- O link "Renovar agora" gera o Pix **no clique** (um QR criado na hora, nunca um QR de dias atrás que já expirou).
- **LGPD:** avisos de cobrança e do serviço contratado são transacionais. Marketing precisa de consentimento. O cadastro terá uma caixa de ciência: "Aceito receber avisos de cobrança por WhatsApp e e-mail".
- Quem cancelar ou trocar de plano sai da régua. Quem renovou cancela as mensagens futuras do ciclo.

---

## 5. Coleta do telefone no cadastro

### Estado atual

- [Auth.tsx L211-223](file:///c:/Users/55199/projetos/parvusa/src/components/Auth.tsx#L211-L223) coleta só nome, e-mail e senha. A coluna `profiles.whatsapp_contato` existe, mas **ninguém a preenche**.
- No checkout, `userPhone` cai em `process.env.SUPPORT_WHATSAPP_PHONE || '19994656845'` (`monetizationRoutes.ts` L634). Quando o cliente não informa, o sistema grava o **seu próprio número** como se fosse o dele, e o recurso de recuperação de carrinho (L2340) mandaria mensagem para o lugar errado.
- O telefone nem chega ao banco (seção 1, item 2).

### Mudanças

1. **Campo obrigatório** "WhatsApp (com DDD)" em `Auth.tsx`, com máscara `(19) 99999-9999`, validação de celular brasileiro (DDD válido + 9 dígitos) e normalização para `+5519999999999` (E.164). `libphonenumber-js` resolve a validação.
2. **Caixa de consentimento** para avisos por WhatsApp (item 4).
3. **Gravação no servidor, não no cliente.** Enviar no `options.data` do `signUp` e usar um trigger `handle_new_user` no Postgres que copia `nome`, `whatsapp_contato` e o consentimento para `profiles`. Hoje o cliente faz `upsert` do perfil inteiro.
4. **Usuários existentes:** modal bloqueante "Complete seu cadastro" no próximo login e antes de qualquer checkout.
5. **Checkout:** o telefone sai do perfil autenticado. Sem telefone, 400. **Apagar o fallback `SUPPORT_WHATSAPP_PHONE`.**
6. **Antifraude do teste grátis:** índice único parcial no telefone normalizado (uma conta grátis por número). Cada geração grátis custa R$ 4, e contas múltiplas são o abuso mais comum. Verificação por código (OTP) fica como fase 2 por causa do custo por SMS/WhatsApp.
7. **Meta Pixel / CAPI:** enviar o telefone com hash SHA-256 melhora a correspondência de eventos, desde que o consentimento esteja registrado.

### Risco encontrado ao ler o cadastro **[verificar]**

O `upsert` de `fullProfile` em `Auth.tsx` L255-273 envia do **navegador** campos como `plano`, `geracoes_limite`, `creditos_*_limite` e `role`. O arquivo `supabase_security_hardening.sql` fala em restringir o `UPDATE` a dados cadastrais, mas é preciso testar o caminho de **INSERT/upsert**. Um usuário esperto poderia criar o perfil com `plano='enterprise'`. Teste de aceite: rodar esse upsert pelo console do navegador com um plano alto e confirmar que o banco rejeita ou ignora. O correto é mover a criação do perfil para o trigger do servidor, com valores fixos.

---

## 6. Plano de implementação para o agente programador

### Fase 0 — Segurança do dinheiro (antes de tudo)

1. Em produção, banco ausente → 503. Corrigir os `if (sb)` de L790 e L1018.
2. Migração `transactions` canônica + `webhook_events` + `generation_log` + `notification_log`.
3. Persistir o registro completo; gravar todo webhook em `webhook_events`.
4. Backfill a partir da API do Mercado Pago.
5. Teste do upsert de perfil pelo navegador (seção 5).

### Fase 1 — Modelo de créditos e assinatura

6. Migração com `creditos_plano_*`, `creditos_avulsos_*`, `subscription_status`, `current_period_*`, `projects.exportavel`; migrar saldos dos usuários atuais.
7. Nova RPC `consume_credit` + `refund_credit`; trocar as chamadas em `server.ts` (L833, L946-1035) e `generationLimitService.ts` (L255).
8. Remover o reset por `mes_referencia` em `server.ts` L918 e `generationLimitService.ts` L138.
9. Substituir a expiração de L898 e L757: `active → past_due → lapsed`, zerando só o pool do plano.
10. `canExport` passa a olhar `projects.exportavel` (`generationLimitService.ts` L219, `useGenerationLimit.ts` L62, `App.tsx` L762 e as chamadas de `showToast` de exportação).
11. `applyPaymentApproval` (L209-246, L313-360): somar saldo avulso, estender período, não zerar uso fora da renovação.
12. `revokePayment` (L398-458): reverter só o que aquela compra concedeu e marcar `refunded` / `charged_back`.

### Fase 2 — Preços (da auditoria 1)

13. `pricing.ts` único, `plan_maker`, novos limites (Avulso 4; Maker 15; Studio 40; Squad 120; Enterprise 350) e a nova `PricingCheckoutSection`.

### Fase 3 — Cadastro e avisos

14. Campo de telefone e consentimento em `Auth.tsx`, trigger `handle_new_user`, modal "complete seu cadastro", remoção do fallback de L634.
15. `/api/cron/billing` + provedor de e-mail + WhatsApp Cloud API + faixa no app (régua da seção 4).
16. `/api/cron/reconcile` (a cada 10 min).
17. Preapproval do MP para cartão.

### Fase 4 — Painel

18. Dashboard com custo real de `generation_log`, taxa real do MP e estados novos (`refunded`, `charged_back`, `expired`).

### Testes de aceite (criar em `scripts/`)

- Reiniciar o servidor com Pix pendente: o registro permanece e o QR é reexibível.
- Webhook inválido fica gravado em `webhook_events` com `signature_ok=false`.
- Sem `SUPABASE_*` em produção, checkout retorna 503.
- Pool: avulso com 4 créditos, gerar 1 software e 1 hardware deixa 2.
- Plano `lapsed`: gerar retorna erro específico e exportar projeto antigo funciona.
- Carência: gera por 3 dias, bloqueia no 4º.
- Pagar no dia 28 não concede cota nova no dia 1º.
- Renovação estende `current_period_end` em +30 dias a partir do fim atual.
- Cron rodando duas vezes não duplica nenhuma notificação.
- Cadastro sem telefone válido é recusado; checkout sem telefone retorna 400.
- Perfil criado pelo navegador não consegue elevar o próprio plano.

---

## 7. Decisões que preciso de você

1. **WhatsApp:** Cloud API oficial da Meta (recomendado, tem custo por mensagem e exige aprovação de template) ou Z-API/Evolution (barato, risco de banimento)?
2. **E-mail:** Resend, Brevo ou Amazon SES?
3. **Carência:** 3 dias depois do vencimento está bom?
4. **Avulso depois que o plano vence:** manter utilizável (recomendado) ou bloquear tudo?
5. **Validade do avulso:** 90 dias. Aprova, sujeito à revisão jurídica?
6. **Cartão:** ativar a cobrança automática (preapproval) já na primeira versão, ou começar com renovação manual para Pix e cartão e automatizar depois?
7. **Teste grátis:** quer exigir verificação do telefone por código (OTP) já agora ou só na fase 2?
