# Auditoria Econômica e de Precificação — Parvus InTelligence

> Base: código em `c:\Users\55199\projetos\parvusa` (lido em 04/11/2026), custo informado de **R$ 4 por geração média** (só IA; sem infra, banco, backend, front) e pesquisa web de mercado, taxas e impostos.
> Números de mercado, taxas do Mercado Pago e impostos vêm de buscas web e **precisam ser confirmados** no painel do MP ("Seu negócio > Custos") e com o contador antes de publicar.

---

## 1. Resumo executivo

1. **A escada de preços está invertida.** O avulso custa R$ 8,17 por geração e o Studio R$ 51,60. Quatro avulsos (24 gerações) saem por R$ 196, contra R$ 1.290 do Studio para 25. Ninguém tem motivo racional para assinar.
2. **O avulso de R$ 49 entrega demais.** São 6 gerações, o que dá 42% de margem com uso total e 28% no cartão em 12x. É a oferta com menor margem do catálogo, o oposto do que você quer.
3. **Os planos entregam o dobro do que anunciam.** O código dá `hardware = N` e `software = N` para cada plano. O "Studio 25/mês" libera 25 HW + 25 SW, ou seja 50 gerações, o que dobra o custo máximo.
4. **O preço está espalhado e divergente.** O avulso aparece como R$ 49 (cobrança no servidor) e R$ 97 (UI, toasts, docs, Meta Pixel). `llms.txt` e `DOCUMENTACAO_SISTEMA.md` ainda anunciam planos que não existem (R$ 297 e R$ 897).
5. **Os planos não são assinaturas.** Cada compra é um pagamento único que vale 30 dias (`plano_expira_em`). Não há renovação automática, e o toggle "Anual (20% off)" é só visual: o checkout cobra o mensal.
6. **Recomendação:** nova escada com **maior margem no avulso e melhor custo por geração conforme o plano sobe**.

| Oferta | Preço | Gerações | R$/geração | Margem com uso total* | Margem com uso de 60%* |
|---|---|---|---|---|---|
| **Passe Projeto (avulso)** | **R$ 97** | 4 + 1 exportação | 24,25 | 74% no Pix / 60% no cartão 12x | ~84% |
| **Maker** (novo) | **R$ 249/mês** | 15 | 16,60 | 63% | 72% |
| **Studio** (era 1.290) | **R$ 549/mês** | 40 | 13,70 | 58% | 70% |
| **Squad** (era 2.890) | **R$ 1.290/mês** | 120, 5 assentos, white-label | 10,75 | 50% | 65% |
| **Enterprise** (era 6.900) | **a partir de R$ 3.490/mês** | 350 + SLA | 9,97 | 47% | 63% |

\*Margem de contribuição antes de infra e custo de suporte. Custo de IA de R$ 4 por geração; taxas e impostos conforme a seção 3.

---

## 2. Diagnóstico do que existe hoje

### 2.1 Catálogo atual (`src/lib/plans.config.ts`)

| Plano | Preço | Gerações anunciadas | Gerações reais concedidas | R$/geração anunciada | Custo máx. real (R$ 4) | Margem com uso total |
|---|---|---|---|---|---|---|
| Avulso | 49 | 6 | 6 (3 HW + 3 SW) | **8,17** | 24 | 42% (Pix) |
| Studio | 1.290 | 25 | **50** (25 HW + 25 SW) | 51,60 | 200 | ~71% |
| Corporate | 2.890 | 80 | **160** | 36,10 | 640 | ~65% |
| Enterprise | 6.900 | 250 | **500** | 27,60 | 2.000 | ~58% |

O "R$ 49 por 6 gerações" é o problema que você descreveu: quem paga 49 não vai pagar 1.290. A margem dos planos só parece boa porque quase ninguém vai comprá-los.

### 2.2 Mapa das inconsistências de preço

