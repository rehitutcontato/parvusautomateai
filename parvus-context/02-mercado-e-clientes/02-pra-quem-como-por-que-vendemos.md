# Matriz Comercial: Pra Quem, Pra Quê, Por Quê e Como Vendemos

Guia operacional definitivo para agentes de marketing, copywriting, SDR/WhatsApp e produto.

---

## 1. As 5 Perguntas Fundamentais de Negócio

### 1.1 PRA QUEM vendemos?
1. **Estudantes de Engenharia & Cursos Técnicos** (Elétrica, Mecatrônica, Computação, Automação, ADS — Universidades, FATECs, IFs, SENAI).
2. **Makers & Desenvolvedores Embarcados** (criadores com ESP32, Arduino, STM32, RP2040).
3. **Desenvolvedores Full-Stack / Software** construindo PoCs/MVPs conectados ao mundo físico.
4. **Integradores IoT, Freelancers & Software Houses** entregando soluções para PMEs e AgroTech.
5. **Laboratórios Universitários e Centros de Prototipagem**.

### 1.2 PRA QUÊ vendemos? (Casos de Uso de Maior Conversão)
- **TCCs, Iniciação Científica e Projetos de Bancada:** Estações meteorológicas, controle de acesso RFID/biométrico, robótica móvel, casas inteligentes, monitores de energia/água.
- **PoCs Comerciais Rápidas (B2B PME):** Monitoramento de câmaras frias (temperatura + alerta WhatsApp/MQTT), balanças conectadas (célula de carga HX711), contagem de produção em esteiras, nível de caixas d'água e silos.
- **AgroTech & Telemetria de Campo:** Umidade de solo, irrigação automatizada com relés optoisolados, monitoramento de estufas e reservatórios.
- **Validação Pré-Compra no Simulador:** Testar tudo no **Wokwi** antes de gastar R$ 300–R$ 1.500 em sensores e placas.

### 1.3 POR QUÊ vendemos? (A Dor Real + Transformação)
- **A Dor:** Hardware pune erros com prejuízo físico e tempo perdido. IAs genéricas (ChatGPT/Claude) não respeitam física do silício: ligam relé em pino de boot strapping (GPIO 0/2/12/15), leem sensor analógico no ADC2 com Wi-Fi ligado (que retorna erro), geram código bloqueante com `delay()` e entregam diagramas que não batem com o firmware.
- **A Transformação:** Em vez de 2 a 6 semanas montando peças soltas, o cliente descreve o projeto em português e recebe em poucos minutos um **pacote sincronizado (SSOT)**: pinagem auditada + firmware C++ PlatformIO + `diagram.json` Wokwi + WebSerial USB + Docker/MQTT/SQL + BOM em Reais + manual PDF.

### 1.4 COMO vendemos? (Motor de Aquisição e Conversão)

```text
[ Descoberta ]
  Reels / TikTok / Meta Ads / Google / GEO (ChatGPT & Perplexity)
        │
        ▼
[ Prova Visual na Landing Page ]
  ESP32 3D Interativo + Gêmeo Digital + Código Real + Reels 8s
        │
        ▼
[ Experimentação PLG — Free Trial (R$ 0) ]
  Cadastro rápido (Email + WhatsApp + hCaptcha)
  → 1 Geração Completa Grátis na Tela (vê circuito, pinagem, firmware e simulação)
        │
        ▼
[ Momento "Aha!" + Paywall de Exportação .ZIP ]
  Quer baixar o pacote .ZIP para rodar no PlatformIO/Wokwi/Docker ou gerar revisões?
        │
        ├──► Checkout Transparente Mercado Pago (PIX 0,99% instantâneo ou Cartão)
        │      • Estudante/TCC: R$ 49 (Cupom EDU50)* ou Starter R$ 97/mês
        │      • Builder/Dev:   Pro Builder R$ 297/mês (20 gerações)
        │      • Agência/Lab:   Studio Lab R$ 549/mês (40 gerações, 3 seats, White-Label)
        │
        └──► Dúvida / Venda Consultiva / Studio / Labs
               → WhatsApp Direto do Fundador (+55 19 99465-6845)
```

