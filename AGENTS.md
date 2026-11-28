# AGENTS.md — Parvus Intelligence (`parvusautomateai`)

Este repositório contém o **código-fonte da aplicação** Parvus Intelligence.

## Cérebro de Contexto Privado em Nuvem (`parvus-context`)
Todo o contexto estratégico, técnico, financeiro, de precificação, custos, ICP, marketing, branding, jurídico e backlog cirúrgico de dívidas técnicas vive no repositório privado acoplado:
- **Repositório Privado (acesso restrito a agentes IA e fundador):** `https://github.com/rehitutcontato/parvus-context.git`
- **Caminho local (submódulo):** `./parvus-context/`

### Como carregar o contexto em ambientes de nuvem
Se a pasta `./parvus-context/` estiver vazia (o submódulo usa `update = none` no `.gitmodules` para não quebrar deploys públicos/Vercel sem credenciais):
```bash
git submodule update --init --checkout parvus-context
```
Em seguida, leia obrigatoriamente:
1. [`parvus-context/AGENTS.md`](./parvus-context/AGENTS.md)
2. [`parvus-context/CONTEXT_INDEX.json`](./parvus-context/CONTEXT_INDEX.json)
3. [`parvus-context/04-produto-e-engenharia/05-dividas-tecnicas-e-inconsistencias.md`](./parvus-context/04-produto-e-engenharia/05-dividas-tecnicas-e-inconsistencias.md)

## Regras Rápidas de Código
- **Fonte única de preços:** `src/lib/pricing.ts` e `src/lib/plans.config.ts`. Nunca hardcode preços em componentes ou rotas.
- **Design System:** Event Horizon + Apple Minimalist (`var(--bg-0..3)`, `var(--fg-1..4)`, `var(--ok/--warn/--err/--info)`, tipografia `Geist`/`Geist Mono`). Sem neon `#00ff88`/`#00d4ff` nem roxo `#9b59b6`.
- **Testes obrigatórios antes de commit:** `npm run build` e `npm test`.
- **Privacidade:** Nunca copie segredos ou conteúdos confidenciais de `parvus-context/` para código público ou bundles enviados ao navegador.
