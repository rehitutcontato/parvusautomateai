# DOCUMENTAÇÃO DO SISTEMA: PARVUS INTELLIGENCE

Esta documentação fornece uma visão técnica e funcional abrangente do **Parvus InTelligence**, uma plataforma inteligente e disruptiva para design, geração e simulação de automações, workflows visuais e sistemas baseados em Internet das Coisas (IoT) integrados à inteligência artificial de última geração.

---

## 1. Visão Geral & Proposta de Valor

O **Parvus InTelligence** é um ecossistema desenvolvido para acelerar a idealização e a engenharia de automações. Ele atua como uma ponte entre engenheiros, agências, desenvolvedores de hardware/software e os modelos cognitivos de IA de última geração (arquitetura híbrida com **Google Gemini 3.8 / 3.6 Flash** de alta capacidade e contingência resiliente via **NVIDIA NIM** — Llama 3.3 / Nemotron 70B / DeepSeek R1).

### Os Três Pilares Funcionais:
1. **Engine de Classificação e Viabilidade**: Processa descrições livres de negócios ou dores industriais, qualificando o problema entre **Software**, **Hardware**, **Sistema Híbrido** ou **Enterprise**, analisando a viabilidade técnica e sugerindo as melhores soluções de forma imediata.
2. **Briefing Guiado e Modelagem**: Reduz a complexidade da especificação de sistemas através de um assistente de 5 etapas (briefing inteligente) ou pela escolha de templates estruturados de alta performance.
3. **Módulo IoT Avançado (Monitor & Creator)**: Gera diagramas de blocos, esquemas de ligação (ASCII), código-fonte firmware embarcado real (C++/Arduino ou MicroPython) e simula o comportamento dinâmico de circuitos virtuais diretamente em tela.

---

## 2. Arquitetura Técnica & Stack Tecnológica

O sistema segue as melhores práticas de engenharia de software full-stack moderna, combinando alta fidelidade visual no cliente com segurança e eficiência no servidor.

### Interface & Cliente (Frontend SPA)
* **Framework**: React 19 executado sob o compilador Vite de ultra performance.
* **Linguagem**: TypeScript com tipagem estática e interfaces robustas para segurança em tempo de compilação.
* **Estilização**: Tailwind CSS com foco em design futurista, legibilidade cibernética de alta fidelidade e paleta escura estruturada com elementos de neon e glassmorphism refinados.
* **Componentes & Fluxo Visual**:
  * **React Flow**: Construtor visual de relações e nós de dependência de integração.
  * **Recharts**: Renderização fluida de telemetria histórica e dados em tempo real.
  * **Motion (`motion/react`)**: Transições animadas suaves entre as telas, modais e estágios de briefing.
  * **Lucide React**: Biblioteca unificada para consistência iconográfica em todas as ações e representações de hardware.

### Servidor & Proxy (Backend Full-Stack)
* **Runtime**: Node.js com servidor robusto desenvolvido em **Express**.
* **Compilação de Servidor**: Empacotado usando o pipeline de alto desempenho do **esbuild** no estágio de build (`npm run build`), injetando imports de módulos nativos e resolvendo imports relativos no formato CommonJS (`.cjs`) para garantir inicialização limpa em ambiente Cloud Run.
* **Segurança de API (Server-Side Proxy)**: Todas as requisições que envolvem chaves da API (NVIDIA e Gemini) são protegidas e processadas pelo backend. Nenhuma credencial de infraestrutura é exposta ao navegador do usuário.
* **SDKs de IA & Engine Híbrida**: 
  * **NVIDIA NIM API** (`https://integrate.api.nvidia.com/v1`) via cliente OpenAI oficial de alta performance, utilizando modelos `meta/llama-3.3-70b-instruct`, `nvidia/llama-3.1-nemotron-70b-instruct`, `deepseek-ai/deepseek-r1` e `meta/llama-3.1-8b-instruct`.
  * **Google GenAI SDK** (`@google/genai`) como motor cognitivo principal de ultra velocidade, com suporte dinâmico a `gemini-3.8-flash`, `gemini-3.6-flash` e `gemini-2.5-flash`, redirecionamento transparente de modelos legados e contingência automática.
  * **Extrator de JSON Inteligente**: Algoritmo de recuperação via `jsonrepair` com corte de preâmbulos para tolerância total a respostas não formatadas.

---

## 3. Fluxos de Entrada de Projeto (Onboarding & Geração)

Ao iniciar uma sessão no Parvus InTelligence, o usuário tem a flexibilidade de escolher entre três caminhos de modelagem inteligente, cada um desenhado para otimizar o nível de clareza do projeto:

