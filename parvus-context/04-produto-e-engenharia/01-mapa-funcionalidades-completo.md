# Mapa Completo de Funcionalidades da Plataforma (Verdade Real vs. Prometido)

> Inventário auditado diretamente sobre `c:\Users\55199\projetos\parvusa` em **27/11/2026**.
> Classificação: `[100% REAL]` = funciona em produção · `[PARCIAL]` = existe com limitação/bug · `[PROMETIDO / GAP]` = anunciado no site mas ainda não implementado por completo.

---

## 1. Fluxos de Entrada e Descoberta (Onboarding)

| Funcionalidade | Arquivo Principal | Status | Como Funciona |
| :--- | :--- | :---: | :--- |
| **Landing Page "Event Horizon" + Apple Minimalist** | `src/components/LandingPage.tsx`, `src/components/landing/*` | `[100% REAL]` | Hero com shader metálico WebGL (`BlackHoleCanvas`), ESP32 3D interativo (`Esp32ModelViewer` + `Esp32ScrollStage`), Gêmeo Digital 500kg (`DigitalTwinTelemetry`), showcase `.ZIP`, 4 Reels verticais 8s (`CreativeReelsSection`), calculadora 3D de volume (`LensDialSlider`), FAQ, Founder Editorial (`@neoveros`) e rota oculta `#investidores`. |
| **Showroom Curado Público** | `src/components/ShowroomBentoGrid.tsx`, `src/lib/showroomData.ts` | `[100% REAL]` | 3 projetos públicos navegáveis sem login (Balança HX711 50kg, Reator Hidropônico pH/Temp, Gateway Leads WhatsApp) + curadoria admin via DB. |
| **Entrada 1: IA Livre (Prompt Natural)** | `src/components/entry/EntrySelection.tsx`, `src/App.tsx` | `[PARCIAL]` | Classifica o problema (Software/Hardware/Híbrido) e gera perguntas de refinamento. *Atenção:* `handleAnalyze()` hoje debita 1 crédito antes da geração (bug catalogado). |
| **Entrada 2: Briefing Guiado (5 Etapas)** | `src/components/entry/BriefingFlow.tsx` | `[100% REAL]` | Assistente estruturado (Natureza → Inputs → Processamento → Outputs → Contexto de Negócio). |
| **Entrada 3: Templates Prontos Customizáveis** | `src/components/entry/TemplatesFlow.tsx`, `src/lib/templatesData.ts` | `[100% REAL]` | Catálogo de templates rápidos de IoT e automação com variáveis customizáveis. |
| **Modo Seleção Direta de Silício (10 MCUs)** | `src/components/iot/IotMonitor.tsx`, `src/lib/siliconProfiles.ts` | `[100% REAL]` | Permite escolher manualmente entre 10 microcontroladores (ESP32, S3, C3/C6, STM32F103/F4, RP2040, Mega 2560, Nano, Uno R4, Arduino Opta). |
| **Modo Pesquisador & Auditor Autônomo** | `src/lib/industrialSizingEngine.ts` | `[100% REAL]` | Cliente descreve apenas a necessidade operacional; o motor pontua e escolhe a MCU ideal, calcula corrente (+35% headroom), SRAM/Flash e gera `ESTUDO_DIMENSIONAMENTO_INDUSTRIAL.md`. |

---

## 2. Motor de Hardware, IoT, Simulação e Exportação

