# Pendências do Fundador & Roadmap Executivo (Q4 2026 – 2027)

## 1. Ações Exclusivas do Fundador (Bloqueadores de Produção & Caixa)

Estas tarefas exigem credenciais pessoais, painéis externos ou decisão jurídica/contábil do fundador (**Pablo Nunes Pereira**) e não podem ser feitas sozinhas por agentes:

### Prioridade Crítica (Antes de Escalar Tráfego Pago)
- [ ] **P0-1 — Fechar brecha SQL `confirm_and_persist_payment`:** Rodar migração revogando `EXECUTE` de `anon` e `authenticated` nas RPCs `confirm_and_persist_payment` e `record_checkout_transaction` (ver `04-produto-e-engenharia/05-dividas-tecnicas-e-inconsistencias.md`).
- [ ] **P0-2 — Confirmar variáveis de produção (Vercel + Render):** Garantir que `NODE_ENV=production`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `MP_ACCESS_TOKEN` (produção), `MP_WEBHOOK_SECRET`, `GEMINI_API_KEY`, `AI_PROVIDER=gemini`, `CORS_ALLOWED_ORIGIN` e `DATABASE_URL` (porta `6543?pgbouncer=true`) estão ativas.
- [ ] **P0-3 — Orçamento e Alerta de Gasto no Google Cloud:** Configurar *Budget Alert* (ex: US$ 30 / US$ 75 / US$ 150) na conta da `GEMINI_API_KEY` para evitar explosão de fatura por abuso ou loop.
- [ ] **P0-4 — SMTP Próprio no Supabase Auth:** Configurar Resend/Brevo/SES em *Authentication → SMTP Settings* com domínio autenticado (`acesso@parvusintelligence.com`, SPF/DKIM/DMARC) + ativar *"Prevent use of email enumeration"* + URLs de redirect `https://parvusintelligence.com/**`.
- [ ] **P0-5 — Verificar Taxas Reais no Mercado Pago:** Conferir em *Seu negócio → Custos* as taxas exatas de Pix e Cartão e configurar **juros de parcelamento acima de 3x por conta do comprador**.
- [ ] **P0-6 — Verificar Cupons Semente em Produção:** Confirmar no banco que `VIP-LINKEDIN-LAUNCH` e `STUDIO-30DIAS-VIP` estão inativos (`is_active = false`).
- [ ] **P0-7 — Ativar MFA na conta Admin Master** (`rehitutcontato@gmail.com`) no Supabase, GitHub, Vercel, Render e Mercado Pago.

### Prioridade Alta (Jurídico, Contábil e IP — Próximos 15–30 Dias)
- [ ] **P1-1 — Formalização Tributária (CNPJ + Fator R):** Alinhar com contador o enquadramento no Simples Nacional (CNAE 6201/6202/6203 — serviço de software item 1.05 LC 116/03) estruturando pró-labore para atingir **Fator R ≥ 28%** (reduz imposto de **15,5% Anexo V** para **6% Anexo III** — ganho de +9,5 pontos de margem bruta).
- [ ] **P1-2 — Protocolar Registro de Software no INPI (Código 730):** Taxa ~R$ 185 (PF/MEI/ME/Startup) usando o Hash SHA-512 já gerado (`parvus_intelligence_inpi_source.zip`). Validade 50 anos em 181 países.
- [ ] **P1-3 — Protocolar Marca Mista "Parvus Intelligence" no INPI (Classes 42 e 09):** Taxa ~R$ 142 por classe após busca de anterioridade.
- [ ] **P1-4 — Revisão Jurídica de Termos & CDC:** Validar cláusula de arrependimento (7 dias PF), política de expiração de ciclos e troca de todas as menções de "NF-e" para **"NFS-e"**.
- [ ] **P1-5 — Emissão Real de NFS-e:** Integrar Focus NFe / eNotas / Conta Azul quando atingir > 15 assinantes/mês (ou emitir manualmente no início sem prometer "automática" na UI).

---

