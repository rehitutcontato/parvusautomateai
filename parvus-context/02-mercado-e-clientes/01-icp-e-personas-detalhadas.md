# ICP (Ideal Customer Profile), Personas Detalhadas e Anti-ICPs — Parvus Intelligence

> Definido com base nas auditorias comerciais de Out–Nov/2026 e validado contra o produto real entregue hoje pela plataforma.

---

## 1. Matriz Resumo dos 4 ICPs Prioritários

| Prioridade | ICP | Dor Principal | Plano Alvo | Ticket Alvo | Ciclo de Compra | Volume vs. LTV |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| **#1** | **Estudantes de Engenharia, TI & Técnicos (TCC / IC / SENAI / FATEC)** | Prazo estourando, código C++ não compila, medo de queimar ESP32 antes da banca | Starter / Cupom Estudante | R$ 49–97 | Impulso / Urgência (1–3 dias) | **Altíssimo volume**, baixo LTV (1–2 meses, pico em Maio/Jun e Out/Nov) |
| **#2** | **Makers Avançados & Devs de Software Criando IoT** | Sabem programar web/backend, mas travam em eletrônica, pinagem, MQTT e boilerplate C++ | Starter → Pro Builder | R$ 97–297/mês | Curto (3–7 dias) | Volume médio-alto, LTV médio (4–8 meses) |
| **#3** | **Integradores Autônomos, Freelancers & Consultores IoT** | Precisam entregar PoC funcional em 48h para fechar contratos de R$ 5k–25k sem contratar eng. embarcado | Pro Builder → Studio Lab | R$ 297–549/mês | Curto-médio (7–14 dias) | **Melhor margem/LTV** (8–18 meses) |
| **#4** | **Laboratórios Universitários, SENAI, Software Houses & Startups Agro/IoT** | Padronizar protótipos, evitar queima em aulas práticas e entregar documentação White-Label | Studio Lab / Parvus Classroom | R$ 549/mês ou R$ 1,2k–2,5k/sem | Consultivo (15–45 dias) | Baixo volume inicial, **altíssimo LTV e retenção** |

---

## 2. Personas Detalhadas

### Persona 1 — "Lucas", o Estudante de Engenharia sob Pressão de TCC (ICP #1 — Aquisição Rápida)
- **Perfil:** 21–26 anos, cursando Engenharia Elétrica, Mecatrônica, Controle e Automação, Engenharia de Computação, ADS ou Técnico em Automação (USP, UNICAMP, UNESP, FATECs, IFs, SENAI, particulares).
- **Contexto:** Faltam 20 dias para entregar o TCC ou projeto integrador. Já tentou pedir o código ao ChatGPT, mas o ESP32 entra em boot loop (GPIO 12 puxado para cima), o sensor DHT22/HX711 não lê quando o Wi-Fi liga (ADC2) e o orientador cobra um esquemático decente + dashboard web.
- **Orçamento:** Sensível a preço (bolsa/estágio de R$ 600–R$ 1.800). Paga rápido via **PIX** se enxergar salvação imediata.
- **Gatilho de Compra:** Ver a 1ª geração grátis rodando na tela + arquivo `diagram.json` abrindo no Wokwi + lista de materiais (BOM) e manual de montagem prontos para anexar no TCC.
- **Canais:** Instagram Reels, TikTok, YouTube Shorts, grupos de WhatsApp da faculdade, buscas no Google/ChatGPT (*"IA que gera circuito ESP32 e Wokwi"*).
- **Oferta Ideal:** Free Trial (vê o resultado) → **Starter R$ 97** (ou **Cupom Estudante R$ 49 / Passe TCC R$ 67** recomendado).

---

### Persona 2 — "Rafael", o Dev Full-Stack / Maker Curioso (ICP #2 — Conversão PLG)
- **Perfil:** 24–38 anos, desenvolvedor TypeScript/Node/Python ou maker entusiasta. Tem um ESP32/Arduino na gaveta, usa VS Code, Docker e Git diariamente.
- **Contexto:** Quer automatizar a casa, montar um monitor de energia/aquário/estufa ou testar uma ideia de startup IoT no fim de semana, mas odeia perder 6 horas caçando pinout em datasheet PDF e configurando `platformio.ini` + broker MQTT.
- **Orçamento:** Acostumado a pagar SaaS (Cursor $20, Vercel $20, ChatGPT $20). Enxerga **R$ 97 a R$ 297/mês** como barato se economizar um fim de semana inteiro.
- **Gatilho de Compra:** Soberania de código (VS Code + PlatformIO + Docker Compose + WebSerial sem drivers), zero código "fake" e estética limpa estilo Vercel/Linear.
- **Canais:** YouTube tech, X/Twitter, Reddit (`r/esp32`, `r/arduino`, `r/brdev`), LinkedIn, GEO (Perplexity/ChatGPT Search).
- **Oferta Ideal:** **Starter R$ 97/mês** → upgrade natural para **Pro Builder R$ 297/mês**.