| Funcionalidade | Arquivo Principal | Status | Como Funciona |
| :--- | :--- | :---: | :--- |
| **Síntese de Firmware C++ (PlatformIO/Arduino)** | `server.ts`, `iotRepairHelper.ts`, `iotAuditorHelper.ts` | `[100% REAL]` | Pipeline 2 estágios (Stage 1 JSON completo + Stage 2 C++ puro se auditoria exigir) com FreeRTOS, `millis()`, Watchdog (`esp_task_wdt`) e Active-Low relay safe boot. |
| **Auditoria Elétrica Determinística (Regras A–L)** | `src/lib/iotAuditorHelper.ts` | `[100% REAL]` | Bloqueia strapping pins ESP32 (`0,2,12,15`), bloqueia ADC2 com Wi-Fi (remapeia para ADC1 `32–39`), exige I2C em MAX30102/ADS1115, bane mocks/`random()`/`127.0.0.1` e harmoniza pinagem SSOT. |
| **Reflexão & Auto-Cura Industrial** | `src/lib/industrialThinker.ts` | `[100% REAL]` | Injeta `processSerialUsbCommands()`, calibração dinâmica de 64 amostras em sensores AC (SCT-013), sincroniza `platformio.ini` e emite `PENSAMENTO_DE_ENGENHARIA_INDUSTRIAL.md`. |
| **Esquemático Elétrico Ortogonal SVG (90°)** | `src/lib/schematicSvgHelper.ts`, `SchematicRendererSVG.tsx` | `[PARCIAL]` | Roteamento Manhattan 90° determinístico (1180×760). *Bug:* usa variáveis CSS `var(--bg-1)` que perdem cor quando o `.svg` é aberto fora do app. |
| **Gêmeo Digital Reativo (Digital Twin)** | `src/components/iot/DigitalTwinSimulator.tsx`, `simulationBus.ts` | `[100% REAL]` | `BroadcastChannel` + ticker 1Hz + ruído senoidal + avaliador FSM + áudio WebAudio, estritamente derivado do contrato da BOM (`ensureSimulationContract`). |
| **Simulador Serial via IA (`/api/ai/simulate-iot`)** | `server.ts` | `[100% REAL]` | Emula 10 ciclos de saída serial JSON coerente com o firmware gerado (`consumeCredit = false`). |
| **Integração Wokwi (`diagram.json` + `wokwi.toml`)** | `src/lib/wokwiHelper.ts`, `WokwiSimulator.tsx` | `[PARCIAL]` | Gera `diagram.json` limpo e válido (15+ peças Wokwi, sem falsos positivos). **Não roda embarcado em iframe** — copia os arquivos e abre aba externa em `wokwi.com`. |
| **Terminal USB WebSerial API** | `src/components/iot/WebSerialTerminal.tsx` | `[PARCIAL]` | Leitura/escrita USB real via W3C WebSerial API, parser JSON, gráfico Recharts, export CSV e reset DTR/RTS funcionam de verdade. **Porém**, o botão de "Gravar/Flash Firmware via USB" (`startFlashSimulation`) hoje é apenas barra simulada (`setTimeout`) — ainda falta integrar `esptool-js`. |
| **Compilador de Fluxo Visual (ReactFlow DAG)** | `src/components/flow/CanvasStudio.tsx`, `src/lib/flow/compiler.ts` | `[100% REAL]` | Grafo visual de 10 tipos de nós, layout automático em 5 camadas e compilação para Express ESM + Supabase SQL + ESP32 C++. |
| **Exportador Pacote `.ZIP` Completo IoT** | `src/lib/iotPackageExporter.ts` | `[100% REAL]` | Entrega `firmware/`, `hardware/`, `server/` (Node + Mosquitto Docker), `companion_bridge/` (Python+Node), `dashboard_web/index.html`, 3 PDFs, `MANUAL_INTERATIVO.html` e 7 launchers `.bat`/`.sh`. |
| **Exportador Pacote `.ZIP` Software/Híbrido** | `src/lib/projectExporter.ts`, `serverSanitizer.ts`, `dockerGenerator.ts` | `[100% REAL]` | Transpila ESM→CJS, injeta persistência JSON + auth PBKDF2/HMAC (com `/backup` e `/restore` autenticados), `schema.sql`, `Dockerfile` multi-stage, `docker-compose.yml`, smoke test e launchers. |
| **Experiência de Espera (Telemetria + PCB Router)** | `src/components/common/GenerationArcadeScreen.tsx` | `[100% REAL]` | Terminal de telemetria + mini-jogo Canvas de roteamento de trilha PCB durante a síntese. |

---

## 3. Conta, Monetização, Admin e Governança

| Funcionalidade | Arquivo Principal | Status | Como Funciona |
| :--- | :--- | :---: | :--- |
| **Auth + hCaptcha + Recuperação de Senha** | `src/components/Auth.tsx`, `src/App.tsx` | `[100% REAL]` | Login/Signup/Forgot/Reset com Supabase Auth, anti-enumeração, cooldown 60s e hCaptcha no formulário principal (*falta hCaptcha no signup inline do checkout*). |
| **Checkout Transparente PIX & Cartão (Mercado Pago)** | `PixCheckoutModal.tsx`, `monetizationRoutes.ts` | `[PARCIAL]` | PIX real (`X-Idempotency-Key`, QR Code, polling) + Cartão tokenizado MercadoPago.js + webhook HMAC-SHA256. **Bugs:** toggle Anual não chega ao modal; `isMonthlyPlan` incompleto no cartão. |
| **Contador de Dias até Próxima Fatura** | `SettingsPage.tsx`, RPC `get_user_billing_status` | `[100% REAL]` | Exibe dias restantes do ciclo de 30d/365d sincronizado com o banco e auto-expira planos vencidos. |
| **Lembretes de Renovação por E-mail (Cron)** | `renewalNotificationService.ts`, `vercel.json` | `[100% REAL]` | Cron diário (`12:00 UTC`) envia D-7, D-3, D-1, D0 via Resend (`RESEND_API_KEY`) com deduplicação em `notification_log`. |
| **Painel Admin Master + Cupons + Campanhas** | `src/components/admin/*` | `[PARCIAL]` | Métricas reais do DB (ou `?demo=true` de R$ 1,38M), CRUD de cupons/campanhas, curadoria do showroom e edição de usuários. *Pendência:* textos/gráficos legados ainda citam R$ 1.290/2.890 e custo R$ 0,18. |
| **Modo White-Label (Studio Lab R$ 549)** | `src/lib/pdfDocumentationHelper.ts` | `[PROMETIDO / GAP]` | Prometido no plano Studio Lab, mas `pdfDocumentationHelper.ts` ainda imprime `Parvus InTelligence Enterprise` fixo na capa e rodapés. |
| **Multi-Assentos / 3 Seats (Studio Lab R$ 549)** | — | `[PROMETIDO / GAP]` | Prometido no plano Studio Lab, mas não existe tabela `organizations`/`team_members` nem fluxo de convite. |
| **Tema Claro (Mineral / Paper)** | `src/index.css`, `src/lib/themeEngine.ts` | `[PARCIAL]` | Tokens criados, mas dívida de ~2.000 classes dark hardcoded em ~30 componentes faz áreas continuarem pretas no modo claro. |
| **BYOK (Bring Your Own Key)** | `SettingsPage.tsx`, `aiBrokerHelper.ts` | `[100% REAL]` | Usuário pode usar própria chave Gemini/NVIDIA em `sessionStorage`, 100% isolada das chaves de servidor (sem fallback gratuito para a plataforma). |
| **Consentimento LGPD + Meta Pixel** | `CookieConsentBanner.tsx`, `metaPixel.ts`, `index.html` | `[PARCIAL]` | Eventos customizados respeitam consentimento, mas o `<script>` inline em `index.html` dispara `PageView` antes do aceite de cookies. |
