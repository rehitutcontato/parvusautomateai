# Histórico Consolidado de Conversas, Pivôs e Auditorias (Out–Nov 2026)

Este arquivo transforma todas as sessões anteriores de trabalho sobre a **Parvus Intelligence** em memória institucional estruturada. Qualquer agente em nuvem pode entender **de onde viemos, o que deu errado, o que foi corrigido e por que o sistema é como é hoje**.

---

## Linha do Tempo Evolutiva

### Fase 1 — Nascimento & Pivô para Hardware/IoT (03–14/10/2026)
- **Origem:** O projeto nasceu dentro do ecossistema **Parvus Space** (anteriormente explorando geração de landing pages/software) e pivotou integralmente para **síntese de sistemas full-stack + hardware IoT (ESP32, Arduino, Raspberry Pi)** com firmware C++, Gêmeo Digital e telemetria WebSerial USB.
- **Marca Inicial:** Estética *Liquid Glass* cyberpunk (`#00FF88` Matrix Mint + `#00D4FF` Electric Cyan + `#E5A93C` Gold).
- **Proteção Jurídica (14/10/2026):** Criado guia jurídico completo de blindagem IP (5 pilares: Registro de Software INPI via Hash SHA-512, Registro de Marca Classes 42/09, Segredo Industrial, NDA/EULA e Timestamp). Gerado pacote `parvus_intelligence_inpi_source.zip` e Hash SHA-512 oficial embarcado nos headers HTTP (`X-INPI-SHA512`).
- **Preços v1:** Free (preview 15 linhas), Passe Avulso R$ 97, Pro Maker R$ 297, Agency B2B R$ 897.

### Fase 2 — Rebranding Temporário "RVUS 4.0", Auditoria de Conversão & Recuperação de Senha (16–18/10/2026)
- **Experimento de Naming:** Tentativa de renomear visualmente para `RVUS 4.0 // by Parvus Space`. A auditoria de conversão de 18/10 detectou **confusão de marca** no tráfego frio de Instagram Ads (R$ 80 / 5 dias) e recomendou unificar sob **Parvus Intelligence**.
- **Auditoria de Conversão (18/10/2026):** Identificou 3 rupturas graves no tráfego pago:
  1. Hero abstrato com CTA que pulava direto para preços;
  2. Hardware bloqueado no plano Free (quebrando a promessa do anúncio);
  3. Zero Meta Pixel e `facebookexternalhit` bloqueado com HTTP 403 no `server.ts`.
  - **Resultado:** `facebookexternalhit` liberado, Meta Pixel (`1622113782732102`) instalado, 1 geração grátis na tela liberada.
- **Volumetria de Engenharia (18/10/2026):** Sistema já ultrapassava **51.434 linhas de código** (128 arquivos, 106 commits).
- **Recuperação de Senha (18/10/2026):** Implementado fluxo completo (`forgot_password` / `reset_password`) com proteção anti-enumeração, cooldown de 60s, sanitização de logs e 10 testes automatizados.

### Fase 3 — Expansão Industrial Multi-Silício & Red Team Security (24–30/10/2026)
- **Manual de Implementação Industrial (24/10/2026):** Motor expandido de ESP32 único para **8 famílias de silício** (`siliconProfiles.ts`: ESP32, ESP32-S3, ESP32-C3/C6, STM32F103, STM32F4, RP2040 Pico W, Arduino Mega 2560 PRO e micro-CLP Arduino Opta) + **Modo Pesquisador Autônomo** (`industrialSizingEngine.ts`) com dimensionamento elétrico (+30% headroom), perfil de SRAM/Flash e BOM unitária vs. 1k escala.
- **Experiência de Espera:** Criada tela interativa com Terminal de Telemetria + mini-jogo PCB Trace Router (`GenerationArcadeScreen.tsx`).
- **Red Team Audit (24/10/2026) & Persistência de Projetos (27–30/10/2026):** Correções de RLS, isolamento de dispositivos IoT, sanitização de código gerado e blindagem contra prompt injection.

### Fase 4 — Grande Semana de Auditorias: Design "Event Horizon", Pré-Lançamento, Precificação e Persistência (01–04/11/2026)
Esta foi a virada de maturidade mais importante do projeto:
1. **Auditoria de Design "Event Horizon" (04/11/2026):**
   - Diagnosticou que o visual anterior parecia "gerado por IA" (781 usos de `font-mono`, 601 usos de `#00ff88`, 559 `uppercase`, métricas falsas `MEM/PING` no footer).
   - Estabeleceu o sistema visual **Event Horizon** (inspirado em Vercel/Linear/Apple): monocromático OLED (`#000000` / Paper `#fafafa`), tipografia `Geist` + `Geist Mono` + `Instrument Serif`, cor apenas semântica (`--ok`, `--warn`, `--err`, `--info`) e feedback tátil/sonoro (`src/lib/feedback.ts`).
   - **Sequela (Auditoria de Colorimetria Mineral, 04/11):** A remoção prematura dos overrides `!important` deixou ~2.000 classes dark hardcoded quebrando o tema claro (dívida catalogada).
