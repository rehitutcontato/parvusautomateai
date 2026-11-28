# Mapeamento Completo de Design, Layout, Componentes e UI — Parvus Intelligence

> **Sistema Visual Oficial:** **Event Horizon v1.0 + Apple Minimalist / Expo Glass**
> **Base de Verdade no Código:** `src/index.css`, `src/lib/themeEngine.ts`, `src/lib/feedback.ts`, `src/components/ui/*`, `src/components/LandingPage.tsx`, `src/App.tsx`, `src/components/iot/IotMonitor.tsx`.
> **Última auditoria:** 27/11/2026

---

## 1. Filosofia Visual & Arquitetura Estética

A Parvus Intelligence combina **dois mundos sem ruído**:
1. **Event Horizon (App / IDE de Engenharia):** Inspirado em **Vercel / Linear** — fundo preto OLED real (`#000000`), superfícies elevadas por luminosidade (`--bg-0` → `--bg-3`), bordas finas de 1px (`--line-1`), monocromático por padrão e cor **somente** para sinal semântico (`--ok`, `--warn`, `--err`, `--info`).
2. **Apple Minimalist + Expo Glass (Landing Page, Navegação e CTAs):** Tipografia San Francisco / Geist, contraste 21:1 em botões primários sólidos, cards limpos sem caixas aninhadas, *glassmorphism* cirúrgico **exclusivamente** em barras de navegação, botões flutuantes e drawers (`.expo-glass-*`) — **nunca** em caixas de texto ou blocos densos de código.

### Regras Inegociáveis para Agentes de Frontend
- **Proibido:** neon `#00ff88` / `#00d4ff`, roxo `#9b59b6` / `violet-*`, glow excessivo (`shadow-[0_0_*]`), métricas decorativas falsas, `animate-pulse` sem evento real e fonte menor que `11px`.
- **Tema Duplo Reativo:** Todo componente novo **deve** usar apenas tokens CSS (`var(--bg-0..3)`, `var(--fg-1..4)`, `var(--line-1..3)`, `var(--ok/warn/err/info)`, `var(--code-*)`, `var(--overlay)`) para funcionar perfeitamente tanto no **Dark OLED** quanto no **Mineral Light (`body.theme-mineral`)**.
- **Acessibilidade & Movimento:** `:focus-visible` obrigatório com `var(--ring)`, alvos de toque ≥ `44px` no mobile, números sempre em `tabular-nums` (`.tnum`), respeito total a `@media (prefers-reduced-motion: reduce)`.

---

## 2. Design Tokens Reais (`src/index.css` & Tailwind `@theme`)

### 2.1 Tipografia
| Família (`@theme`) | Stack Real | Onde Usar |
| :--- | :--- | :--- |
| `--font-sans` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Inter", "Geist", system-ui, sans-serif` | Títulos, corpo, labels, navegação, botões (**sentence case**; evitar `uppercase` em bloco). |
| `--font-mono` | `"SF Mono", "Geist Mono", ui-monospace, Menlo, monospace` | Pinos GPIO, código C++/SQL, preços/contadores (`.tnum`), hashes, URLs, logs de terminal. |
| `--font-serif` | `"Instrument Serif", ui-serif, Georgia, serif` | Apenas destaque editorial itálico na Landing Page (1–2 frases de impacto, ex.: citação do fundador). |

### 2.2 Superfícies, Bordas, Texto, Código e Data-Viz
| Grupo | Token | Dark OLED (`:root`) | Mineral Light (`body.theme-mineral`) | Classe Tailwind (`@theme`) |
| :--- | :--- | :---: | :---: | :--- |
| **Superfícies** | `--bg-0` / `--bg-1` / `--bg-2` / `--bg-3` | `#000000` / `#0a0a0a` / `#111111` / `#1a1a1a` | `#fafafa` / `#ffffff` / `#f5f5f5` / `#ebebeb` | `bg-bg-0` .. `bg-bg-3` |
| **Bordas** | `--line-1` / `--line-2` / `--line-3` | `#1f1f1f` / `#2e2e2e` / `#454545` | `#eaeaea` / `#d4d4d4` / `#a3a3a3` | `border-line-1` .. `3` |
| **Texto** | `--fg-1` / `--fg-2` / `--fg-3` / `--fg-4` | `#ededed` / `#a1a1a1` / `#707070` / `#4d4d4d` | `#0a0a0a` / `#525252` / `#737373` / `#a3a3a3` | `text-fg-1` .. `text-fg-4` |
| **Contraste 21:1** | `--inverse-bg` / `--inverse-fg` | `#ededed` / `#0a0a0a` | `#0a0a0a` / `#fafafa` | `.btn-parvus-primary` |
| **Sinais** | `--ok` / `--warn` / `--err` / `--info` | `#3ecf8e` / `#f5a524` / `#f2555a` / `#6e9bff` | `#14915f` / `#b26b00` / `#d1242f` / `#2f5fd0` | `text-ok`, `bg-ok-bg`, `border-ok-line` |
| **Código** | `--code-bg` / `--code-fg` / `--code-string` | `#050505` / `#d4d4d4` / `#a1c9a1` | `#f6f6f6` / `#262626` / `#2f6f3e` | `bg-code-bg`, `text-code-fg` |
| **Gráficos** | `--viz-1` .. `--viz-4` | `#ededed`, `#6e9bff`, `#3ecf8e`, `#f5a524` | `#0a0a0a`, `#2f5fd0`, `#14915f`, `#b26b00` | `var(--viz-1..4)` (máx. 4 séries) |
| **Overlay** | `--overlay` | `rgba(0,0,0,.7)` | `rgba(10,10,10,.45)` | `bg-overlay` |

