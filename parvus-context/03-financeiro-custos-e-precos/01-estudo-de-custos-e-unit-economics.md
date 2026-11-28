# Estudo Profundo de Custos e Unit Economics — Parvus Intelligence (Nov/2026)

> **Metodologia:** Este estudo combina (1) auditoria direta do pipeline real de IA em `server.ts`, `src/lib/aiBrokerHelper.ts` e `src/App.tsx`; (2) preços reais de mercado de **Novembro de 2026** (Google Gemini Paid Tier, Vercel Pro, Supabase Pro, Render, Mercado Pago Checkout Transparente); e (3) enquadramento tributário brasileiro (Simples Nacional LC 116/03).
> **Câmbio de referência usado nas conversões:** `US$ 1,00 = R$ 5,80` *(ajustar trimestralmente)*.

---

## 1. Custo Real de Inferência de IA por Geração (Token-by-Token)

### 1.1 O Que Existe Hoje no Código (`aiBrokerHelper.ts` & `server.ts`)
- **Motor Primário:** `gemini-3.8-flash` (teto configurado `GEMINI_MAX_OUTPUT_TOKENS = 65.536`, `thinkingLevel: 'low'`).
- **Cadeia de Fallback:** `gemini-3.6-flash` → `gemini-3.1-pro-preview` → `gemini-3.5-flash-lite` → `gemini-2.5-flash` → NVIDIA NIM (`meta/llama-3.3-70b-instruct`).
- **Teto de Entrada:** `MAX_PROMPT_CHARS = 50.000` (~12.500 tokens de entrada no máximo).
- **Observação Crítica:** A tabela `generation_log` já existe no banco (`20261105000000`), mas **o backend ainda não grava tokens nem custo real nela**. Enquanto isso, o painel admin usa dois números conflitantes hardcoded: `R$ 4,00` nos KPIs e `R$ 0,18` no gráfico de barras!

### 1.2 Referência Oficial de Preço de API (Google Gemini Paid Tier — Ref. 2.5 Flash / Família Flash 2026)
| Item | Preço USD (por 1M tokens) | Preço BRL (US$ 1 = R$ 5,80) |
| :--- | :---: | :---: |
| **Input (Texto)** | US$ 0,30 | R$ 1,74 |
| **Input em Cache (Context Caching)** | US$ 0,03 (90% off) | R$ 0,17 |
| **Output (incluindo thinking tokens)** | US$ 2,50 | R$ 14,50 |
| **Fallback Pro (`gemini-3.1-pro-preview` est.)** | ~US$ 1,25 in / US$ 10,00 out | ~R$ 7,25 in / R$ 58,00 out |

### 1.3 Cálculo Real por Tipo de Geração Entregue

| Cenário de Geração | Chamadas LLM | Tokens Input (est.) | Tokens Output + Thinking (est.) | Custo USD | **Custo Real BRL** |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Hardware Padrão (Stage 1 passa na auditoria)** | 1 | 12.000 | 18.000 | $0,049 | **R$ 0,28** |
| **Hardware Complexo (Stage 1 + Stage 2 C++ Healing)** | 2 | 25.000 | 42.000 | $0,113 | **R$ 0,65** |
| **Software / Híbrido (Analyze + Front + Back + IoT — 4 chamadas)** | 4 | 45.000 | 65.000 | $0,176 | **R$ 1,02** |
| **Hardware com Retries + Output perto do teto (65k)** | 3 | 40.000 | 110.000 | $0,287 | **R$ 1,66** |
| **Cenário Estresse Extremo (Fallback para modelo Pro + Retries)** | 2–3 | 35.000 | 65.000 | $0,694 | **R$ 4,02** |

### 1.4 Conclusão Chave sobre Custo de IA
1. **A premissa antiga de R$ 4,00/geração é um excelente "teto de segurança (estresse)"**, mas na operação normal com **Gemini Flash** o custo médio real por projeto entregue fica entre **R$ 0,65 e R$ 1,50** (podendo cair abaixo de **R$ 0,50** usando Context Caching nos system prompts gigantes!).
2. **Atenção ao vazamento atual de custo:**
   - Um projeto Software/Híbrido faz **3 a 4 chamadas LLM** sequenciais.
   - Sem **orçamento e alerta no Google Cloud** e sem **gravar `generation_log`**, um fallback acidental para `gemini-3.1-pro-preview` pode multiplicar o custo por **4x–6x** silenciosamente.
   - **Recomendação Financeira:** Trabalhe nos modelos financeiros com **Custo Base Realista = R$ 1,50/geração** (Flash + healing médio) e **Cenário Conservador/Estresse = R$ 4,00/geração** (para garantir que nenhum plano dê prejuízo mesmo sob retries ou fallback Pro).

---

