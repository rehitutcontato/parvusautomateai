# MANUAL DE IMPLEMENTAÇÃO INDUSTRIAL // PARVUS INTELLIGENCE
## Arquitetura de Engenharia de Hardware & Firmware 100% Autônomo para Produção Industrial

**Versão do Documento:** 1.0.0-PROD  
**Data:** 24 de Outubro de 2026  
**Status:** Plano Mestre Aprovado para Execução  
**Classificação:** Engenharia de Sistemas Embarcados & Automação Industrial  

---

## 1. Visão Executiva e Escopo da Transformação

A Parvus Intelligence foi concebida para ser a principal inteligência de geração autônoma de hardware e firmware do mundo. No entanto, sua versão anterior concentrava-se predominantemente no ecossistema ESP32 clássico (ESP32-WROOM-32), exigindo que o usuário definisse previamente a controladora antes de detalhar o sistema. Em ambientes fabris e operacionais reais, essa restrição gera fricção e inadequação técnica: muitas aplicações exigem imunidade eletromagnética pesada (EMC/EMI), alta densidade de pinos 5V nativos para retrofit, transdutores 4-20mA, isolamento galvânico industrial, barramentos Modbus RS485 ou micro-CLPs com montagem direta em trilho DIN.

Esta evolução industrial estabelece:
1. **Bifurcação Clara do Fluxo de Entrada:**
   - **Modo de Seleção Direta Expandida:** Catálogo robusto de silício com famílias industriais e comerciais completas (ESP32-WROOM, ESP32-S3, ESP32-C3/C6, STM32F103, STM32F4, RP2040 / Raspberry Pi Pico W, Arduino Mega 2560 PRO / Nano 5V e micro-CLPs industriais Arduino Opta).
   - **Modo Pesquisador e Auditador Autônomo:** O cliente apenas submete o problema operacional e as condições de campo; o agente assume o papel de Arquiteto Sênior de Sistemas Embarcados, elaborando um *Estudo de Viabilidade e Dimensionamento Industrial* matemático antes de qualquer linha de firmware.
2. **Motor de Pesquisa e Dimensionamento Elétrico Industrial:**
   - Seleção matemática justificada da controladora frente a ruído, conectividade, I/O e computação.
   - Especificação de sensores industriais (sondas IP67/IP68, 4-20mA, indutivos, RS485/Modbus).
   - Especificação do estágio de potência (relés com diodo flyback, SSR zero-crossing, contatores com snubber RC, optoacopladores PC817 para isolamento galvânico de 24V).
   - Cálculo estrito de corrente de pico, consumo contínuo e especificação de fonte chaveada com margem de segurança $\ge 30\%$.
   - Análise de ocupação de memória SRAM estática, pilha (stack) e Flash garantindo operação sem fragmentação ou OOM.
   - Tabela de Lista de Materiais (BOM) com estimativa de custos unitários e para escala industrial (1k+ peças).
3. **Camada de Perfis de Arquitetura de Silício (Silicon Architecture Profiles):**
   - Adaptação determinística do `platformio.ini` (plataforma, board, framework, flags de compilação e dependências de bibliotecas).
   - Mapeamento de pinagem física respeitando barramentos reais (I2C, SPI, UART, PWM, ADC).
   - Tratamento de tensões lógicas (3.3V, 5V e 24V industrial com divisores/optoacopladores documentados no esquema elétrico).
   - Adaptação de documentação, esquemático SVG e simulação.
4. **Experiência Interativa de Espera de Padrão Enterprise:**
   - Design na paleta oficial: Preto Obsidiana (`#070A0F`), Branco Puro (`#FFFFFF`) e acentos frios em Azul-Ardósia / Ciano (`#38bdf8`, `#64748b`, `#0ea5e9`).
   - Área 1: **Terminal de Telemetria de Engenharia** com transmissão ao vivo dos passos de raciocínio do auditor.
   - Área 2: **Simulador de Roteamento de Trilha de Alta Frequência (PCB Trace Router)** em HTML5 Canvas micrométrico, onde o usuário roteia sinais conectando nós de energia, capacitores de desacoplamento e cristais osciladores para acumular frequência de clock (MHz) e eficiência de roteamento.
5. **Blindagem e Qualidade de Firmware C++:**
   - Failsafe mandatório em atuadores e relés (estado seguro desligado na inicialização e timeout de comunicação).
   - Tratamento de falhas de leitura em sensores (prevenção de travamento de FSM por cabo rompido).
   - Eliminação de fragmentação de heap (`String` dinâmica banida em laços de repetição; buffers fixos `char[]` com `snprintf`).
   - Sincronia total entre `config.h`, `tabela_pinagem.csv`, `esquema.svg`, `server.js` e companheiro serial.