---

### Persona 3 — "André", o Integrador IoT / Dono de Pequena Software House (ICP #3 — Motor de Lucro)
- **Perfil:** 28–48 anos, freelancer sênior ou sócio de agência/software house regional (atende frigoríficos, galpões, agro, clínicas, comércios, condomínios).
- **Contexto:** Recebe pedidos como *"preciso monitorar a temperatura de 4 câmaras frias com alerta no WhatsApp"* ou *"quero contar peças numa esteira e jogar no meu ERP"*. Cobra **R$ 5.000 a R$ 25.000** pelo projeto, mas não tem um engenheiro embarcado CLT (que custaria R$ 10k–15k/mês).
- **Orçamento:** Decisão 100% racional por **ROI**. Pagar **R$ 297 ou R$ 549/mês** para entregar um projeto de R$ 10.000 em 3 dias é trivial.
- **Gatilho de Compra:** **White-Label** (entregar PDF técnico e código sem a marca Parvus), múltiplos assentos (Studio Lab = 3 seats), protocolos Modbus RS-485/MQTT/Docker, NFS-e e suporte direto via WhatsApp.
- **Canais:** Google Search (*"prototipagem iot esp32"*, *"monitoramento câmara fria esp32"*), LinkedIn, indicação de outros devs, WhatsApp consultivo.
- **Oferta Ideal:** **Pro Builder R$ 297/mês** ou **Studio Lab R$ 549/mês** (ou Anual 10=12).

---

### Persona 4 — "Prof. Marcelo", Coordenador de Laboratório / SENAI / Inovação (ICP #4 — B2B Educacional)
- **Perfil:** 35–60 anos, professor de sistemas embarcados/mecatrônica (FATEC, IF, SENAI, USP, UNICAMP, universidades privadas) ou gestor de lab de inovação.
- **Contexto:** Todo semestre alunos queimam ESP32s e sensores na bancada por erro de ligação e travam semanas no setup inicial antes de aprender a lógica real de controle.
- **Orçamento:** Verba departamental ou projeto de extensão (R$ 1.200–R$ 5.000/semestre), exige **NFS-e** e clareza pedagógica.
- **Gatilho de Compra:** Simulação obrigatória no Wokwi antes da placa física + redução de queima de peças + múltiplos assentos.
- **Oferta Ideal:** **Studio Lab (R$ 549/mês)** hoje → **Parvus Classroom / Labs** (licença semestral por turma no Roadmap H2 2027).

---

## 3. Anti-ICPs (Para Quem NÃO Vender Agora)

Economize 100% do budget de marketing e energia comercial **excluindo** estes perfis no estágio atual (2026–2027):

| Anti-ICP | Por que NÃO atacar agora |
| :--- | :--- |
| **Indústria Pesada / Defesa / Automotiva / Médica Crítica** | Exige certificação INMETRO/ANATEL/ISO 13485/IEC 61508, ensaios em câmara anecoica (EMI/EMC), ART assinada no CREA e ciclos de venda de 9–18 meses. Prometer substituir isso destrói credibilidade. |
| **Público "Quero Criar um App de Delivery / SaaS Puro" (Sem Hardware)** | Mercado saturado por Lovable, Bolt, v0 e Cursor. A Parvus perde diferenciação quando vendida como gerador genérico de web apps ou fluxos de marketing tipo n8n. |
| **Caçadores de Tudo Grátis (Zero Intenção de Compra)** | Cada geração grátis consome API paga. Sem hCaptcha, confirmação de e-mail e trava de 1 conta/telefone, drenam o caixa sem converter. |
| **Empresas Buscando Fabricação Física Chave-na-Mão** | A Parvus entrega engenharia digital (código, esquemático, BOM, Docker, simulação), **não** fabrica nem monta placas físicas sob encomenda. |