| Onde | O que está | Problema |
|---|---|---|
| `plans.config.ts` L41 `DEFAULT_SINGLE_PROJECT_PRICE` | 49 | Fonte "oficial", mas não é usada pelo servidor |
| `monetizationRoutes.ts` L66-82 `getExpectedMinimumPrice` | 49 / 1290 / 2890 / 6900 | Preço duplicado, escrito à mão |
| `monetizationRoutes.ts` L675-690 (Pix) e L901-915 (cartão) | Preços hardcoded | Terceira e quarta cópias |
| `monetizationRoutes.ts` L1111 | `dbTxn.valor \|\| 97` | Fallback 97 |
| `server.ts` L782, 790, 815, 963, 1005, 1013 | "R$ 49,00" nas mensagens de erro | Diverge da UI |
| `App.tsx` L762, 1906, 1953, 2007, 4297, 4324, 4378 | R$ 97 e "Pro Maker" | Diverge do servidor; plano que não existe mais |
| `IotMonitor.tsx` L688, 1486, 1521, 2426, 2437 | R$ 97 | Idem |
| `SettingsPage.tsx` L451 | "Comprar Mais Cotas (R$ 97)" | Idem |
| `UpgradeModal.tsx` L796 | "Comprar Cota Avulsa (R$ 97)" fixo, enquanto o preço vem do config (49) | Cliente vê 97 e é cobrado 49 |
| `PricingCheckoutSection.tsx` | 1290 / 2890 / 6900 hardcoded, rodapé "avulso por R$ 97", toggle anual com `* 0.8` | Não lê `PLANS`; anual não chega ao checkout; `trackInitiateCheckout` envia o valor mensal |
| `FaqSection.tsx` L26 | Preços em texto | Terceira cópia |
| `metaPixel.ts` L188, 214, 258, 280 | `97.00` default | Distorce o ROAS das campanhas |
| `public/llms.txt` L40-43 | R$ 97, 297, 897 | Anuncia planos inexistentes para IAs e buscadores |
| `DOCUMENTACAO_SISTEMA.md` L112-114 | R$ 97, 297 (30 gerações/mês) | Desatualizado |
| 10 ocorrências de "NF-e" em `src/` | "emissão automática de NF-e" | Serviço de software emite **NFS-e**, não NF-e. Verificar também se a emissão é de fato automática |

### 2.3 Outras brechas lógicas (relevantes para dinheiro)

- **Comprar plano zera o saldo avulso.** `monetizationRoutes.ts` L209-236 e L313-360 *atribuem* `creditos_*_limite = 25/80/250` em vez de somar. Quem comprou avulso e depois assina perde as gerações que pagou.
- **Reset do uso na recompra ou upgrade.** `geracoes_usadas_mes = 0` em toda compra. Quem consome o saldo e faz upgrade ganha uma nova cota. Quem recompra o mesmo plano perde os dias restantes, porque a data vira `now + 30d`.
- **Avulso para usuário anônimo.** Só `plan_*` exige login. O avulso aceita `anon_*`, e o crédito pode ser aplicado a um id que não existe ou ao e-mail padrão `cliente@parvuspace.com.br`.
- **`isMonthlyPlan`** (L934) lista `plan_pro/agency/enterprise` e esquece `plan_studio/plan_corporate`. Esses tipos poderiam ser parcelados.
- **Validação do webhook só checa o mínimo** (`paidAmount + 0.01 >= expectedMin`), não o valor exato nem a moeda. Cupons e o anual vão exigir comparação com o valor gravado na transação.
- **Avulso sem validade.** O comentário diz "NUNCA reseta" enquanto a documentação diz "expira mensalmente". Hoje o saldo é eterno, o que é passivo contábil e não incentiva a recompra.

---

## 3. Custos variáveis: IA, taxas e impostos

### 3.1 Custo de IA

Premissa: **C = R$ 4,00 por geração média**. Antes de lançar, meça:

- Grave `custo_estimado_brl`, `modelo` e `tokens` por geração (uma coluna em `transactions` ou tabela `generation_log`).
- Meça HW e SW separadamente. Hardware costuma ter prompts maiores e deve custar mais que software.
- Inclua retries, reparo de JSON e fallback NVIDIA, porque o custo real por *entregue* é maior que por *chamada*. Use **R$ 5 a R$ 6 como cenário de estresse**.