6. **Suíte de Testes Automatizados e Homologação:**
   - Validação automatizada ponta a ponta para múltiplos cenários industriais reais.
   - Verificação de arquivos gerados, integridade do `projeto.json`, integridade do estudo elétrico e compilação do PlatformIO.

---

## 2. Mapa Arquitetural de Módulos e Fluxo de Dados

```
+--------------------------------------------------------------------------------------------------+
|                                    INTERFACE DO USUÁRIO (REACT SPA)                              |
+--------------------------------------------------------------------------------------------------+
|                                                                                                  |
|   +------------------------------------+          +------------------------------------------+   |
|   |   MODO 1: SELEÇÃO DIRETA EXPANDIDA |          | MODO 2: PESQUISADOR & AUDITOR AUTÔNOMO   |   |
|   |   - Famílias de Silício Completas  |          | - Apenas Necessidade Operacional         |   |
|   |   - ESP32, S3, C3/C6, STM32, Pico, |          | - Decisão Matemática da MCU Ideal        |   |
|   |     Mega 2560 PRO, Arduino Opta    |          | - Estudo de Viabilidade Industrial       |   |
|   +-----------------+------------------+          +--------------------+---------------------+   |
|                     |                                                  |                         |
+---------------------|--------------------------------------------------|-------------------------+
                      |                                                  |
                      v                                                  v
+--------------------------------------------------------------------------------------------------+
|                                  EXPERIÊNCIA INTERATIVA DE ESPERA                                |
|                                 (Palette: #070A0F, White, Slate-Blue)                            |
+--------------------------------------------------------------------------------------------------+
|   [ TERMINAL DE TELEMETRIA EM TEMPO REAL ]    |    [ SIMULADOR PCB TRACE ROUTER (CANVAS) ]       |
|   - Análise de Requisitos Operacionais        |    - Grid micrométrico de circuito impresso      |
|   - Dimensionamento de Cargas e Malha Térmica |    - Trilha condutora pura e ciano-ardósia       |
|   - Perfilamento de SRAM, Flash e Stack       |    - Conexão de VCC, Desacoplamento e Cristais   |
|   - Validação Contratual JSON / Pinout        |    - Métrica de Clock (MHz) e DRC Efficiency     |
+--------------------------------------------------------------------------------------------------+
                                                 |
                                                 v
+--------------------------------------------------------------------------------------------------+
|                                   NÚCLEO DE ENGENHARIA INDUSTRIAL                                |
+--------------------------------------------------------------------------------------------------+
|   1. Motor de Estudo de Viabilidade & Dimensionamento (Sizing Engine)                            |
|      - Decisão Matemática de MCU (Ruído, I/O, Conectividade, MIPS)                               |
|      - Sensores Industriais (IP67, 4-20mA loop, Indutivos, Modbus RS485)                         |
|      - Estágio de Potência (Relés + Flyback, SSR, Contatores + Snubber, Isolamento Opto PC817)    |
|      - Dimensionamento Elétrico (Cálculo de mA/A + Margem >= 30% para Fonte Chaveada)            |
|      - Perfil de Memória (SRAM estática, Stack, Flash) & BOM com Custos Unitário vs Escala       |
|                                                                                                  |
|   2. Camada de Perfis de Arquitetura de Silício (Silicon Profiles Registry)                      |
|      - Registry com 8 perfis industriais completos                                               |
|      - Geração Determinística de platformio.ini (platform, board, framework, lib_deps)          |
|      - Mapeamento Físico de Pinos (I2C, SPI, UART, PWM, ADC) sem colisão                         |
|      - Adequação de Níveis Lógicos (3.3V, 5V, 24V com divisores/optos documentados)               |
|                                                                                                  |
|   3. Gerador e Blindagem de Firmware C++                                                         |
|      - Failsafe garantido (atuadores desligados em boot/falha)                                   |
|      - Tolerância a falha de sensores (timeout e desconexão tratadas)                            |
|      - Zero heap fragmentation (char[] estático com snprintf)                                    |
|                                                                                                  |
|   4. Exportador de Pacote Industrial & Sincronia Multi-Arquivo                                   |
|      - Sincronia 1:1 entre config.h, tabela_pinagem.csv, esquema.svg, server.js e bridge         |
|      - Inclusão do ESTUDO_DIMENSIONAMENTO_INDUSTRIAL.md no pacote ZIP e projeto.json             |
+--------------------------------------------------------------------------------------------------+
                                                 |
                                                 v
+--------------------------------------------------------------------------------------------------+
|                                SUÍTE DE TESTES E HOMOLOGAÇÃO                                     |
|    - Scripts de verificação automatizada rodando via tsx (100% PASS)                             |
|    - Verificação de consistência, compilação de PlatformIO, cálculo elétrico e BOM               |
+--------------------------------------------------------------------------------------------------+
```

