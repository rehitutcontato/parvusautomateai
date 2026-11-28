# Reestruturação Crítica de Mercado — O Que Não Faz Sentido vs. O Que Fazer no Lugar

> **Objetivo deste documento:** Cumprir o pedido explícito do fundador: *"Estude, reestruture o que não faz sentido no mercado, adicione novos propósitos alinhados ao que faz sentido no lugar"*.
> Esta é uma auditoria **brutalmente honesta** baseada no código real, nas auditorias anteriores e no benchmark competitivo global de **Novembro de 2026**.

---

## 1. O Que NÃO Faz Sentido Hoje (E Precisa Ser Reestruturado)

### Desalinhamento 1 — A Promessa *"A 1ª IA Geradora de Hardware do Mundo"*
- **Onde aparece:** `index.html`, `public/llms.txt`, `public/llms-full.txt`, `public/ai.txt`, `FaqSection.tsx`.
- **Por que é frágil no mercado de 2026:**
  - Globalmente já existem **Flux.ai** (Copilot de ECAD/PCB), **Cirkit Designer** (IA para circuitos Arduino/ESP32 + simulação + BOM), **Quilter.ai** (roteamento PCB por IA) e **Embedder**.
  - Um engenheiro, professor ou investidor que fizer uma busca de 10 segundos no Google/Perplexity verá essas ferramentas e **perderá confiança** se achar que a Parvus está exagerando o pioneirismo global.
- **O que colocar no lugar (100% verdadeiro, defensável e mais forte):**
  - **Posição Brasil/LatAm:** *"A 1ª Plataforma Brasileira de IA para Engenharia de Hardware, Firmware C++ e IoT Full-Stack."*
  - **Diferencial Global Real:** *"A única plataforma que sintetiza o **stack ciberfísico inteiro** em um único fluxo — do esquemático auditado e firmware C++ PlatformIO à simulação Wokwi, telemetria WebSerial USB e backend Docker/MQTT/SQL."* (Nem Flux, nem Cirkit, nem Wokwi, nem Lovable entregam essa cadeia completa ponta a ponta!)

### Desalinhamento 2 — Prometer *"60 Segundos"* ou *"30 Segundos"* vs. *"3 Minutos"* vs. *"Menos de 4 Minutos"*
- **Onde aparece:** `llms.txt` diz `60 segundos`; `brandbook` diz `30 segundos`; `LandingPage.tsx` (Hero) diz `3 minutos`; `HowItWorksSection.tsx` diz `menos de 4 minutos`; `server.ts` configura timeout de até `600s` (10 minutos) e na Vercel o limite serverless é `60s`!
- **Por que quebra confiança:** Quando uma geração complexa de hardware + healing leva 90–140 segundos, quem leu "30 segundos" acha que o sistema travou e fecha a aba.
- **O que colocar no lugar:**
  - **Unificar a promessa de tempo** em todo o site e docs para **"em poucos minutos"** (ou **"em ~2 minutos"**), enfatizando o contraste real: **"De semanas de bancada para minutos."**

### Desalinhamento 3 — Promessa de *"Zero Risco / Zero Colisão"* Sem Compilação Real em Nuvem
- **Onde aparece:** `CreativeReelsSection.tsx`, `MarketInvestorsSection.tsx`, `AntiSlopPhilosophySection.tsx`.
- **Por que é arriscado:**
  - Hoje a auditoria elétrica (`iotAuditorHelper.ts` + `iotRepairHelper.ts`) realmente corrige strapping pins, ADC2/Wi-Fi, níveis lógicos e pinagem SSOT — isso é excelente e muito superior ao ChatGPT.
  - **Porém**, o servidor ainda **não executa `pio run` (compilador GCC/PlatformIO real)** antes de entregar o ZIP, e eletrônica física envolve erros de montagem do usuário, fontes ruins ou ruído externo. Prometer *"Zero Risco"* absoluto pode gerar frustração ou responsabilidade indevida.
- **O que colocar no lugar:**
  - Trocar *"Zero risco de danos"* por **"Auditoria elétrica preventiva antes da bancada"** e **"Validação pino a pino contra os erros mais comuns que queimam ESP32 (strapping, ADC2/Wi-Fi e 3.3V/5V)"**.
  - **Evolução de produto (H2 2027):** Adicionar compilação real `pio run` em worker isolado para poder exibir o selo autêntico **`BUILD PASS (PlatformIO)`**.

### Desalinhamento 4 — Barreira de Entrada para Estudantes (R$ 97/mês Recorrente)
- **Onde aparece:** `src/lib/pricing.ts` atual tem apenas 3 planos recorrentes (`Starter R$ 97/mês`, `Pro R$ 297/mês`, `Studio R$ 549/mês`).
- **Por que trava volume no ICP #1:**
  - O próprio ICP #1 da Parvus são **estudantes de engenharia, FATEC, IF e SENAI** fazendo TCC ou projetos semestrais.
  - Para um universitário brasileiro com bolsa de R$ 400–R$ 800, pagar **R$ 97/mês** recorrente (mesmo sem fidelidade) gera fricção psicológica alta — especialmente quando Wokwi é gratuito para projetos públicos e o ChatGPT Plus custa ~R$ 110/mês fazendo tudo na vida dele.
  - Além disso, muitos estudantes precisam **apenas de 1 TCC (2 a 3 iterações)** em um único mês e têm pavor da palavra "assinatura".
