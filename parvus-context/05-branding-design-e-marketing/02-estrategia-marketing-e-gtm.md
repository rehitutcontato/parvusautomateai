# Estratégia de Marketing & Go-To-Market (GTM) — Parvus Intelligence (2026–2027)

> **Princípio Central:** A Parvus tem um produto altamente visual e demonstrável (*"prompt → ESP32 3D → pinagem auditada → código C++ → Wokwi rodando"*). Marketing de hardware funciona por **PROVA VISUAL NA BANCADA (*Show, Don't Tell*)**, nunca por promessas genéricas de texto.

---

## 1. Os 5 Pilares de Aquisição (Mix de Canais)

### Pilar 1 — Conteúdo Orgânico & Founder-Led Growth (`@neoveros` — Custo R$ 0, Maior Confiança)
- **Canais:** Instagram Reels, TikTok, YouTube Shorts e LinkedIn.
- **Cadência Mínima:** 3 vídeos curtos/semana (20s–45s) + 1 post técnico/semana no LinkedIn.
- **4 Séries Editoriais de Alta Retenção:**
  1. **"ChatGPT vs. Parvus na Bancada Real":** Mostrar o ChatGPT indicando GPIO 12 ou ADC2 com Wi-Fi e travando o ESP32 real na mesa; em seguida mostrar a Parvus auditando o pino e rodando de primeira. *(Viralização técnica garantida!)*
  2. **"Salvando TCCs de Engenharia em 3 Minutos":** Pegar comentários reais de seguidores (*"faz um TCC de irrigação solar com ESP32 + LoRa"*) e gerar ao vivo na tela + rodar no Wokwi.
  3. **"Como Faturar R$ 5k–15k com IoT sendo Dev Web":** Focado no ICP #2/#3 (devs JS/Python) mostrando Docker + MQTT + WebSerial saindo prontos do `.ZIP`.
  4. **"Build in Public" (Bastidores):** Como Pablo construiu o motor determinístico, o shader WebGL ESP32 3D e os desafios reais de escalar uma deep tech no interior de SP.

### Pilar 2 — Tráfego Pago Cirúrgico (Meta Ads + TikTok Ads + Google Search)
- **Pré-requisito Obrigatório Antes de Escalar Verba:**
  1. Corrigir bugs P0 (`confirm_and_persist_payment`, toggle anual, débito duplo de créditos, consentimento LGPD no Pixel em `index.html`).
  2. Garantir rastreamento completo **Meta Pixel (`1622113782732102`) + Conversions API (CAPI server-side)** com eventos: `ViewContent` → `CompleteRegistration` → `GenerateTest` → `InitiateCheckout` (valor exato mensal/anual) → `Purchase` (`order_id` para deduplicação).
- **Estrutura de Campanhas Recomendada (Orçamento Inicial R$ 1.000–R$ 2.500/mês):**
  - **Campanha 1 — Topo/Meio (TikTok + Instagram Reels — 50% verba):** Públicos de Engenharia Elétrica/Mecatrônica/Computação, Arduino, ESP32, SENAI, Wokwi, TCC. Criativos: Reels ASMR Industrial (`PARVUS_INSTAGRAM_REEL_MASTER_1080x1920.mp4`), comparativo ChatGPT vs. Parvus e dor do TCC. Objetivo: `CompleteRegistration` / `Purchase` (Starter R$ 97 ou Cupom Estudante R$ 49).
  - **Campanha 2 — Fundo de Funil Intenção Alta (Google Search — 30% verba):** Palavras-chave exatas: *"ia para criar circuito esp32"*, *"gerador codigo esp32 wokwi"*, *"projeto tcc engenharia eletrica esp32"*, *"ia gera esquematico eletrico"*, *"prototipo iot esp32 mqtt"*.
  - **Campanha 3 — Remarketing Quente (Meta Ads — 20% verba):** Quem cadastrou, fez a 1ª geração grátis na tela e **não assinou para baixar o `.ZIP`** nos últimos 7 dias → oferta direta de destravamento + prova real do pacote `.ZIP` + link WhatsApp.

### Pilar 3 — GEO & SEO Pro Max (Domínio em ChatGPT, Perplexity, Gemini e Google)
- **Ativos Já Publicados:** `public/llms.txt`, `public/llms-full.txt`, `public/ai.txt`, `public/robots.txt`, `public/sitemap.xml`, Schema.org JSON-LD (`Organization`, `SoftwareApplication`, `FAQPage`, `HowTo`) e fallback HTML semântico em `index.html`.
- **Evolução Recomendada (2027):**
  - Criar **páginas estáticas indexáveis por caso de uso** (Programmatic SEO): `/projetos/estacao-meteorologica-esp32-wokwi`, `/projetos/balanca-hx711-esp32`, `/projetos/monitor-camara-fria-mqtt`, `/projetos/irrigacao-automatica-esp32`, cada uma com esquema, BOM, pinagem segura e botão **"Gerar versão customizada grátis"**.
  - **Ajuste de Honra/GEO:** Atualizar `llms.txt`/`index.html` trocando a alegação frágil *"1ª IA de hardware do mundo"* por *"A principal plataforma brasileira de IA para síntese ponta a ponta de Hardware ESP32, Firmware C++, Wokwi e IoT Full-Stack"*.

### Pilar 4 — Canal Acadêmico, Embaixadores & Afiliados (Alavanca de CAC Baixo)
- **Programa de Embaixadores Universitários:** 1 aluno influente por campus (UNICAMP, USP, UNESP, FATECs, IFs, SENAI) ganha **Pro Builder grátis** + **25% de comissão recorrente** nas indicações (via cupom nominal ex.: `UNICAMP20`).
- **Criadores YouTube/TikTok de Eletrônica & Programação no Brasil:** Parceria com canais de Arduino/ESP32/Maker (comissão 25–30% por venda via link/cupom — CAC 100% variável, risco zero!).
- **Sazonalidade Acadêmica (Ouro):** Planejar campanhas temáticas fortes em **Abril–Junho** (fechamento 1º semestre / bancas TCC) e **Setembro–Novembro** (fechamento 2º semestre / feiras tecnológicas / TCCs).

### Pilar 5 — PLG (Product-Led Growth) & Recuperação Ativa
- **Experiência Free → Pago Sem Atrito:**
  1. Visitante entra → cria conta (e-mail + WhatsApp + hCaptcha) → gera 1 projeto **completo** de hardware/IoT grátis na tela.
  2. Vê a pinagem auditada, o esquemático, o Gêmeo Digital e o código C++ na tela → ao clicar em **"Baixar Pacote `.ZIP` completo"** abre o paywall transparente com PIX instantâneo.
- **Recuperação de Carrinho & Assinantes:**
  - Carrinho PIX pendente > 20 min → mensagem amigável no WhatsApp do cliente (após corrigir coleta de telefone no signup!).
  - Régua de ciclo D-7 / D-3 / D-1 / D0 por e-mail (Resend já ativo no cron) + banner no app + WhatsApp Cloud API (Fase 2).

---

## 2. Calendário de Execução GTM (Próximos 90 Dias)

| Período | Foco Principal | Entregas Concretas |
| :--- | :--- | :--- |
| **Dias 1–15** | **Blindagem Pré-Tráfego** | Corrigir P0s (RPC, Toggle Anual, Débito Duplo, LGPD Pixel, coleta de WhatsApp), ativar Cupom Estudante `EDU50`, gravar custos reais em `generation_log`. |
| **Dias 16–45** | **Validação de Canais (R$ 1k–1,5k Ads)** | Publicar 12 Reels/TikToks (`@neoveros`), testar 3 criativos pagos (TCC, ChatGPT vs. Parvus, ASMR Master), medir CAC e conversão Free → Pago real. |
| **Dias 46–90** | **Escala & Canal Acadêmico** | Dobrar verba no criativo vencedor, ativar 5–10 criadores afiliados de eletrônica, lançar 10 páginas Programmatic SEO de projetos ESP32 e fechar primeiros 2 pilotos em labs/SENAI. |
