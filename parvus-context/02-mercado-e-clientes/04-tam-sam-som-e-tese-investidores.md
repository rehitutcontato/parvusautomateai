# TAM / SAM / SOM (Bottom-Up Realista) & Tese para Investidores / Fomento

> **Nota de Reestruturação:** Documentos antigos citavam `"$1.2T+"` (mercado global genérico de IoT + IA até 2035). Investidores sérios (Kaszek, Canary, Monashees, Bossa Invest) e avaliadores da FAPESP **rejeitam números top-down genéricos**. Abaixo está o dimensionamento **Bottom-Up auditável** focado no mercado realmente endereçável pela Parvus Intelligence.

---

## 1. Dimensionamento Bottom-Up (Brasil → LatAm → Global)

### Base Factual de Público no Brasil *(estimativas de mercado educacional/tech — validar com Censo MEC/INEP e ABES na submissão formal)*
1. **Estudantes de Engenharia, TI e Técnicos (Brasil):**
   - ~1,2 milhão de matriculados ativos em Engenharias (Elétrica, Mecatrônica, Computação, Controle & Automação, Produção) + Computação/ADS + Cursos Técnicos SENAI/IFs/ETECs/FATECs que fazem disciplinas de microcontroladores/IoT/TCC.
   - Recorte de alta propensão anual (alunos em fase de projeto prático/TCC/IC): **~180.000 estudantes/ano**.
2. **Makers, Hobbistas & Devs Embarcados Ativos (Brasil):**
   - Comunidades ativas de ESP32/Arduino/IoT no Brasil: **~120.000 praticantes regulares**.
3. **Integradores Autônomos, Freelancers IoT & Pequenas Software Houses (Brasil):**
   - **~15.000 profissionais/estúdios** desenvolvendo automações e PoCs para PMEs, comércio e agronegócio.
4. **Laboratórios Universitários, SENAI, FATECs e Escolas Técnicas (Brasil):**
   - **~3.500 laboratórios** de eletrônica, mecatrônica e sistemas embarcados.

---

### Cálculo TAM / SAM / SOM Realista

| Camada | Definição | Cálculo Bottom-Up | Valor Anual Estimado |
| :--- | :--- | :--- | :--- |
| **TAM Global** *(Ferramentas AI EDA + Embedded Prototyping + IoT Dev Tools)* | Ferramentas de engenharia de hardware/IoT assistidas por IA + simuladores + prototipagem rápida no mundo | ~4,5M engenheiros embarcados/makers/estudantes pagantes potenciais × US$ 250–400/ano (referência: mercado EDA/embedded tools ~$18B–$25B) | **US$ 1,5B – US$ 3,0B / ano** *(software-only, excluindo venda de hardware físico)* |
| **SAM (Brasil + LatAm Hispanohablante)** | Estudantes de TCC, makers, integradores e labs no Brasil (1x) + LatAm (~1,5x) | **Brasil:**<br>• 180k estudantes × R$ 97/ano = R$ 17,5M<br>• 120k makers × R$ 388/ano (4m Starter) = R$ 46,5M<br>• 15k integradores × R$ 2.970/ano (Pro) = R$ 44,5M<br>• 3,5k labs × R$ 4.000/ano = R$ 14,0M<br>**Subtotal Brasil:** ~**R$ 122,5M/ano**<br>**Total Brasil + LatAm:** ~**R$ 300M/ano** | **R$ 122M/ano (BR)**<br>**R$ 300M/ano (LatAm)** |
| **SOM Realista (Anos 1 a 3 — Brasil)** | Fatia capturável de 1% a 3% do SAM brasileiro com PLG + Ads + Canal Educacional | • 2.500 estudantes/ano (R$ 49–97) ≈ R$ 200k<br>• 600 assinantes Starter/Pro recorrentes (ticket médio R$ 180) ≈ R$ 1,3M/ano<br>• 120 Studios/Agências (R$ 549/mês) ≈ R$ 790k/ano<br>• 60 Labs/Classroom (R$ 3.500/ano) ≈ R$ 210k/ano | **Ano 1:** R$ 150k – R$ 350k ARR<br>**Ano 2:** R$ 800k – R$ 1,5M ARR<br>**Ano 3:** **R$ 2,5M – R$ 4,0M ARR** |

> [!NOTE]
> Um negócio SaaS brasileiro com **R$ 2,5M–R$ 4M de ARR**, **margem bruta de 70–80%** e equipe enxuta (ou solo + 2 engenheiros) é **extremamente lucrativo** (gera R$ 1,5M–R$ 2,5M/ano de lucro operacional) e se torna um ativo altamente desejável para rodada Seed internacional ou expansão LatAm/EUA!

---

## 2. Tese Executiva Atualizada (Para Fomento PIPE FAPESP & Investidores Anjo/Pre-Seed)

### O Pitch em 4 Blocos (Zero Buzzwords)
1. **A Assimetria do Mercado:** IA reduziu em 10x o tempo de criar software (Cursor, Lovable), mas o desenvolvimento de hardware/IoT continua travado por **alucinação elétrica** de LLMs genéricos e fragmentação entre 5 ferramentas (datasheet, KiCad, PlatformIO, Wokwi, Docker/MQTT).
2. **Nossa Inovação Tecnológica (Núcleo Defensável):** Uma arquitetura híbrida que combina LLMs de contexto longo com um **compilador determinístico de regras físicas de silício** (8 famílias de MCUs, proteção de strapping pins, ADC1/Wi-Fi, dimensionamento elétrico +30% headroom, SSOT entre C++/SVG/Wokwi/Backend).
3. **Tração & Eficiência de Capital:** Produto completo já construído e em produção (51k+ LOC, Checkout PIX/Cartão Mercado Pago, Supabase RLS, Connection Pooling Serverless, WebGL 3D) com investimento próximo a zero — provando capacidade de execução técnica fora da curva.
4. **Por que Agora e Por que a Parvus:**
   - Custos de inferência do Gemini Flash caíram para **~R$ 0,60–R$ 1,80 por geração completa**, permitindo **margens brutas >75%** mesmo em planos acessíveis em Reais (R$ 49–R$ 549).
   - O próximo salto tecnológico (compilação PlatformIO real na nuvem + flash WebSerial `esptool-js` no navegador + exportação KiCad) cria um moat industrial profundo, ideal para financiamento não-dilutivo (**PIPE FAPESP**) antes de qualquer diluição de equity.

### Uso Recomendado de Capital (Caso Capte PIPE Fase 1 ~R$ 250k–R$ 300k ou Anjo)
- **45% P&D / Engenharia:** Compilador PlatformIO em nuvem (`pio run` sandbox), WebSerial Flasher, exportador nativo KiCad/EasyEDA e expansão da base determinística de sensores.
- **25% Infraestrutura & Validação:** Bancada física real (osciloscópio, fonte simétrica, placas das 8 famílias) para homologação física contínua dos templates gerados.
- **20% Go-to-Market & Canal Acadêmico:** Parcerias piloto em laboratórios (SENAI/FATEC/Unicamp/USP), programa de embaixadores e testes pagos de aquisição.
- **10% Jurídico, IP & Contábil:** Registro de marca/software INPI, compliance LGPD e assessoria fiscal.
