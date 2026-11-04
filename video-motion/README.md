# PARVUS INTELLIGENCE — Video Motion & Direção de Arte 4.0
**Conceito Visual: Industrial Cyber-Physical 4.0 (Titanium Glass & Industrial Telemetry)**

Este módulo implementa a decupagem completa de **60 Segundos / 60 FPS** em código procedural com **Remotion + React + TypeScript + Web Audio**, totalmente alinhado com o roteiro e especificações técnicas de engenharia do Parvus.

---

## 🚀 Como Executar

### 1. Abrir o Remotion Studio (Linha do Tempo Visual no Navegador)
Permite visualizar todas as cenas em 60 FPS, navegar com a agulha de reprodução (scrubber), pausar em qualquer frame e ver atualizações em tempo real (hot reload):
```bash
cd video-motion
npm start
```
> O Remotion abrirá automaticamente em `http://localhost:3000` com timeline, player, inspeção de camadas e áudio foley sincronizado.

### 2. Renderizar o Vídeo Master MP4 (1080p / 60 FPS / 60 Segundos)
Gera o arquivo de vídeo final `.mp4` com áudio sintetizado e gráficos de precisão:
```bash
cd video-motion
npm run build
```
O vídeo será salvo em: `video-motion/out/parvus_industrial_promo_60s.mp4`.

### 3. Renderizar Versão Vertical (9:16 - Reels / Shorts / TikTok)
```bash
cd video-motion
npm run build:vertical
```

### 4. Exportar Trilha Sonora em MP3 (320 kbps / 60 Segundos)
```bash
cd video-motion
npm run export:audio
```
O áudio master MP3 é salvo em: `video-motion/out/parvus_industrial_audio_60s.mp3`.

---

## 🎬 Decupagem das Cenas (3.600 Frames / 60 FPS)

| Cena | Timecode | Frames | Descrição & Elementos Chave |
|---|---|---|---|
| **Cena 01** | `00s – 08s` | `0 – 480` | **O Abismo da Automação Tradicional**: Motor trifásico estilhaçando, 4 silos desconectados, curva vermelha de prejuízo e badge de R$ 45.000/h. |
| **Cena 02** | `08s – 16s` | `480 – 960` | **O Gatilho Cognitivo**: Barra cristal blindado, digitação mecânica do prompt cirúrgico de engenharia IIoT e parsing instantâneo. |
| **Cena 03** | `16s – 25s` | `960 – 1500` | **Dual-Cloud & Grafo**: Onda de choque ciano, orquestração Gemini 3.8 Flash + failover redundante NVIDIA NIM sem queda de linha. |
| **Cena 04** | `25s – 35s` | `1500 – 2100` | **Síntese Ciberfísica**: PCB 3D ESP32 com iluminação de bancada, C++ FreeRTOS, esquemático 24V e Lista de Materiais (BOM). |
| **Cena 05** | `35s – 45s` | `2100 – 2700` | **Gêmeo Digital & Contrato**: Supervisório SCADA com ondas vivas (SCT-013, PT100, FFT) e trava esmeralda pneumática contra alucinação. |
| **Cena 06** | `45s – 53s` | `2700 – 3180` | **Edge Computing & Offline**: Ecossistema sugado para o container cúbico de titânio (.ZIP), Docker Compose e soberania de dados. |
| **Cena 07** | `53s – 60s` | `3180 – 3600` | **Packshot Comercial**: Plano espelhado, aterrissagem do cartão tático **Projeto Avulso R$ 49 via PIX** e escalões corporativos (Studio, Squad, Enterprise). |

---

## 🎨 Paleta de Cores e Tokens Técnicos

* **Preto Abissal / Grafite Industrial**: `#050505` e `#0A0A0A`
* **Ciano Ciberfísico (`#00F0FF`)**: Telemetria de sinal, barramentos e fluxo de dados.
* **Âmbar Industrial (`#F59E0B`)**: Alertas de vibração, limites térmicos e leitura de corrente.
* **Verde Esmeralda (`#10B981`)**: Travas de segurança de pinagem, validação de contrato e integridade física.
* **Vermelho Metálico (`#EF4444`)**: Parada não planejada e custos de integração tradicional.

---

## 🔊 Engenharia de Som & Foley Sincronizado
Gerado via script puro de síntese matemática PCM (`scripts/generate_audio.cjs`) e salvo em `public/industrial_audio.wav`:
* Batidas abafadas cadenciadas a **60 BPM** (estilo prensa hidráulica industrial).
* **00s**: Clique seco de disjuntor industrial.
* **08s–16s**: Som mecânico de digitação tátil.
* **16s**: Onda de choque sub-bass e varredura de dados ciano.
* **25s**: Descompressão de ar comprimido/pneumático ao abrir os diagramas.
* **35s**: Trava metálica firme no selo verde de validação de hardware.
* **53s**: Impacto sutil de baixa frequência na aterrissagem do cartão de R$ 49.