## 2. Custos Fixos Mensais de Infraestrutura & Operação (2026)

### Fase A — Operação Enxuta Atual (0 a 100 usuários pagantes)
| Item | Plano / Provedor | USD / mês | **BRL / mês** | Observação |
| :--- | :--- | :---: | :---: | :--- |
| **Frontend + Edge** | Vercel Hobby / Pro | $0 – $20 | R$ 0 – R$ 116 | Comercialmente, Vercel exige **Pro ($20/mês)** para SaaS com fins lucrativos. |
| **Backend API (`server.ts`)** | Render Starter (0.5 vCPU / 512MB) | $7 *(ou $32 c/ Pro Workspace)* | R$ 41 – R$ 186 | Necessário para evitar o teto de 60s da Vercel em gerações longas de hardware. |
| **Banco de Dados + Auth** | Supabase Free → **Pro** | $0 → $25 | R$ 0 → R$ 145 | **Pro ($25/mês)** obrigatório em produção (sem pausa, backups diários, 100k MAU, pooler). |
| **E-mail Transacional** | Resend Free (3k/mês) | $0 | R$ 0 | Suficiente até ~300 clientes ativos; depois Pro ($20/mês). |
| **Domínio & DNS** | `.com` (`parvusintelligence.com`) | ~$1,50/mês | ~R$ 9 | Cloudflare DNS grátis. |
| **Contabilidade Online (ME/SLU)** | Contabilizei / Agilize | — | R$ 200 – R$ 350 | Obrigatório ao formalizar CNPJ + Fator R + NFS-e. |
| **TOTAL FIXO — Mínimo Produção Sério** | Vercel Pro + Render Starter + Supabase Pro + Contab. | **$53,50** | **~R$ 510 – R$ 710 / mês** | **Break-even operacional muito baixo (~7–10 clientes Starter ou 2–3 Pro!).** |

### Fase B — Operação Escala (200 a 1.500 pagantes + Compilador PlatformIO Cloud)
| Item | Provedor / Tier | USD / mês | **BRL / mês** |
| :--- | :--- | :---: | :---: |
| Vercel Pro + Bandwidth | Vercel Pro | $20 | R$ 116 |
| Render Standard + Worker `pio run` (ou Hetzner CX33) | Render Standard ($25+$25) ou Hetzner (€10) | $35 – $50 | R$ 203 – R$ 290 |
| Supabase Pro + Compute Small + PITR | Supabase | $35 – $50 | R$ 203 – R$ 290 |
| Resend Pro + WhatsApp Cloud API (Meta utilidade) | Resend + Meta | $25 – $40 | R$ 145 – R$ 232 |
| Emissor Automático NFS-e (Focus NFe / eNotas) | Brasil | — | R$ 90 – R$ 150 |
| Contabilidade + Ferramentas | Brasil | — | R$ 350 – R$ 500 |
| **TOTAL FIXO — Fase Escala** | | **~$135–$160** | **~R$ 1.100 – R$ 1.580 / mês** |

> [!TIP]
> **Alavanca de Créditos Cloud:** A aprovação no **Google Cloud for Startups** (US$ 2k–US$ 200k) ou **Microsoft Founders Hub** (US$ 1k–US$ 150k) zera o custo de API LLM e servidor durante todo o Ano 1.

---

## 3. Custos Variáveis de Transação e Impostos (Brasil — 2026)

### 3.1 Taxas do Gateway — Mercado Pago Checkout Transparente
*(Confirmar tarifas vigentes da conta em Mercado Pago → Seu negócio → Custos)*

| Meio de Pagamento | Taxa Padrão | Liberação | Regra Recomendada na Parvus |
| :--- | :---: | :---: | :--- |
| **PIX** | **0,99%** | Na hora | **Meio padrão destacado** (economia de ~4 pontos percentuais sobre cartão!). |
| **Cartão à vista (1x)** | **4,98%** (na hora) · **4,48%** (14d) · **3,98%** (30d) | 0 / 14 / 30 dias | Configurar recebimento em 14d ou 30d se houver folga de caixa (economiza 1%). |
| **Cartão parcelado (2x–12x)** | 4,98% + acréscimo progressivo (chega a **14%–18%** em 12x se lojista absorve) | Conforme plano | **Mensal: apenas 1x.** **Anual: até 3x sem juros** (acima de 3x, **juros por conta do comprador**). |
| **Provisão de Chargeback** | **~1,0%** sobre receita no cartão | Reserva | Obrigatório contabilizar em produto digital. |

