# Motor de Hardware, IoT, Silício e Entregáveis `.ZIP`

Este documento detalha o **coração tecnológico (Moat)** da Parvus Intelligence: os 10 perfis de silício, o motor de dimensionamento elétrico, o auditor determinístico de pinos, os simuladores e a estrutura exata dos pacotes exportados.

---

## 1. Catálogo Oficial de Silício (`src/lib/siliconProfiles.ts` — 10 Perfis)

| ID | Microcontrolador / Placa | Núcleo & Clock | Flash / SRAM | Lógica | EMC | Conectividade | Caso de Uso Ideal |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| `esp32` | **ESP32 WROOM-32** | Xtensa Dual LX6 · 240 MHz | 4 MB / 520 KB | 3.3V | Alta | Wi-Fi, BLE | Telemetria IoT padrão, TCCs, MQTT/HTTP |
| `esp32-s3` | **ESP32-S3** | Xtensa Dual LX7 + Vetor · 240 MHz | 8 MB / 512 KB | 3.3V | Muito Alta | Wi-Fi, BLE, USB CDC | Edge AI, visão leve, 44 GPIOs |
| `esp32-c3` | **ESP32-C3 / C6** | RISC-V Single · 160 MHz | 4 MB / 400 KB | 3.3V | Alta | Wi-Fi, BLE | Sensores compactos, bateria (<5µA deep sleep) |
| `stm32f103` | **STM32F103 (BluePill)** | ARM Cortex-M3 · 72 MHz | 128 KB / 20 KB | 3.3V (5V tol.) | Industrial Extrema | CAN 2.0B, Modbus RS-485 | Máquinas de controle, alto ruído elétrico |
| `stm32f4` | **STM32F4 (BlackPill)** | ARM Cortex-M4 + FPU · 100 MHz | 512 KB / 128 KB | 3.3V (5V tol.) | Industrial Extrema | USB CDC, CAN, RS-485 | Controle PID rápido, DSP, motores |
| `rp2040` | **Raspberry Pi Pico W** | Dual Cortex-M0+ + PIO · 133 MHz | 2 MB / 264 KB | 3.3V | Alta | Wi-Fi, PIO | Temporização exata via máquinas de estado PIO |
| `arduino-mega` | **Arduino Mega 2560 PRO** | AVR ATmega2560 · 16 MHz | 256 KB / 8 KB | **5.0V** | Alta | 4x UART, 54 GPIOs | Retrofit de painéis legados 5V |
| `arduino-nano` | **Arduino Nano** | AVR ATmega328P · 16 MHz | 32 KB / 2 KB | **5.0V** | Alta | UART/I2C/SPI | Controle local simples, baixo custo |
| `arduino-uno-r4` | **Arduino Uno R4** | Renesas RA4M1 Cortex-M4 · 48 MHz | 256 KB / 32 KB | **5.0V** | Muito Alta | Wi-Fi/CAN | Prototipagem moderna 5V com alta performance |
| `arduino-opta` | **Arduino Opta (Micro-CLP)** | Dual STM32H747XI · 480 MHz | 2 MB / 1 MB | 3.3V / **24V I/O** | Industrial Extrema | Ethernet, RS-485, Relés 10A | Quadros em trilho DIN, automação predial/fabril |

---

## 2. Motor de Dimensionamento & Estudo de Viabilidade (`src/lib/industrialSizingEngine.ts`)