## 2. Roadmap Estratégico (Q4 2026 – Q4 2027)

### Horizonte 1 — Estabilização, Monetização Limpa & Tração Inicial (Dez 2026 – Fev 2027)
**Meta:** 30–50 clientes pagantes ativos · MRR R$ 4.000–R$ 8.000 · Churn mensal < 12%
1. **Segurança & Persistência 100% Banco:** Fechar P0 das RPCs, eliminar Maps em memória em produção, instrumentar `generation_log` com contagem real de tokens e custo exato em BRL.
2. **Recorrência & Retenção:** Implementar `/api/cron/reconcile` (10 min), `/api/cron/billing` (régua D-5, D-1, D0, carência 3 dias), coleta obrigatória de WhatsApp no signup e Assinatura Automática MP (`preapproval`) no cartão.
3. **Captura de Estudantes & Expansão de Receita:** Lançar **Cupom/Plano Estudante TCC (R$ 49/mês ou Passe TCC único R$ 67 com 3 gerações)** e **Pacote Top-Up de +10 gerações (R$ 149)** para assinantes que estouram o limite.
4. **UX & Colorimetria:** Concluir migração 100% do tema claro (Mineral/Paper) e garantir paridade móvel total.
5. **Tração Orgânica + Ads Validados:** 3 Reels/semana estilo *builder-to-builder* (`@neoveros`), anúncios segmentados para estudantes de engenharia/TCC e makers com Meta Pixel + CAPI.

### Horizonte 2 — Moat Técnico de Compilação Real & Canal Educacional (Mar – Jul 2027)
**Meta:** 150–300 pagantes + 3–5 contratos B2B Labs/SENAI/Universidades · MRR R$ 25.000–R$ 50.000
1. **Compilação PlatformIO Real em Sandbox Cloud (`pio run`):** Hoje a auditoria é estática/heurística + IA. Compilar o C++ de verdade em container isolado antes de entregar ao usuário eleva a promessa para **"0 erros de compilação comprovado"** — um moat brutal contra ChatGPT e Cirkit.
2. **Exportação Nativa KiCad (`.kicad_sch` / Netlist) & BOM com Links Brasileiros:** Integrar cotações/links diretos de distribuidores usados no Brasil (Mercado Livre, Baú da Eletrônica, FilipeFlop, RoboCore, Usinainfo, DigiKey/LCSC).
3. **Parvus Classroom / Labs (B2B Educacional):** Licenças semestrais para turmas de SENAI, FATECs, IFs e universidades (modelo R$ 1.200–R$ 2.500/semestre por laboratório de até 30 alunos — inspirado no Wokwi Classroom, mas em PT-BR + PIX/Boleto + Nota Fiscal).
4. **Fomento & Infra Gratuita:** Submeter projeto para **PIPE FAPESP** (via vínculo acadêmico Unicamp/USP) e programas **Google Cloud for Startups / AWS Activate / Microsoft Founders Hub** para zerar custo de API e infra na escala.

### Horizonte 3 — Do Protótipo à Placa Física & Expansão LatAm/Global (Ago – Dez 2027)
**Meta:** MRR > R$ 100.000 · Expansão EN/ES (LatAm + EUA/Europa)
1. **Ponte para PCB / Fabricação:** Geração de netlists validados e pré-layout pronto para EasyEDA / JLCPCB / PCBWay (parceria de afiliados na fabricação de PCBs = nova linha de receita).
2. **Flash Direto no Navegador (`esptool-js` via WebSerial):** Permitir gravar o firmware `.bin` compilado direto no ESP32 pelo navegador Chrome sem instalar VS Code ou PlatformIO! *(Reduz atrito de 30 minutos para 10 segundos).*
3. **Internacionalização (EN / ES) + Stripe/Paddle:** Versão em inglês posicionada como **"Full-Stack Cyber-Physical AI IDE"** ($29 / $79 / $149) competindo com Flux.ai e Cirkit Designer entregando o stack completo (Hardware + Firmware + Docker + MQTT + WebSerial).