---

## 3. Especificação Detalhada dos Perfis de Arquitetura de Silício

Criamos o registro central de arquiteturas (`siliconProfiles.ts`) com suporte nativo e determinístico para as 8 famílias industriais:

| Arquitetura | Plataforma PlatformIO | Board ID | Tensão Lógica | Tensão Industrial Entrada | Barramentos Nativos | Aplicação Industrial Recomendada |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **ESP32 Classic (WROOM-32)** | `espressif32` | `esp32dev` | 3.3V | 5V / 24V (com opto) | I2C (21/22), SPI (18/19/23), UART (1/3), ADC1 (32-39) | Telemetria IoT padrão, gateways Wi-Fi/Bluetooth |
| **ESP32-S3 (Dual LX7 + USB)** | `espressif32` | `esp32-s3-devkitc-1` | 3.3V | 5V / 24V (com opto) | I2C (1/2), SPI (10/11/12), USB CDC Nativo, 44 GPIOs | Visão computacional leve, Edge AI, alta densidade I/O |
| **ESP32-C3 / C6 (RISC-V)** | `espressif32` | `esp32-c3-devkitm-1` / `c6` | 3.3V | 5V / 24V (com opto) | I2C (4/5), SPI (6/7/2), UART (20/21) | Baixo consumo, sensores ultra compactos, Thread/Zigbee |
| **STM32F103 (BluePill Industrial)** | `ststm32` | `bluepill_f103c8` | 3.3V (5V tolerant pins) | 24V (com condicionamento) | I2C (PB6/PB7), SPI (PA5/PA6/PA7), UART (PA9/PA10) | Máquinas de controle discreto, alta imunidade a ruído |
| **STM32F4 (BlackPill F401/F411)** | `ststm32` | `blackpill_f401cc` | 3.3V (5V tolerant pins) | 24V (com condicionamento) | I2C (PB8/PB9), SPI (PA5/PA6/PA7), FPU Cortex-M4 | Controle de motores, DSP, filtragem digital pesada |
| **RP2040 (Raspberry Pi Pico W)** | `raspberrypi` | `rpipicow` | 3.3V | 5V / 24V (com opto) | I2C (GP4/GP5), SPI (GP16-19), PIO State Machines | Máquinas síncronas com temporização exata via PIO |
| **Arduino Mega 2560 PRO** | `atmelavr` | `megaatmega2560` | 5.0V Nativo | 12V-24V (via opto/divisor) | I2C (20/21), SPI (50-53), 4x UART, 54 GPIOs | Retrofit de painéis legados de fábrica, tolerância a 5V |
| **Arduino Opta (Micro-CLP DIN)** | `ststm32` | `opta` | 3.3V / 24V I/O | 12V-24V DC Direto | Modbus RS485 nativo, Relés 10A integrados, Ethernet | Automação predial e industrial pesada em trilho DIN |

---

## 4. Estrutura do Estudo de Viabilidade e Dimensionamento Industrial

Sempre que o usuário selecionar o **Modo Pesquisador e Auditador Autônomo** (ou quando o sistema for solicitado a gerar a documentação completa), o objeto `estudo_viabilidade_industrial` é sintetizado e gravado no `projeto.json`, refletido no `ESTUDO_DIMENSIONAMENTO_INDUSTRIAL.md` e na interface:

```typescript
export interface EstudoViabilidadeIndustrial {
  controladora_eleita: {
    modelo: string;
    arquitetura_nucleo: string;
    frequencia_clock_mhz: number;
    tensao_operacao_v: number;
    tensao_tolerada_max_v: number;
    justificativa_escolha: {
      imunidade_eletromagnetica_emc: string;
      conectividade_e_barramentos: string;
      densidade_e_adequacao_io: string;
      capacidade_computacional_mips: string;
    };
  };
  estagio_sensores: {
    sensores_selecionados: Array<{
      grandeza: string;
      modelo_recomendado: string;
      grau_protecao_ip: string;
      tipo_sinal: '4-20mA' | '0-10V' | 'I2C' | 'SPI' | '1-Wire' | 'Modbus_RS485' | 'Digital_NPN_PNP';
      circuito_condicionamento: string;
    }>;
    imunidade_ruido_cabeamento: string;
  };
  estagio_potencia: {
    tipo_acionamento: 'RELE_ELETROMECANICO' | 'SSR_ESTADO_SOLIDO' | 'CONTATOR_AC' | 'MOSFET_PWM' | 'MONITORAMENTO_PURO';
    protecoes_obrigatorias: {
      diodo_roda_livre_flyback: boolean;
      snubber_rc: boolean;
      isolamento_galvanico_optocoupler: boolean;
      especificacao_componente_protecao: string;
    };
    justificativa_seguranca: string;
  };
  dimensionamento_eletrico: {
    consumo_mcu_pico_ma: number;
    consumo_sensores_total_ma: number;
    consumo_estagio_potencia_ma: number;
    corrente_total_pico_ma: number;
    corrente_total_pico_a: number;
    margem_seguranca_industrial_pct: number; // >= 30%
    corrente_especificada_fonte_a: number;
    tensao_fonte_chaveada_v: number;
    potencia_minima_fonte_w: number;
    especificacao_fonte_chaveada: string;
  };
  perfil_memoria_firmware: {
    sram_total_kb: number;
    sram_estimada_estatica_kb: number;
    sram_estimada_stack_kb: number;
    sram_ocupacao_pct: number;
    flash_total_kb: number;
    flash_estimada_kb: number;
    flash_ocupacao_pct: number;
    avaliacao_risco_estouro: 'ZERO_RISCO' | 'SEGURO' | 'ALERTA_OTIMIZACAO' | 'CRITICO';
    medidas_anti_fragmentacao: string[];
  };
  tabela_custos_bom: {
    moeda: 'BRL' | 'USD';
    itens: Array<{
      item: string;
      designador_ou_modelo: string;
      quantidade: number;
      preco_unitario_prototipo: number;
      preco_total_prototipo: number;
      preco_unitario_escala_1k: number;
      preco_total_escala_1k: number;
    }>;
    custo_total_prototipo: number;
    custo_total_escala_1k: number;
    economia_escala_pct: number;
  };
}
```

---

## 5. Arquitetura da Experiência Interativa de Espera

### 5.1 Especificação Visual & Paleta
- **Fundo Global:** Preto Obsidiana `#070A0F`.
- **Containers & Cartões:** Liquid Glass com bordas ultrafinas em `rgba(255, 255, 255, 0.08)` e efeito de profundidade.
- **Tipografia:** Monospace industrial para telemetria (`JetBrains Mono`, `Fira Code`) e sans-serif geométrica para dados.
- **Acentos:** Branco Puro `#FFFFFF`, Azul-Ardósia `#64748B`, Ciano Vibrante `#38BDF8`, Esmeralda `#34D399` para status de aprovação.

### 5.2 Divisão em Duas Áreas Integradas
1. **Lado Esquerdo: Terminal de Telemetria de Engenharia**
   - Transmissão de eventos em tempo real acoplada ao progresso e fases reais da geração.
   - Mensagens técnicas autênticas:
     - `[REQUISITOS]` Dissecando envelope operacional e ambiente de instalação...
     - `[SILÍCIO]` Avaliando perfis de hardware e matriz de ruído eletromagnético...
     - `[SENSORES]` Especificando transdutores e circuitos de condicionamento de sinal...
     - `[POTÊNCIA]` Calculando corrente de pico e dimensionando fonte chaveada (+30% headroom)...
     - `[MEMÓRIA]` Perfilando consumo de SRAM estática e verificando limite de pilha...
     - `[CONTRATOS]` Validando integridade de pinagem física e gerando esquemático determinístico...
2. **Lado Direito: PCB Trace Router (Simulador de Roteamento em Canvas)**
   - Resolução de grade: micrométrica, simulando as camadas de cobre (top/bottom) de uma PCB industrial.
   - Trilha conduzida pelo jogador: filamento luminescente com emissão de brilho ciano-ardósia e núcleo branco puro.
   - Elementos capturáveis no grid:
     - **Nó de Energia (VCC / GND):** Adiciona pontos de condutância e alimenta o barramento.
     - **Capacitor de Desacoplamento (C0402 / C0805):** Filtra ruído e eleva a estabilidade do circuito.
     - **Cristal Oscilador (16 MHz / 40 MHz):** Alavanca a frequência de clock no placar.
   - Telemetria de Jogo em Tempo Real:
     - `Clock Freq:` Frequência dinâmica (ex: 16 MHz -> 80 MHz -> 240 MHz -> 480 MHz).
     - `Routing Efficiency:` Percentual de aproveitamento de malha de cobre.
     - `Traces Routed:` Total de componentes integrados sem violação de DRC.
   - Controles múltiplos: Teclado (Setas e WASD) e interação touch/mouse ágil.

