# AGENTS.md — Protocolo de Operação para Agentes IA (`parvus-context`)

Este arquivo define as regras obrigatórias para qualquer agente autônomo de IA (em nuvem ou local) operando sobre a **Parvus Intelligence**.

## 1. Fonte Única de Verdade (Hierarquia)
Quando houver conflito entre fontes antigas e novas, respeite esta ordem estrita:
1. **Código em produção** no repositório acoplado `parvusautomateai` (`src/lib/pricing.ts`, `server.ts`, `supabase/migrations/`).
2. **Este repositório (`parvus-context`)** — consolida todas as decisões estratégicas, econômicas, de marca, marketing e dívidas técnicas conhecidas.
3. **Documentos legados na raiz do código** (`DOCUMENTACAO_SISTEMA.md`, `brandbook` antigo) — **podem estar desatualizados**; nunca assuma preços ou features antigos sem checar `src/lib/pricing.ts` e `parvus-context/04-produto-e-engenharia/05-dividas-tecnicas-e-inconsistencias.md`.

## 2. Fatos Inegociáveis da Parvus Intelligence (Resumo Rápido)
- **O que é:** Plataforma SaaS brasileira de síntese ponta a ponta de **Hardware IoT, Firmware C++ auditado, Simulação Wokwi, Gêmeo Digital, WebSerial USB e Backend Docker/MQTT/SQL** a partir de linguagem natural.
- **Fundador:** Pablo Nunes Pereira (`@neoveros` / "O Parvo"), sediado em Santa Bárbara d'Oeste (SP), Brasil. Ecossistema: **Parvus Space** (`parvuspace.com`).
- **Domínio oficial:** `https://parvusintelligence.com` | **WhatsApp oficial:** `+55 19 99465-6845`.
- **Master Admin:** `rehitutcontato@gmail.com`.
- **Planos vigentes no código (`src/lib/pricing.ts`):**
  - `Free Trial`: R$ 0 (1 geração na tela, exportação `.ZIP` bloqueada)
  - `Starter`: R$ 97/mês ou R$ 970/ano (4 gerações/mês, `.ZIP` liberado, ciclo 30d)
  - `Pro Builder`: R$ 297/mês ou R$ 2.970/ano (20 gerações/mês, `.ZIP` ilimitado)
  - `Studio Lab`: R$ 549/mês ou R$ 5.490/ano (40 gerações/mês, 3 assentos, White-Label)
- **ICPs reais prioritários:** (1) Estudantes de Engenharia / TCC / SENAI / FATEC / IFs; (2) Makers e Devs Embarcados; (3) Integradores Autônomos & Consultores IoT (PoCs); (4) Laboratórios Universitários & Software Houses.
- **Anti-ICP imediato:** Indústria pesada crítica / defesa / automotivo com exigência imediata de ART, certificação EMI/EMC e homologação regulatória. **Nunca** prometa certificação industrial ou substituição de engenheiro CREA responsável.
- **Design System Oficial:** **Event Horizon + Minimalismo Apple** (monocromático `--bg-0: #000000` / Paper claro `#fafafa`, tipografia `Geist`, `Geist Mono` e `Instrument Serif`, cor apenas para sinal semântico `--ok/--warn/--err/--info`). **Proibido** voltar ao clichê neon `#00ff88` + `#00d4ff` ou roxo `#9b59b6`.
- **Motor de IA Primário:** Google Gemini (`gemini-3.8-flash` / fallback `3.6-flash` → `3.1-pro-preview` → `3.5-flash-lite` → `2.5-flash`) + contingência NVIDIA NIM (`meta/llama-3.3-70b-instruct`).

## 3. Roteamento Rápido por Tipo de Tarefa
Antes de agir, carregue os arquivos correspondentes:
- **Feature / Bug / Arquitetura:** `04-produto-e-engenharia/02-arquitetura-sistema-como-funciona.md`, `03-motor-hardware-iot-e-silicio.md`, `05-dividas-tecnicas-e-inconsistencias.md`.
- **Pagamentos / Banco / Segurança:** `04-produto-e-engenharia/04-banco-de-dados-pagamentos-e-seguranca.md` + `05-dividas-tecnicas-e-inconsistencias.md` (Atenção especial ao alerta P0 de `GRANT EXECUTE` em `confirm_and_persist_payment`).
- **Preços / Custos / Financeiro:** `03-financeiro-custos-e-precos/01-estudo-de-custos-e-unit-economics.md` e `02-precificacao-oficial-e-reestruturacao.md`.
- **UI / Design / Layout / Landing:** `05-branding-design-e-marketing/01-branding-e-design-system.md`, `05-branding-design-e-marketing/05-mapeamento-design-e-layout.md` + `01-identidade-e-estrategia/03-reestruturacao-de-mercado.md`.
- **Marketing / Copy / Ads / Vendas:** `02-mercado-e-clientes/01-icp-e-personas-detalhadas.md`, `02-pra-quem-como-por-que-vendemos.md`, `05-branding-design-e-marketing/02-estrategia-marketing-e-gtm.md` e `03-playbooks-vendas-copy-e-criativos.md`.
- **Estratégia / Investidores / Roadmap:** `01-identidade-e-estrategia/01-golden-circle-e-proposito.md`, `02-business-model-canvas.md`, `02-mercado-e-clientes/04-tam-sam-som-e-tese-investidores.md`, `00-governanca/03-pendencias-fundador-e-roadmap.md`.
- **Venda do Sistema / Exit / M&A / Licenciamento Institucional (Unicamp/SENAI) / Handover Técnico:** `00-governanca/04-manual-venda-exit-handover-e-instituicoes.md` + `05-branding-design-e-marketing/04-juridico-propriedade-intelectual-e-lgpd.md` (seguir obrigatoriamente o **Protocolo Modo Venda / Handover** antes de higienizar e transferir o repositório).

## 4. Regras de Escrita e Manutenção do Contexto
1. **Nunca commite segredos reais** (chaves API, senhas, service role keys, tokens MP, CPFs) neste repositório. Use apenas placeholders (`<GEMINI_API_KEY>`).
2. **Sempre sincronize `parvus-context` ao alterar decisões de produto, preços ou arquitetura** no código principal.
3. **Atualize `CONTEXT_INDEX.json`** sempre que adicionar, renomear ou arquivar um documento.
4. **Mantenha linguagem direta, honesta e auditável:** diferencie sempre **Fato verificado no código**, **Dado de mercado com fonte** e **Hipótese estratégica a validar**.
5. **Ao fechar um item de dívida técnica** listado em `04-produto-e-engenharia/05-dividas-tecnicas-e-inconsistencias.md`, marque o status como `[RESOLVIDO]` com data e hash do commit no repo principal.
6. **Auto-Commit & Push Obrigatório na Nuvem:** Regra permanente definida pelo fundador — todos os arquivos criados ou editados por agentes na nuvem (tanto código quanto documentos em `parvus-context/`) devem ser **sempre commitados e enviados automaticamente para o GitHub (`git push`)** ao final da tarefa (validando ausência de segredos e rodando `npm run build` + `npm test` quando alterar código-fonte).
7. **Isolamento Total do Deploy Principal (Vercel/Render):** **Tudo que é contexto e conhecimento** sobe exclusivamente em `parvus-context/`; **tudo que é código e sistema** sobe nas pastas da aplicação (`src/`, `api/`, `server.ts`, `public/`, `supabase/`). O arquivo `.vercelignore` e o `ignoreCommand` em `vercel.json` (`scripts/vercel-ignore-build.sh`) impedem que commits exclusivos de `parvus-context/` sejam enviados ou disparem deploy na Vercel.
