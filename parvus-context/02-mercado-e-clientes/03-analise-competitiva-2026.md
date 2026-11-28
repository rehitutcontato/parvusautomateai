# Análise Competitiva & Diferenciação (Benchmark Global 2026)

> Dados de mercado pesquisados em **Novembro de 2026** (fontes: páginas oficiais e benchmarks públicos de Flux.ai, Cirkit Designer, Wokwi, Quilter.ai, Arduino Cloud e ferramentas de código por IA).

---

## 1. Mapa Competitivo Completo (2026)

| Concorrente | Categoria | Preço Oficial (2026) | Pontos Fortes | Onde Falha / Lacuna que a Parvus Explora |
| :--- | :--- | :--- | :--- | :--- |
| **Cirkit Designer** | Workspace IA de circuitos + simulação (Arduino/ESP32/Pico) | Free (público) · Pro/Max **US$ 50–100/mês** (~R$ 290–580/mês) | Diagramação visual estilo Fritzing moderna, simulação ao vivo, BOM DigiKey/Mouser. | **Inglês apenas, dólar caro pro BR**, foco em protoboard/sketch isolado; **não gera** stack backend Node/MQTT/Docker, SQL, WebSerial dashboard, nem pacote 1-clique White-Label; sem PIX/BRL. |
| **Flux.ai** | ECAD/PCB no navegador + AI Hardware Copilot | Entry **US$ 20/editor/mês** (~10 ACUs) · Pro/Team **US$ 140+/editor/mês** (~R$ 810+/mês) | Excelente para desenho de PCB profissional no navegador e biblioteca colaborativa de footprints. | Curva de aprendizado de ECAD tradicional; **não gera** firmware C++ FreeRTOS/PlatformIO nem infraestrutura IoT (MQTT/Docker/WebSerial) nem simulação Wokwi. |
| **Wokwi (Pro / Classroom)** | Simulador virtual de microcontroladores (ESP32, STM32, Pico, Arduino) | Free (público) · Pro **€20–25/mês** (~R$ 130–160/mês) · Classroom **~€30/aluno/semestre** | Melhor simulador web de ESP32/Arduino do mercado; extensão VS Code e CI. | **É simulador, não gerador de engenharia:** o usuário ainda precisa saber eletrônica, projetar circuito, escrever C++ e criar backend do zero. **Na prática é PARCEIRO/COMPLEMENTAR da Parvus** (geramos `diagram.json` nativo para o Wokwi!). |
| **Quilter.ai** | Roteamento automático de PCB por IA (Physics-driven) | Free (pessoal/acadêmico <$50k rev) · Comercial **pay-per-project** por nº de pinos | Automatiza layout físico de PCB multi-camadas para Altium/KiCad/Cadence. | Opera *depois* que o esquemático já existe; não atua em firmware, IoT, software, simulação ou prototipagem inicial. |
| **Arduino Cloud** | Gestão de dispositivos IoT + IDE cloud | Free (2–5 devices) · Maker **US$ 50–72/ano** · Team **US$ 100/mês** | Ecossistema oficial, OTA fácil, dashboards simples. | **Alto vendor lock-in** na nuvem Arduino; assistente IA limitado a snippets simples; não projeta circuito completo nem gera stack Docker/SQL soberana. |
| **ChatGPT / Claude / Gemini (Puros)** | LLMs generalistas | Free · Plus/Pro **US$ 20/mês** (~R$ 115/mês) | Todo mundo já tem; ótimo para tirar dúvidas pontuais. | **Alucinação elétrica crônica:** viola strapping pins do ESP32 (0/2/12/15), usa ADC2 com Wi-Fi, entrega `delay()` bloqueante, não valida pinagem SSOT, não gera SVG ortogonal, `diagram.json` Wokwi válido nem `.ZIP` estruturado. |
| **Cursor / Lovable / Bolt / v0** | IAs geradoras de software web | **US$ 20–30/mês** (~R$ 115–175/mês) | Excelentes para interfaces web e SaaS puros. | **Cegas para o mundo físico:** 0% de suporte a microcontroladores, pinagem, tensões 3.3V/5V/24V, PlatformIO, Wokwi ou WebSerial. |

---

## 2. Matriz de Posicionamento — Onde a Parvus Ganha Sozinha

```text
                       ESPECIALIZAÇÃO EM HARDWARE / SILÍCIO
                                       ▲
                                       │
                      Quilter.ai       │  Flux.ai
                      (PCB Layout)     │  (ECAD/PCB)
                                       │
                     Wokwi             │  Cirkit Designer
                     (Simulador)       │  (Circuito + Sketch)
                                       │
  SÓ COMPONENTE ───────────────────────┼────────────────────────► STACK COMPLETO
  ISOLADO                              │                          (HW + FW + BACKEND
                                       │                           + DOCKER + UI + DOCS)
                                       │
                     ChatGPT / Claude  │  ★ PARVUS INTELLIGENCE ★
                     (Chat Genérico)   │  (Única Full-Stack Ciberfísica
                                       │   + PT-BR / PIX / BRL / Zero Lock-in)
                                       │
                     Cursor / Lovable  │
                     (Só Software Web) │
                                       ▼
                             SÓ SOFTWARE / WEB
```

---

## 3. Nosso Moat (Fosso Competitivo) — Atual vs. Futuro

### Moat Hoje (Novembro 2026)
1. **Integração Vertical Ponta a Ponta (Full-Stack Ciberfísico):** A única ferramenta que sai de 1 prompt e entrega simultaneamente: Estudo Elétrico + Esquema SVG + Pinout CSV + BOM BRL + Firmware C++ PlatformIO + `diagram.json` Wokwi + WebSerial USB + Node.js/MQTT/Docker + SQL + PDF White-Label.
2. **Motor Determinístico Anti-Alucinação (`siliconProfiles` + `iotAuditorHelper` + `iotRepairHelper`):** Camada determinística de regras físicas de 8 famílias de silício que impede os erros clássicos de LLMs puros.
3. **Domínio Local (Brasil / LatAm):** 100% em português técnico natural, pagamento via PIX instantâneo, preços em BRL (2x a 3x mais acessíveis que Cirkit/Flux em dólar) e aderência direta ao currículo de TCC/SENAI/FATEC.
4. **Soberania Zero Lock-In:** Interoperabilidade nativa com Wokwi, PlatformIO, Arduino IDE, KiCad/EasyEDA (CSV) e Docker.

### Moat a Construir em 2027 (Para Ficar Imbatível)
1. **Compilação Real em Nuvem (`pio run`):** Garantir matematicamente que 100% dos firmwares entregues compilam sem 1 warning/erro fatal antes do download.
2. **WebSerial One-Click Flasher (`esptool-js`):** Gravar o firmware compilado direto no ESP32 pela aba do Chrome — magia pura para estudantes e makers.
3. **Exportação Direta KiCad (`.kicad_sch`) + BOM Conectada a Lojas Brasileiras:** Clicar em "Comprar peças da BOM" com preços reais do Brasil (FilipeFlop, RoboCore, Mercado Livre, Usinainfo).
4. **Base Proprietária de Telemetria de Erros:** Cada projeto auditado e corrigido alimenta regras determinísticas cada vez mais precisas que nenhum LLM genérico replica facilmente.
