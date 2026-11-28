# Playbook de Escala, Alocação de Capital (R$ 10k → R$ 1,5M) e Guia de Equipamentos — Parvus Intelligence

> **Propósito:** Mapa executivo e cirúrgico de evolução do produto, preparação para incubadoras/fomento, alocação exata de cada real por faixa de investimento, guia honesto de compra de equipamentos (MacBook, bancada eletrônica e kit audiovisual) e régua de MRR passo a passo.
> **Base Factual:** Sincronizado com `src/lib/pricing.ts`, `01-estudo-de-custos-e-unit-economics.md`, `03-projecoes-financeiras-e-metas.md` e `05-dividas-tecnicas-e-inconsistencias.md` (Novembro/2026).

---

## 1. O Que Melhorar Agora (Mapa Técnico e de Produto Antes de Escalar)

Antes de colocar tráfego pago pesado ou apresentar números de tração para incubadoras e investidores, existe uma sequência **inegociável** de evolução da ferramenta. Escalar antes de fechar os buracos P0 é jogar dinheiro em balde furado.

### Fase 0 — Estancar Vazamentos (Semanas 1–2 · Pré-Escala Obrigatória)
*Referência cirúrgica: `04-produto-e-engenharia/05-dividas-tecnicas-e-inconsistencias.md`.*
1. **Segurança e Dinheiro (P0):**
   - Revogar `EXECUTE` de `anon`/`authenticated` nas RPCs `confirm_and_persist_payment` e `record_checkout_transaction` (evita auto-upgrade gratuito).
   - Corrigir o **Toggle Anual** no `PixCheckoutModal` (hoje cobra mensal mesmo quando o usuário escolhe anual — trava caixa antecipado 10x).
   - Eliminar **débito duplo/quíntuplo de créditos** (1 projeto = 1 crédito no servidor + estorno automático em erro).
   - Bloquear fallback silencioso para `inMemoryTransactions` em produção (`NODE_ENV=production` sem service role deve dar `503`).
   - Exigir login + WhatsApp real no signup + hCaptcha no modal inline.
   - Garantir que projeto gerado com crédito pago tenha `projects.exportavel = true` permanente (expiração do plano bloqueia *novas* gerações, nunca o download do que o cliente já pagou).
2. **Instrumentação de Margem e Honestidade (P1):**
   - Gravar tokens reais (`usageMetadata`) e custo exato em BRL na tabela `generation_log` + configurar **Budget Alert** no Google Cloud (US$ 30 / 75 / 150).
   - Implementar **White-Label real** no PDF do Studio Lab (remover marca Parvus da capa/rodapé) e alinhar "3 assentos" com tabela `team_members`.
   - Corrigir consentimento LGPD do Meta Pixel em `index.html`, limpar preços legados e unificar promessas ("em poucos minutos", NFS-e, remover `SnakeGame` da LP).
   - Criar `/api/cron/reconcile` (conciliação Mercado Pago a cada 15 min) + Assinatura recorrente automática no cartão (`preapproval`) para reduzir churn involuntário.

### Fase 1 — Oferta Completa & Captura de Volume (Meses 1–3)
1. **Lançar Cupom/Oferta Estudante (`EDU50` — R$ 49 / 3 gerações):** Destrava o ICP #1 (180k estudantes TCC/ano) mantendo **>80% de margem bruta** (custo IA real ~R$ 3,15–4,50).
2. **Lançar Top-Up Extra (+10 gerações por R$ 149):** Evita que assinantes Starter/Pro fiquem bloqueados no meio de um projeto urgente.
3. **Finalizar Tema Claro (Mineral/Paper) e Paridade Mobile (P2-01):** Essencial para apresentações presenciais em salas claras/projetores e leads vindos de Instagram/TikTok no celular.
4. **Programmatic SEO (10–20 páginas estáticas de projetos ESP32):** Ex.: `/projetos/camara-fria-esp32-mqtt`, `/projetos/estacao-meteorologica-wokwi`, `/projetos/irrigacao-automatica-esp32` com botão "Customizar grátis".