### 3.2 Taxas do Mercado Pago (Checkout Transparente)

| Meio | Taxa aproximada | Observação |
|---|---|---|
| Pix | ~0,99% (confirmar; pode ter promoção) | Melhor meio para avulso |
| Cartão à vista | 4,98% na hora, ~4,49% em 14 dias, ~3,98% em 30 dias | Escolher o prazo de liberação |
| Cartão parcelado | Pode passar de 11% a 18% em 12x, se o lojista absorve | **Configure para o comprador pagar os juros** |

Recomendações:

- Avulso: Pix em destaque; cartão em até 3x sem juros e acima disso com juros do comprador.
- Planos: cartão em 1x. Anual: Pix ou cartão em até 3x.

### 3.3 Impostos (Simples Nacional; confirmar com o contador)

- SaaS e licenciamento de software são **serviço** (item 1.05 da LC 116/03), com **NFS-e**. O ISS já vai dentro do DAS.
- CNAE típico 6201/6202/6203: começa no **Anexo V (15,5%)** e vai ao **Anexo III (6%)** com **Fator R ≥ 28%** (folha + pró-labore ÷ receita dos 12 meses).
- Faixas seguintes do Anexo III: 11,2%, 13,5%, etc.
- Sublimite de ISS de R$ 3,6 mi/ano.
- **Planeje com t = 8%** e teste com 15,5%. Ajustar o pró-labore para bater o Fator R pode valer mais que qualquer ajuste de preço: 9,5 pontos de margem sobre toda a receita.
- Para venda B2B com retenção, o cliente pode reter ISS ou IR na fonte. Isso afeta o fluxo de caixa, não a margem.
- Outro risco: chargeback de cartão em produto digital. Reserve ~1% da receita no cartão.

### 3.4 Fórmula do preço mínimo

$$P_{min}=\frac{n\cdot C}{1-f-t-m}$$

Onde n é o número de gerações, C o custo por geração, f a taxa do meio de pagamento, t o imposto e m a margem de contribuição-alvo.

Exemplo do avulso com uso total: n=4, C=4, f=0,01, t=0,08, m=0,70 → P_min ≈ R$ 123 (uso total) ou R$ 74 (uso de 60%). O R$ 97 fica no meio. Para cartão em 12x, f sobe para ~15% e a margem cai para ~60%, daí a regra de limitar o parcelamento.

---

## 4. Nova precificação recomendada

### 4.1 Princípios

1. **Custo por geração decrescente.** Avulso > Maker > Studio > Squad > Enterprise, em R$ 24,25 → 16,60 → 13,70 → 10,75 → 9,97.
2. **Ponto de virada claro.** 3 passes avulsos (R$ 291) já pagam um Maker (R$ 249), e 6 passes (R$ 582) pagam um Studio. A conta fecha na cabeça do cliente.
3. **O avulso é a oferta de maior margem e a que menos compensa.** Dá 4 gerações (não 6), 1 exportação e validade curta.
4. **Cada degrau vende uma coisa que o de baixo não tem.** White-label, assentos e SLA justificam o salto de preço, não só volume.
5. **Âncora de valor.** Um projeto IoT completo (firmware + backend + docker + esquemático) são 20 a 40 horas de engenharia. A R$ 100–150/h (premissa a validar), isso dá R$ 2.000–6.000, contra R$ 97.

### 4.2 Estrutura final

