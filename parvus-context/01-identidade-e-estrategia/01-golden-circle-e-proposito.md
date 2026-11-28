# Golden Circle, Propósito, Missão, Visão e Valores — Parvus Intelligence

> Baseado no framework **Golden Circle** (Simon Sinek), consolidado com o **Manifesto Anti-Slop** e **reestruturado** para refletir o propósito real e defensável da Parvus Intelligence no mercado de 2026–2027.

---

## 1. O Golden Circle (De Dentro para Fora)

```text
         ┌─────────────────────────────────────────────────────┐
         │                     WHAT (O QUÊ)                    │
         │  Plataforma SaaS / IDE de IA que compila briefings  │
         │  em Hardware Auditado + Firmware C++ + Wokwi +      │
         │  WebSerial USB + Backend Docker/MQTT/SQL + ZIP      │
         │   ┌─────────────────────────────────────────────┐   │
         │   │                HOW (COMO)                   │   │
         │   │  Engenharia Determinística (Anti-Slop):     │   │
         │   │  Perfis de 8 silícios, auditor elétrico     │   │
         │   │  pino-a-pino (3.3V/5V, strapping, ADC1),    │   │
         │   │  Gêmeo Digital SSOT e soberania total       │   │
         │   │    ┌───────────────────────────────────┐    │   │
         │   │    │          WHY (POR QUÊ)            │    │   │
         │   │    │  Acreditamos que construir no     │    │   │
         │   │    │  mundo físico não deveria exigir  │    │   │
         │   │    │  semanas de dor, placas queimadas │    │   │
         │   │    │  e código quebrado. Queremos dar  │    │   │
         │   │    │  a qualquer criador o poder de    │    │   │
         │   │    │  tirar hardware real do papel     │    │   │
         │   │    │  com a mesma velocidade do        │    │   │
         │   │    │  software moderno.                │    │   │
         │   │    └───────────────────────────────────┘    │   │
         │   └─────────────────────────────────────────────┘   │
         └─────────────────────────────────────────────────────┘
```

### WHY — Por que a Parvus Intelligence existe?
- No software, uma pessoa com uma ideia hoje cria um app funcional em horas. **No mundo físico (hardware e IoT), a barreira ainda parece os anos 2000:** datasheets de 600 páginas, pinos de boot que travam a placa, sensores de 5V queimando portas de 3.3V, semanas esperando peças chegarem da China e 4 stacks desconexas (C++, eletrônica, MQTT/Docker e dashboard web).
- Quando estudantes, makers ou devs recorrem a IAs genéricas (ChatGPT, Claude), recebem **alucinação elétrica**: código com `delay()` travando o microcontrolador, pinos de strapping conflitando, ADC2 morto pelo Wi-Fi e diagramas que não batem com o firmware.
- **Nosso Porquê:** **Acabar com o abismo punitivo entre a ideia e o hardware físico funcionando.** Democratizar a engenharia embarcada e de IoT para que estudantes, makers, desenvolvedores e pequenas equipes construam dispositivos reais em horas — não em meses — sem medo de queimar a bancada.

### HOW — Como fazemos isso de forma diferente?
1. **Engenharia Determinística (Filosofia Anti-Slop):** A IA nunca "chuta" a pinagem sozinha. Um motor determinístico em TypeScript (`siliconProfiles.ts`, `industrialSizingEngine.ts`, `iotAuditorHelper.ts`, `iotRepairHelper.ts`) valida matematicamente tensões, barramentos I2C/SPI/UART/CAN/Modbus, strapping pins e canais ADC antes da entrega.
2. **Paridade SSOT (Single Source of Truth):** O mesmo contrato de hardware alimenta o `config.h`, o `main.cpp`, o esquemático SVG ortogonal, a tabela CSV de pinagem, o `diagram.json` do Wokwi, o Gêmeo Digital e o servidor Node.js. Nada diverge.
3. **Síntese Vertical Ponta a Ponta (Full-Stack Ciberfísico):** Enquanto ferramentas de EDA param no circuito e IAs de código param na tela web, a Parvus entrega o **ecossistema vivo inteiro**: firmware C++ (PlatformIO/Arduino) + simulação Wokwi + calibração USB no navegador (WebSerial) + backend Docker/MQTT/SQL + manual de bancada PDF + lançador 1-clique.
4. **Soberania Intelectual Total (Zero Vendor Lock-In):** Tudo é exportado em padrões abertos da indústria. 100% da propriedade intelectual pertence ao usuário, sem royalties e sem nuvem proprietária obrigatória.