### Fase 2 — Construção do Moat Industrial Imbatível (Meses 4–8 · Ideal para Incubadora / PIPE Fase 1)
1. **Compilação Real PlatformIO na Nuvem (`pio run` em Worker isolado):** Compilar o C++ em sandbox Docker antes de entregar ao cliente → selo autêntico **`BUILD PASS (PlatformIO)`**. Nenhum LLM genérico nem o Cirkit fazem isso no stack completo.
2. **Flash Direto no Navegador (`esptool-js` via WebSerial):** O usuário pluga o ESP32 na USB do Chrome e grava o `.bin` compilado em 1 clique, sem instalar VS Code/drivers. Reduz o atrito inicial de 30 minutos para 10 segundos.
3. **Exportação Nativa KiCad (`.kicad_sch` / Netlist) + BOM com Lojas Brasileiras:** Links diretos e preços atualizados de FilipeFlop, RoboCore, Usinainfo, Baú da Eletrônica e Mercado Livre (com potencial de link de afiliado).
4. **Parvus Classroom / Labs (B2B Educacional):** Painel do professor com gestão de 30 alunos, limite controlado por turma, simulação Wokwi obrigatória e venda semestral (**R$ 1.200–2.500/semestre/turma**) com NFS-e e boleto/PIX.

### Fase 3 — Expansão Global & Receita Secundária (Meses 9–18 · PIPE Fase 2 / Seed)
1. **Ponte PCB / Fabricação (EasyEDA / JLCPCB / PCBWay):** Pré-layout + afiliação na fabricação física de placas.
2. **Internacionalização (EN / ES) + Stripe / Paddle:** Planos globais US$ 29 / US$ 79 / US$ 149 ("Full-Stack Cyber-Physical AI IDE") atacando LatAm, EUA e Europa com margem 3x maior em dólar.
3. **Telemetria Proprietária de Erros (Data Moat):** Cada projeto auditado e compilado retroalimenta o motor determinístico de regras de silício.

---

## 2. Trilha de Incubadoras, Fomento Não-Dilutivo & Investidores (A partir de SBO / SP)

A regra de ouro para a Parvus Intelligence é: **maximizar capital não-dilutivo (0% de equity cedido) antes de abrir rodada com investidor privado.** O produto já existe (51k+ LOC) e o break-even é menor que R$ 1.000/mês — você **não** precisa vender 20% da empresa por R$ 100 mil!