### A. Gerar com IA (IA Pura)
Ideal para especificações vagas, inovadoras ou casos exclusivos.
1. O usuário digita uma descrição de texto aberto sobre seu problema.
2. O servidor envia o prompt para o modelo cognitivo Gemini.
3. O modelo processa e executa um mapeamento da **Solução Proposta**, retornando:
   * **Plano de Viabilidade**: Analisa se o projeto é viável, parcialmente viável ou inviável, justificando os motivos técnicos.
   * **Matriz de Categoria**: Categoriza o projeto no tipo perfeito (Software, Hardware, Híbrido, etc.) e a complexidade estimada para a escala operacional.
   * **Cronograma Estimado**: Sugere os minutos de esforço necessários para o setup físico ou de desenvolvimento.
   * **Passivos de Customização**: O sistema identifica lacunas na descrição e formula novas perguntas específicas necessárias para consolidar a geração.

### B. Briefing Inteligente (Fluxo Guiado de 5 Passos)
Estrutura e detalha tecnicamente os requisitos do sistema através de uma jornada visual interativa:
* **Etapa 1: Natureza**: Identifica o cerne da automação (sensores de campo, relatórios gerenciais, robôs físicos, formulários online).
* **Etapa 2: Entradas (Inputs)**: Configura como as informações entram no sistema (sensores analógicos, webhooks HTTP de terceiros, APIs REST, uploads de arquivos).
* **Etapa 3: Governança & Processamento**: Especifica as regras lógicas que regem o fluxo (banco de dados dedutivo, rotinas temporizadas, processamento de machine learning, integrações).
* **Etapa 4: Saídas (Outputs)**: Propõe como o sistema responde à tomada de decisão (mensagem no WhatsApp, atuadores físicos como relés, e-mails de incidentes ou relatórios em tempo real).
* **Etapa 5: Contexto de Negócio**: Define o segmento de indústria, o fluxo volumétrico esperado e a taxa e frequência das automações planejadas.

### C. Templates Prontos Customizados (Templates Flow)
Soluções pré-modeladas que cobrem os cenários comerciais mais recorrentes do mercado, permitindo que variáveis chaves sejam customizadas de imediato:
1. **WhatsApp Automático para Leads**:
   * **Objetivo**: Conecta formulários comerciais diretamente com disparo agendado do WhatsApp API de vendas.
   * **Variáveis**: Telefone do gestor, mensagem automatizada, plataforma de formulário (Typeform, JotForm, Formspree ou Webhook customizado).
2. **Dashboard IoT em Tempo Real**:
   * **Objetivo**: Fornece um painel completo para visualização rápida de métricas industriais (temperatura, umidade, vibração) utilizando o protocolo de telemetria leve MQTT com disparo de alertas inteligentes de estouro de limiar.
3. **Detecção de EPI com Câmera + Alertas**:
   * **Objetivo**: Processa feeds de câmeras IP de fábrica utilizando visão computacional (OpenCV/TensorFlow.js) para detectar ausência de EPIs obrigatórios (capacete, colete, luvas) e enviar fotos de monitoramento ao inspetor de segurança.
4. **Automação Inteligente de E-mails**:
   * **Objetivo**: Lê, filtra, classifica por sentimento e organiza as caixas de entrada de clientes/fornecedores automaticamente.

---

## 4. O Sistema Revolucionário de IoT (IoT Monitor & Creator)

O subsistema de Internet das Coisas do Parvus InTelligence é um dos módulos mais sofisticados do ecossistema, disponível para os planos **Creator**, **Agency** e **Enterprise**:

### Plataformas de Hardware Suportadas:
* **ESP32 WROOM-32** (Módulo Wi-Fi/Bluetooth SoC industrial)
* **Arduino UNO & Arduino MEGA** (Plataformas para prototipagem eletrônica imediata e periféricos)
* **Raspberry Pi 4B & Raspberry Pi Zero** (Computadores de placa única para computação de borda e gateways locais)
* **ESP8266 NodeMCU** (Mapeamento ágil para microssensoriamento via Wi-Fi econômico)
* **MQTT Brokers & HTTP Genérico** (Sistemas de barramento de mensagens e roteamento)

### Painel de Resolução de Projeto (Tabs de Visualização):
* **Visão Geral**: Resumo focado de componentes eletrônicos, requisitos ambientais, riscos físicos e arquitetura de rede recomendada.
* **Esquema Técnico (Arquitetura)**: Mapa estrutural lógico, incluindo diagramação de pinagem (Pinout de placa) e layout físico de montagem ASCII.
* **Firmware (Código)**: Geração automatizada de código-fonte profissional e compilável (linhas completas de código C++ limpas ou arquivos em Python/C) com sintaxe colorida em tempo real utilizando PrismJS integrado.
* **Manual de Peças**: Lista de componentes necessários contendo valores comerciais estimados e referências técnicas.

