# Precificação Oficial, Auditoria de Bugs de Cobrança e Reestruturação Comercial

> **Fonte Única de Verdade no Código:** `src/lib/pricing.ts` e `src/lib/plans.config.ts`.
> Este documento registra (1) a grade **atualmente em produção**, (2) os **bugs críticos encontrados no fluxo de cobrança**, e (3) a **evolução recomendada** para maximizar conversão e LTV em 2026–2027.

---

## 1. Grade Oficial Vigente no Código (`src/lib/pricing.ts`)

| Parâmetro | Free Trial | Starter | Pro Builder ★ | Studio Lab |
| :--- | :---: | :---: | :---: | :---: |
| **ID / CheckoutType atual** | `free` | `starter` (`single_project_unlock`) | `pro` (`plan_maker`) | `studio` (`plan_pro`) |
| **Preço Mensal (Ciclo 30d)** | **R$ 0** | **R$ 97/mês** | **R$ 297/mês** | **R$ 549/mês** |
| **Preço Anual (10 meses = 12m)** | R$ 0 | **R$ 970/ano** (~R$ 81/mês) | **R$ 2.970/ano** (~R$ 248/mês) | **R$ 5.490/ano** (~R$ 458/mês) |
| **Gerações / Mês (Galão Unificado)** | 1 (degustação) | **4 gerações** | **20 gerações** | **40 gerações** |
| **Custo p/ Cliente por Geração** | — | R$ 24,25 | **R$ 14,85** | **R$ 13,72** |
| **Download Pacote `.ZIP`** | Bloqueado | **Liberado** | **Ilimitado** | **Ilimitado** |
| **Assentos Prometidos** | 1 | 1 | 1 | 3 *(ainda sem multi-seat no DB!)* |
| **White-Label** | Não | Não | Não | Sim *(PDF ainda sem flag!)* |
| **Público Alvo** | Degustação | Estudantes TCC & Makers | Devs Embarcados & Freelancers | Consultorias, Agências & Labs |

### Por que a escada atual (`97 → 297 → 549`) é matematicamente correta:
1. **Preço por geração estritamente decrescente:** `R$ 24,25 → R$ 14,85 → R$ 13,72` (fim da antiga escada invertida).
2. **Degraus psicológicos suaves:** `3,0x` do Starter para o Pro e `1,85x` do Pro para o Studio (antes havia um abismo de 26x de R$ 49 para R$ 1.290).
3. **Alinhada ao Brasil:** Custa menos da metade do **Cirkit Designer Pro** (US$ 50–100/mês ≈ R$ 290–580) e **Flux.ai Pro** (US$ 140/mês ≈ R$ 810), entregando o stack inteiro (Hardware + Firmware + Wokwi + Docker + WebSerial) em PT-BR com PIX.

---

## 2. Bugs Críticos de Precificação e Cobrança Encontrados no Código (Corrigir Antes de Escalar!)

| # | Severidade | Bug Verificado no Código | Impacto Financeiro / UX |
| :---: | :---: | :--- | :--- |
| **1** | **CRÍTICO** | **Toggle Anual Quebrado:** `PricingCheckoutSection.tsx` exibe preço anual e envia `value` anual ao Meta Pixel, mas `LandingPage.tsx` → `PixCheckoutModal.tsx` **não passa `billingCycle`** — o checkout sempre cobra o valor **mensal**! | Cliente tenta comprar anual (R$ 2.970) e recebe Pix mensal (R$ 297); ROAS do Meta Ads fica distorcido em 10x. |
| **2** | **CRÍTICO** | **Débito Duplo de Créditos:** Em Hardware (`IotMonitor.tsx:1088` + `1144`), o servidor debita 1 crédito e o frontend chama `incrementGenerationCount()` debitando um **2º crédito**. Em Software (`App.tsx`), 1 projeto consome **4 a 5 créditos** (`handleAnalyze` + Front + Back + IoT + `incrementGenerationCount`). | Usuário Free (1 crédito) toma erro 402 antes de gerar; assinante Starter (4 créditos) só consegue gerar **2 projetos de hardware** em vez de 4! |
| **3** | **CRÍTICO** | **Brecha RPC `confirm_and_persist_payment`:** `GRANT EXECUTE ... TO anon, authenticated` na migração `20261106020000:687` sem checagem de `service_role`. | Qualquer usuário técnico pode se autopromover para Studio Lab Anual grátis via console do navegador. |
| **4** | **ALTO** | **Colisão de Nomes `plan_pro` vs `PLANS.pro`:** Em `plans.config.ts`, `PLANS.pro` é Pro Builder (R$ 297, `checkoutType: 'plan_maker'`), enquanto em `pricing.ts` `getOfferPrice('pro')` / `plan_pro` cobra **Studio Lab (R$ 549)**! | Alto risco de bug ao integrar novos botões, cupons ou webhooks. |
| **5** | **ALTO** | **Features Prometidas no Studio Lab (R$ 549) Ainda Não Implementadas:** `pdfDocumentationHelper.ts` não tem modo White-Label (imprime "Parvus InTelligence Enterprise" fixo) e não há tabela/gestão de **3 assentos** no banco. | Risco de estorno/chargeback no plano de maior ticket. |
| **6** | **MÉDIO** | **Preços Legados Espalhados:** `monetizationService.ts` (`applyServerPaywall` cita R$ 1.290/2.890), `monetizationRoutes.ts` (gráfico donut, carrinho abandonado WhatsApp, `vip-unlock` e `quick-action` ainda citam R$ 1.290/2.890/6.900) e `DOCUMENTACAO_SISTEMA.md` (cita R$ 99/297/997). | Confusão para clientes e métricas erradas no painel admin. |
| **7** | **MÉDIO** | **`isMonthlyPlan` incompleto no checkout cartão (`monetizationRoutes.ts`):** Lista `plan_pro/agency/enterprise` mas esquece `plan_maker`, `plan_starter` e `plan_studio` (permitindo parcelamento indevido no mensal). | Absorção indesejada de juros de parcelamento. |