| Alavanca | Tipo | Valor / Benefício | Diluição | Quando Aplicar & Pré-requisito |
| :--- | :--- | :--- | :---: | :--- |
| **Google Cloud for Startups** | Créditos Cloud | US$ 2.000 (inicial) até US$ 200.000 (AI tier) — cobre Gemini API! | **0%** | **Imediato (Semana 1–4):** CNPJ + domínio próprio + site em produção. |
| **Microsoft Founders Hub** | Créditos Cloud | US$ 1.000 → até US$ 150.000 em Azure + GitHub Enterprise | **0%** | **Imediato:** Aberto pré-investimento. |
| **AWS Activate Founders** | Créditos Cloud | US$ 1.000 (direto) → até US$ 100.000 (via incubadora parceira) | **0%** | **Imediato** (e upgrade ao entrar em incubadora). |
| **Inova CPS (Vitrine → Acelera → Incubadora Virtual CPS)** | Incubação & Conexão Investidores | **R$ 0**, mentorias, Pitch Days com investidores, matchmaking inteligente, acesso a labs CPS e apoio a fomento (FAPESP/FINEP) | **0%** | **Imediato (concluinte 21ª Escola de Inovadores):** Entregar 100% até **30/11/2026** (concorre também a vaga de Intercâmbio Cultural 2027 ligada ao *Plano dos Sonhos* — regras em Fev/2027). Incubadora Virtual exige **18+ anos** (Art. 11). |
| **ARInter CPS (ETEC) + FETEPS / FEBRACE (USP)** | Intercâmbio & Premiação Internacional | **Intercâmbio Cultural CPS** (4 semanas EUA/Canadá/UK/Espanha **100% pago** — via IIF ou 21ª Escola de Inovadores) + **PROCIN** + **FETEPS** + **FEBRACE (USP → Regeneron ISEF EUA)** | **0%** | **Aluno ETEC ativo:** Fechar menções em `MB` (sem transferir de curso/unidade) + submeter Parvus na FETEPS/FEBRACE com professor orientador. *(Na futura Fatec, desbloqueia PROMAIPS + 1.000 Bolsas CPS-FAPESP).* |
| **Incamp / Inova Unicamp (Campinas — 39 km)** | Incubadora Deep Tech | Mentoria, rede de professores FEEC/IC, selo institucional, acesso a créditos e investidores | **0% (taxa mensal simbólica)** | **Meses 1–3:** Entrar em processo seletivo com MVP rodando + primeiros clientes pagantes. |
| **AgTech Garage / Parque Tec Piracicaba (24 km)** | Hub de Inovação AgroTech | Conexão direta com startups Agro, usinas e empresas que precisam de PoC IoT | **0%** | **Meses 1–4:** Participar de eventos abertos + propor oficina prática de prototipagem IoT. |
| **Programa Centelha SP (FAPESP/FINEP)** | Subvenção Econômica | ~R$ 60k – R$ 100k a fundo perdido (quando edital abrir) | **0%** | Acompanhar edital SP; exige projeto inovador com CNPJ recente. |
| **PIPE FAPESP — Fase 1** | Fomento P&D (SP) | **Até ~R$ 300.000** (9 meses, pesquisa de viabilidade técnica) | **0%** | **Meses 3–6:** Tese técnica forte (Compilador determinístico + `pio run` sandbox + síntese de hardware auditado). Vínculo com pesquisador/lab Unicamp/USP aumenta muito a chance. |
| **PIPE FAPESP — Fase 2** | Fomento P&D (SP) | **Até ~R$ 1.500.000** (24 meses, desenvolvimento completo) | **0%** | **Ano 2:** Após comprovar Fase 1 + tração comercial inicial (MRR > R$ 15k–30k). |
| **Anjo / Pre-Seed (Smart Money)** | Equity | R$ 250k – R$ 1M (valuation R$ 2,5M–R$ 6M se já tiver MRR) | **8%–15%** | **Apenas se** já tiver PMF validado (MRR R$ 15k–30k+, churn < 10%) e quiser acelerar vendas/EUA. |

> [!IMPORTANT]
> **Por que não captar equity cedo demais:** Com R$ 0 de MRR, um investidor anjo pede 15%–25% por R$ 100 mil. Com **R$ 15k–25k de MRR** + **PIPE Fase 1 aprovado**, você negocia no controle, ou nem precisa de equity para chegar a R$ 100k/mês de MRR!

---

## 3. Playbook de Escala & Alocação de Capital (Por Faixa de Investimento)

> **Premissa econômica real:** Margem bruta operacional ~80%–85% (Gemini Flash R$ 1,50/ger + PIX + Fator R 6%–7,5%). Break-even operacional enxuto = **R$ 650/mês** (8 Starter ou 3 Pro ou 2 Studio).

### Visão Geral da Escada de Escala (Investimento × MRR × Foco)