### 2.3 Raios, Movimento, Expo Glass e Feedback Sensorial
- **Raios no App (`--r-sm/md/lg`):** `6px` (badges/chips), `8px` (botões/inputs/tabs), `12px` (cards/painéis no app). Na **Landing Page Apple Minimalist**, containers editoriais usam `rounded-3xl` (`24px`) e CTAs usam `rounded-full` (pills).
- **Curvas & Durações:** `--ease-out: cubic-bezier(.22,1,.36,1)`, `--ease-spring: cubic-bezier(.34,1.56,.64,1)`, `--dur-1: 90ms`, `--dur-2: 160ms`, `--dur-3: 240ms`.
- **Pressão Física (`.pressable`):** Todo clicável afunda suavemente (`scale(0.97)` em `40ms`) sem pulos artificiais para cima no hover.
- **Camada Apple Expo Glass (`src/index.css` L310–398):** `.expo-glass`, `.expo-glass-elevated`, `.expo-glass-nav`, `.expo-glass-drawer`, `.expo-glass-btn` — todas com blur (`16px–32px`) + `saturate(180%–210%)` + overrides completos para `body.theme-mineral`.
- **Motor de Temas (`src/lib/themeEngine.ts`):** Alterna `dark-oled` (padrão) e `mineral-light`, atualiza `<meta name="theme-color">`, salva em `localStorage('parvus_theme_mode')` e dispara `window.dispatchEvent(new CustomEvent('parvus_theme_changed'))` para re-pintar canvases WebGL/SVG em tempo real.
- **Motor Sensorial (`src/lib/feedback.ts`):** `feedback('tap' | 'tick' | 'toggle' | 'success' | 'warn' | 'error')` — WebAudio procedural sem arquivos externos (padrão OFF, configurável em Ajustes) + `navigator.vibrate()` háptico (padrão ON em mobile).

---

## 3. Biblioteca de Primitivas UI (`src/components/ui/`)

Todas as telas novas devem compor a partir destas **16 primitivas padronizadas** (+ shader WebGL):
- **Ações:** `Button` (`primary` 21:1, `secondary`, `ghost`, `danger`), `IconButton`, `Switch`, `Segmented`, `Tabs`.
- **Formulários:** `Input`, `Textarea`.
- **Superfícies & Estado:** `Card`, `Callout`, `Badge`, `StatusDot`, `Stat`, `Kbd`, `Toast`, `EmptyState`, `Spinner` (com lâminas da logo).
- **Especial / 3D:** `shader-metal.tsx` (motor WebGL de fitilhos líquidos metálicos + horizonte de eventos usado pelo `BlackHoleCanvas`).

---

## 4. Mapeamento Completo de Layouts e Telas

### 4.1 Landing Page (`src/components/LandingPage.tsx`) — Fluxo Vertical de 11 Seções