| | **Passe Projeto** | **Maker** (novo) | **Studio** ★ | **Squad** | **Enterprise** |
|---|---|---|---|---|---|
| Preço mensal | R$ 97 (único) | R$ 249 | R$ 549 | R$ 1.290 | a partir de R$ 3.490 |
| Preço anual (10 meses) | — | R$ 2.490 | R$ 5.490 | R$ 12.900 | contrato |
| Gerações | 4 (2 HW + 2 SW) | 15 | 40 | 120 | 350 |
| Exportações ZIP | 1 | 15 | 40 | 120 | ilimitadas |
| Assentos | 1 | 1 | 1 | 5 | ilimitados |
| White-label | não | não | não | **sim** | sim |
| Protocolos industriais avançados | básico | básico | básico | **sim** | customizados |
| Fila | normal | normal | prioritária | alta prioridade | dedicada |
| Suporte | WhatsApp de ativação | e-mail | prioritário | VIP + SLA | SLA 1h |
| NFS-e | recibo | sim | sim | sim | sim |
| Validade | 90 dias* | ciclo | ciclo | ciclo | contrato |
| Público | pontual / teste | solo, hobby avançado | integrador / consultor | software house | indústria / P&D |

\*Validade explícita e destacada antes do pagamento. Valide com jurídico por causa do CDC.

**Extra para assinantes ("Pacote de gerações extras"):** 10 gerações por R$ 169 (R$ 16,90 cada). É mais caro por geração que o plano, para não canibalizá-lo, e mais barato que o avulso, para não ser punitivo. Evita o upgrade forçado.

**Free:** manter 1 geração de software (já existe), sem ZIP. Custo de aquisição de R$ 4, o que é razoável.

**Anual:** pague 10, leve 12 (16,7% de desconto; ~20% sobre o mensal com a vantagem de caixa e menor churn). O anual só é cobrado à vista (Pix ou cartão até 3x), e as gerações são liberadas **todo mês** (12 × N), nunca de uma vez. Isso evita que o cliente queime tudo e peça reembolso.

### 4.3 Por que esses números (e não outros)

- **R$ 97 no avulso:** margem de contribuição de 74% no Pix com uso total, ~84% com o uso típico. O preço já está em ~20 lugares do site e é fácil de lembrar. Acima de R$ 129, o avulso começa a competir com o Maker e perde a conversão.
- **R$ 249 no Maker:** abaixo de R$ 300 (ponto psicológico). Referências do mercado (pesquisa web): Lovable e Bolt a US$ 25/mês, Cursor de US$ 8 a US$ 30 e v0 a US$ 30 (≈ R$ 130–170). A Parvus entrega firmware, hardware, docker e documentação, não só um app. O preço fica na faixa premium sem sair do que um profissional paga.
- **R$ 549 no Studio:** é o plano que você mais quer vender (margem absoluta ~R$ 320 por assinante). A R$ 1.290 como entrada, o público de integradores independentes simplesmente não chega.
- **Squad R$ 1.290 (R$ 258/assento):** white-label é o recurso que um integrador B2B revende ao cliente. É onde o valor percebido é maior.
- **Enterprise "a partir de":** preço de tabela cheio vira ponto de partida de negociação. O custo de suporte humano não está nas margens acima.

> [!IMPORTANT]
> Os preços são hipóteses fundamentadas, não verdades. Hoje não há dado de conversão. Lance com a escada acima, registre a conversão por degrau e revise em 60 dias. Mude o preço uma vez por trimestre, no máximo.

### 4.4 Quanto dá para ganhar (simulação por mês, antes de infra)

Mix hipotético: 40 avulsos, 12 Maker, 6 Studio, 2 Squad. Uso médio de 60% nas assinaturas e 2,5 gerações por avulso.

| Item | R$ |
|---|---|
| Receita bruta | 12.742 |
| Custo de IA | −1.936 |
| Taxas e impostos | −1.501 |
| **Contribuição** | **9.305 (73%)** |

Esse é o teto antes de infra, suporte e marketing. Para estimar o crescimento, vale mais o número de assinantes Studio do que o de avulsos: um Studio equivale a ~5,7 avulsos de margem.

**Alavancas de margem, em ordem de impacto:**

1. Fator R ≥ 28% (de 15,5% para 6% de imposto).
2. Pix no avulso e cartão limitado a 1–3x.
3. Anual à vista (menos taxa, menos churn, caixa antecipado).
4. Reduzir o custo por geração: cache de prompts, modelo menor para etapas simples (Flash para o rascunho, modelo maior só na revisão), limite de retries.
5. Validade no avulso (breakage).
6. Pacotes extras para assinantes (receita incremental com margem alta).

