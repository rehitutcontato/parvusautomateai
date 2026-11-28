# Playbooks de Vendas, Copywriting, Criativos e Pitch Deck — Parvus Intelligence

---

## 1. Copywriting Pronto por ICP (Headlines, Ganchos e CTAs)

### ICP 1 — Estudantes de Engenharia / TCC / SENAI / FATEC
- **Headline:** *"Pare de perder noites com ESP32 que não compila. Gere seu circuito auditado, firmware C++ e simulação Wokwi em minutos."*
- **Gancho Reels/TikTok (3s):** *"Faltam 15 dias pro teu TCC de Engenharia e o código do ChatGPT travou o teu ESP32 no boot? Olha por que isso acontece..."*
- **Prova:** Mostrar o auditor bloqueando `GPIO 12` / `ADC2 + Wi-Fi` e gerando `diagram.json` abrindo no Wokwi + BOM em Reais.
- **CTA:** *"Teste sua 1ª geração grátis na tela agora. Gostou? Destrave o `.ZIP` completo sem fidelidade."*

### ICP 2 — Makers & Devs Full-Stack Entrando no IoT
- **Headline:** *"Você já domina VS Code e Docker. Agora construa hardware ESP32 sem gastar 6 horas lendo datasheet."*
- **Gancho:** *"IAs de código criam tela web bonita, mas não acendem um LED físico sem queimar pino. Na Parvus você sai com PlatformIO + Wokwi + WebSerial + Docker MQTT no mesmo `.ZIP`."*
- **CTA:** *"Gere seu primeiro protótipo grátis — código 100% seu, zero vendor lock-in."*

### ICP 3 — Integradores Autônomos, Freelancers & Software Houses
- **Headline:** *"Entregue PoCs de IoT em dias (não em meses) e fature projetos de R$ 5k a R$ 20k com documentação White-Label."*
- **Gancho:** *"Seu cliente pediu monitoramento de câmara fria, nível de silo ou contagem em esteira, mas você não tem engenheiro embarcado na equipe?"*
- **CTA:** *"Teste grátis na bancada ou fale direto no WhatsApp sobre o plano Studio Lab (40 gerações + White-Label)."*

---

## 2. Biblioteca de Ativos Audiovisuais & Roteiros Já Produzidos

| Ativo | Localização no Repo de Código | Formato | Uso Recomendado |
| :--- | :--- | :--- | :--- |
| **Instagram Reel Master (ASMR Industrial)** | `PARVUS_INSTAGRAM_REEL_MASTER_1080x1920.mp4` + `public/videos/` | `1080×1920` · 32s · 24fps · 48kHz ASMR + Voz Charon | Anúncio principal Instagram Reels / TikTok Ads (topo/meio de funil). |
| **4 Criativos Curtos Integrados na LP** | `public/videos/creative-01..04.mp4` | `9:16` · 8s cada | Retargeting dinâmico + embed interativo em `CreativeReelsSection.tsx`: (01) Ideia ao Circuito, (02) Auditoria Elétrica, (03) Firmware C++, (04) Bancada Maker. |
| **Comercial Cinematográfico "Protocolo Apocalipse"** | `commercial/PARVUS_INTELLIGENCE_DIRECTORS_CUT_V2.mp4` | `16:9` · ~30s · estilo IMAX/Transformers | Awareness / Brand Film / YouTube Ads / abertura de apresentações e Pitch Days (*"Seu projeto em segundos... até mesmo se o mundo estiver acabando"*). |
| **Remotion Motion Graphics** | `video-motion/` (`ParvusIntelligenceReel`) | `1080×1920` programático | Templates editáveis em React/Remotion para gerar novos anúncios rápido (atualizar números antes de renderizar!). |

---

## 3. Pitch Deck Atualizado (10 Slides — Versão Honesta & Crível 2026)