| Estágio | Capital Disponível | Foco Principal | Equipe | Meta de MRR | Gatilho para Subir de Nível |
| :--- | :---: | :--- | :--- | :---: | :--- |
| **Nível 0 — Bootstrap** | R$ 0 – R$ 2.500 | Corrigir P0, Cloud Credits, Orgânico + 10–20 primeiros pagantes | Solo (Pablo) | **R$ 0 → R$ 4.000** | Conversão Free→Pago ≥ 5% e 15+ clientes pagantes |
| **Nível 1 — Micro-Injeção** | **R$ 10.000** | Formalização + INPI + Validação de Tráfego Pago + Bancada Mínima + Vendas B2B | Solo + Contador | **R$ 4.000 → R$ 15.000** | CAC pago < R$ 35 (Starter) / < R$ 150 (Pro) e LTV/CAC > 3x |
| **Nível 2 — Tração / Anjo / Incubadora** | **R$ 50.000** | Escala Ads + Afiliados + Setup MacBook/Lab + Freelancer `pio run` + B2B Labs | Solo + 1 Dev PJ/Freela + Editor | **R$ 15.000 → R$ 40.000** | 120+ pagantes + 3 contratos Labs/Studio + `pio run` em beta |
| **Nível 3 — PIPE Fase 1 / Pre-Seed** | **R$ 150.000 – R$ 300.000** | Moat Tecnológico (`pio run` + `esptool-js` + KiCad + BOM BR) + Máquina B2B | 3–4 pessoas (Founder + 2 Devs + SDR/CS) | **R$ 40.000 → R$ 100.000+** | Churn Pro/Studio < 8% + 10 Labs + MRR > R$ 80k |
| **Nível 4 — PIPE Fase 2 / Seed** | **R$ 1.000.000 – R$ 1.500.000** | Internacionalização (EN/ES/Stripe) + PCB Afiliados + Escala LatAm/Global | 6–10 pessoas | **R$ 100.000 → R$ 350.000+** | > 30% receita em USD/EUR + ARR > R$ 3M |

---

### Detalhamento Cirúrgico: NÍVEL 1 — Como Alocar Exatamente **R$ 10.000**

**A Armadilha Mortal dos R$ 10.000:** O erro #1 de fundador de primeira viagem ao receber R$ 10.000 (de família, prêmio, projeto ou pré-incubação) é gastar R$ 8.500 num MacBook novo ou em agência de marketing e ficar com R$ 1.500 para fazer a empresa sobreviver. **Não faça isso.** Com R$ 10k, cada real tem que gerar **segurança jurídica, prova física real ou cliente pagante**.

#### Cenário 1A — Você JÁ tem um computador funcional para programar hoje (Recomendado!)
| Destino | Valor (R$) | % | Exatamente Onde Aplicar & Por Quê |
| :--- | :---: | :---: | :--- |
| **1. Tráfego Pago Validado (3 meses)** | **R$ 3.500** | 35% | R$ 1.000/mês no Mês 1 (teste de 3 criativos Meta/TikTok + Google Search intenção alta) + R$ 1.250/mês nos Meses 2–3 escalando **só o criativo vencedor** (com Pixel + CAPI corrigidos). |
| **2. Jurídico, CNPJ & Proteção IP (INPI)** | **R$ 1.500** | 15% | Abertura CNPJ/ME (Fator R) + Registro de Software INPI (~R$ 185) + Marca Mista Classes 42/09 (~R$ 284) + Certificado Digital A1 (~R$ 200) + revisão simples de Termos/LGPD. |
| **3. Infraestrutura Cloud & Ferramentas (6 meses)** | **R$ 1.500** | 15% | Reserva para Vercel Pro + Render Starter + Supabase Pro + API Gemini (enquanto aplica nos créditos Google/AWS/Microsoft para zerar isso!). |
| **4. Bancada Física IoT + Kit Áudio/Vídeo Reels** | **R$ 1.500** | 15% | ~R$ 750 em placas/sensores reais (3x ESP32, Arduino, STM32, RP2040, relé, OLED, DHT22, HX711, multímetro) + ~R$ 750 em microfone lapela sem fio (Hollyland/DJI) + braço overhead + luz LED para gravar Reels "ChatGPT vs Parvus na bancada". |
| **5. Parcerias com Micro-Criadores / Afiliados** | **R$ 1.000** | 10% | Impulsionamento conjunto ou cachê pequeno (R$ 150–250) para 4–5 canais nichados de ESP32/Arduino/Engenharia testarem a Parvus ao vivo + 25% de comissão recorrente. |
| **6. Reserva de Caixa / Contingência** | **R$ 1.000** | 10% | Colchão de segurança para imprevistos (estorno, contador, taxas, deslocamento para reuniões em Campinas/Piracicaba). |
| **TOTAL** | **R$ 10.000** | **100%** | **Retorno esperado (90–120 dias):** Sair de R$ 0 para **R$ 6.000 – R$ 15.000 de MRR** (pagando o MacBook com **lucro próprio** no Mês 4!). |