### WHAT — O que entregamos hoje?
- Uma **IDE Web de Prototipagem Rápida de Hardware, Firmware C++ e IoT Full-Stack** (com suporte a 8 famílias de microcontroladores, foco principal em ESP32 + Wokwi + PlatformIO), operando em modelo SaaS com degustação gratuita na tela e planos acessíveis em Reais via PIX/Cartão.

---

## 2. Missão, Visão e Novos Propósitos Alinhados ao Mercado (2026–2028)

### Missão (Hoje)
> **Transformar qualquer briefing técnico em um protótipo de hardware + software validado, simulável e pronto para bancada em minutos — eliminando retrabalho, erros de pinagem e meses de setup manual.**

### Visão (3 Anos — 2026 a 2029)
> **Tornar-se o compilador padrão da América Latina (e referência global) para engenharia ciberfísica assistida por IA: o caminho mais rápido da ideia em texto até o dispositivo gravado via USB e pronto para produção em placa.**

### Novos Propósitos Estratégicos (Adicionados após Reestruturação de Mercado)
Em vez da narrativa antiga e desconectada de *"infraestrutura militar/industrial pesada que substitui engenheiros sêniores"*, a Parvus adota **4 propósitos concretos e comercialmente vencedores**:

1. **Propósito Acadêmico — "O Copiloto de Bancada da Engenharia Brasileira":**
   Ser a ferramenta nº 1 de estudantes de Engenharia, FATECs, IFs e SENAI para TCCs, Iniciação Científica e laboratórios — reduzindo reprovações por atraso, queima de componentes em laboratório e a curva frustrante de configuração de ESP32/PlatformIO.
2. **Propósito Builder / Dev — "A Ponte para Devs de Software Entrarem no Mundo Físico":**
   Permitir que milhões de desenvolvedores Web/Mobile/Backend criem PoCs reais de IoT (com Docker, MQTT, SQL e WebSerial que já falam a língua deles) sem precisar virar engenheiros eletrônicos antes do primeiro protótipo.
3. **Propósito Econômico — "Multiplicador de Margem para Integradores e Freelancers":**
   Permitir que consultores independentes, software houses e pequenos integradores entreguem PoCs funcionais para clientes locais (agro, câmaras frias, monitoramento, automação predial) em dias em vez de meses, com documentação White-Label.
4. **Propósito Técnico — "Do Zero-Mock ao Zero-Friction (Compilação + Flash no Browser)":**
   Evoluir o motor para validar compilação C++ real em nuvem e gravar direto na placa via navegador (`WebSerial + esptool-js`), eliminando até a dor de instalar drivers e IDEs no primeiro contato.

---

## 3. Valores Inegociáveis (Cultura & Manifesto Anti-Slop)

| Valor | O que significa na prática | O que rejeitamos |
| :--- | :--- | :--- |
| **1. Engenharia Real > Hype** | Cada tela, código e pino precisa fazer sentido físico. Se algo é simulado ou estimado, deixamos explícito. | Métricas falsas (`MEM/PING` hardcoded), código decorativo, promessas irreais ("churn zero", "certificação industrial automática"). |
| **2. Contenção & Rigor** | Design limpo, hierarquia clara, números tabulares, zero ruído visual (*Event Horizon / Apple standard*). | Estética clichê de IA cyberpunk, excesso de badges piscando, jargão inflado. |
| **3. Soberania do Criador** | O cliente é dono de 100% do código, esquemático e BOM. Padrões abertos (PlatformIO, Wokwi, KiCad CSV, Docker). | Aprisionamento em nuvem proprietária, royalties escondidos ou código ofuscado no export. |
| **4. Builder para Builder** | Comunicação direta, humana, técnica e honesta — de quem já queimou pino de ESP32 para quem está na bancada agora. | Falar como consultoria corporativa fria ou multinacional fictícia. |
| **5. Economia Sustentável** | Transparência de custos, margens saudáveis (>60%), preços compatíveis com o poder de compra brasileiro. | Escadas invertidas, créditos infinitos que geram prejuízo em API ou paywalls desonestos. |