1. **Capa:** **PARVUS INTELLIGENCE** — *A IDE de IA Full-Stack para Hardware, Firmware C++ e IoT.* (`parvusintelligence.com`)
2. **O Problema:** Criar software acelerou 10x com IA; criar hardware físico continua preso em datasheets, pinos queimados e 5 ferramentas desconexas. IAs genéricas alucinam eletrônica (strapping pins, ADC2/Wi-Fi, `delay()`).
3. **A Solução:** Compilador ciberfísico ponta a ponta: de 1 briefing em português para **Esquemático Auditado + Firmware C++ PlatformIO + `diagram.json` Wokwi + WebSerial USB + Docker/MQTT/SQL + BOM BRL + PDF**.
4. **Como Funciona (O Moat Técnico):** Motor determinístico proprietário (`siliconProfiles` com 10 MCUs + `industrialSizingEngine` + `iotAuditorHelper` regras A–L + `industrialThinker`) que audita e corrige o LLM antes de entregar o código.
5. **Produto Real em Produção:** Demo ao vivo — ESP32 3D WebGL, Gêmeo Digital, simulação Wokwi e abertura de um `.ZIP` compilável.
6. **Público-Alvo (ICPs):** Estudantes de Engenharia/TCC/SENAI/FATEC → Makers & Devs → Integradores & Software Houses → Laboratórios Educacionais.
7. **Modelo de Negócios & Unit Economics:** SaaS em Reais com PIX transparente (Starter R$ 97 / Pro R$ 297 / Studio R$ 549 + oferta Estudante R$ 49). Custo real de inferência **R$ 0,65–R$ 1,50/geração** no Gemini Flash → **margem bruta de 80%–85%** (e >52% mesmo no pior cenário de estresse!).
8. **Mercado Bottom-Up (SAM Brasil R$ 122M / LatAm R$ 300M):** 180k estudantes TCC/ano + 120k makers + 15k integradores + 3,5k laboratórios no Brasil, sem nenhum player nativo PT-BR/PIX entregando o stack full-stack completo.
9. **Tração Técnica & Roadmap 2027:** 51k+ LOC em produção, hardening CISO, pooling serverless. Próximos marcos: compilação real `pio run` na nuvem, gravação USB no browser (`esptool-js`), export KiCad nativo e Parvus Classroom.
10. **Fundador & Chamada:** **Pablo Nunes Pereira** (`@neoveros`) — Interior de SP (ecossistema Unicamp/USP/FATEC) · WhatsApp `+55 19 99465-6845` · Aberto a parcerias educacionais, fomento PIPE FAPESP e clientes piloto Studio/Labs.

---

## 4. Scripts Rápidos de Atendimento no WhatsApp (`+55 19 99465-6845`)

### Script A — Lead Frio Perguntando "Como Funciona?"
> *"Salve! Tudo certo? A Parvus é uma IDE de IA feita especificamente pra hardware e IoT (ESP32, Arduino, STM32 e outros). Você descreve o que seu projeto precisa fazer e o sistema audita a pinagem elétrica (evitando aqueles erros de boot/ADC2 que o ChatGPT comete), gera o firmware C++ pronto pro PlatformIO, o `diagram.json` pro Wokwi e até o servidor Docker/MQTT. Você consegue criar sua conta grátis em parvusintelligence.com e fazer **1 geração completa na tela sem pagar nada** pra ver na prática. Qual projeto você tá querendo montar?"*

### Script B — Lead que Testou o Free e Travou no Paywall do `.ZIP`
> *"Vi que você rodou sua geração grátis na bancada! O que achou da pinagem e do código? Pra destravar o download do pacote `.ZIP` completo (com PlatformIO, Wokwi, BOM e manual), o plano de entrada é o **Starter (R$ 97/mês)** com 4 gerações — sem fidelidade, libera na hora no PIX e o código que você baixar é 100% seu. Se for pra TCC/faculdade, me avisa qual seu curso que te explico a melhor opção!"*

### Script C — Integrador / Agência Interessado em Studio Lab (R$ 549)
> *"Pra quem entrega projetos pra clientes, o **Studio Lab (R$ 549/mês)** é o que mais compensa: são 40 gerações/mês (sai R$ 13,72 por geração), fila prioritária, protocolos industriais (Modbus RS-485, CAN, MQTT) e emissão de NFS-e. Um único projeto entregue pro seu cliente já paga o ano inteiro da assinatura. Quer que eu te mostre um pacote `.ZIP` real de exemplo?"*