**Teto de preço justo:** o cliente compara com o seu tempo, não com os concorrentes. Enquanto o preço de um projeto ficar abaixo de ~5% do valor das horas economizadas, não há resistência de preço relevante. Os valores acima ficam em 2–5%.

---

## 5. Instruções para o agente programador

### 5.1 Fonte única de verdade

Crie `src/lib/pricing.ts` (compartilhado por servidor e cliente) e remova todas as cópias.

```ts
export const PRICING = {
  single_project_unlock: { price: 97,   hw: 2,  sw: 2,  exports: 1,  validityDays: 90 },
  plan_maker:            { price: 249,  pool: 15,  exports: 15,  seats: 1 },
  plan_pro:              { price: 549,  pool: 40,  exports: 40,  seats: 1 }, // Studio
  plan_agency:           { price: 1290, pool: 120, exports: 120, seats: 5, whiteLabel: true }, // Squad
  plan_enterprise:       { price: 3490, pool: 350, exports: 99999, seats: 999, whiteLabel: true },
} as const;
export const ANNUAL_MONTHS_CHARGED = 10;
export const priceFor = (type: string, cycle: 'monthly'|'annual' = 'monthly') => { /* ... */ };
```

Mantenha os `checkoutType` existentes (`plan_pro`, `plan_agency`, `plan_enterprise`) para não quebrar transações, perfis e métricas. Adicione `plan_maker`.

### 5.2 Mudanças por arquivo

| Arquivo | Mudança |
|---|---|
| `src/lib/plans.config.ts` | Derivar `price`/`generations` de `PRICING`. Novos valores de `single_project` (4 gerações: 2 HW + 2 SW). Adicionar `maker`. Atualizar a `PLAN_COMPARISON_MATRIX` e remover os aliases `starter`/`creator`/`squad`/`pro`/`agency` duplicados, mantendo apenas o mapeamento legado necessário. |
| `src/lib/monetizationRoutes.ts` | `getExpectedMinimumPrice` → `priceFor`. Substituir os blocos de L675-690 e L901-915 por uma única função `resolveOffer(type, cycle)`. Remover `\|\| 97`. Incluir `plan_maker` em `isMonthlyPlan`. |
| `monetizationRoutes.ts` L209-246 e L313-360 | Trocar a *atribuição* por **soma de saldo avulso + cota do plano**; gravar o saldo avulso em colunas próprias (`creditos_avulsos_hw/sw`) ou preservar o excedente. Não zerar `geracoes_usadas_mes` em upgrade (ver 5.4). |
| `server.ts` L776, 782, 790, 815, 946, 955, 963, 1005, 1013 | Usar `PRICING.single_project_unlock.price` nas mensagens e o novo limite (4, não 3+3) no fallback. |
| RPC `consume_generation_credit` e migrações em `supabase/migrations` | Nova migração: `pool` único por plano (`hw_used + sw_used <= limite`), colunas de validade do avulso, `tipo` `plan_maker`, `billing_cycle`. |
| `App.tsx`, `IotMonitor.tsx`, `SettingsPage.tsx`, `UpgradeModal.tsx` | Trocar todo "R$ 97", "R$ 49", "Pro Maker", "Pro/Agency/Enterprise" por valores lidos de `PLANS` (`formatBRL`). |
| `PricingCheckoutSection.tsx` | Reescrever conforme a seção 6, lendo de `PLANS`. |
| `FaqSection.tsx` | Gerar a resposta de preços a partir do config. |
| `metaPixel.ts` | Trocar o default 97 pelo preço real passado pelo chamador; enviar o `value` anual quando o ciclo for anual. |
| `public/llms.txt`, `DOCUMENTACAO_SISTEMA.md`, `index.html` (JSON-LD, se houver preço) | Atualizar manualmente ou gerar via script no build. |
| Textos "NF-e" (10 ocorrências) | Trocar por "NFS-e" e só manter a promessa de "emissão automática" se houver integração real (ex.: Focus NFe, eNotas). |
| `scripts/verify_*` | Atualizar os testes que esperam 49, 1290, 2890 e 6900 e adicionar `scripts/verify_pricing_consistency.ts` (seção 5.5). |