#### Cenário 1B — Seu computador atual está travando/quebrado e IMPEDE trabalhar ou apresentar
- Aloque no máximo **R$ 4.500 – R$ 5.500** num **MacBook Air M2 16GB seminovo/importado** (ou notebook Linux/Windows 16–32GB SSD NVMe de R$ 3.500–4.000) — **nunca** comprometa mais de 50% do caixa total em hardware pessoal!
- Os outros **R$ 4.500 – R$ 5.500** vão para: INPI + CNPJ (R$ 1.200), Bancada mínima + Mic (R$ 800), Infra 4 meses (R$ 1.000), Ads teste focado (R$ 1.500–2.500).

---

### Detalhamento Cirúrgico: NÍVEL 2 — Como Alocar **R$ 50.000** (Anjo Pequeno / Centelha / Prêmio / Lucro Acumulado)

Aqui o produto já tem clientes pagantes (MRR R$ 5k–15k) e validação clara de funil. Agora o capital compra **velocidade de engenharia, escala de aquisição e estrutura profissional**.

| Destino | Valor (R$) | % | Aplicação Exata |
| :--- | :---: | :---: | :--- |
| **1. Aquisição Escalada (Ads + Afiliados + SEO)** | **R$ 16.000** | 32% | R$ 2.500–3.500/mês em Meta/TikTok/Google Search por 4–5 meses + produção de criativos + programa de embaixadores em 10 faculdades (UNICAMP, USP, FATECs, SENAI). |
| **2. Engenharia de Moat (Freela/Dev PJ)** | **R$ 14.000** | 28% | Contratar 1 dev sênior embarcado/DevOps por projeto (2–3 meses) para subir o **worker de compilação `pio run` real** + **Flasher WebSerial `esptool-js`** + completar Tema Mineral e Assinatura Recorrente MP. |
| **3. Equipamentos de Trabalho + Lab Pro (Aqui entra o MacBook!)** | **R$ 12.000** | 24% | **MacBook Pro 14" M4 (ou Air M3/M4 24GB) (~R$ 9.000–10.500)** + **Bancada Nível 2** (fonte assimétrica 30V/5A, estação de solda, analisador lógico USB, placas das 8 famílias) (~R$ 1.500–2.500). |
| **4. Jurídico, Contabilidade, NFS-e Automática & Marca** | **R$ 4.000** | 8% | Assessoria jurídica para contratos B2B (Studio Lab / Parvus Classroom), integração automática de NFS-e (Focus NFe/eNotas), registro INPI finalizado. |
| **5. Caixa de Segurança / Operação & Viagens B2B** | **R$ 4.000** | 8% | Eventos (Agrishow, FIEE, Inova Unicamp, AgTech Garage), deslocamentos comerciais, infra de contingência. |
| **TOTAL** | **R$ 50.000** | **100%** | **Meta 6–9 meses:** **R$ 25.000 – R$ 45.000 MRR** (R$ 300k – R$ 540k ARR). |

---

### Detalhamento Cirúrgico: NÍVEL 3 — **R$ 250.000 – R$ 300.000** (PIPE FAPESP Fase 1 ou Pre-Seed)

*Atenção: No PIPE FAPESP, o dinheiro tem rubricas específicas (bolsas de pesquisa, material permanente/equipamentos de lab, serviços de terceiros, consumíveis) e **não** pode pagar tráfego pago (Meta/Google Ads). Portanto, use o PIPE para 100% da P&D e bancada, enquanto a receita recorrente do próprio SaaS (MRR) banca 100% do marketing e vendas!*

