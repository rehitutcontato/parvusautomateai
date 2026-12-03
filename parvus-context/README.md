# Parvus Intelligence — Cloud Context Brain (`parvus-context`)

> **Repositório Privado de Inteligência, Arquitetura, Negócios, Custos, Precificação e Estratégia da Parvus Intelligence.**
> Projetado especificamente para **trabalho em nuvem por Agentes de IA** (Antigravity, Claude Code, Codex, GitHub Copilot, Cursor Cloud) e para governança executiva do fundador **Pablo Nunes Pereira**.
>
> **Última consolidação:** 27/11/2026 · **Versão da Base:** `v2.0.0-cloud-ssot`
> **Repositório de Código Acoplado:** [`rehitutcontato/parvusautomateai`](https://github.com/rehitutcontato/parvusautomateai)
> **Site Oficial:** [https://parvusintelligence.com](https://parvusintelligence.com) · **Ecossistema:** [https://parvuspace.com](https://parvuspace.com)

---

## Como Navegar Este Repositório (Para Agentes IA & Humanos)

Se você é um **agente de IA rodando na nuvem**, leia nesta ordem exata antes de executar qualquer tarefa:
1. **[`AGENTS.md`](./AGENTS.md)** — Regras obrigatórias de conduta, hierarquia de verdade e protocolo de leitura/escrita.
2. **[`CONTEXT_INDEX.json`](./CONTEXT_INDEX.json)** — Mapa legível por máquina com todos os domínios, arquivos, donos e prioridades.
3. Carregue apenas os módulos relevantes à sua missão usando o mapa abaixo.

---

## Mapa Completo do Conhecimento

### `00-governanca/` — Protocolo Cloud, Memória Histórica e Roadmap
| Arquivo | Conteúdo |
| :--- | :--- |
| [`01-protocolo-agentes-nuvem.md`](./00-governanca/01-protocolo-agentes-nuvem.md) | Como configurar acesso privado exclusivo para agentes IA (Fine-Grained PAT, Deploy Keys, Submodule Git), regras de sigilo, commits e sincronização. |
| [`02-historico-evolucao-conversas.md`](./00-governanca/02-historico-evolucao-conversas.md) | Consolidação cronológica de TODAS as conversas, pivôs, auditorias técnicas/econômicas/design/CISO e decisões do fundador (Out–Nov 2026). |
| [`03-pendencias-fundador-e-roadmap.md`](./00-governanca/03-pendencias-fundador-e-roadmap.md) | Ações exclusivas do fundador (SMTP, chaves, webhooks, INPI, CNPJ/Fator R) + Roadmap estruturado Q4 2026 – 2027. |
| [`04-manual-venda-exit-handover-e-instituicoes.md`](./00-governanca/04-manual-venda-exit-handover-e-instituicoes.md) | Manual completo de venda do sistema (Exit/M&A R$ 100k+, licenciamento UNICAMP/SENAI, impostos PF/CNPJ, pagamento seguro, limpeza cirúrgica de dados pessoais, guia de APIs pro dev e checklist de revogação). |

### `01-identidade-e-estrategia/` — Propósito, Canvas e Reestruturação de Mercado
| Arquivo | Conteúdo |
| :--- | :--- |
| [`01-golden-circle-e-proposito.md`](./01-identidade-e-estrategia/01-golden-circle-e-proposito.md) | Golden Circle (Why / How / What), Missão, Visão, Valores, Manifesto Anti-Slop e novos propósitos alinhados ao mercado real de 2026. |
| [`02-business-model-canvas.md`](./01-identidade-e-estrategia/02-business-model-canvas.md) | Business Model Canvas (9 blocos), Value Proposition Canvas e Lean Canvas completos. |
| [`03-reestruturacao-de-mercado.md`](./01-identidade-e-estrategia/03-reestruturacao-de-mercado.md) | Diagnóstico brutalmente honesto do que **não faz sentido** hoje no posicionamento/produto/pricing e a nova direção recomendada. |
| [`04-fundador-e-ecossistema.md`](./01-identidade-e-estrategia/04-fundador-e-ecossistema.md) | Perfil de Pablo Nunes Pereira (`@neoveros`), ecossistema Parvus Space, vantagem territorial (SBO/Unicamp/USP/FATEC) e alavancas não-dilutivas (PIPE FAPESP, Cloud Credits). |

### `02-mercado-e-clientes/` — ICP, Vendas, Concorrentes e Mercado
| Arquivo | Conteúdo |
| :--- | :--- |
| [`01-icp-e-personas-detalhadas.md`](./02-mercado-e-clientes/01-icp-e-personas-detalhadas.md) | 4 ICPs prioritários com dores, gatilhos, canais, tickets e **Anti-ICPs** (para quem NÃO vender agora). |
| [`02-pra-quem-como-por-que-vendemos.md`](./02-mercado-e-clientes/02-pra-quem-como-por-que-vendemos.md) | Matriz completa de vendas: pra quem, pra quê, por quê, como vendemos, jornada de conversão e quebra de objeções. |
| [`03-analise-competitiva-2026.md`](./02-mercado-e-clientes/03-analise-competitiva-2026.md) | Benchmark atualizado 2026: Cirkit Designer, Flux.ai, Wokwi, Quilter, Arduino Cloud, Cursor/Lovable/ChatGPT + nosso Moat real. |
| [`04-tam-sam-som-e-tese-investidores.md`](./02-mercado-e-clientes/04-tam-sam-som-e-tese-investidores.md) | TAM/SAM/SOM realistas (bottom-up Brasil/LatAm) e tese executiva revisada para investidores e fomento. |

### `03-financeiro-custos-e-precos/` — Estudo de Custos, Unit Economics e Pricing
| Arquivo | Conteúdo |
| :--- | :--- |
| [`01-estudo-de-custos-e-unit-economics.md`](./03-financeiro-custos-e-precos/01-estudo-de-custos-e-unit-economics.md) | Estudo profundo de custos reais: inferência por token (Gemini 3.8/2.5 Flash + NVIDIA NIM + retries), infra mensal (Vercel/Render/Supabase/Resend), Mercado Pago, Simples Nacional (Fator R 6% vs 15,5%). |
| [`02-precificacao-oficial-e-reestruturacao.md`](./03-financeiro-custos-e-precos/02-precificacao-oficial-e-reestruturacao.md) | Grade oficial vigente (`Free / Starter R$ 97 / Pro R$ 297 / Studio R$ 549`) + propostas de evolução (Passe TCC/Estudante, Top-up, Labs/Classroom) + regras de ciclo, upgrade, downgrade e estorno. |
| [`03-projecoes-financeiras-e-metas.md`](./03-financeiro-custos-e-precos/03-projecoes-financeiras-e-metas.md) | Cenários Conservador / Base / Otimista (12 meses), ponto de equilíbrio, alavancas de margem e KPIs SaaS. |
| [`04-playbook-escala-alocacao-capital-e-equipamentos.md`](./03-financeiro-custos-e-precos/04-playbook-escala-alocacao-capital-e-equipamentos.md) | Playbook passo a passo de escala, alocação de capital por faixa (R$ 10k, 50k, 250k PIPE, 1.5M Seed), trilha de incubação e guia de equipamentos. |

### `04-produto-e-engenharia/` — Como Cada Pecinha Funciona
| Arquivo | Conteúdo |
| :--- | :--- |
| [`01-mapa-funcionalidades-completo.md`](./04-produto-e-engenharia/01-mapa-funcionalidades-completo.md) | Inventário real de todas as funcionalidades (o que está 100% em produção, o que é parcial/divergente e o que é legado). |
| [`02-arquitetura-sistema-como-funciona.md`](./04-produto-e-engenharia/02-arquitetura-sistema-como-funciona.md) | Raio-X ponta a ponta: SPA React 19, Express/Serverless, AI Broker Híbrido, fluxo de geração multi-estágio e endpoints de API. |
| [`03-motor-hardware-iot-e-silicio.md`](./04-produto-e-engenharia/03-motor-hardware-iot-e-silicio.md) | 8 perfis de silício, Sizing Engine, Auditor Elétrico determinístico, Gêmeo Digital, Wokwi, WebSerial, SVG ortogonal, PDF e Pacote `.ZIP`. |
| [`04-banco-de-dados-pagamentos-e-seguranca.md`](./04-produto-e-engenharia/04-banco-de-dados-pagamentos-e-seguranca.md) | Schema Supabase/PostgreSQL, RPCs atômicas, Connection Pooling ("Regra dos 30 Usuários"), Mercado Pago, Hardening CISO/Red Team. |
| [`05-dividas-tecnicas-e-inconsistencias.md`](./04-produto-e-engenharia/05-dividas-tecnicas-e-inconsistencias.md) | Lista priorizada (P0 a P2) de bugs, brechas de segurança recém-descobertas, dívidas de persistência e colorimetria Mineral prontos para execução por agentes. |

### `05-branding-design-e-marketing/` — Marca, Design, Tráfego, Vendas e Jurídico
| Arquivo | Conteúdo |
| :--- | :--- |
| [`01-branding-e-design-system.md`](./05-branding-design-e-marketing/01-branding-e-design-system.md) | Sistema visual "Event Horizon" + Apple Minimalist, tokens CSS, tipografia Geist/Instrument Serif, feedback tátil/sonoro, tom de voz e desambiguação. |
| [`02-estrategia-marketing-e-gtm.md`](./05-branding-design-e-marketing/02-estrategia-marketing-e-gtm.md) | Estratégia GTM completa: PLG, Meta/TikTok/Google Ads, Meta Pixel/CAPI, GEO/SEO Pro Max (`llms.txt`), Founder-Led Growth e canais acadêmicos. |
| [`03-playbooks-vendas-copy-e-criativos.md`](./05-branding-design-e-marketing/03-playbooks-vendas-copy-e-criativos.md) | Copywriting por ICP, roteiros de criativos (ASMR Industrial, Protocolo Apocalipse, TCC), Pitch Deck atualizado e scripts de WhatsApp. |
| [`04-juridico-propriedade-intelectual-e-lgpd.md`](./05-branding-design-e-marketing/04-juridico-propriedade-intelectual-e-lgpd.md) | Registro INPI (Software SHA-512 + Marca Classes 42/09), Trade Secret, Soberania do Usuário, LGPD, CDC 7 dias, NFS-e e modelo NDA. |
| [`05-mapeamento-design-e-layout.md`](./05-branding-design-e-marketing/05-mapeamento-design-e-layout.md) | Mapeamento cirúrgico de Design & Layout: tokens reais (`index.css`), Apple Expo Glass, 16 primitivas UI, arquitetura das 11 seções da Landing, App Shell, 11 abas do IoT Studio, modais e responsividade. |
| [`06-playbook-comercial-reunioes-networking-e-b2b.md`](./05-branding-design-e-marketing/06-playbook-comercial-reunioes-networking-e-b2b.md) | Playbook comercial completo: motor PLG + B2B, como falar com empresários (Tech→Business), estrutura de reunião 30 min, scripts, networking SBO/Campinas/Piracicaba/SP e links dos decks. |

---

> [!CAUTION]
> **CONFIDENCIAL — ACESSO RESTRITO A AGENTES IA E FUNDADOR.**
> Este repositório contém estratégia comercial, unit economics reais, vulnerabilidades técnicas pendentes e segredos de negócio da Parvus Intelligence. **Nunca** exponha segredos, chaves de API, tokens de banco ou arquivos deste repositório em repositórios públicos ou em bundles de frontend.