Executa `performIndustrialFeasibilityStudy(prompt, preselectedBoardId)` **antes da chamada ao LLM**:
1. **Eleição Matemática da Controladora:** Pontuação ponderada avaliando trilho DIN/CLP, EMI pesado (inversores/motores), necessidade de Wi-Fi/MQTT, DSP/FPU, densidade de I/O 5V e custo.
2. **Estágio de Sensores:** Seleciona transdutores coerentes (DS18B20/PT100, pressão 4–20mA, corrente AC SCT-013, ultrassônico IP67 JSN-SR04T, indutivo LJ12A3, vibração MPU6050, BME280) com condicionamento de sinal e consumo em mA.
3. **Estágio de Potência & Proteção:** Define acionamento (`RELE_ELETROMECANICO`, `SSR_ESTADO_SOLIDO`, `CONTATOR_AC`, `MOSFET_PWM`, `MONITORAMENTO_PURO`) e exige proteções obrigatórias (diodo flyback 1N4007, snubber RC, isolamento galvânico por optoacoplador PC817).
4. **Orçamento Elétrico Rigoroso:** Soma `MCU pico + Sensores + Potência`, aplica **margem de segurança ≥ 35%** e especifica a fonte chaveada recomendada (ex.: Mean Well MDR trilho DIN ou fonte colmeia).
5. **Perfilamento de Memória:** Calcula SRAM estática + stack vs. SRAM total e ocupação de Flash, classificando risco (`ZERO_RISCO`, `SEGURO`, `ALERTA_OTIMIZACAO`, `CRITICO`) e listando medidas anti-fragmentação (banimento de `String` dinâmica em loops → `char[]` + `snprintf`).
6. **Tabela de Custos BOM (BRL):** Custo unitário de protótipo vs. escala industrial (1.000 unidades) e percentual de economia em escala.

---

## 3. Regras do Auditor Elétrico Determinístico (`src/lib/iotAuditorHelper.ts` — Catálogo A–L)

O diferencial real da Parvus frente a ChatGPT/Claude vive aqui:

| Código | Regra Auditada | Ação Automática de Auto-Cura (`harmonizeProjectPins` / `runPreDeliverySystemTesterAndHeal`) |
| :--- | :--- | :--- |
| **AUD-A01..A03** | **Zero-Mock & Anti-Localhost** | Rejeita valores hardcoded de sensor, `random()` simulando leitura e `127.0.0.1` no firmware. Dispara Stage 2 se reprovado. |
| **AUD-B01..B02** | **Proteção de Strapping Pins (ESP32)** | Proíbe alocar cargas/botões nos pinos críticos de boot (`GPIO 0, 2, 12, 15`) e pinos da Flash interna (`6–11`). Remapeia automaticamente para GPIOs seguros. |
| **AUD-B03** | **Conflito ADC2 vs. Wi-Fi (ESP32)** | Quando Wi-Fi está ativo, bloqueia leituras analógicas no ADC2 (`0,2,4,12,13,14,15,25,26,27`) e move exclusivamente para **ADC1 (`GPIO 32–39`)**. |
| **AUD-B04..B05** | **Input-Only & Tensão Lógica 3.3V/5V** | Impede `OUTPUT` em `GPIO 34, 35, 36, 39` (somente entrada, sem pull-up interno) e valida divisores/conversores de nível para módulos 5V. |
| **AUD-C01..C02** | **Protocolos & Barramentos Corretos** | Exige I2C (`SDA 21 / SCL 22` no ESP32) para MAX30102/ADS1115/OLED SSD1306/BME280; exige ADS1115 para transdutores de pressão MPX5700. |
| **AUD-D01..D04** | **Failsafe & Confiabilidade C++** | Injeta **Watchdog Timer** (`esp_task_wdt`), inicialização segura Active-Low para relés (`digitalWrite(pin, HIGH)` antes de `pinMode(pin, OUTPUT)`), timers `millis()` não bloqueantes e tratamento de sensor desconectado. |
| **AUD-E01 / L01** | **Contrato de Telemetria SSOT** | Garante protocolo `STRICT_RAW_JSON_LINE` a 115.200 baud, paridade 1:1 entre `config.h`, `main.cpp`, `tabela_pinagem.csv`, `esquema.svg`, `diagram.json` e servidor na porta `:3000` (`/api/v1/telemetry`, `/api/v1/commands`). |

---