| Bloco | % | Valor (base R$ 250k) | Onde Aplicar |
| :--- | :---: | :---: | :--- |
| **1. P&D & Engenharia (Equipe Técnica)** | 45% | **R$ 112.500** | 1 Engenheiro Embarcado/Firmware + 1 Engenheiro Full-Stack/DevOps (9–12 meses): Compilador cloud `pio run` multi-MCU, `esptool-js` Flasher, Exportador nativo KiCad (`.kicad_sch`), base determinística de 100+ sensores validados fisicamente. |
| **2. Bancada de Homologação & Infraestrutura** | 25% | **R$ 62.500** | Estações de trabalho (MacBook Pro M4 Pro), osciloscópio digital 4 canais (Rigol/Siglent), analisador lógico, fonte programável, estação de retrabalho SMD, estoque completo dos 8 MCUs + shields industriais (RS-485, CAN, LoRa), servidores dedicados de compilação. |
| **3. Go-to-Market, Canal Acadêmico & B2B** | 20% | **R$ 50.000** | *(Se capital privado/caixa próprio)* SDR/Executivo Jr. para fechar SENAI/FATEC/Universidades (Parvus Classroom) + Software Houses (Studio Lab) + tráfego pago de alta escala + feiras setoriais. |
| **4. Jurídico, IP, Auditoria & Contingência** | 10% | **R$ 25.000** | Contratos institucionais, compliance LGPD/ISO, patente/software, reserva operacional. |
| **Meta de Saída (12 meses)** | — | — | **R$ 80.000 – R$ 120.000 MRR** (~R$ 1M–1,4M ARR) + produto com moat técnico comprovado pronto para Fase 2 / Global. |

---

### Detalhamento Cirúrgico: NÍVEL 4 — **R$ 1.000.000 – R$ 1.500.000** (PIPE Fase 2 / Seed)
- **40% Produto & IA Proprietária:** Fine-tuning/RAG determinístico sobre base de erros reais compilados, pré-layout PCB (EasyEDA/JLCPCB/Altium), suporte industrial ampliado (PLC/Opta/STM32H7/ESP32-P4).
- **35% Expansão Internacional (EN/ES) & Máquina de Vendas:** Versão em inglês/espanhol com Stripe ($29 / $79 / $149), parcerias com canais YouTube globais de eletrônica (EUA/Europa/LatAm), time comercial B2B para redes educacionais e integradores.
- **15% Infraestrutura Global & SRE:** Workers de compilação distribuídos (US/EU/BR), SLA 99,9%, suporte corporativo.
- **10% Governança, Jurídico Internacional & Reserva:** Estrutura societária pronta para receber receita em dólar/euro.
- **Meta de Saída (18–24 meses):** **R$ 250.000 – R$ 500.000+ MRR** (R$ 3M–R$ 6M+ ARR).

---

## 4. Guia Prático de Compra de Equipamentos (MacBook, Bancada IoT & Kit de Vendas)

### 4.1 Qual MacBook Comprar (E QUANDO Comprar)

Para quem constrói a Parvus Intelligence (TypeScript/React + Docker/PlatformIO + WebGL 3D + edição de Reels/Remotion + reuniões presenciais com empresários e incubadoras), o **Apple Silicon (M2/M3/M4)** é o melhor custo-benefício produtivo de longo prazo: bateria de 12–16h fora da tomada (crucial em feiras/reuniões), silêncio total na gravação de vídeos, compilação instantânea e percepção imediata de profissionalismo na mesa de negócios.

**Mas atenção à regra de caixa:** *MacBook é ferramenta de alavancagem, nunca troféu que seca o capital de giro.*