### Simulador Emulador IoT Integrado:
A Parvus Intelligence possui um **emulador de console serial autoritativo** hospedado em backend. Através de prompts altamente estruturados enviados à API `/api/ai/simulate-iot`:
1. O servidor recebe o código-fonte da placa e a plataforma selecionada.
2. O modelo cognitivo processa e executa uma simulação precisa de 10 loops de execução do interpretador de comandos.
3. Retorna leituras variáveis coerentes com o contexto técnico (como ruído de sensor analógico real, timestamps e feedback estrito de atuadores digitais ligando/desligando).
4. Fornece depuração direta em caso de loops lógicos errôneos ou sintaxe de rede inválida.

---

## 5. Níveis de Acesso & Modelo de Planos (Roles & Permissions)

O acesso aos recursos da plataforma tem fonte única em `src/lib/pricing.ts` e `src/lib/plans.config.ts`, sendo validado no servidor (`/api/me/entitlements` + RPC atômica `consume_generation_credit`), garantindo governança rígida sobre fluxos e custos de geração:

| Plano | Cotas Mensais | Preço Mensal | Preço Anual (2 meses off) | Permissões do Sistema | Propósito de Uso |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **FREE (`free`)** | 1 teste | R$ 0 | R$ 0 | Gerador com preview na tela e bloqueio de exportação `.ZIP`. | Demonstração e validação inicial. |
| **STARTER (`starter`)** | 4 / mês | R$ 97 / mês | R$ 970 / ano | 4 gerações mensais + exportação `.ZIP` completa liberada (projetos exportáveis permanecem acessíveis após o ciclo). | Estudantes (TCC, IF, SENAI) e makers no 1º protótipo. |
| **PRO BUILDER (`pro`)** | 20 / mês | R$ 297 / mês | R$ 2.970 / ano | 20 gerações mensais, exportação `.ZIP` ilimitada no ciclo, WebSerial e prioridade na fila. | Desenvolvedores embarcados, makers ativos e integradores. |
| **STUDIO LAB (`studio`)** | 40 / mês | R$ 549 / mês | R$ 5.490 / ano | 40 gerações mensais, 3 assentos compartilhados (`team_members`), documentação 100% White-Label (PDF/SVG/ZIP) e NFS-e sob demanda. | Consultorias IoT, laboratórios universitários e agências. |
| **ADMIN (`admin`)** | `∞` (Ilimitado) | Exclusivo | — | Exclusivo para o Master Admin (`rehitutcontato@gmail.com`) validado via JWT no backend. | Administração da plataforma Parvus. |

---

## 6. Persistência, Gêmeo Digital & Governança de Segurança (Supabase Integration)

O sistema de banco de dados utiliza PostgreSQL gerenciado via **Supabase**, com migrações consolidadas até `supabase/migrations/20261129000000_p0_security_exportavel_team_subscriptions.sql`.

### Contrato Unificado do Gêmeo Digital (`simulation_and_telemetry_contract`)
* Todo projeto de hardware passa por `ensureSimulationContract(project)` (`src/lib/iotRepairHelper.ts`), que extrai sensores e atuadores estritamente a partir da BOM (`componentes`), esquema de ligação (`esquema_ligacao`) e descrição técnica, utilizando regexes de fronteira de palavra (`\b`) para impedir qualquer vazamento de sensores não correlacionados (como pH ou RFID em projetos de balança).
* Tanto o simulador React (`DigitalTwinSimulator.tsx`) quanto o pacote exportado (`iotPackageExporter.ts`) consomem o mesmo contrato, garantindo paridade 1:1 entre o preview e o arquivo HTML/ZIP exportado.

### Governança RLS (Row Level Security) & Proteção de Privilégios:
* **Trigger `trg_protect_profile_entitlements`**: Bloqueia qualquer tentativa de `UPDATE` nas colunas `is_admin`, `role`, `plano`, `geracoes_limite`, `geracoes_usadas`, `extra_quotas` e `mp_preapproval_*` vinda de clientes comuns (`authenticated`/`anon`), permitindo alterações exclusivamente via `service_role` ou RPCs autorizadas.
* **RPCs Financeiras Restritas (`service_role` only)**: `confirm_and_persist_payment` e `record_checkout_transaction` possuem `REVOKE EXECUTE` de `PUBLIC, anon, authenticated` e verificação interna de `service_role`.
* **Persistência Fail-Closed em Produção**: Rotas financeiras (`/api/checkout/*` e `/api/webhooks/mercadopago`) retornam `503` se `SUPABASE_SERVICE_ROLE_KEY` estiver indisponível em produção (nunca degradam para memória volátil).
* **Isolamento de Dispositivos IoT**: Endpoints `/api/iot/telemetry` e `/api/iot/command` exigem autenticação + validação de ownership (`user_id`) por `device_id`.
* **Admin Dashboard (Nuvem Funcional vs. Prévia Demo)**: O modo padrão ("Nuvem Funcional") exibe exclusivamente dados reais do banco de dados de produção e telemetria real de custo de IA (`generation_log`).

