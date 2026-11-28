# Protocolo de Trabalho em Nuvem & Acesso Restrito para Agentes IA

Este documento explica como o repositório **`parvus-context`** é acoplado ao código-fonte principal (`parvusautomateai`) e como conceder acesso privado **exclusivamente para agentes de IA em nuvem** e para o fundador.

---

## 1. Arquitetura Atual (Diretório Dedicado no Repositório Privado `parvusautomateai`)

```text
GitHub (rehitutcontato/parvusautomateai) [PRIVADO]
├── AGENTS.md                 (Entrada imediata de agentes IA -> aponta para parvus-context/)
├── parvus-context/           (Cérebro estratégico, financeiro, técnico e comercial em .md)
│   ├── README.md
│   ├── AGENTS.md
│   ├── CLAUDE.md
│   ├── CONTEXT_INDEX.json
│   └── 00..05/
├── src/                      (Frontend SPA React 19 — Vite empacota APENAS src/ + public/)
└── server.ts                 (Backend Express/API — NUNCA serve parvus-context/)
```

> **Nota de Segurança:** A pasta `parvus-context/` fica na raiz do repositório privado apenas para leitura de agentes IA e do fundador. O build Vite (`vite.config.ts`) empacota exclusivamente `index.html`, `src/` e `public/` — nenhum arquivo de `parvus-context/` é copiado para `dist/` ou servido em produção. *(Caso o repositório de código seja aberto no futuro para terceiros, basta extrair `parvus-context/` para um repositório separado privado com Fine-Grained PAT).*

### Por que essa arquitetura funciona para trabalho em nuvem?
1. **Isolamento de Confidencialidade:** Mesmo que o repositório de código seja compartilhado com um freelancer de frontend ou designer, o conteúdo de `parvus-context` (margens, unit economics, dívidas de segurança, estratégia comercial, roteiros e dados do fundador) **permanece invisível** sem permissão explícita no repo privado `rehitutcontato/parvus-context`.
2. **Acesso Nativo por Agentes Cloud:** Agentes de nuvem (Antigravity Cloud, Claude Code Web, OpenAI Codex, GitHub Copilot Workspace, Devin, Cursor Background Agents) conseguem clonar `parvus-context` diretamente ou inicializar o submódulo via `git submodule update --init --recursive`.
3. **Baixo Custo de Tokens (Progressive Disclosure):** Em vez de despejar 200 páginas num único prompt, o agente lê primeiro `AGENTS.md` + `CONTEXT_INDEX.json` (~3k tokens) e carrega apenas os 2 ou 3 arquivos `.md` do domínio da tarefa.
4. **Histórico Versionado de Decisões:** Toda alteração de preço, ICP, arquitetura ou estratégia vira um commit rastreável no Git — eliminando a "amnésia entre conversas".

---

## 2. Como Configurar Acesso Exclusivo para Agentes IA no GitHub

Para manter o princípio de **menor privilégio** (nenhum humano extra, apenas o dono da conta e os agentes autorizados):

### Passo 1 — Criar o Repositório Privado no GitHub
- Nome: `parvus-context`
- Owner: `rehitutcontato`
- Visibilidade: **Private** (obrigatório)
- **Zero colaboradores humanos** adicionados em *Settings → Collaborators*.

### Passo 2 — Gerar Token Restrito para Agentes IA (Fine-Grained PAT)
No GitHub: *Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token*:
- **Token name:** `parvus-context-ai-agents`
- **Expiration:** 90 dias (rotação trimestral recomendada)
- **Repository access:** *Only select repositories* → marque **apenas** `rehitutcontato/parvus-context` (e opcionalmente `parvusautomateai` se o agente também for commitar código).
- **Permissions:**
  - `Contents`: **Read and write** (ou **Read-only** para agentes consultivos/marketing).
  - `Metadata`: **Read-only** (obrigatório).
  - Todas as demais permissões: **No access**.

### Passo 3 — Alternativa para CI/Automação: Deploy Key (SSH)
Em `rehitutcontato/parvus-context` → *Settings → Deploy keys*:
- Crie um par de chaves SSH exclusivo (`ed25519`) dedicado ao ambiente de nuvem.
- Marque *"Allow write access"* somente para agentes que tenham autorização de atualizar a base de conhecimento.

### Passo 4 — Comandos de Operação no Dia a Dia
```bash
# Clonar o projeto principal já trazendo o cérebro privado (para agentes autorizados)
git clone --recurse-submodules https://github.com/rehitutcontato/parvusautomateai.git

# Atualizar o cérebro em nuvem a partir da máquina local
cd parvus-context
git add .
git commit -m "docs(context): atualizar estudo de custos e roadmap"
git push origin main

# Atualizar o ponteiro do submódulo no repositório principal
cd ..
git add parvus-context
git commit -m "chore(context): atualizar ponteiro parvus-context"
git push origin main
```

---

## 3. Regras de Higiene e Governança do Cérebro em Nuvem

| Regra | Detalhe |
| :--- | :--- |
| **Proibição de Segredos** | Nunca gravar chaves `AIzaSy...`, `nvapi-...`, `APP_USR-...`, `service_role`, senhas ou CPF em nenhum `.md`. |
| **Separação Fato vs. Hipótese** | Sempre etiquetar afirmações como `[CÓDIGO]`, `[MERCADO 2026]` ou `[HIPÓTESE A VALIDAR]`. |
| **Atualização Contínua** | Ao concluir qualquer grande tarefa ou decisão em chat, o agente deve atualizar o `.md` correspondente e commitar em `parvus-context`. |
| **Convenção de Commits** | `docs(pricing): ...`, `docs(arch): ...`, `docs(gtm): ...`, `docs(debt): ...`, `chore(index): ...`. |
| **Zero Contradição** | Se mudar preço ou feature, atualizar `03-financeiro-custos-e-precos/`, `04-produto-e-engenharia/` e os arquivos públicos (`llms.txt`, `index.html`) no repo de código. |