| Seu Momento de Caixa | Modelo Recomendado | Especificação Mínima Obrigatória | Faixa de Preço BR (Ref. 2026) | Por Que Este Modelo |
| :--- | :--- | :--- | :---: | :--- |
| **Caixa ≤ R$ 10k** *(se já tem PC que roda VS Code)* | **Não comprar ainda** (fazer upgrade pontual) | SSD NVMe + 16GB RAM + Monitor externo 24" IPS | R$ 600 – R$ 1.200 | Protege 90% do caixa para tráfego, INPI e vendas. Compra o MacBook com lucro do Mês 3–4! |
| **Caixa R$ 10k–20k** *(se está sem máquina boa)* | **MacBook Air 13" M2 ou M3** *(seminovo confiável ou importado)* | **16GB RAM (OBRIGATÓRIO!)** · 256GB ou 512GB SSD | R$ 5.200 – R$ 7.200 | **NUNCA compre 8GB de RAM** — Docker + VS Code + Chrome WebGL + Remotion travam em 8GB. 16GB resolve 95% da rotina. |
| **Caixa R$ 30k–50k+** *(ou MRR > R$ 10k/mês)* | **MacBook Pro 14" M4 (base) ou M3 Pro** *(Sweet Spot Oficial)* | **16GB ou 24GB RAM** · **512GB ou 1TB SSD** | R$ 10.500 – R$ 14.500 | **O melhor computador para o fundador:** tela XDR 120Hz impecável para demos, **porta HDMI nativa** (conecta em qualquer projetor de empresário/incubadora sem adaptador falhar!), cooler ativo para renderizar vídeos Remotion e rodar containers Docker/PlatformIO pesados. |
| **Caixa R$ 150k+ (PIPE / Seed)** | **MacBook Pro 14" M4 Pro** | **24GB ou 36GB RAM** · **1TB SSD** | R$ 15.500 – R$ 19.500 | Sob medida para rodar LLMs locais, containers pesados de compilação `pio run` e edição 4K sem aquecer. |

**Acessórios Obrigatórios para o MacBook (R$ 350 – R$ 700 total):**
1. **Hub USB-C com HDMI + USB-A + Ethernet** (Anker / Ugreen — ~R$ 180–280): Essencial porque placas ESP32/Arduino usam cabos USB-A/micro-USB/USB-C e projetores antigos usam HDMI.
2. **Case rígida / Sleeve acolchoada** (~R$ 120): Você vai circular entre SBO, Americana, Piracicaba e Campinas.
3. **SSD Externo NVMe 1TB** (~R$ 450, se comprar Mac de 256/512GB): Para guardar vídeos brutos dos Reels, backups e projetos pesados sem pagar R$ 2.000 extra pelo upgrade de SSD da Apple.

---

### 4.2 Bancada Física IoT (Para Testar, Homologar e Provar Ao Vivo)

Uma empresa de IA para hardware **PRECISA** de hardware real na mesa. Além de validar tecnicamente que o firmware gerado funciona de verdade, **vídeos da placa física acendendo/lendo sensor convertem 4x mais** que captura de tela pura!

#### Kit Bancada Nível 1 — Essencial (Orçamento: **~R$ 750 – R$ 950**)
*Compra imediata — cabe confortavelmente mesmo no cenário de R$ 10k.*
- **Microcontroladores (núcleo de demanda):**
  - 3x **ESP32 DevKit V1 / WROOM-32** (~R$ 35–45 cada = R$ 120)
  - 1x **ESP32-S3 DevKitC** (~R$ 55)
  - 1x **Arduino Uno R3** + 1x **Raspberry Pi Pico (RP2040)** + 1x **STM32F103C8T6 (Blue Pill) + ST-Link V2** (~R$ 140 total)
- **Sensores e Atuadores (casos de uso reais que mais vendem):**
  - 1x Sensor Temperatura/Umidade **DHT22** + 1x **DS18B20** à prova d'água (caso Câmara Fria!) (~R$ 45)
  - 1x **BME280** (Estação Meteorológica) + 1x **Display OLED 0.96" I2C SSD1306** (~R$ 55)
  - 1x **Módulo Relé 2 ou 4 canais Optoisolado** + 1x **Sensor Umidade de Solo Capacitivo** (AgroTech!) (~R$ 45)
  - 1x **Célula de Carga + Módulo HX711** (Balança/Silo) + 1x **Módulo Conversor RS-485 MAX485** (~R$ 55)
- **Montagem & Medição Básica:**
  - 2x Protoboards 830 pontos + kit Jumpers M-M / M-F / F-F + kit resistores/LEDs/botões (~R$ 90)
  - **Multímetro Digital confiável** (Minipa ET-1002 / UNI-T UT33D+) (~R$ 110–150)
  - **Analisador Lógico USB 24MHz 8 canais** (compatível PulseView/Saleae — ~R$ 60! Vale ouro para debugar I2C/SPI/UART)
  - 2x Cabos USB-C e Micro-USB **blindados de dados** (nunca cabo só de carga!) (~R$ 60)