### 3.2 Carga Tributária — Simples Nacional (Serviço de Software — Item 1.05 LC 116/03)
- **Documento Fiscal:** **NFS-e** (Nota Fiscal de Serviço Eletrônica), **nunca NF-e** (que é de mercadoria física).
- **CNAE típico:** `6201-5/01`, `6202-3/00`, `6203-1/00` ou `6311-9/00`.
- **A Alavanca Tributária de Ouro (Fator R):**
  - Sem Fator R → **Anexo V** inicia em **15,5%** sobre o faturamento bruto!
  - Com **Fator R ≥ 28%** (folha salarial + pró-labore do sócio ÷ receita bruta dos últimos 12 meses ≥ 28%) → migra para o **Anexo III**, iniciando em **6,0%** (faixa até R$ 180k/ano; faixa seguinte efetiva ~8%–11,2%).
  - **Ganho Líquido Direto:** **+9,5 pontos percentuais de margem** em cima de TODA a receita da empresa (vale mais do que quase qualquer otimização de código!).
- **Premissa Conservadora de Planejamento:** **Imposto efetivo = 7,5% (Anexo III)** no cenário otimizado e **15,5% (Anexo V)** no cenário de estresse sem Fator R.

---

## 4. Unit Economics por Plano (Grade Vigente + Ofertas Recomendadas)

**Premissas de Dedução Variável:**
- Mix de pagamento esperado: **65% PIX (0,99%) + 35% Cartão 1x (4,48% + 1% risco)** ⇒ Taxa média ponderada **f = 2,56%**.
- Imposto (Anexo III c/ Fator R): **t = 7,5%**.
- **Deduções totais sobre receita bruta (f + t) ≈ 10,0%**.
- **Breakage (uso médio real em SaaS por cota):** **70%** das cotas mensais contratadas (calculamos abaixo também o **pior caso: 100% de uso**).

### Tabela A — Cenário Realista de Custo IA (**R$ 1,50 / geração no Gemini Flash**)

| Plano | Preço (R$) | Cotas | R$/Ger. | Deduções (10%) | Custo IA (70% uso) | **Margem Real (70% uso)** | Custo IA (100% uso) | **Margem Pior Caso (100%)** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Free Trial** | R$ 0 | 1 | — | R$ 0,00 | R$ 1,50 | *CAC R$ 1,50* | R$ 1,50 | *CAC R$ 1,50* |
| *(Rec.)* **Estudante / EDU50** | **R$ 49** | 3 | R$ 16,33 | R$ 4,90 | R$ 3,15 | **R$ 40,95 (83,6%)** | R$ 4,50 | **R$ 39,60 (80,8%)** |
| **1. Starter (Vigente)** | **R$ 97** | 4 | R$ 24,25 | R$ 9,70 | R$ 4,20 | **R$ 83,10 (85,7%)** | R$ 6,00 | **R$ 81,30 (83,8%)** |
| **2. Pro Builder (Vigente)** | **R$ 297** | 20 | R$ 14,85 | R$ 29,70 | R$ 21,00 | **R$ 246,30 (82,9%)** | R$ 30,00 | **R$ 237,30 (79,9%)** |
| **3. Studio Lab (Vigente)** | **R$ 549** | 40 | R$ 13,72 | R$ 54,90 | R$ 42,00 | **R$ 452,10 (82,4%)** | R$ 60,00 | **R$ 434,10 (79,1%)** |
| *(Rec.)* **Top-Up Extra** | **R$ 149** | 10 | R$ 14,90 | R$ 14,90 | R$ 12,00 *(80%)* | **R$ 122,10 (81,9%)** | R$ 15,00 | **R$ 119,10 (79,9%)** |

### Tabela B — Cenário de Estresse Extremo (**R$ 4,00 / geração + Uso 100% + Sem Fator R 15,5%**)

| Plano | Preço (R$) | Cotas | Deduções (18% estresse) | Custo IA (R$ 4 × 100%) | **Contribuição Mínima** | **Margem Sob Estresse** | Veredito |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| *(Rec.)* **Estudante / EDU50** | R$ 49 | 3 | R$ 8,82 | R$ 12,00 | **R$ 28,18** | **57,5%** | Saudável |
| **1. Starter** | R$ 97 | 4 | R$ 17,46 | R$ 16,00 | **R$ 63,54** | **65,5%** | Excelente |
| **2. Pro Builder** | R$ 297 | 20 | R$ 53,46 | R$ 80,00 | **R$ 163,54** | **55,1%** | Saudável |
| **3. Studio Lab** | R$ 549 | 40 | R$ 98,82 | R$ 160,00 | **R$ 290,18** | **52,9%** | Saudável |

> [!IMPORTANT]
> **Veredito Econômico:** Mesmo no **pior cenário concebível** (100% de consumo de cotas + custo de IA 2,7x acima do real + imposto máximo do Anexo V de 15,5%), **TODOS os planos mantêm margem de contribuição acima de 52%**, e no cenário realista com Gemini Flash + Fator R a margem bruta operacional fica entre **80% e 86%** — padrão SaaS classe mundial!