Container padrão: **`max-w-[1080px]`** (ou **`max-w-[1140px]`** em Preços/Criativos), padding vertical `py-24 sm:py-32`, divisores `border-t border-[var(--line-1)]/40`.

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ [FIXED HEADER h-14 · expo-glass-nav]  RvusHeader.tsx                       │
│ Logo Parvus | ESP32 3D · Como funciona · Vídeos · Preços · FAQ | ☀ Entrar  │
├────────────────────────────────────────────────────────────────────────────┤
│ 01. HERO (#proposta · min-h-[90vh]) + BlackHoleCanvas (WebGL 3D chrome)    │
│     Pill "Prototipagem Rápida ESP32" · H1 centralizado · 2 CTAs Pill       │
│     Micro-prova em linha: ESP32 & Wokwi • PlatformIO • BOM • Docker        │
├────────────────────────────────────────────────────────────────────────────┤
│ 02. DEMONSTRAÇÃO 3D (#demonstracao) · Esp32ScrollStage + Esp32ModelViewer  │
│     Placa ESP32-WROOM-32 WebGL 3D interativa (30 pinos, vista explodida,   │
│     toggle 3.3V/LED/Relé/I2C, log UART ao vivo, IntersectionObserver 60fps)│
├────────────────────────────────────────────────────────────────────────────┤
│ 03. GÊMEO DIGITAL · DigitalTwinTelemetry.tsx                               │
│     Bancada de célula de carga 500kg com injeção de falha e onda SVG       │
├────────────────────────────────────────────────────────────────────────────┤
│ 04. SAÍDA REAL (#o-que-e-entregue) · RealOutputSection.tsx                 │
│     Grid 5/7: seletor dos 5 arquivos .ZIP + viewer de código copiável      │
├────────────────────────────────────────────────────────────────────────────┤
│ 05. COMO FUNCIONA (#como-funciona) · HowItWorksSection.tsx                 │
│     Grid 3 colunas (01 Briefing → 02 Auditoria → 03 Produção) + Callout    │
├────────────────────────────────────────────────────────────────────────────┤
│ 06. CRIATIVOS EM MOVIMENTO (#criativos) · CreativeReelsSection.tsx         │
│     Grid 4 colunas (9:16) com 4 filmes de 8s + Play All + Lightbox Cinema  │
├────────────────────────────────────────────────────────────────────────────┤
│ 07. CASOS DE USO (#casos-de-uso) · UseCasesSection.tsx                     │
│     Grid 2×2: Estudantes TCC · Makers/Devs · Integradores · Labs/Studios   │
├────────────────────────────────────────────────────────────────────────────┤
│ 08. FILOSOFIA ANTI-SLOP (#arquitetura) · AntiSlopPhilosophySection.tsx     │
│     Contraste 2 cols (IA Comum vs Parvus) + Abas Embarcados / Dados*       │
├────────────────────────────────────────────────────────────────────────────┤
│ 09. PLANOS & CHECKOUT (#planos) · PricingCheckoutSection + LensDialSlider  │
│     Toggle Mensal/Anual · Slider cilíndrico 3D (1–40) · Grid 3 cards       │
│     (Starter R$97 · Pro R$297 ★ · Studio R$549) · Matriz colapsável        │
├────────────────────────────────────────────────────────────────────────────┤
│ 10. FAQ (#faq · max-w-[760px]) · FaqSection.tsx (Accordion nativo details) │
├────────────────────────────────────────────────────────────────────────────┤
│ 11. FUNDADOR (#fundador) · FounderEditorialSection.tsx                     │
│     Grid 7/5: Manifesto 1ª pessoa (Instrument Serif) + Galeria 2 fotos     │
│     + Links @neoveros, LinkedIn e WhatsApp                                 │
│     [Condicional #investidores]: MarketInvestorsSection + ProposalTerminal │
├────────────────────────────────────────────────────────────────────────────┤
│ 12. FINAL CTA + FOOTER · FinalCtaSection + RvusFooter + CookieConsentBanner│
└────────────────────────────────────────────────────────────────────────────┘
```
*\*Nota de dívida de layout:* Remover `SnakeGame.tsx` da aba "Infraestrutura de dados" em `AntiSlopPhilosophySection.tsx` (manter mini-games apenas na tela de espera do app).

---

### 4.2 App Shell Autenticado (`src/App.tsx`) — Arquitetura de Workspace

- **Topbar Unificada (estilo Vercel):** `ParvusLogo / Workspace ▾ / Projeto Ativo ▾` + indicador de cotas + atalho `Ctrl+K` (`CommandPalette.tsx`) + toggle de tema + perfil/ajustes.
- **Views Principais do SPA:**
  1. **Autenticação (`Auth.tsx`):** 4 estados (`login`, `signup`, `forgot_password`, `reset_password`) com hCaptcha e checklist de força de senha.
  2. **Seleção de Entrada (`EntrySelection.tsx`, `BriefingFlow.tsx`, `TemplatesFlow.tsx`):** Escolha entre IA Livre, Briefing 5 Etapas, Templates ou Hardware Direto/Pesquisador.
  3. **Estúdio de Hardware & IoT (`src/components/iot/IotMonitor.tsx`):** Hub principal com **11 abas técnicas**:
     - `Visão Geral` (resumo + score de auditoria + checklist de bancada)
     - `Estudo Industrial` (`IndustrialStudyViewer.tsx` — dimensionamento elétrico, SRAM/Flash, BOM protótipo vs 1k)
     - `Esquema` (`SchematicRendererSVG.tsx` — diagrama ortogonal 90°)
     - `Firmware` (código C++ + `config.h` + `platformio.ini`)
     - `Auditoria` (relatório determinístico regras A–L + reflexão `industrialThinker`)
     - `App / Backend` (`IotSoftware.tsx` — servidor Node.js + Docker + SQL)
     - `BOM` (tabela de materiais e custos BRL)
     - `Gêmeo Digital` (`DigitalTwinSimulator.tsx` — sliders ambientais + FSM ao vivo)
     - `Wokwi` (`WokwiSimulator.tsx` — `diagram.json` + abertura externa)
     - `Serial USB` (`WebSerialTerminal.tsx` — console 115.200 baud + Recharts + CSV)
     - `Telemetria Cloud` (`IotTelemetryMonitor.tsx` — pacotes ao vivo por `device_id`)
  4. **Canvas Visual de Fluxos (`src/components/flow/CanvasStudio.tsx`):** ReactFlow DAG + `NodePalette.tsx` (esquerda) + `InspectorDrawer.tsx` (gaveta direita) + `ArchitectureFlowCanvas.tsx`.
  5. **Showroom Público (`ShowroomBentoGrid.tsx`):** Bento grid responsivo com projetos curados.
  6. **Tela de Espera Interativa (`GenerationArcadeScreen.tsx`):** Split 2 colunas — esquerda **Terminal de Telemetria ao vivo**, direita **PCB Trace Router (HTML5 Canvas)** + widget minimizável `BackgroundGenerationWidget.tsx`.
  7. **Ajustes & Faturamento (`SettingsPage.tsx`):** Contador de dias até próxima fatura, barra de gerações, BYOK (sessionStorage), tema (`Dark OLED` / `Mineral Light`) e switches de Som/Vibração.
  8. **Command Center Admin (`src/components/admin/`):** `AdminDashboard.tsx` (modo Nuvem Real vs Prévia Demo), `UsersTable.tsx`, `EditUserModal.tsx`, `AdminCampaignManager.tsx`, `AdminShowroomCurator.tsx` protegidos por `AdminRouteGuard.tsx`.

---

### 4.3 Inventário de Modais & Overlays (`src/components/modals/`)

Padrão responsivo: modal centralizado no desktop (`bg-overlay`), evoluindo para **bottom-sheet** com `safe-area-inset-bottom` em mobile (`< 640px`).
- **Comercial:** `PixCheckoutModal.tsx` (QR PIX + Cartão MP), `UpgradeModal.tsx`.
- **Engenharia:** `ExecutionGuideModal.tsx`, `SqlSchemaModal.tsx`, `EnvConfigModal.tsx`, `WebhookSimulatorModal.tsx`, `ErrorRecoveryModal.tsx`, `VirtualSandboxRunner.tsx`.
- **Mídia & Institucional:** `CinematicMotionModal.tsx` (Teaser 4K 60fps Canvas), `TermsOfUseModal.tsx`, `PrivacyPolicyModal.tsx`, `CookiePolicyModal.tsx`.

---

## 5. Breakpoints, Performance Visual e Dívida de Layout

| Breakpoint | Comportamento Esperado |
| :--- | :--- |
| **Mobile (`< 640px`)** | Coluna única, menu vira `expo-glass-drawer` fullscreen, tabelas comparativas viram acordeão, modais com scroll interno seguro (`100dvh`), botões de toque ≥ `44px`. |
| **Tablet (`640px – 1023px`)** | Grids 2×2 (Use Cases, Criativos), drawers sobrepostos. |
| **Desktop (`≥ 1024px`)** | Containers `1080px–1140px`, grids de 3 colunas (Planos / Como Funciona) e 4 colunas (Criativos), ESP32 3D com inspeção lateral simultânea. |

### Controles de Performance Gráfica (WebGL / Vídeo)
- `BlackHoleCanvas.tsx` e `Esp32ModelViewer.tsx` usam `useRef` para o loop de render (zero recompilação de shader no drag) e `IntersectionObserver` pausando o loop quando fora da tela para proteger bateria/GPU mobile.
- Vídeos em `CreativeReelsSection.tsx` usam `preload="metadata"`, `poster`, `muted` e `playsInline` (reprodução sob demanda para não travar o LCP).

### Dívidas de Design & Layout Pendentes (Ligadas ao Backlog P2-01)
1. **Colorimetria do Tema Claro (`Mineral`):** Migrar ~2.000 ocorrências legadas de classes dark fixas (`bg-[#0a0a0a]`, `text-white`, `border-white/10`) em `IotMonitor.tsx`, `App.tsx`, `IotSoftware.tsx`, `UpgradeModal.tsx` e `InspectorDrawer.tsx` para os tokens `var(--*)` e `var(--code-*)`.
2. **SVG Standalone (`schematicSvgHelper.ts`):** Embutir fallback de cores hexadecimais no `esquema.svg` exportado no `.ZIP`.
3. **Limpeza de Landing:** Retirar `SnakeGame.tsx` da seção `AntiSlopPhilosophySection.tsx` e garantir que o toggle Anual em `PricingCheckoutSection.tsx` passe `billingCycle` para o `PixCheckoutModal.tsx`.