### 5.3 Pagamentos e Mercado Pago

1. **O servidor define o valor.** Isso já é verdade (o cliente não envia `amount`), e deve continuar assim. Gravar `valor`, `ciclo`, `tipo` e `user_id` na `transactions` **antes** de chamar o MP.
2. **Webhook:** comparar `transaction_amount` com o valor **exato** gravado (com tolerância de centavos), checar `currency_id === 'BRL'` e que `external_reference`/`metadata.user_id` batem com a transação. Manter a validação `x-signature` e a transição atômica de status.
3. **Recorrência real.** Hoje o plano expira em 30 dias e o usuário precisa comprar de novo. Opções:
   - (a) **Assinaturas do Mercado Pago (`preapproval`)** para cartão: renovação automática e webhooks `subscription_preapproval` / `authorized_payment`.
   - (b) Manter Pix manual, mas com **lembretes por e-mail e WhatsApp em D-5, D-1 e D+1** e um período de carência de 3 dias.
   - Recomendo (a) para cartão e (b) para Pix.
4. **Login obrigatório também para o avulso.** Rejeitar `anon_*` em qualquer compra, e nunca usar `DEFAULT_CUSTOMER_EMAIL` como e-mail real do comprador.
5. **Parcelamento:** avulso até 3x sem juros; acima disso, juros por conta do comprador (configurar no MP). Planos em 1x. O anual aceita até 3x.
6. **Cupons:** aplicar o desconto no servidor, gravar `valor_original` e `valor_cobrado` e impor um **piso** (por exemplo, nunca abaixo de 60% do preço de tabela). Cupom não acumula com o desconto anual.
7. **Estorno e chargeback:** o fluxo `PAYMENT_REVOKED_WEBHOOK` já existe. Garantir que revogar tire as gerações **não consumidas** daquela compra (e não zere o saldo de outras compras), e marcar o usuário para revisão manual quando houver chargeback.
8. **Idempotência:** manter `mp_payment_id` único e o `UPDATE ... WHERE status != 'approved'`. Adicionar uma chave de idempotência (`X-Idempotency-Key`) nas chamadas de criação de pagamento.

### 5.4 Mudança segura de plano (upgrade, downgrade e recompra)

| Situação | Regra |
|---|---|
| **Upgrade** (Maker→Studio etc.) | Cobrar **proporcional**: `(preço_novo − preço_atual) × dias_restantes/30`, com preço mínimo de R$ 1. O uso do ciclo é **mantido** (`usadas` não zera). O novo limite vale na hora. O ciclo de cobrança continua na data original. |
| **Downgrade** | Só vale no **próximo ciclo**. Gravar `plano_proximo` e aplicar na renovação. Nunca reembolsar nem reduzir o limite no meio do ciclo. |
| **Recompra do mesmo plano** | **Estende** `plano_expira_em` em +30 dias a partir da data atual de expiração (não a partir de hoje). Não zera o uso. |
| **Avulso comprado por assinante** | Soma ao saldo avulso, que é consumido **depois** da cota do plano. Não altera o plano. |
| **Plano comprado por quem tem avulso** | Os créditos avulsos **são preservados** (hoje são sobrescritos). |
| **Expiração sem renovação** | Volta para `free`, mas **mantém** o saldo avulso ainda válido. Hoje `plano_expira_em` leva ao reset geral (`server.ts` L755 e L896). |
| **Concorrência** | Cada mudança de plano numa transação SQL única (RPC) com `SELECT ... FOR UPDATE` no perfil. |

### 5.5 Testes de aceite (criar `scripts/verify_pricing_consistency.ts`)

