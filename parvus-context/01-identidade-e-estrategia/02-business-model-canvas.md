# Business Model Canvas, Value Proposition Canvas & Lean Canvas — Parvus Intelligence

> Modelo de negócios estruturado e atualizado para **Novembro de 2026**, já alinhado à nova escada de preços (`Free / Starter R$ 97 / Pro Builder R$ 297 / Studio Lab R$ 549`) e às alavancas recomendadas de expansão.

---

## 1. Business Model Canvas (9 Blocos)

| Bloco | Definição Estratégica Atualizada (Parvus Intelligence) |
| :--- | :--- |
| **1. Segmentos de Clientes** | **Primários (Core):**<br>1. **Estudantes de Engenharia & Técnicos** (TCC, IC, SENAI, FATEC, IFs, Universidades).<br>2. **Makers & Desenvolvedores Embarcados** (ESP32, Arduino, automação, robótica).<br>3. **Desenvolvedores de Software** criando PoCs/MVPs IoT.<br>**Secundários (Alto Ticket / B2B):**<br>4. **Integradores Autônomos, Freelancers & Software Houses** vendendo projetos IoT para PMEs.<br>5. **Laboratórios Universitários & Centros de P&D** (licenças multi-assento / Classroom). |
| **2. Proposta de Valor** | **Da ideia em português ao sistema ciberfísico completo em minutos — sem curto-circuito e sem boilerplate:**<br>• Auditoria elétrica determinística (protege strapping pins, ADC1 vs Wi-Fi, níveis 3.3V/5V/24V);<br>• Firmware C++ real (PlatformIO/Arduino, FreeRTOS, FSM, Watchdog);<br>• Simulação instantânea no **Wokwi** (`diagram.json`) + Gêmeo Digital antes de comprar peças;<br>• Telemetria USB sem drivers no navegador (**WebSerial API**);<br>• Stack completa pronta no `.ZIP` (Node.js + MQTT Docker + SQL + BOM BRL + CSV KiCad/EasyEDA + PDF);<br>• **100% de Propriedade Intelectual do cliente**, zero royalties, zero vendor lock-in. |
| **3. Canais** | **Aquisição Digital:** Instagram Reels / TikTok (`@neoveros`), Meta Ads & TikTok Ads (vídeos ASMR/TCC), YouTube Shorts, Google Search (SEO) e **GEO (ChatGPT/Perplexity/Gemini via `llms.txt`)**.<br>**Comunidade & Acadêmico:** Grupos de WhatsApp/Discord de engenharia, embaixadores universitários (Unicamp, USP, FATEC, SENAI), feiras de robótica/TCC.<br>**Conversão & Retenção:** Landing Page PLG (1 geração grátis na tela → paywall de exportação `.ZIP`), Checkout Transparente Mercado Pago (PIX + Cartão) e WhatsApp direto do fundador (`+55 19 99465-6845`) para dúvidas e vendas Studio/Labs. |
| **4. Relacionamento com Clientes** | • **Self-Service PLG** (Free → Starter → Pro) com onboarding guiado (IA Livre, Briefing 5 passos ou Templates).<br>• **Suporte Consultivo / Builder-to-Builder** via WhatsApp e e-mail (prioritário no Pro e VIP no Studio Lab).<br>• **Régua Automatizada de Ciclo** *(em implementação)*: avisos D-5, D-1, D0, uso de 80%/100% e contador regressivo em Configurações.<br>• **Comunidade & Showcase** (Showroom de projetos auditados). |
| **5. Fontes de Receita** | **Atual (em produção):**<br>• **Assinaturas Mensais (Ciclo 30d)** e **Anuais (10 meses = 12 meses, ~16,7% off)**:<br>  - `Starter`: R$ 97/mês (R$ 970/ano) — 4 gerações/mês + `.ZIP`<br>  - `Pro Builder`: R$ 297/mês (R$ 2.970/ano) — 20 gerações/mês<br>  - `Studio Lab`: R$ 549/mês (R$ 5.490/ano) — 40 gerações/mês, 3 assentos, White-Label<br>**Novas Linhas Recomendadas (H1–H2 2027):**<br>• **Cupom/Plano Estudante TCC:** R$ 49/mês (2–3 gerações) ou Passe Único TCC R$ 67 (90 dias);<br>• **Top-Up Extra para Assinantes:** +10 gerações por R$ 149;<br>• **Parvus Classroom / Labs:** Licenças semestrais B2B para turmas/laboratórios (R$ 1.200–R$ 2.500/semestre);<br>• **Afiliados de Componentes/PCB** *(Horizonte 3)*: links de compra BOM (Mercado Livre/FilipeFlop/JLCPCB). |
| **6. Recursos Principais** | • **Propriedade Intelectual (Código + Motor Determinístico):** 51k+ LOC, `siliconProfiles.ts` (8 MCUs), `iotAuditorHelper.ts`, `industrialSizingEngine.ts`, `iotPackageExporter.ts`, Hash SHA-512 INPI.<br>• **Orquestração Híbrida de IA:** Prompts fechados no backend + fallback Gemini/NVIDIA + `jsonrepair`.<br>• **Infraestrutura Cloud:** Vercel + Render + Supabase PostgreSQL + Mercado Pago.<br>• **Marca & Distribuição:** Domínio `parvusintelligence.com`, ativos audiovisuais cinematográficos/ASMR, presença pessoal do fundador (`@neoveros`). |
| **7. Atividades-Chave** | • Evolução contínua do compilador determinístico de hardware e expansão de templates/sensores;<br>• Otimização de custo por geração (cache de prompts, roteamento de modelos, validação real PlatformIO);<br>• Produção de conteúdo técnico autêntico (*show, don't tell* na bancada real) e gestão de tráfego pago;<br>• Suporte técnico rápido e curadoria de casos reais (TCCs e PoCs entregues);<br>• Manutenção de segurança AppSec, RLS, persistência de pagamentos e conformidade LGPD/fiscal. |
| **8. Parcerias Principais** | • **Tecnológicas:** Google AI Studio (Gemini), NVIDIA NIM, Supabase, Vercel, Render, Mercado Pago, Wokwi (interoperabilidade via `diagram.json`), PlatformIO.<br>• **Ecossistema & Fomento:** Universidades (UNICAMP, USP, FATEC, SENAI), incubadoras (Inova Unicamp), FAPESP (PIPE), programas de créditos (Google Cloud for Startups, AWS Activate, Microsoft Founders Hub).<br>• **Futuras (Distribuição):** Professores de sistemas embarcados, criadores YouTube/TikTok de eletrônica (afiliados 20–30%), lojas brasileiras de componentes eletrônicos. |
| **9. Estrutura de Custos** | • **Variáveis por Geração:** Inferência LLM (custo real estimado R$ 0,50–R$ 1,80 no Gemini Flash; cenário conservador/estresse com retries R$ 2,50–R$ 4,00).<br>• **Variáveis por Transação:** Mercado Pago (0,99% PIX / 3,98%–4,98% Cartão à vista), Impostos Simples Nacional (**6% Anexo III c/ Fator R** ou **15,5% Anexo V**), provisão chargeback (~1% cartão).<br>• **Fixos Mensais:** Infra Cloud (Fase atual enxuta: ~R$ 150–R$ 450/mês; Produção Pro: ~R$ 600–R$ 950/mês), Contabilidade (R$ 200–R$ 400/mês), Ferramentas/Domínio/E-mail transacional.<br>• **Aquisição (CAC):** Verba de tráfego pago (Meta/TikTok/Google) + custo da 1 geração gratuita do Free Trial (~R$ 1–R$ 4 por lead qualificado). |

---

## 2. Value Proposition Canvas (Encaixe Produto-Mercado)

### Lado do Cliente (Estudante / Maker / Integrador)
- **Tarefas do Cliente (Jobs):**
  - Montar protótipo funcional de ESP32/Arduino/STM32 para TCC, disciplina, projeto pessoal ou orçamento de cliente;
  - Integrar hardware físico a um dashboard web/MQTT/banco de dados sem travar no meio;
  - Gerar documentação técnica, esquema elétrico e lista de compras (BOM) apresentáveis.
- **Dores (Pains):**
  - Queimar placa ou sensor por erro de tensão (5V em 3.3V) ou errar strapping pins (GPIO 0/2/12/15);
  - Código do ChatGPT que não compila, trava com `delay()` ou quebra Wi-Fi com ADC2;
  - Perder semanas integrando PlatformIO + Wokwi + Node.js + Docker + banco de dados;
  - Prazos estourando (banca de TCC em 10 dias ou cliente esperando PoC).
- **Ganhos Esperados (Gains):**
  - Ver o circuito simulado funcionando **antes de gastar dinheiro em peças**;
  - Ter certeza de que a pinagem bate 100% entre código, diagrama e bancada;
  - Economizar 20 a 40 horas de engenharia e faturar (ou tirar nota máxima) rápido.

### Lado da Parvus Intelligence (Mapa de Valor)
- **Produtos & Serviços:** Gerador Full-Stack + Hardware/IoT + Auditor Elétrico + Simulador Wokwi/Gêmeo Digital + WebSerial USB + Exportador `.ZIP` 1-Clique + Documentação PDF/BOM.
- **Aliviadores de Dor:** Bloqueio automático de pinos proibidos, proteção 3.3V/5V, código não-bloqueante FreeRTOS/Watchdog, sincronia tripla SSOT e reembolso automático de crédito se a IA falhar.
- **Criadores de Ganho:** Experiência imediata em minutos, 1ª geração grátis visível na tela, White-Label para revenda (Studio Lab) e 100% de propriedade intelectual do usuário.

---

## 3. Lean Canvas (Resumo Executivo de 1 Página)

- **Problema Top 3:** (1) IAs genéricas alucinam eletrônica e travam o ESP32; (2) Integrar firmware + circuito + backend + dashboard leva semanas; (3) Erros físicos queimam componentes e estouram prazos/orçamentos.
- **Solução:** Compilador ciberfísico com auditoria elétrica determinística + pacote `.ZIP` ponta a ponta.
- **Métrica-Chave (North Star):** **Número de pacotes `.ZIP` exportados e executados com sucesso por clientes pagantes ativos/mês** (e taxa de conversão Free → Starter/Pro em 7 dias).
- **Vantagem Injusta (Unfair Advantage):** Motor determinístico proprietário cobrindo o stack **inteiro** (Hardware + Firmware + Wokwi + Docker/MQTT + WebSerial) + posicionamento nativo PT-BR/PIX/BRL + acesso direto ao ecossistema universitário paulista (Unicamp/USP/FATEC/SENAI).
- **Proposta Única de Valor (High-Level Concept):** *"O Lovable + PlatformIO do Hardware: descreva seu dispositivo e receba circuito auditado, firmware C++, simulação Wokwi e backend Docker prontos em minutos."*