## 4. Simuladores, Visualizadores & Interfaces de Bancada

1. **Gêmeo Digital (`DigitalTwinSimulator.tsx` + `simulationBus.ts`):**
   - Contrato `ensureSimulationContract()` extrai sensores e atuadores **estritamente** da BOM e do esquema usando regex de fronteira de palavra (`\b`) — eliminando vazamento de sensores irrelevantes (ex.: pH em projeto de balança).
   - Comunica via `BroadcastChannel`, ticker 1Hz com ruído realista, avaliação das regras FSM e feedback sonoro WebAudio.
2. **Simulação Wokwi (`wokwiHelper.ts` + `WokwiSimulator.tsx`):**
   - Sintetiza `diagram.json` compatível com `wokwi.com` (15+ componentes mapeados, remove passivos soltos, evita falsos positivos de part-numbers).
   - Exporta também `wokwi.toml` para uso com a extensão Wokwi no VS Code.
3. **Terminal WebSerial USB (`WebSerialTerminal.tsx`):**
   - Conexão real via W3C WebSerial API no Chrome/Edge (115.200 baud), parsing JSON ao vivo, gráfico Recharts, exportação CSV, envio de comandos e pulso DTR/RTS.
   - *(Gap catalogado: gravação de firmware `.bin` via `esptool-js` está no roadmap; botão atual é simulação visual).*
4. **Esquemático Ortogonal SVG (`schematicSvgHelper.ts`):**
   - Gera diagrama vetorial determinístico `1180×760` com trilhas ortogonais em 90°. *(Gap: embutir cores fallback sólidas no `.svg` exportado para não depender de `var(--*)` fora do app).*

---

## 5. Estrutura Completa do Pacote `.ZIP` Exportado (`iotPackageExporter.ts`)

```text
projeto-parvus-intelligence.zip
├── firmware/
│   ├── src/main.cpp                         # C++ bare-metal (FSM, millis, FreeRTOS, Watchdog, Dual-Link USB)
│   ├── include/config.h                     # SSOT de pinos GPIO, Wi-Fi, MQTT e constantes
│   └── platformio.ini                       # PlatformIO pronto com plataforma, board e lib_deps resolvidos via AST
├── hardware/
│   ├── esquema.svg                          # Esquemático elétrico ortogonal 90°
│   ├── tabela_pinagem.csv                   # Mapeamento pino a pino (importável no KiCad / EasyEDA / Excel)
│   ├── diagram.json                         # Circuito pronto para o simulador Wokwi
│   ├── wokwi.toml                           # Configuração Wokwi para VS Code
│   ├── libraries.txt                        # Lista de bibliotecas requeridas
│   └── ESTUDO_DIMENSIONAMENTO_INDUSTRIAL.md # Cálculo elétrico (+35%), SRAM/Flash e BOM (protótipo vs. 1k)
├── server/
│   ├── server.js                            # Backend Node.js/Express + API REST + persistência
│   ├── docker-compose.yml                   # Stack Docker com broker MQTT (eclipse-mosquitto) + API
│   └── telemetry_store.json                 # Persistência inicial local
├── companion_bridge/                        # Ponte USB Serial -> HTTP/CSV (Python + Node.js)
├── dashboard_web/
│   └── index.html                           # Dashboard standalone HTML/JS com WebSerial USB + Loopback
├── docs/
│   ├── MANUAL_DE_ENGENHARIA_E_MONTAGEM.pdf  # Guia completo de montagem + BOM
│   ├── AUDITORIA_TECNICA.pdf                # Relatório das regras A–L auditadas
│   ├── DOCUMENTACAO_DO_SISTEMA.pdf          # Arquitetura geral
│   └── MANUAL_INTERATIVO.html               # Visualizador navegável offline
└── INICIAR_SISTEMA.bat / .sh (+ scripts)    # 7 lançadores 1-clique (Windows / Linux / macOS)
```