#### Kit Bancada Nível 2 — Homologação Profissional (Orçamento: **~R$ 3.500 – R$ 5.500** · Comprar no Nível 2 ou PIPE)
- **Fonte de Bancada Digital Ajustável 30V 5A** (proteção contra curto — ~R$ 450–650)
- **Estação de Solda com controle de temperatura** (Miniware TS101 ou Hakko FX-888D / Yaxun — ~R$ 400–900)
- **Osciloscópio Digital 2 ou 4 canais 100MHz** (FNIRSI portátil para demos ~R$ 800 ou **Rigol DS1054Z / DHO804** de bancada ~R$ 2.500–3.500)
- **Placas Industriais:** 1x **Arduino Opta WiFi** (~R$ 1.200) + módulo **LoRa SX1278/Heltec** + transceiver **CAN MCP2515** (para validar os perfis industriais no Studio Lab!).

---

### 4.3 Kit Audiovisual & Reunião (Vender em Call + Gravar Reels de Alta Conversão)

Regra comprovada de vídeo e call B2B: **Áudio limpo + iluminação frontal valem 10x mais do que câmera cara.** Seu celular atual já grava 1080p/4K suficiente; invista no que transforma a percepção de autoridade:

| Item | Modelo Sugerido | Preço Estimado (R$) | Impacto Real |
| :--- | :--- | :---: | :--- |
| **Microfone Lapela Sem Fio (Celular + PC)** | Hollyland Lark M2 ou DJI Mic Mini (ou Boya BY-V2 no início) | R$ 180 (Boya) – R$ 650 (Lark M2) | Elimina eco em Reels e deixa sua voz com peso de autoridade nas calls com empresários. |
| **Suporte Articulado Overhead (Mesa)** | Braço articulado de mesa para celular | R$ 100 – R$ 160 | Permite filmar de cima (top-down) sua mão ligando o ESP32 + tela do notebook rodando a Parvus. |
| **Iluminação Key Light Compacta** | Bastão LED / Painel LED bicolor mesa (Ulanzi / Vijim) | R$ 180 – R$ 300 | Rosto bem iluminado em calls no Google Meet/Zoom + iluminação limpa na placa de circuito. |
| **Tapete Antiestático Preto/Cinza (Bancada)** | Manta de silicone ESD preta/cinza escura | R$ 80 – R$ 130 | Estética **Event Horizon** nos vídeos! Fundo preto fosco com a placa ESP32 dá visual de laboratório Apple/Vercel. |

---

## 5. Checklist de Execução: Os Próximos 30 / 60 / 90 Dias

- **Dias 1–15 (Blindar a Máquina):** Fechar P0-01 a P0-07 no código + aplicar no Google Cloud for Startups e Microsoft Founders Hub + comprar Kit Bancada Nível 1 + lapela.
- **Dias 16–30 (Motor Comercial Ligado):** Ativar Cupom Estudante `EDU50`, começar 3 Reels/semana na bancada real, iniciar abordagem ativa de 20 integradores/software houses + 5 coordenadores de FATEC/SENAI/Unicamp da região usando o Playbook Comercial (`06-playbook-comercial-reunioes-networking-e-b2b.md`).
- **Dias 31–60 (Validar Tráfego & Submeter Incubação):** Rodar R$ 1.000–1.500 em Meta/TikTok/Google Search com Pixel+CAPI, medir CAC real, fechar primeiros 20–35 pagantes (MRR R$ 3k–7k) e agendar conversa na **Inova Unicamp** e **AgTech Garage**.
- **Dias 61–90 (Escalar o Vencedor & Estruturar PIPE):** Dobrar verba só no canal com melhor LTV/CAC, contratar freelancer/dev para o protótipo do `pio run` cloud e estruturar a proposta técnica do **PIPE FAPESP Fase 1**.
