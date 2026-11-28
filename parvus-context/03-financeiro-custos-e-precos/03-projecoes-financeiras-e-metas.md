# Projeções Financeiras (12 Meses), Break-Even e Metas KPI

> **Premissas Base:** Custos reais auditados em `01-estudo-de-custos-e-unit-economics.md` (Custo IA realista = R$ 1,50/geração com 70% de uso médio; deduções Mercado Pago + Simples Nacional Anexo III c/ Fator R = 10%; custo fixo mensal escalando de R$ 550 no M1 para R$ 1.250 no M12).
> *Nota: Todos os números abaixo são `[HIPÓTESE DE MODELAGEM]` e devem ser recalibrados após 60 dias de dados reais de conversão e `generation_log`.*

---

## 1. Análise de Ponto de Equilíbrio (Break-Even Operacional)

Com custo fixo enxuto de produção em **R$ 650/mês** (Vercel Pro + Render Starter + Supabase Pro + Contabilidade básica + Domínio):
- **Apenas em Starter (R$ 97, contribuição R$ 83,10):** **8 clientes ativos** já pagam 100% da infraestrutura + contabilidade!
- **Apenas em Pro Builder (R$ 297, contribuição R$ 246,30):** **3 clientes ativos** já pagam toda a operação!
- **Apenas em Studio Lab (R$ 549, contribuição R$ 452,10):** **2 clientes ativos** já deixam a empresa no azul!

> **Takeaway Estratégico:** A Parvus Intelligence é um negócio de **break-even ultra baixo** e **altíssima alavancagem operacional**. Com menos de R$ 1.000/mês de MRR a operação se sustenta sozinha.

---

## 2. Cenários de 12 Meses (Dez 2026 – Nov 2027)

### Cenário 1 — Conservador (Orgânico + Tráfego Pequeno R$ 500–1.000/mês)
*Premissa: Crescimento constante sem viralização, foco em estabilização e SEO/GEO/Reels.*

| Marco | Estudante (R$ 49) | Starter (R$ 97) | Pro (R$ 297) | Studio (R$ 549) | **MRR Bruto** | Custos Var. (IA+MP+Imp) | Fixo + Ads | **Lucro Operacional/mês** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Mês 1** | 10 | 8 | 2 | 0 | **R$ 1.860** | -R$ 292 | -R$ 1.150 | **+R$ 418** |
| **Mês 3** | 20 | 18 | 5 | 1 | **R$ 4.760** | -R$ 750 | -R$ 1.450 | **+R$ 2.560** |
| **Mês 6** | 35 | 30 | 10 | 3 | **R$ 9.242** | -R$ 1.470 | -R$ 1.950 | **+R$ 5.822** |
| **Mês 12** | 55 | 50 | 20 | 6 | **R$ 16.779** | -R$ 2.685 | -R$ 2.850 | **+R$ 11.244** |

- **ARR no Mês 12 (Conservador):** ~**R$ 201.000 / ano** (~R$ 135k/ano de lucro operacional líquido).

---

### Cenário 2 — Base / Meta Principal (PLG + Reels `@neoveros` + Ads R$ 1,5k–4k/mês + Piloto Labs)
*Premissa: Correção dos bugs de billing/anual, lançamento Cupom Estudante, 3 Reels/semana, Meta/TikTok Ads otimizados com Pixel + CAPI e 3 laboratórios no H2.*

| Marco | Estudante (R$ 49) | Starter (R$ 97) | Pro (R$ 297) | Studio (R$ 549) | Labs/Top-Up | **MRR Bruto** | Custos Var. | Fixo + Ads | **Lucro Operacional/mês** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Mês 1** | 15 | 12 | 3 | 1 | R$ 0 | **R$ 3.339** | -R$ 530 | -R$ 1.650 | **+R$ 1.159** |
| **Mês 3** | 35 | 28 | 10 | 3 | R$ 450 | **R$ 9.498** | -R$ 1.520 | -R$ 2.650 | **+R$ 5.328** |
| **Mês 6** | 65 | 55 | 22 | 8 | R$ 1.200 | **R$ 20.646** | -R$ 3.320 | -R$ 4.200 | **+R$ 13.126** |
| **Mês 12** | 110 | 95 | 45 | 18 | R$ 3.500 | **R$ 41.352** | -R$ 6.680 | -R$ 6.500 | **+R$ 28.172** |