---

## 6. Fases Sequenciais de Implementação

Para garantir zero quebra e aderência metodológica, a implementação será executada nas seguintes fases rigorosas:

- [ ] **Fase 1: Motor Central de Silício & Dimensionamento Industrial (`src/lib/siliconProfiles.ts` & `src/lib/industrialSizingEngine.ts`)**
  - Definição do catálogo expandido de microcontroladores (ESP32, S3, C3/C6, STM32F103, STM32F4, RP2040, Arduino Mega 2560 PRO, Arduino Opta).
  - Implementação do algoritmo matemático de seleção de controladora baseado em análise multicritério (ruído, I/O, conectividade, MIPS).
  - Implementação dos cálculos de dimensionamento de carga elétrica, fonte chaveada (+30% headroom), perfil de SRAM/Stack/Flash e tabela de BOM unitária vs escala.

- [ ] **Fase 2: Adaptação Determinística de PlatformIO, Pinout e Circuitos (`src/lib/iotRepairHelper.ts`)**
  - Atualização do `generatePlatformioIni` para suportar nativamente todas as 8 famílias de placas.
  - Atualização do `generateHardwareConfigH` para incluir definições específicas de arquitetura e flags de proteção.
  - Atualização do mapeamento de pinagem física (`PinoutMapping`) respeitando os barramentos de cada microcontrolador e níveis de tensão.
  - Atualização do `repairIncompleteIotProject` e sintetizador de esquemático SVG para renderizar e documentar a controladora e sensores selecionados.

- [ ] **Fase 3: Reformulação da Interface de Entrada & Modo Pesquisador (`src/components/entry/` & `src/components/iot/IotMonitor.tsx`)**
  - Refatoração de `EntrySelection.tsx` e `IotMonitor.tsx` com separação visual entre *Modo de Seleção Direta Expandida* (seletor completo com logos/badges técnicos das famílias) e *Modo Pesquisador e Auditador Autônomo* (entrada em linguagem natural de necessidade operacional).
  - Conexão do fluxo de geração ao motor de dimensionamento industrial, garantindo persistência do estudo no estado ativo e histórico.

- [ ] **Fase 4: Experiência Interativa de Espera Enterprise (`src/components/common/GenerationArcadeScreen.tsx`)**
  - Redesenho completo da tela de espera alinhada à paleta Obsidiana (`#070A0F`), Branco Puro e Azul-Ardósia.
  - Implementação do Terminal de Telemetria de Engenharia com streaming sincronizado aos estágios reais do auditor.
  - Construção do minijogo Canvas *Simulador de Roteamento de Trilha de Alta Frequência (PCB Trace Router)* com controle por setas/WASD/mouse, placar de Clock MHz e eficiência de roteamento.

- [ ] **Fase 5: Blindagem do Firmware C++ e Exportador de Pacote Industrial (`src/lib/iotPackageExporter.ts` & `src/lib/iotAuditorHelper.ts`)**
  - Inserção de templates C++ com tratamento de erros de leitura de sensores e lógica fail-safe mandatória.
  - Eliminação de `String` dinâmica fragmentadora em favor de `char[]` e `snprintf`.
  - Inclusão do documento `hardware/ESTUDO_DIMENSIONAMENTO_INDUSTRIAL.md` dentro do ZIP exportado.
  - Atualização dos relatórios de auditoria e gatekeeper pré-entrega.

- [ ] **Fase 6: Suíte de Testes Automatizados (`scripts/verify_industrial_hardware.ts`)**
  - Criação de suíte de testes verificando múltiplos cenários industriais:
    1. Seleção direta de STM32F103 em ambiente com ruído elétrico.
    2. Seleção direta de Arduino Mega 2560 PRO para retrofit com 54 pinos e 5V.
    3. Seleção direta de Arduino Opta para automação predial / chão de fábrica com Modbus RS485.
    4. Modo Pesquisador Autônomo com especificação de problema de vibração e monitoramento 4-20mA.
    5. Validação da margem de segurança da fonte chaveada ($\ge 30\%$).
    6. Validação do perfil de memória e da tabela BOM com preços unitários e em escala.
    7. Validação da sintaxe e regras do PlatformIO gerado para cada arquitetura.
  - Integração no `npm test` e comprovação de 100% de aprovação.

- [ ] **Fase 7: Commit Organizado e Envio para o Repositório Git**
  - Execução de `git status`, `git add`, `git commit` com mensagem padronizada e `git push origin main`.

---

Este manual é o guia absoluto e mandatório de execução para toda a refatoração.