---

## 2. Âncoras de Valor e Quebra de Objeções (Playbook de Vendas)

| Objeção Comum do Cliente | Causa Real da Objeção | Resposta Direta e Honesta |
| :--- | :--- | :--- |
| **"Por que pagar a Parvus se já tenho ChatGPT / Claude?"** | Acha que é só um wrapper de prompt. | *"O ChatGPT gera texto sem auditoria elétrica: ele alucina strapping pins do ESP32 (0, 2, 12, 15), mistura ADC2 com Wi-Fi e entrega código desconexo do esquema. A Parvus roda um auditor determinístico de pinagem e entrega o pacote sincronizado inteiro: `main.cpp` + `platformio.ini` + `diagram.json` do Wokwi + painel WebSerial + Docker MQTT + BOM em Reais."* |
| **"R$ 97 está puxado pro meu TCC agora."** | Sensibilidade a preço estudantil / medo de assinatura recorrente. | *"Você tem 1 geração grátis para testar antes de pagar qualquer centavo. E o plano não tem fidelidade nem cobrança surpresa no PIX — você usa os 30 dias para fechar seu TCC com até 4 gerações e baixa tudo para sempre. Um único ESP32 + módulo de sensor queimado + frete já custa mais de R$ 97, fora as noites perdidas."* *(E quando o cupom estudantil estiver ativo: oferecer `EDU50` R$ 49).* |
| **"O código fica preso na plataforma de vocês?"** | Medo de vendor lock-in / royalties. | *"Zero lock-in e zero royalties. Você baixa o `.ZIP` com código C++ puro de PlatformIO/Arduino, `diagram.json` aberto do Wokwi, CSV para KiCad/EasyEDA e Docker Compose padrão. 100% da propriedade intelectual é sua."* |
| **"Funciona de verdade na placa física ou é só simulação?"** | Ceticismo com ferramentas "mock". | *"Você testa primeiro no Wokwi virtual para não queimar nada, depois abre no VS Code/PlatformIO, grava no ESP32 real e ainda lê a telemetria direto pelo cabo USB no navegador via WebSerial API."* |
| **"Se a IA errar ou cair a internet na hora, perco meu crédito?"** | Medo de desperdiçar cota limitada. | *"Não. O servidor possui reembolso automático de crédito caso a geração falhe por erro da API/IA."* |
| **"Posso entregar isso para o meu cliente final como se fosse da minha empresa?"** | Necessidade de agência/integrador B2B. | *"Sim! Em qualquer plano o código é seu, e no **Studio Lab (R$ 549/mês)** todos os relatórios PDF e arquivos saem 100% **White-Label** (sem logo da Parvus), com 40 gerações/mês e 3 assentos."* |
| **"Serve para planta industrial com certificação ANATEL/INMETRO?"** | Expectativa regulatória fora de escopo. | *"A Parvus acelera dramaticamente a prototipagem, o estudo de dimensionamento (fonte, memória, isolação optoacoplada, 8 MCUs incluindo STM32 e Arduino Opta) e a PoC de bancada. Para certificação regulatória final e ART em ambiente crítico, a revisão e homologação física por engenheiro habilitado continua sendo necessária."* |

---

## 3. Âncora Matemática de ROI (Para Copy e Propostas)

- **1 projeto IoT completo na mão (firmware + esquema + backend + Docker + documentação):** leva **20 a 40 horas** de engenharia.
- A uma taxa conservadora de **R$ 100–R$ 150/hora**, o custo humano de prototipagem é de **R$ 2.000 a R$ 6.000 por projeto**.
- Na Parvus:
  - No **Starter (R$ 97 / 4 gerações):** **R$ 24,25 por geração** (< 1,2% do custo manual).
  - No **Pro Builder (R$ 297 / 20 gerações):** **R$ 14,85 por geração**.
  - No **Studio Lab (R$ 549 / 40 gerações):** **R$ 13,72 por geração** (+ White-Label para faturar projetos de R$ 5k–R$ 20k).