- Varre `src/`, `server.ts`, `public/` e `*.md` atrás de `R$ \d+` e confere cada valor contra `PRICING`.
- Para cada `type`, o valor cobrado no Pix, no cartão e o esperado no webhook são idênticos.
- Webhook com valor menor ou maior que o gravado é rejeitado e registra `WEBHOOK_AMOUNT_MISMATCH`.
- Upgrade com proporcional correto, downgrade só no próximo ciclo, recompra estende a data e preserva o saldo avulso.
- `hw_used + sw_used` nunca passa do pool do plano, inclusive com requisições concorrentes.
- `anon_*` recebe 401 em qualquer compra.

---

## 6. Redesign da página de preços

### 6.1 Direção

Mantém a estética atual (tokens `var(--bg-0/1)`, `--line-1`, `--fg-1/2/3`, `--ok`; tipografia mono para números e `tabular-nums`; grade de bordas compartilhadas estilo Vercel/Linear; `Badge`, `Button` e `Segmented` do `src/components/ui`). A diferença está na **clareza**: o visitante entende em 5 segundos qual plano é o dele e por quê.

### 6.2 Estrutura (de cima para baixo)

1. **Cabeçalho**
   - Título: "Pague pelo projeto entregue".
   - Subtítulo: "Firmware, hardware, backend e documentação prontos para vender."
   - Toggle `Mensal | Anual — 2 meses grátis` (o anual precisa mudar o preço mostrado **e** o valor enviado ao checkout).
2. **Seletor "Quantos projetos por mês?"**
   - Slider de 1 a 40, com recomendação automática: "Para ~6 projetos/mês, o **Studio** sai R$ X mais barato que passes avulsos".
   - Mostra a economia (`passes × 97 − plano`) e destaca o card recomendado.
3. **Cards** (grade de bordas compartilhadas)
   - Passe Projeto, Maker, **Studio** (destaque: borda `--fg-1` e selo "Mais escolhido"), Squad.
   - Cada card tem: nome, uma frase de "para quem é", **preço grande**, "≈ R$ X por geração", "≈ N horas de engenharia economizadas", 4–5 itens-chave com ✓ e um botão.
   - O Enterprise vira uma **faixa horizontal** abaixo da grade, com "Falar com engenharia".
4. **Faixa de ROI**: "1 projeto = 20–40 h × R$ 120/h ≈ R$ 2.400–4.800 → Parvus: a partir de R$ 24 por geração".
5. **Comparativo completo**
   - Tabela colapsável, com cabeçalho fixo e agrupada por categoria (já existe a `PLAN_COMPARISON_MATRIX`).
   - No mobile, vira um acordeão por plano.
6. **Confiança**: Pix e cartão via Mercado Pago, NFS-e, "crédito devolvido se a geração falhar" (o reembolso atômico já existe no `server.ts`), direito de arrependimento de 7 dias para pessoa física (CDC art. 49; confirmar o enquadramento com jurídico), cancelamento em 1 clique.
7. **FAQ curto** (5 perguntas) e CTA final.

### 6.3 Wireframe (desktop ≥ 1024 px)

```
┌───────────────────────────────────────────────────────────────┐
│          Pague pelo projeto entregue                          │
│   [ Mensal | Anual · 2 meses grátis ]                         │
│   Quantos projetos por mês?  ──●────────  6   → Studio ★      │
├───────────┬───────────┬──────────────┬────────────────────────┤
│ PASSE     │ MAKER     │ STUDIO  ★    │ SQUAD                  │
│ R$ 97     │ R$ 249/mês│ R$ 549/mês   │ R$ 1.290/mês           │
│ 4 gerações│ 15 gerações│ 40 gerações │ 120 gerações · 5 seats │
│ ≈24/ger.  │ ≈16/ger.  │ ≈13/ger.     │ ≈10/ger. · white-label │
│ ✓ ✓ ✓ ✓   │ ✓ ✓ ✓ ✓   │ ✓ ✓ ✓ ✓ ✓    │ ✓ ✓ ✓ ✓ ✓              │
│ [Comprar] │ [Assinar] │ [Assinar]    │ [Assinar]              │
├───────────┴───────────┴──────────────┴────────────────────────┤
│ Enterprise · a partir de R$ 3.490/mês   [Falar com engenharia]│
├───────────────────────────────────────────────────────────────┤
│ 1 projeto ≈ 20–40 h de engenharia ≈ R$ 2.400–4.800            │
├───────────────────────────────────────────────────────────────┤
│ ▸ Comparar todos os recursos                                  │
│ Pix · Cartão · NFS-e · Crédito devolvido se falhar            │
│ FAQ                                                           │
└───────────────────────────────────────────────────────────────┘
```