2. **Auditoria Pré-Lançamento (04/11/2026):**
   - Achou 5 falhas críticas (C1–C5: consumo não atômico, fail-open, crédito duplicado, plano sem expiração, cupons seed públicos) e 9 altas. Grande parte remediada nos dias 05–06/11.
3. **Auditoria Econômica & Precificação (04/11/2026):**
   - Expôs que a tentativa intermediária de preços altos (**R$ 49 avulso / R$ 1.290 Studio / R$ 2.890 Corporate / R$ 6.900 Enterprise**) tinha **escada invertida** (avulso R$ 8,17/ger vs. Studio R$ 51,60/ger) e comunicação de "indústria pesada/defesa" que afastava o público real.
   - Pivotou a estratégia comercial para o **público real pagante**: **Estudantes de Engenharia (TCC/SENAI/FATEC), Makers, Devs Embarcados, Integradores e Laboratórios**, definindo a **grade oficial enxuta de 3 planos pagos**:
     - **Free Trial:** R$ 0 (1 geração na tela, sem `.ZIP`)
     - **Starter:** R$ 97/mês (4 gerações/mês no galão unificado, `.ZIP` liberado, expira em 30d)
     - **Pro Builder:** R$ 297/mês (20 gerações/mês, `.ZIP` ilimitado)
     - **Studio Lab:** R$ 549/mês (40 gerações/mês, 3 assentos, White-Label)
4. **Auditoria 2 — Persistência, Recorrência & Telefone (04/11/2026):**
   - Explicou por que histórico de Pix sumia nos deploys (uso de Maps em memória como storage primário em serverless) e especificou pool único ("mesma torneira"), coleta obrigatória de WhatsApp, régua de avisos e conciliação via cron.
5. **GEO / SEO Pro Max (04/11/2026):**
   - Implementados `public/llms.txt`, `public/llms-full.txt`, `public/ai.txt`, `public/sitemap.xml`, Schema.org JSON-LD completo e HTML estático BLUF em `index.html`.
6. **Auditoria Estratégica Territorial do Fundador (04/11/2026):**
   - Mapeou a vantagem de Santa Bárbara d'Oeste (SP) próxima a UNICAMP Campinas/Limeira, USP ESALQ/São Carlos e FATEC Americana — abrindo caminho para fomento não-dilutivo (**PIPE FAPESP** de R$ 200k–1,5M) e créditos de nuvem (**Google Cloud / AWS / Microsoft Founders Hub**).

### Fase 5 — Hardening CISO, Pooling Serverless, Criativos & Apple Minimalism (05–07/11/2026)
- **Comerciais & Motion Graphics (05–07/11/2026):**
  - Roteiro cinematográfico *Protocolo Apocalipse* (estilo Transformers/IMAX 30s) produzido em `commercial/`.
  - **Instagram Reel Master 1080x1920 (32s)** + **4 Criativos Verticais de 8s** integrados diretamente na Landing Page (`CreativeReelsSection.tsx`) com áudio tátil ASMR industrial (48kHz) e narração neural.
- **Hardening CISO & GTM Security (06/11/2026):**
  - Removido `allow-same-origin` dos iframes de sandbox; autenticação adicionada nas rotas `/backup` e `/restore` dos projetos gerados; rate-limit em cupons; redação PII (CPF/cartão/telefone) em logs; hCaptcha integrado ao Supabase Auth; BYOK isolado das chaves do servidor.
- **Connection Pooling & Resiliência Serverless (07/11/2026):**
  - Criado `src/lib/dbPool.ts` (Singletons + Keep-Alive HTTP + normalização PgBouncer porta 6543) e migração `20261107000000` (timeouts defensivos de 2.5s–8s contra a "Regra dos 30 Usuários").
- **Refinamento Visual Apple Minimalist + ESP32 3D WebGL (07/11/2026):**
  - Adicionado modelo 3D WebGL interativo da placa ESP32 (`Esp32ModelViewer.tsx`) com vista explodida de pinos, giroscópio 3D, shader metálico otimizado a 60 FPS e limpeza de buzzwords da landing page.

### Fase 6 — Cloud Context Brain (`parvus-context`) (27/11/2026)
- Consolidação integral de todo o conhecimento técnico, financeiro, comercial, estratégico, jurídico e histórico em um repositório privado dedicado a agentes de IA em nuvem, com reestruturação crítica de custos reais por token, posicionamento de mercado 2026 e novas alavancas de receita.
