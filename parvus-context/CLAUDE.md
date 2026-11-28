# CLAUDE.md — Guia Rápido para Agentes IA na Nuvem

> Espelho de entrada para agentes compatíveis com `CLAUDE.md`. O protocolo completo está em [`AGENTS.md`](./AGENTS.md) e o índice estruturado está em [`CONTEXT_INDEX.json`](./CONTEXT_INDEX.json).

## Missão deste Diretório
`parvus-context/` é o **cérebro privado em nuvem** da **Parvus Intelligence** (`https://parvusintelligence.com`), versionado diretamente dentro do repositório privado `rehitutcontato/parvusautomateai` (nunca exposto no bundle de produção).

## Leitura Obrigatória Inicial
1. Leia [`AGENTS.md`](./AGENTS.md) para regras de governança, fatos inegociáveis e roteamento por domínio.
2. Leia [`CONTEXT_INDEX.json`](./CONTEXT_INDEX.json) para descobrir exatamente quais arquivos carregar sem desperdiçar janela de contexto.
3. Para qualquer mudança de código no repo principal (`parvusautomateai`), verifique antes [`04-produto-e-engenharia/05-dividas-tecnicas-e-inconsistencias.md`](./04-produto-e-engenharia/05-dividas-tecnicas-e-inconsistencias.md).

## Restrições Críticas
- **Nunca** vaze dados deste repositório privado em commits públicos, bundles JS ou prompts enviados ao navegador.
- **Nunca** altere preços fora da fonte única `src/lib/pricing.ts` sem atualizar simultaneamente `03-financeiro-custos-e-precos/02-precificacao-oficial-e-reestruturacao.md`, `public/llms.txt`, `public/llms-full.txt`, `public/ai.txt` e `index.html`.
- **Nunca** reintroduza estética neon/cyberpunk ou promessas irreais de "certificação industrial militar". Siga `05-branding-design-e-marketing/01-branding-e-design-system.md` e `01-identidade-e-estrategia/03-reestruturacao-de-mercado.md`.