### 6.4 Responsividade e acessibilidade

- **< 640 px:** os cards viram um carrossel horizontal com `snap-x snap-mandatory`, com o **Studio já centralizado**, e uma barra fixa embaixo com o plano selecionado, o preço e o botão principal. Sem tabela larga: o comparativo vira acordeão.
- **640–1023 px:** grade 2×2, com Studio e Squad em destaque.
- **≥ 1024 px:** 4 colunas, com o card central elevado (`ring-1 ring-[var(--fg-1)]`).
- Preços com `tabular-nums`; alvos de toque de pelo menos 44 px; foco visível; `aria-pressed` no toggle; contraste AA com os tokens atuais; `prefers-reduced-motion` desliga a animação do slider.
- Os valores vêm de `PLANS` e do `priceFor`, **nunca** de números soltos no JSX.

### 6.5 Esqueleto do componente

```tsx
// src/components/landing/PricingCheckoutSection.tsx (esqueleto)
const OFFERS = ['single_project', 'maker', 'studio', 'corporate'] as const;

export const PricingCheckoutSection = ({ onOpenCheckout, onSelectFree }) => {
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('monthly');
  const [projects, setProjects] = useState(6);
  const recommended = recommend(projects);           // usa PRICING
  return (
    <section id="planos" className="py-24 bg-[var(--bg-0)] border-t border-[var(--line-1)]">
      <Header cycle={cycle} onCycle={setCycle} />
      <ProjectsSlider value={projects} onChange={setProjects} recommended={recommended} />
      <div className="grid gap-px bg-[var(--line-1)] border border-[var(--line-1)] rounded-lg overflow-hidden
                      md:grid-cols-2 lg:grid-cols-4 max-sm:flex max-sm:overflow-x-auto max-sm:snap-x">
        {OFFERS.map(id => (
          <PlanCard key={id} plan={PLANS[id]} cycle={cycle} highlighted={id === recommended}
                    onSelect={() => onOpenCheckout(PLANS[id].checkoutType, PLANS[id].name, cycle)} />
        ))}
      </div>
      <EnterpriseStrip />
      <RoiStrip />
      <ComparisonTable rows={PLAN_COMPARISON_MATRIX} />
      <TrustRow /><Faq /><FinalCta />
    </section>
  );
};
```

`onOpenCheckout` precisa receber o `cycle`, e o servidor deve **recalcular** o valor a partir de `(type, cycle)`. O cliente nunca envia o preço.

---

## 7. Ordem de execução sugerida

1. `pricing.ts` único e limpeza de todos os valores soltos (seção 5.2). Sem mudar preços ainda.
2. Corrigir as brechas de dinheiro: soma de saldo, não zerar o uso, login no avulso e pool único.
3. Migração SQL, testes (5.5) e instrumentação do custo real por geração.
4. Aplicar a nova escada e a nova `PricingCheckoutSection`.
5. Recorrência (preapproval + lembretes de Pix) e NFS-e.
6. Medir a conversão por 60 dias e então ajustar.

> [!WARNING]
> Os clientes que já compraram planos nos preços antigos precisam de uma regra de migração (manter o preço até a próxima renovação, ou mapear para o plano novo mais próximo). Não troque preços de assinaturas ativas sem aviso.

## 8. Pontos para você decidir

- Aceita o **Maker (R$ 249)** como nova porta de entrada?
- Avulso com validade de **90 dias**? (Exige texto claro e revisão jurídica.)
- Empresa no Simples Nacional, em qual anexo hoje, e há pró-labore para bater o Fator R?
- O custo de R$ 4 é por geração de software e de hardware, ou só de uma delas?
