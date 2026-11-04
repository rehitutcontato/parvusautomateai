# AUDITORIA TÉCNICA E GUIA DE IMPLEMENTAÇÃO DE DESIGN — PARVUS INTELLIGENCE
> Documento consolidado e aprovado. Sistema visual "Event Horizon" v1.0.
> Arquivo de referência para o agente executor.

Consulte o arquivo na íntegra em:
[C:\Users\55199\.gemini\antigravity\brain\a7094951-38d7-4ab9-b92c-f8f7a9240ac8\AUDITORIA_DESIGN_PARVUS.md](file:///C:/Users/55199/.gemini/antigravity/brain/a7094951-38d7-4ab9-b92c-f8f7a9240ac8/AUDITORIA_DESIGN_PARVUS.md)

---

## Sumário Executivo das Fases

1. **Fase 0: Tokens, Tipografia e CSS Base** (`src/index.css`, `index.html`, `src/lib/themeEngine.ts`)
   - Importar Geist, Geist Mono e Instrument Serif.
   - Definir escala neutra `--bg-0` até `--bg-3`, linhas e fontes no `@theme`.
   - Limpar classes fantasmas (`no-scrollbar`, `custom-scrollbar`, `font-syne`, `animate-in`).

2. **Fase 1: Componentes Primitivos e Sensoriais** (`src/lib/feedback.ts`, `src/components/ui/*`)
   - Criação de `feedback.ts` (WebAudio sintetizado e vibração tátil nativa).
   - Primitivas: `Button`, `IconButton`, `Badge`, `StatusDot`, `Card`, `Callout`, `Tabs`, `Segmented`, `Input`, `Textarea`, `Kbd`, `Stat`, `Toast`, `EmptyState`, `Spinner` (com as lâminas da logo).

3. **Fase 2: Shell do App** (`src/App.tsx`)
   - Unificação de cabeçalho estilo Vercel (`logo / workspace ▾ / projeto ▾`).
   - Remoção da barra de status com métricas falsas (`MEM/PING/GLM`).
   - Substituição do toast e nav mobile com safe-area.

4. **Fase 3: IoT Studio & Visualizador** (`src/components/iot/IotMonitor.tsx`)
   - Unificação dos headers em uma única barra limpa.
   - Composer de chat de modificação com histórico e atalho `Enter`.
   - Card de Resumo (Production Deployment style): SVG/Placa, metadados em grid `dl`, score de integridade discreto.
   - Lista de avisos de segurança legível com `<Card>` e bordas tonais.
   - Próximos passos como checklist interativo com persistência local.

5. **Fase 4: Telemetria, Gêmeo Digital e Telas de Teste** (`src/components/iot/IotTelemetryMonitor.tsx`, etc.)
   - Gráficos minimalistas e números tabulares (`tnum`).
   - Remoção de pulsos decorativos; feedback apenas em transmissão real.
   - Substituição da tela de espera por build-log progressivo.

6. **Fase 5: Modais, Autenticação e Configurações** (`src/components/modals/*`, `src/components/Auth.tsx`, `src/components/SettingsPage.tsx`)
   - Conversão de modais para bottom sheets em viewport móvel (< 640px).
   - Adição dos controles de Som e Vibração nas configurações.

7. **Fase 6: Landing Page "Event Horizon"** (`src/components/LandingPage.tsx`, `src/components/landing/*`)
   - Hero limpo e editorial ("De seis semanas para *minutos*").
   - 11 seções focadas no comprador mecatrônico.
   - Realocação de seções de investidores para rota dedicada.

8. **Fase 7: Migração Global de Cores e Validação**
   - Substituição de cores hardcoded (`#00ff88`, `#00d4ff`, `cyan-*`, etc.).
   - Auditoria final de consistência e validação do build.

---
*Instrução para a execução: chame o próximo agente utilizando `/goal` para implementar fase a fase sem interrupções.*