- **O que colocar no lugar (Reestruturação Comercial Cirúrgica):**
  - Manter a escada principal limpa (`Starter R$ 97/mês`, `Pro Builder R$ 297/mês`, `Studio Lab R$ 549/mês`), **MAS** introduzir duas válvulas de captura de alta margem:
    1. **Oferta Estudante / TCC (`Cupom EDU50` ou Passe Estudante):** **R$ 49** (3 gerações + exportação `.ZIP` válida por 30–60 dias, verificável por e-mail `.edu.br` / `.usp.br` / `.unicamp.br` / `.fatec.sp.gov.br` / `.senai.br` ou campanha direcionada). Como o custo real de 3 gerações no Gemini Flash é **R$ 2,50 a R$ 6,00** (e não R$ 12!), a margem líquida passa de **75%** e captura 3x mais estudantes!
    2. **Pacote Top-Up para Assinantes:** `+10 gerações por R$ 149` para evitar que quem está no Starter ou Pro fique travado no meio de um projeto.

### Desalinhamento 5 — Espaço Desperdiçado com Narrativa de "Indústria Pesada / Investidores $1.2T / Snake Game"
- **Onde aparece:**
  - `AntiSlopPhilosophySection.tsx` ainda embute o **`SnakeGame.tsx`** dentro da aba "Infraestrutura de dados" da landing page!
  - `MarketInvestorsSection.tsx` (em `#investidores`) ainda cita **`$1.2T+`** como mercado endereçável (número genérico de IoT global que investidores experientes de VC descartam na hora) e mistura discurso de defesa/indústria pesada.
  - `DOCUMENTACAO_SISTEMA.md` e `MANUAL_DE_IMPLEMENTACAO_INDUSTRIAL.md` ainda falam em planos antigos (`R$ 99/297/997`) ou tom excessivamente corporativo/industrial.
- **O que colocar no lugar:**
  - **Remover `SnakeGame.tsx` da Landing Page** (pode ficar apenas como easter-egg ou dentro da tela de espera `GenerationArcadeScreen` onde o PCB Trace Router já faz muito mais sentido!).
  - **Substituir o TAM genérico de `$1.2T` por um TAM/SAM/SOM bottom-up crível** (ver `02-mercado-e-clientes/04-tam-sam-som-e-tese-investidores.md`): número real de estudantes de engenharia/TI no Brasil, makers ativos, integradores e laboratórios SENAI/universitários.
  - **Manter os 8 perfis de silício (STM32, Opta, Mega, RP2040) como *power-feature* para Pro/Studio**, mas liderar o marketing e onboarding com o que gera 80% da demanda imediata: **ESP32 + Arduino + Wokwi + PlatformIO + WebSerial + Docker**.

### Desalinhamento 6 — Software Genérico ("WhatsApp para Leads / E-mails") vs. Posicionamento de Hardware/IoT
- **Onde aparece:** `DOCUMENTACAO_SISTEMA.md` e `TemplatesFlow.tsx` ainda misturam templates de "automação de e-mail / leads WhatsApp" com "hardware IoT".
- **Por que dilui a marca:** O mercado de automação de WhatsApp/e-mail está 100% saturado (n8n, Make, Zapier, Manychat, Typebot). Tentar competir com n8n dilui o posicionamento único da Parvus.
- **O que colocar no lugar:**
  - **Software na Parvus existe como *companion* do Hardware e de Sistemas Ciberfísicos** (dashboards de telemetria, APIs de ingestão MQTT, alertas WhatsApp disparados por sensores físicos, bancos de séries temporais, backends de automação operacional). Não vender a Parvus como "outro clone de n8n/Zapier".

### Desalinhamento 7 — Exportação Bloqueada Após Expirar o Plano (Regra Punitiva vs. Retenção Saudável)
- **Onde aparece:** Migração `20261106020000` zera `exportacoes_limite = 0` quando o plano expira, bloqueando o download até de projetos que o usuário **já pagou para gerar** antes de expirar! (A `FAQ` diz "você mantém tudo o que já baixou no computador", mas quem esqueceu de baixar perde o acesso ao próprio projeto pago).
- **O que colocar no lugar (já recomendado na Auditoria 2):**
  - **Exportação pertence ao projeto pago (`projects.exportavel = true`), nunca ao status futuro do plano.** Se o plano expirar (`lapsed`), **bloqueia novas gerações**, mas **mantém o download dos projetos já pagos** (exceto em estorno/chargeback). Isso elimina reclamações no Reclame Aqui/Procon e aumenta drasticamente a confiança na marca.

---

## 2. Resumo Executivo: Antes vs. Depois da Reestruturação

| Dimensão | Modelo Antigo (Ruído / Desalinhado) | Modelo Reestruturado (Alinhado ao Mercado 2026) |
| :--- | :--- | :--- |
| **Categoria** | "1ª IA de hardware do mundo / infraestrutura crítica" | **"IDE de IA Full-Stack para Hardware, Firmware C++ e IoT"** (líder BR/LatAm, única ponta a ponta) |
| **Promessa Central** | "Zero risco em 30–60 segundos" | **"De semanas de bancada para minutos: pinagem auditada, firmware PlatformIO, Wokwi e Docker prontos"** |
| **Foco de Produto** | Mistura de clones de n8n + indústria pesada 4.0 | **ESP32/Arduino/STM32 + Wokwi + WebSerial + Backend IoT Companion** |
| **Entrada Comercial** | R$ 97/mês como única porta (ou R$ 1.290 antes) | **Free (1 preview)** → **Estudante/TCC (R$ 49)** → **Starter (R$ 97)** → **Pro (R$ 297)** → **Studio Lab (R$ 549)** + **Classroom B2B** |
| **Direito de Exportação** | Some se esquecer de baixar antes de vencer | **Projeto gerado com crédito pago é seu para sempre**; expiração bloqueia apenas novas gerações |
| **Moat de Longo Prazo** | Apenas prompts + heurística JS | **Compilação real `pio run` na nuvem + Flash USB no browser (`esptool-js`) + Export KiCad + BOM Brasil** |
