# Branding, Identidade Visual & Design System "Event Horizon" — Parvus Intelligence

---

## 1. Evolução e Posicionamento Oficial da Marca

- **Nome Oficial Único:** **Parvus Intelligence** *(unificado; encerrar resíduos de "RVUS 4.0" na comunicação com clientes finais)*.
- **Ecossistema Controlador:** **Parvus Space** (`parvuspace.com`).
- **Tagline Oficial Recomendada (Reestruturada 2026):**
  - *Curta:* **"Do prompt à bancada em minutos."** / **"O futuro da prototipagem de hardware."**
  - *Funcional (Hero):* **"Seu projeto pronto em minutos. Construído sem queimar a bancada."**
- **Conceito Visual — "Event Horizon" + Minimalismo Apple/Vercel/Linear:**
  - A marca evoluiu da fase inicial cyberpunk neon (`#00FF88` + `#00D4FF` + roxo) para **luxo técnico monocromático de altíssima contenção**.
  - A logo é uma singularidade negra com duas lâminas orbitais em preto e branco puro.
  - **Assinaturas Visuais:** Shader WebGL metálico líquido no Hero (`BlackHoleCanvas.tsx`), modelo **ESP32 3D WebGL interativo** (`Esp32ModelViewer.tsx`), botões de contraste 21:1, tipografia limpa e superfícies em camadas de luminosidade.

---

## 2. Os 5 Princípios Obrigatórios de Design (Para Qualquer Agente de UI)

1. **Monocromático por padrão; cor só quando carrega significado.** Preto/branco é a marca. Verde (`--ok`) = aprovado/ativo. Âmbar (`--warn`) = atenção. Vermelho (`--err`) = erro/bloqueio. Azul (`--info`) = informação/link técnico. **Zero cor decorativa. Roxo (`#9b59b6`) e neon (`#00ff88`, `#00d4ff`) são proibidos.**
2. **Um grito por tela.** Apenas **1 botão primário sólido** (`--inverse-bg`) por viewport.
3. **Mono é para dado, nunca para voz.** Use `Geist Mono` com `tabular-nums` apenas para GPIO, hash, tensão, preço, código, comando e caminho de arquivo. Títulos e labels em `Geist` sans, **sentence case** (evitar `uppercase` exagerado).
4. **Movimento tem causa.** Anime apenas transições reais de estado. Nada de `animate-pulse` decorativo fingindo que o sistema está "vivo".
5. **Toda ação responde.** Feedback físico (`.pressable:active { transform: scale(.97) }`), sonoro opcional (WebAudio sintetizado em `src/lib/feedback.ts`) e háptico mobile (`navigator.vibrate`) em < 16 ms.

---

## 3. Tokens Oficiais de Cor e Tipografia (`src/index.css`)

### Tipografia
- **UI & Títulos:** `Geist` (`400 / 500 / 600`, tracking `-0.02em` a `-0.035em`).
- **Dados, Pinagem & Código:** `Geist Mono` (`400 / 500`, sempre com `font-variant-numeric: tabular-nums`).
- **Destaque Editorial (somente Landing Page, 1–2 usos):** `Instrument Serif` itálico (`400`).
- **Escala mínima legível:** nunca usar fonte menor que `11px` (`--text-2xs: 11px`).

### Escala de Cores (Dark OLED Padrão vs. Tema Claro "Mineral / Paper")

| Token | Dark OLED (`:root`) | Tema Claro (`body.theme-mineral`) | Uso |
| :--- | :---: | :---: | :--- |
| `--bg-0` | `#000000` | `#fafafa` | Fundo principal (o vazio / papel) |
| `--bg-1` | `#0a0a0a` | `#ffffff` | Superfície de cards e painéis |
| `--bg-2` | `#111111` | `#f5f5f5` | Hover de card / elevado / cabeçalho tabela |
| `--bg-3` | `#1a1a1a` | `#ebebeb` | Estado pressionado / tab ativa |
| `--line-1` | `#1f1f1f` | `#eaeaea` | Borda padrão (1px, sem glow) |
| `--line-2` | `#2e2e2e` | `#d4d4d4` | Borda hover / divisor forte |
| `--fg-1` | `#ededed` | `#0a0a0a` | Texto principal |
| `--fg-2` | `#a1a1a1` | `#525252` | Texto secundário |
| `--fg-3` | `#707070` | `#737373` | Labels e metadados |
| `--inverse-bg` / `fg` | `#ededed` / `#0a0a0a` | `#0a0a0a` / `#fafafa` | Botão primário sólido |
| `--ok` | `#3ecf8e` | `#14915f` | Passou / online / economia |
| `--warn` | `#f5a524` | `#b26b00` | Atenção / cota acabando |
| `--err` | `#f2555a` | `#d1242f` | Erro / conflito elétrico / bloqueio |
| `--info` | `#6e9bff` | `#2f5fd0` | Informação / link técnico |

*Observação de Dívida (P2-01):* O tema claro precisa concluir a migração dos ~2.000 classes dark hardcoded restantes em `IotMonitor.tsx`, `App.tsx`, `IotSoftware.tsx` e modais (ver `04-produto-e-engenharia/05-dividas-tecnicas-e-inconsistencias.md`).

---

## 4. Tom de Voz da Marca (Voice & Tone)

- **Arquétipo:** O Engenheiro-Criador Direto (*Builder-to-Builder*). Confiante, técnico, acessível, zero enrolação.
- **Como falamos:**
  - Específico e concreto: *"Protege GPIO 0, 2, 12 e 15 contra travamento no boot e isola sensores analógicos no ADC1 (GPIO 32–39)."*
  - Honesto sobre limites: *"Valide no Wokwi antes de soldar; exporte código C++ aberto para PlatformIO."*
- **Como NÃO falamos:**
  - Proibido superlativo vazio (*"revolucionário ecossistema disruptivo quântico de nível militar com churn zero"*).
  - Proibido métricas falsas na interface (*"MEM 1.4/4.0GB | PING 38ms | GLM-5.1 READY"* — já banidas!).
