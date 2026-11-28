# AGENTS.md — Parvus Intelligence (`parvusautomateai`)

Este repositório contém o **código-fonte da aplicação** Parvus Intelligence.

## Cérebro de Contexto em Nuvem (`parvus-context/`)
Todo o contexto estratégico, técnico, financeiro, de precificação, custos, ICP, marketing, branding, jurídico e backlog cirúrgico de dívidas técnicas vive na pasta dedicada dentro deste repositório (`rehitutcontato/parvusautomateai`):
- **Caminho:** `./parvus-context/`

### Leitura Obrigatória para Agentes IA (Nuvem ou Local)
Antes de executar qualquer tarefa neste repositório, leia obrigatoriamente:
1. [`parvus-context/AGENTS.md`](./parvus-context/AGENTS.md)
2. [`parvus-context/CONTEXT_INDEX.json`](./parvus-context/CONTEXT_INDEX.json)
3. [`parvus-context/04-produto-e-engenharia/05-dividas-tecnicas-e-inconsistencias.md`](./parvus-context/04-produto-e-engenharia/05-dividas-tecnicas-e-inconsistencias.md)

## Separação Obrigatória: Contexto vs. Sistema (Deploy Principal)
- **Contexto e Conhecimento (`parvus-context/`):** **TUDO** que for estratégia, financeiro, playbooks, comercial, marketing, ICP, governança, notas de pesquisa e backlog de dívidas técnicas deve ser salvo **exclusivamente em `parvus-context/`**. Essa pasta é **totalmente excluída do deploy principal** (`.vercelignore` + `vercel.json` `ignoreCommand` via `scripts/vercel-ignore-build.sh`) — commits que alteram apenas `parvus-context/` ou `AGENTS.md` **não disparam deploy na Vercel**.
- **Código-Fonte e Sistema (App):** **Apenas** código da aplicação (`src/`, `api/`, `server.ts`, `public/`, `supabase/`, `vercel.json`, `package.json`) vai nas pastas do sistema e dispara deploy em produção.
- **Commits Separados:** Não misture alterações de documentação em `parvus-context/` no mesmo commit de código de produção, salvo quando estiver sincronizando uma mudança de código recém-feita.

## Regras Rápidas de Código
- **Fonte única de preços:** `src/lib/pricing.ts` e `src/lib/plans.config.ts`. Nunca hardcode preços em componentes ou rotas.
- **Design System:** Event Horizon + Apple Minimalist (`var(--bg-0..3)`, `var(--fg-1..4)`, `var(--ok/--warn/--err/--info)`, tipografia `Geist`/`Geist Mono`). Sem neon `#00ff88`/`#00d4ff` nem roxo `#9b59b6`.
- **Testes obrigatórios antes de commit:** `npm run build` e `npm test` (sempre que houver alteração em código da aplicação).
- **Auto-Commit & Push Obrigatório (Agentes em Nuvem):** Todo arquivo criado ou editado em sessões na nuvem (código ou documentação em `parvus-context/`) **deve ser sempre commitado e enviado (`git push`) automaticamente para o GitHub** ao final da tarefa, garantindo que nunca haja segredos no diff e que build/testes passem quando houver alteração de código.
- **Privacidade:** Nunca copie segredos ou conteúdos confidenciais de `parvus-context/` para código público ou bundles enviados ao navegador.