- **ARR no Mês 12 (Base):** ~**R$ 496.000 / ano** (~R$ 338k/ano de lucro operacional).

---

### Cenário 3 — Otimista (Viralização Acadêmica + Compilador Cloud + Flash USB + Escala B2B)
*Premissa: WebSerial Flasher + `pio run` real viram referência nacional, afiliados YouTube/TikTok de eletrônica escalam aquisição e 10 laboratórios SENAI/Universidades assinam.*

| Marco | Pagantes Ativos | **MRR Bruto** | Margem Contrib. (~82%) | Fixo + Ads + Afiliados | **Lucro Operacional/mês** |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Mês 6** | ~280 | **R$ 42.000** | R$ 34.440 | -R$ 11.500 | **+R$ 22.940** |
| **Mês 12** | ~650 | **R$ 105.000** | R$ 86.100 | -R$ 28.000 | **+R$ 58.100** |

- **ARR no Mês 12 (Otimista):** **R$ 1,26 Milhão / ano**.

---

## 3. Painel de KPIs SaaS Obrigatórios (Metas de Saúde)

| Métrica | Meta Alvo (2026–2027) | Alerta Vermelho (Agir Imediatamente) |
| :--- | :---: | :---: |
| **Conversão Visitante → Cadastro Free** | `8% – 15%` | `< 4%` (problema na headline/velocidade mobile/promessa do anúncio) |
| **Ativação (Cadastro → 1ª Geração Free)** | `> 65%` | `< 40%` (fricção no onboarding ou bug de geração) |
| **Conversão Free → Pago (7 dias)** | `6% – 12%` | `< 3%` (output não gerou efeito "uau" ou preço travando) |
| **CAC Pago (Estudante / Starter)** | `R$ 15 – R$ 35` | `> R$ 55` (otimizar criativos e eventos CAPI) |
| **CAC Pago (Pro / Studio)** | `R$ 80 – R$ 180` | `> R$ 280` |
| **Payback do CAC** | `< 1 mês` (Starter) / `< 1,5 mês` (Pro) | `> 3 meses` |
| **LTV / CAC** | `> 4x` | `< 2,5x` |
| **Churn Mensal (Pro / Studio)** | `< 8% / mês` | `> 15% / mês` (melhorar recorrência automática cartão + régua Pix) |
| **Custo Médio IA por Geração (Real)** | `< R$ 1,80` | `> R$ 3,50` (checar fallback Pro / loops de retry / prompt caching) |
| **Margem de Contribuição Bruta** | `> 75%` | `< 60%` |

---

## 4. As 6 Maiores Alavancas de Margem (Em Ordem de Impacto Real)

1. **Fator R ≥ 28% no Simples Nacional:** Ganho imediato de **+9,5% de margem líquida** sobre 100% da receita (15,5% → 6%).
2. **Créditos Cloud Startups (Google Cloud / AWS / Microsoft):** Reduz custo de API LLM e servidor a **R$ 0** por 12–24 meses.
3. **Corrigir Toggle Anual (10 meses = 12 meses):** Traz caixa antecipado (10x no dia 1), reduz churn pela metade e diminui custo transacional.
4. **Context Caching + Roteamento de Modelos:** Usar Context Caching do Gemini (90% off no input repetido dos system prompts) + Flash-Lite para classificação/perguntas simples e Flash apenas para síntese completa.
5. **Priorizar PIX no Checkout Transparente:** 0,99% vs 4,98% no cartão (ganho de +4% de margem por venda).
6. **Mix para Pro Builder (R$ 297) e Studio Lab (R$ 549):** 1 assinante Studio Lab entrega a mesma margem absoluta de **~5,4 assinantes Starter**.