---

## 3. Reestruturação Comercial Recomendada (Evolução 2026–2027)

Mantendo a espinha dorsal `Starter R$ 97 / Pro R$ 297 / Studio R$ 549`, recomenda-se adicionar **3 peças comerciais cirúrgicas** que destravam segmentos hoje mal atendidos sem canibalizar os planos principais:

### 3.1 Oferta Estudante / TCC (`Cupom EDU50` ou `Passe Estudante` — R$ 49)
- **Por quê:** R$ 97/mês ainda trava o universitário que só quer salvar o TCC dele. Com custo real de IA em **R$ 1,50/geração**, 3 gerações custam apenas **R$ 4,50** de API!
- **Formato:** **R$ 49,00** (PIX único ou 1º ciclo via cupom verificado com domínio `.edu.br` / `.usp.br` / `.unicamp.br` / `.fatec.sp.gov.br` / `.senai.br` ou campanha específica) → **3 gerações + exportação `.ZIP` + validade 30 dias**.
- **Margem Líquida:** **80,8% a 83,6%** (R$ 39–41 livres por venda!).
- **Efeito:** Multiplica por 2x–3x a conversão do tráfego de Reels/TikTok focado em TCC e gera boca a boca orgânico nas salas de aula.

### 3.2 Pacote Top-Up de Gerações Extras (Apenas para Assinantes Ativos)
- **Formato:** **+10 gerações por R$ 149,00** (R$ 14,90/geração).
- **Por quê:** Evita travar o usuário no dia 20 do mês sem forçar um upgrade imediato e sem canibalizar o Pro (R$ 14,85/ger) nem o Studio (R$ 13,72/ger).

### 3.3 Parvus Classroom / Labs (B2B Educacional — Roadmap H2 2027)
- **Formato:** Licença semestral (5 meses) para laboratórios SENAI, FATEC, IFs e Universidades:
  - **Lab 15 alunos:** R$ 1.290 / semestre (150 gerações compartilhadas + Wokwi + NFS-e + treinamento inicial 1h).
  - **Lab 30 alunos:** R$ 2.190 / semestre (350 gerações compartilhadas).
- **Referência de mercado:** Wokwi Classroom cobra ~€30/aluno/semestre (~R$ 5.400 para 30 alunos em euro). A Parvus entrega muito mais por menos da metade em Reais com NFS-e!

---

## 4. Regras de Ouro de Ciclo, Renovação, Upgrade e Exportação

1. **Galão Unificado ("Mesma Torneira") — 1 Projeto = 1 Crédito:** Corrigir os bugs de débito duplo e multi-chamada para que gerar 1 projeto (seja Hardware ou Software) debite **exatamente 1 crédito**, nunca 2 ou 5.
2. **Exportação Pertence ao Projeto Pago (`projects.exportavel = true`):**
   - Projetos gerados no `Free Trial` nascem com `exportavel = false` (desbloqueiam ao assinar).
   - Projetos gerados com crédito pago nascem com `exportavel = true` e **continuam exportáveis mesmo se a assinatura vencer** (exceto em caso de reembolso/chargeback).
   - Quando a assinatura vence (`expired`/`lapsed`), o sistema **bloqueia novas gerações**, nunca sequestra o trabalho já pago.
3. **Ciclo Ancorado na Data do Pagamento:** `plano_expira_em = data_pagamento + 30 dias` (ou `+ 365 dias` no anual, liberando cota mensal a cada 30 dias para evitar queima total seguida de pedido de reembolso no 6º dia!). **Zero reset gratuito no dia 1º do mês.**
4. **Upgrade & Recompra Justos:**
   - **Recompra antecipada do mesmo plano:** soma `+30 dias` à data atual de expiração (nunca apaga dias pagos que restavam).
   - **Upgrade:** aplica novo limite imediatamente sem perder projetos; cobrar proporcional ou renovar ciclo completo com clareza.
   - **Downgrade:** agenda para o próximo ciclo (`plano_proximo`).
5. **Reembolso por Falha Técnica:** Se o pipeline de IA falhar após 2 tentativas (timeout/500), o crédito é devolvido **atomicamente** (já existe em `/api/ai/generate-iot`, replicar para `/api/ai/generate`).
6. **Direito de Arrependimento (CDC Art. 49):** 7 dias para Pessoa Física, revogando `exportavel` e créditos não usados em caso de estorno.
