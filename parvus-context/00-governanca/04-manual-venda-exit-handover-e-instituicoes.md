# Manual Completo de Venda, Exit, Licenciamento Institucional & Handover Técnico — Parvus Intelligence

> **Propósito Duplo deste Documento:**
> 1. **Para o Fundador (Pablo Nunes Pereira):** Guia prático ("papo reto") de quanto cobrar (faixa R$ 100k+ ou recorrente), como não perder dinheiro em imposto (CPF Ganho de Capital 15% vs. CNPJ SLU 6%–15,5%), como receber sem risco de calote e como fechar tanto com empresas privadas quanto com instituições públicas/universidades (**UNICAMP, USP, SENAI, FATEC**).
> 2. **Para Qualquer Agente IA (Modo Venda / Handover):** Runbook técnico cirúrgico para higienizar todos os dados pessoais do fundador neste repositório, gerar o pacote limpo de entrega, orientar o desenvolvedor do comprador a plugar as próprias chaves/APIs e executar o checklist de revogação pós-venda sem esquecer nenhum arquivo.
>
> **Regra de Segurança:** Este documento vive exclusivamente em `parvus-context/` (excluído do deploy de produção na Vercel). Nunca exponha chaves reais, tokens, senhas ou dados bancários aqui — use apenas placeholders (`<GEMINI_API_KEY>`, `<MP_ACCESS_TOKEN>`, etc.).

---

## 1. Protocolo de Acionamento Rápido para Agentes IA ("Modo Venda / Handover")

Se o fundador abrir uma conversa dizendo algo como:
- *"Vendi o sistema, me ajuda a entregar pro comprador"*
- *"A UNICAMP / SENAI / Empresa X quer comprar meu projeto, o que eu faço?"*
- *"Prepara o código pro dev do comprador subir as APIs dele"*

**O Agente IA DEVE executar este protocolo nesta ordem exata, antes de editar qualquer arquivo de código:**

### 1.1 As 5 Perguntas Obrigatórias antes de Mexer no Código
1. **Qual foi o modelo fechado?**
   - **(A) Venda Total Definitiva (Exit / Cessão 100% de PI):** Pablo entrega o controle completo e deixa de ser dono do sistema.
   - **(B) Licença Institucional / Implantação White-Label Não-Exclusiva:** O comprador (ex.: UNICAMP, SENAI, empresa) ganha direito de uso/instância dedicada, mas **Pablo continua dono da Parvus Intelligence** para vender para outros clientes.
2. **Qual é o perfil do comprador?**
   - **Empresa Privada no Brasil** (pagamento via PIX/TED na PF ou PJ, ou Escrow)
   - **Instituição Pública / Universidade / Fundação** (ex.: UNICAMP/FUNCAMP, USP/FUSP, SENAI-SP — exige CNPJ, certidões e NFS-e)
   - **Comprador Internacional** (pagamento em USD via Escrow.com + Wise/Remessa Online)
3. **Qual será o novo `MASTER_ADMIN_EMAIL` do comprador?**
   - Obrigatório para substituir todas as ocorrências de `rehitutcontato@gmail.com` no código TypeScript **e** nas migrations SQL do Supabase.
4. **Quais são os dados institucionais/de contato do comprador?**
   - Nome da empresa/instituição compradora, WhatsApp/telefone de suporte (ou remoção do widget de WhatsApp), e-mail de suporte/remetente (`RESEND_FROM_EMAIL`), e se deseja remover ou substituir a seção editorial do fundador (`FounderEditorialSection.tsx`) e o Meta Pixel (`META_PIXEL_ID`).
5. **A marca e o domínio `parvusintelligence.com` entraram na venda?**
   - Se **SIM**: manter marca/domínio e preparar transferência de registrador (`EPP / AuthCode`) **somente após quitação 100%**.
   - Se **NÃO** (ex.: o comprador vai rebatizar como *"LabIoT Unicamp"* ou *"MakerStudio AI"*): alterar `index.html`, `public/llms*.txt`, `public/ai.txt`, `public/sitemap.xml`, `manifest` e títulos para o novo domínio/marca, preservando `parvusintelligence.com` com o Pablo.

### 1.2 Regras Pétreas para o Agente IA Durante o Handover
- **NUNCA** copiar ou exportar chaves reais do Pablo (`.env`, tokens Supabase, `GEMINI_API_KEY`, `MP_ACCESS_TOKEN`, `RESEND_API_KEY`, `MP_WEBHOOK_SECRET`, `ADMIN_SECRET_KEY`).
- **NUNCA** incluir `parvuspace.com`, *Parvus Space*, `@neoveros`, LinkedIn pessoal ou fotos pessoais do Pablo (`public/pablo-pereira*.jpg`) na marca do comprador, pois **`parvuspace.com` e `@neoveros` pertencem exclusivamente ao Pablo** e ficam fora de qualquer venda.
- **NUNCA** entregar a pasta `.git` histórica original nem o diretório estratégico `parvus-context/` (que contém precificação interna, unit economics, estratégia de ads e notas pessoais) no repositório de venda total — gere sempre uma cópia limpa com `git init` novo (ou entregue apenas cópias higienizadas dos docs técnicos de engenharia).
- **SEMPRE** rodar `rg` de verificação zero-vazamento e `npm run lint && npm run build && npm test` na pasta de entrega antes de liberar para o comprador.

---

## 2. Quanto Cobrar & Quantos "Patacos" Caem Líquidos no Bolso

Hoje a Parvus Intelligence não é um wrapper simples: o código possui **~75.000 linhas em 182 arquivos** (`server.ts`, `src/`, `supabase/`, `scripts/`), **13 suítes de testes automatizados**, motor determinístico de validação elétrica em silício (`siliconProfiles.ts`, `industrialSizingEngine.ts`, `iotAuditorHelper.ts`, `industrialThinker.ts`), gêmeo digital reativo, WebSerial USB, exportador `.ZIP` full-stack (Firmware PlatformIO + Wokwi + Docker/MQTT + PDFs) e checkout PIX/Cartão/Recorrência com webhook HMAC.

Se uma empresa contratasse engenheiros no Brasil para construir isso do zero, o **Custo de Reposição** seria de **R$ 180.000 a R$ 320.000** (6+ meses de P&D). Porém, no mercado de M&A de SaaS, o valor de venda depende do **estágio de receita** e do **modelo contratado**:

### 2.1 Os 3 Modelos de Venda e Faixas Reais de Preço

| Modelo de Negócio | Quando Usar | Preço Justo para Pedir (Âncora) | Faixa Realista de Fechamento | Você Perde o Sistema? |
| :--- | :--- | :---: | :---: | :---: |
| **1. Venda Total Hoje (Pré-Receita / IP Sale)** | Vender 100% do código hoje antes de escalar clientes recorrentes | **R$ 120.000 – R$ 145.000** *(BR)*<br>**US$ 28k – 35k** *(Gringa)* | **R$ 85.000 – R$ 120.000** *(BR)*<br>**US$ 18k – 30k / R$ 105k–174k** *(Gringa)* | **SIM** (Cessão 100%) |
| **2. Venda Total Pós-Tração (Com MRR)** | Após bater ~R$ 15k–20k/mês de receita recorrente (~R$ 16k lucro/mês, margem >80%) | **R$ 650.000 – R$ 850.000** *(3,5x–4,5x lucro anual SDE)* | **R$ 550.000 – R$ 800.000** | **SIM** (Cessão 100%) |
| **3A. Licença Anual Campus/Lab (Instituição)** | UNICAMP, USP, SENAI, FATEC pagando uso anual para turmas/labs | **R$ 24.000 – R$ 48.000 / ano** *(ou R$ 2.500/semestre por lab)* | **R$ 18.000 – R$ 42.000 / ano** | **NÃO** (Você continua dono!) |
| **3B. Implantação Dedicada Não-Exclusiva** | Instituição ou empresa quer instância própria na nuvem dela com API dela, **sem exclusividade** | **R$ 95.000 – R$ 120.000** *(setup + licença perpétua de uso interno)* + **R$ 2.000/mês** manutenção opcional | **R$ 60.000 – R$ 100.000** *(+ suporte opcional)* | **NÃO** (Você continua dono para vender a outras!) |
| **3C. Cessão Exclusiva p/ Instituição / Indústria** | Comprador exige exclusividade absoluta do código-fonte (ninguém mais pode usar) | **R$ 180.000 – R$ 250.000** | **R$ 150.000 – R$ 220.000** | **SIM** (Exclusividade total) |

> **Dica de Ouro para o Pablo (Caso UNICAMP / SENAI / Universidade):**
> Se uma universidade ou centro técnico vier querendo comprar o projeto, **NÃO entregue exclusividade total por R$ 100.000 de primeira!** Ofereça o **Modelo 3B (Licença Perpétua Não-Exclusiva / Implantação Institucional Dedicada)** por **R$ 80.000 a R$ 100.000**. Para a universidade é perfeito (ela roda no servidor/API dela sem depender de ninguém, com a marca do laboratório se quiser), você embolsa os mesmos ~R$ 100 mil e **continua dono da Parvus Intelligence** para licenciar para a USP, SENAI, FATECs e empresas privadas! Só ceda exclusividade total (Modelo 1/3C) se o cheque compensar perder o ativo para sempre (ou se você realmente quiser fazer Exit total e partir para outro projeto na `parvuspace.com`).

---

### 2.2 Tributação & Simulação Real: Quanto Cai Líquido no Seu Bolso?

> *Nota: Sempre confirme a minuta e o DARF/DAS com um contador habilitado na semana do fechamento.*

#### Cenário PF (Sem CNPJ) — Apenas para Venda Total Única (Cessão Definitiva de PI)
- **Como funciona na Receita Federal:** Quando você transfere **100% da propriedade intelectual de um software autoral criado por você** (Lei nº 9.609/98) em venda única definitiva, a operação é tributada como **Ganho de Capital na alienação de bem/direito intangível (Programa GCAP / Receita Federal)**:
  - Vendas totais de até **R$ 35.000,00** no mesmo mês: **Isentas de IR** na PF.
  - Acima de R$ 35.000,00 (até R$ 5 milhões): alíquota fixa de **15% sobre o ganho** (como o custo documental de aquisição de código próprio em PF sem notas antigas costuma ser considerado ~R$ 0, conte com **15% sobre o valor líquido da venda**).
  - **Como pagar:** Baixe o programa **GCAP** da Receita Federal no mês em que receber o dinheiro, lance a alienação de direito de propriedade intelectual e emita o **DARF código `4600`**. O vencimento é no **último dia útil do mês seguinte** ao recebimento do dinheiro.
- **ARMADILHA MORTAL NA PF (NUNCA DEIXE ACONTECER):**
  Se o contador da empresa compradora escrever no contrato que o pagamento é por **"prestação de serviços de desenvolvimento de software"**, **"consultoria técnica"** ou **"licenciamento de uso sem transferência definitiva"**, a empresa pagadora é obrigada a reter na fonte pela tabela progressiva (**27,5% de IRRF**) + INSS/ISS! O contrato **TEM** que ser redigido como *"Contrato Particular de Cessão e Transferência Definitiva de Direitos Patrimoniais de Programa de Computador (Lei nº 9.609/98)"*.
- **MEI NÃO SERVE PARA SOFTWARE:** CNAEs de desenvolvimento, licenciamento e cessão de software (`6201`, `6202`, `6203`, `6311`) são **proibidos no MEI**. Se precisar de CNPJ, abre-se uma **SLU (Sociedade Limitada Unipessoal — ME no Simples Nacional)** em 3 a 7 dias úteis via contabilidade online (Contabilizei / Agilize / contador local, ~R$ 200–350/mês).

#### Cenário PJ (CNPJ SLU no Simples Nacional) — Obrigatório para UNICAMP/SENAI e Licenças Não-Exclusivas
- Universidades públicas, fundações (FUNCAMP/FUSP), SENAI e médias/grandes empresas em geral **exigem Nota Fiscal de Serviço (NFS-e — item 1.05 da LC 116/03)** e **Certidões Negativas (CNDs)** — logo, para vender para instituição ou vender licenças recorrentes sem perder o sistema, você **abre uma SLU antes de faturar**.
- **Alíquota no Simples Nacional (CNAE `6203-1/00` ou `6202-3/00`):**
  - Sem Fator R (Anexo V): **15,5%** sobre o faturamento bruto inicial.
  - Com **Fator R ≥ 28%** (pró-labore ≥ 28% do faturamento bruto + INSS 11% sobre o pró-labore): migra para o **Anexo III (6% de DAS inicial)**.

#### Tabela Comparativa — Dinheiro Líquido Real ("Patacos no Bolso")

| Cenário | Regime | Valor Bruto | Custos de Venda (INPI / Cartório / Plataforma / Câmbio) | Imposto Estimado | **Líquido Estimado no Bolso** |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Venda Direta BR (Piso Rápido)** | PF (GCAP 15%) | **R$ 85.000** | ~R$ 500 *(INPI + assinatura/cartório)* | -R$ 12.675 | **~R$ 71.825** |
| **Venda Direta BR (Alvo R$ 100k)** | PF (GCAP 15%) | **R$ 100.000** | ~R$ 700 | -R$ 14.895 | **~R$ 84.405** |
| **Venda Direta BR (Alvo Bom)** | PF (GCAP 15%) | **R$ 120.000** | ~R$ 1.000 | -R$ 17.850 | **~R$ 101.150** |
| **Venda Gringa (US$ 30k / Acquire)** | PF (GCAP 15%) | **~R$ 174.000** | ~R$ 13.500 *(Escrow + comissão + câmbio)* | -R$ 24.075 | **~R$ 136.425** |
| **Instituição / UNICAMP (Licença R$ 100k)** | PJ SLU (Anexo V 15,5%) | **R$ 100.000** | ~R$ 1.200 *(abertura/cert. digital/contab.)* | -R$ 15.500 | **~R$ 83.300** *(+ sistema continua seu!)* |
| **Instituição / UNICAMP (Licença R$ 100k)** | PJ SLU (Anexo III c/ Fator R) | **R$ 100.000** | ~R$ 1.200 + ~R$ 3.080 INSS pró-labore | -R$ 6.000 DAS | **~R$ 89.720** *(+ sistema continua seu!)* |
| **Venda Pós-Tração (R$ 20k MRR)** | PF/PJ estruturado | **R$ 650.000** | ~R$ 32.500 *(broker 5%)* | -R$ 92.625 | **~R$ 524.875** |

---

## 3. Como Funciona uma Venda para Instituição / Universidade (Ex: UNICAMP, USP, SENAI, FATEC)

Como Pablo está em **Santa Bárbara d'Oeste (ao lado da UNICAMP Campinas/Limeira, USP ESALQ Piracicaba, FATEC Americana e SENAI)**, uma venda institucional é muito provável. Universidades têm rito próprio:

1. **Quem assina e paga na prática:**
   - Dificilmente a reitoria compra direto em 1 semana. Quem compra rápido é:
     - **Fundação de Apoio** gerenciando verba de pesquisa/convênio (**FUNCAMP** na Unicamp, **FUSP** na USP, **FUNDUNESP**, etc.);
     - **Coordenador de Laboratório / Professor Pesquisador** usando verba de projeto (**FAPESP, CNPq, FINEP, EMBRAPII**);
     - **SENAI-SP / Escola Técnica / Faculdade Privada** (compra B2B direta ou central de suprimentos).
2. **Como destravar a compra sem licitação demorada (Lei nº 14.133/2021 — Brasil):**
   - **Dispensa por valor:** Compras de serviços/licenças abaixo do limite legal vigente de dispensa (atualizado anualmente por decreto federal, na faixa de ~R$ 59k–65k+) permitem contratação direta com 3 cotações/proposta formal.
   - **Inexigibilidade (Art. 74, I) — Carta de Exclusividade / INPI:** Com o **Certificado de Registro de Software no INPI** emitido em seu nome/CNPJ, o professor consegue justificar que a **Parvus Intelligence é software único e exclusivo** (não existe outro com motor determinístico de silício + Wokwi + Docker/MQTT em PT-BR), viabilizando contratação direta mesmo acima de R$ 60k–100k!
3. **Documentos que a Instituição/Fundação vai pedir (tenha tudo pronto):**
   - Cartão **CNPJ** ativo (**SLU/ME** com CNAE de licenciamento/desenvolvimento de software `6203-1/00` ou `6202-3/00` — **NUNCA tente mandar MEI ou só CPF para fundação**).
   - **Registro no INPI** (Certificado oficial do programa de computador).
   - **Certidões Negativas (CNDs)** emitidas online grátis pelo contador: Federal/PGFN, FGTS (CRF), Trabalhista (CNDT), Estadual e Municipal (SBO).
   - **Conta Bancária PJ** no mesmo CNPJ (Nubank PJ, Inter PJ, Cora ou Itaú Empresas — gratuita).
   - **Proposta Técnico-Comercial em PDF** timbrada com validade de 30 dias, escopo exato, prazo de implantação, regime de licença (SaaS anual ou Dedicada Não-Exclusiva) e dados bancários PJ.
4. **Regra de Pagamento Institucional:**
   - Universidades e fundações **não pagam 100% adiantado antes da entrega**. O fluxo seguro é:
     1. A instituição emite **Autorização de Fornecimento (AF) / Contrato / Nota de Empenho** oficial assinada (garantia jurídica pública do pagamento).
     2. Você implanta o sistema na conta/nuvem deles (ou libera acesso institucional) e roda os testes com o professor/TI.
     3. O coordenador/TI assina o **Termo de Aceite Técnico** (modelo na Seção 7).
     4. Você emite a **NFS-e** (Nota Fiscal de Serviço Eletrônica — item 1.05 LC 116/03).
     5. O dinheiro cai na conta PJ em **15 a 30 dias corridos** (ou em parcelas 50% na assinatura/entrega do ambiente + 50% no aceite final, se o edital/fundação permitir).

---

## 4. Passo a Passo Completo da Venda (Do Primeiro "Oi" até o Contrato Assinado)

### Etapa 1 — Blindagem Imediata Antes de Mostrar o Código (Dia 0)
1. **Protocolar Registro no INPI (Código 730, ~R$ 185):**
   - O hash SHA-512 já foi documentado em `parvus-context/05-branding-design-e-marketing/04-juridico-propriedade-intelectual-e-lgpd.md`.
   - Gere um pacote atualizado se quiser ou protocole a versão registrada, pagando a GRU no portal do INPI. Em poucos dias sai o **Certificado Oficial de Registro**. Isso prova juridicamente que você é o autor/titular exclusivo.
2. **Se for vender no CNPJ (ex.: UNICAMP):** acione a contabilidade online para abrir a **SLU** (~R$ 0 a taxa do serviço no plano anual contábil + taxas da Junta/Prefeitura de ~R$ 300–600).

### Etapa 2 — Onde Encontrar Compradores (Se Ainda Não Tiver Um)
- **Instituições & EdTechs (Brasil):** Coordenadores de Lab/Diretores de UNICAMP/Inova, USP, FATEC, SENAI, Alura/FIAP/Rocketseat, escolas técnicas.
- **Lojas & Ecossistema Maker/IoT (Brasil):** Donos de MakerHero (FilipeFlop), RoboCore, Usinainfo, Baú da Eletrônica (a ferramenta transforma o catálogo de peças deles em gerador de projetos automáticos!).
- **Comunidades de Compra e Venda:** Micro-SaaS Brasil / DealMaker (BR); **Acquire.com**, **Microns.io**, **Flippa** (Internacional — após traduzir a UI para inglês).

### Etapa 3 — Demo & Due Diligence (Auditoria Técnica) Sem Ser Roubado
- **Regra nº 1:** **NUNCA** envie o repositório GitHub, link de clone ou `.zip` do código-fonte antes de ter contrato assinado e dinheiro garantido (ou empenho público/Escrow).
- **Reunião 1 — Demonstração Ao Vivo (Google Meet):**
  - Compartilhe sua tela no site rodando em produção.
  - Gere um projeto ESP32 real do zero, mostre o esquemático SVG, a auditoria elétrica, o Gêmeo Digital, o `.ZIP` baixando e o Painel Admin.
- **Reunião 2 — Auditoria Técnica (Due Diligence com o Dev/CTO do Comprador):**
  - Se pedirem para ver a qualidade do código antes de pagar, faça uma call com compartilhamento de tela no seu VS Code.
  - Mostre a arquitetura (`server.ts`, `src/lib/iotAuditorHelper.ts`, `src/lib/industrialSizingEngine.ts`, `src/lib/monetizationRoutes.ts`, `supabase/migrations/`) e rode **`npm run lint && npm run build && npm test`** ao vivo na frente do dev deles para provar que todas as 13 suítes passam sem erros.
  - Se exigirem acesso temporário de leitura para auditoria profunda (raro abaixo de R$ 200k, mas possível em empresas maiores), exija antes um **NDA (Termo de Confidencialidade)** assinado via **Gov.br (`assinador.iti.br`)** com multa explícita (modelo base em `05-branding-design-e-marketing/04-juridico-propriedade-intelectual-e-lgpd.md`) e dê acesso apenas a uma branch sem segredos e sem `parvus-context/`.

### Etapa 4 — As 7 Cláusulas Obrigatórias do Contrato (Para Proteger o Pablo)
Peça a um advogado para revisar, mas **nunca assine** um contrato sem checar estes 7 pontos:
1. **Natureza Jurídica Correta:**
   - Se Venda Total na PF: *"Cessão e Transferência Definitiva de Direitos Patrimoniais de Programa de Computador (Art. 11 da Lei nº 9.609/98)"* (evita imposto de 27,5% na fonte).
   - Se Institucional/Não-Exclusiva: *"Licenciamento de Uso Institucional Não-Exclusivo com Implantação Dedicada"*.
2. **Exclusão Expressa de Ativos Pessoais:**
   - *"Excluem-se expressamente deste instrumento o domínio e marca `parvuspace.com` (Parvus Space), os perfis pessoais `@neoveros` e redes sociais pessoais do Cedente/Vendedor, bem como quaisquer outros softwares ou projetos não listados no Anexo I."*
3. **Condição de Entrega ("As-Is") & Responsabilidade Técnica:**
   - Software entregue no estado funcional auditado nos testes automatizados (`npm run build && npm test`). Após a assinatura do **Termo de Aceite Técnico** na entrega, modificações feitas pela equipe do comprador passam a ser de risco exclusivo dele.
   - Em projetos de hardware gerados pela plataforma: manter explícito que a ferramenta acelera prototipagem e **não substitui engenheiro CREA, ART nem certificações ANATEL/INMETRO/EMI/EMC**.
4. **Trava Financeira (Entrega Condicionada à Quitação):**
   - A propriedade intelectual definitiva e o código de transferência do domínio (`AuthCode/EPP`) **só são transferidos após compensação integral de 100% do valor acordado** (ou após depósito integral confirmado em Escrow).
5. **Escopo Fechado de Transição (Para Não Virar Funcionário de Graça):**
   - Definir explicitamente o suporte pós-entrega: por exemplo, **15 a 30 dias corridos limitados a um teto de 8 a 12 horas totais de dúvidas remotas em horário comercial** para o dev do comprador subir o ambiente. Novas features ou integrações fora do escopo são orçadas à parte.
6. **Non-Compete (Não-Competição) Restrito e Justo (Apenas em Venda Total):**
   - Aceite prazo máximo de **24 meses**, **território específico** e escopo **restrito exclusivamente a plataformas de síntese automática de hardware/firmware embarcado por IA**. Nunca aceite proibição genérica de "atuar com IA ou desenvolvimento de software", senão você fica impedido de trabalhar na sua área!
7. **Foro:** Comarca de **Santa Bárbara d'Oeste — SP** (ou foro institucional obrigatório se for órgão público).

---

## 5. Onde e Como Receber o Dinheiro Sem Tomar Calote

### Fluxo A — Venda Privada no Brasil (No CPF, Sem CNPJ)
1. **Assinatura Digital Grátis:** Suba o contrato em PDF no **Assinador Gov.br (`https://assinador.iti.br`)** ou Clicksign/ZapSign. Ambos assinam com validade jurídica plena (assinatura avançada/qualificada ICP-Brasil).
2. **Aviso Prévio ao Banco PF (CRÍTICO):** 24 horas antes de receber R$ 80k–150k de uma vez numa conta PF que normalmente movimenta valores menores, avise o chat/gerente do seu banco (*"Vou receber o valor R$ X referente à cessão definitiva de propriedade intelectual de um software autoral meu; tenho o contrato assinado no Gov.br e registro INPI"*). Isso evita bloqueio preventivo antifraude de 48h na conta.
3. **Execução Síncrona em Chamada de Vídeo (Modelo 60% / 40%):**
   - **Passo 1:** Em call gravada (com consentimento), o comprador transfere **60% via PIX ou TED** para sua conta PF.
   - **Passo 2:** **Só depois que o PIX/TED cair no seu extrato bancário**, você transfere o repositório GitHub limpo para a organização do comprador e acompanha o dev dele subir o Supabase + Render + Vercel.
   - **Passo 3:** Sistema rodando no ambiente de homologação/produção do comprador → comprador faz o **PIX/TED dos 40% finais**.
   - **Passo 4:** Os 40% caíram na conta → você entrega o código `EPP / AuthCode` do domínio `parvusintelligence.com` (se o domínio estiver incluso no negócio).
4. **Alternativa Escrow Jurídico BR:** Se nenhuma das partes quiser confiar no 60/40 síncrono, utilize conta Escrow bancária/fintech (ex.: BTG/Itaú Escrow ou advogado/cartório de confiança depositário) dividindo a taxa de custódia em 50%/50%.

### Fluxo B — Venda para Instituição Pública / Universidade / SENAI (No CNPJ SLU)
1. Contrato / Autorização de Fornecimento (AF) / Nota de Empenho assinada pela universidade ou fundação (ex.: FUNCAMP).
2. Implantação limpa do sistema + configuração das chaves da instituição + teste ao vivo com o coordenador/TI.
3. Assinatura do **Termo de Aceite Técnico**.
4. Emissão da **NFS-e** via Prefeitura (item 1.05 LC 116/03) vinculando o número do empenho/AF/pedido nos dados adicionais da nota.
5. Recebimento via TED/PIX na **conta bancária PJ** no prazo contratual (15–30 dias).

### Fluxo C — Venda Internacional em Dólar (Via `Escrow.com`)
1. Nunca aceite PayPal (risco altíssimo de *chargeback* depois que você já entregou o código).
2. Use **Escrow.com** (padrão oficial da Acquire.com, Flippa e vendas de código no mundo todo).
3. O comprador deposita **100% em dólares** no Escrow.com → o Escrow confirma *"Payment Secured"* → você transfere código e domínio → comprador tem **3 a 5 dias de inspeção** para testar → aprovou (ou terminou o prazo sem contestação válida) → Escrow libera os dólares para sua conta **Wise** ou **Remessa Online** (PF) → você converte para BRL e saca via PIX/TED para sua conta no Brasil.
4. No mês seguinte, declare no **GCAP (15%)** em Reais conforme cotação oficial (PTAX) do recebimento.

---

## 6. Manual Cirúrgico de Limpeza do Código & Empacotamento (Para Agentes IA & Pablo)

> **ALERTA CRÍTICO:** Este repositório atual (`rehitutcontato/parvusautomateai`) possui dados pessoais do Pablo (e-mail `rehitutcontato@gmail.com`, telefone/PIX `19994656845`, nome `Pablo Nunes Pereira`, `@neoveros`, `parvuspace.com`, fotos `pablo-pereira*.jpg`, Meta Pixel `1622113782732102`) embutidos em **código TS/React, SEO estático e migrations SQL do Supabase**.
> **NUNCA entregue este repo bruto!** Antes de transferir ao comprador, o Agente IA deve higienizar **todos** os grupos abaixo.

### 6.1 Mapa Exato de Arquivos que Contêm Dados Pessoais do Fundador

#### Grupo 1 — E-mail Master Admin (`rehitutcontato@gmail.com`) no Código TypeScript (7 arquivos)
Substituir `rehitutcontato@gmail.com` pelo `<NOVO_ADMIN_EMAIL>` do comprador (ou parametrizar via `process.env.MASTER_ADMIN_EMAIL` no backend / `import.meta.env.VITE_MASTER_ADMIN_EMAIL` no frontend):
1. `server.ts` (verificações de `isMasterAdmin` nas rotas de entitlements e auth)
2. `src/App.tsx` (`MASTER_ADMIN_EMAIL`)
3. `src/lib/monetizationRoutes.ts` (`MASTER_ADMIN_EMAIL`, verificações de admin e mensagens de erro)
4. `src/lib/services/generationLimitService.ts` (`isMasterAdmin`, `isProfileMasterAdmin`)
5. `src/components/admin/EditUserModal.tsx` (trava e mensagem de texto citando o e-mail admin)
6. `src/components/admin/UsersTable.tsx` (badge/fallback de admin)
7. `src/components/iot/IotMonitor.tsx` (checagem local de email admin)

#### Grupo 2 — E-mail Master Admin (`rehitutcontato@gmail.com`) nas Migrations SQL do Supabase (13 arquivos — CRÍTICO!)
> **PERIGO SILENCIOSO:** Todas as políticas **RLS**, triggers de proteção e funções RPC do banco (`consume_generation_credit`, `get_user_billing_status`, políticas `profiles`, `projects`, `coupons`, `campaigns`) validam o e-mail do Master Admin hardcoded! Se você trocar só no TypeScript e esquecer os `.sql`, quando o dev do comprador rodar as migrations no Supabase dele, **ele será bloqueado pelo banco e o Pablo continuaria listado nas políticas SQL**.

Substituir `'rehitutcontato@gmail.com'` pelo `<NOVO_ADMIN_EMAIL>` em **todos os 13 arquivos**:
1. `supabase/migrations/20261016000000_parvus_security_and_quotas_consolidation.sql`
2. `supabase/migrations/20261018000000_audit_remediation_integrity.sql`
3. `supabase/migrations/20261024000000_monetization_hybrid_and_campaigns.sql`
4. `supabase/migrations/20261025000000_complete_monetization_anti_fraud_and_campaigns.sql`
5. `supabase/migrations/20261027000000_fix_projects_persistence_and_rls.sql`
6. `supabase/migrations/20261104000000_audit_remediation_pre_launch.sql`
7. `supabase/migrations/20261105010000_galao_unificado_e_recorrencia.sql`
8. `supabase/migrations/20261106000000_parvus_starter_pro_studio_billing.sql`
9. `supabase/migrations/20261106010000_ciso_security_hardening_bola_paywall.sql`
10. `supabase/migrations/20261106020000_fix_payment_persistence_and_starter_plan.sql`
11. `supabase/migrations/20261107000000_database_connection_pooling_and_resilience.sql`
12. `supabase/migrations/20261129000000_p0_security_exportavel_team_subscriptions.sql`
13. `supabase/migrations/supabase_security_hardening.sql`

#### Grupo 3 — PIX Pessoal, WhatsApp (`5519994656845`), Nome, Fotos, `@neoveros`, `parvuspace.com` & Meta Pixel (`1622113782732102`)
- **ALERTA MÁXIMO — PIX Manual Legado (`src/App.tsx`, ~linhas 5002–5018):**
  Contém chave PIX celular pessoal **`19994656845`**, texto *"O beneficiário será Pablo Nunes Pereira"* e botão WhatsApp `5519994656845`! **Substituir ou remover imediatamente** para ninguém nunca mais depositar PIX na conta pessoal do Pablo após a venda.
- **Canais WhatsApp & Links Comerciais:**
  - `src/lib/whatsappCheckout.ts` (`5519994656845` + comentário `parvuspace.com.br` / Pablo)
  - `src/lib/plans.config.ts` (fallback `wa.me/5519994656845`)
  - `src/components/modals/PixCheckoutModal.tsx` (`wa.me/5519994656845?text=Olá Pablo...`)
  - `src/components/modals/UpgradeModal.tsx` (`phone: '5519994656845'` e exibição `(19 99465-6845)`)
  - `src/components/modals/PrivacyPolicyModal.tsx` (`Pablo Pereira`, `Atendimento WhatsApp: +55 (19) 99465-6845`)
  - `src/components/iot/IotMonitor.tsx` (`(19) 99465-6845`, `wa.me/5519994656845?text=Olá Pablo...`)
  - `src/components/landing/InvestorProposalTerminal.tsx` (`wa.me/5519994656845`, texto `Pablo Pereira`)
  - `src/components/landing/FaqSection.tsx` (`wa.me/5519994656845`)
  - `src/components/landing/FinalCtaSection.tsx` (`wa.me/5519994656845`)
- **Identidade do Fundador, Fotos, Instagram `@neoveros`, LinkedIn & `parvuspace.com`:**
  - `src/components/landing/FounderEditorialSection.tsx` (remover ou trocar pela apresentação institucional/equipe do comprador!)
  - `src/components/LandingPage.tsx` (remover/ajustar chamada à `FounderEditorialSection` e comentário `@neoveros`)
  - `src/components/landing/RvusFooter.tsx` (`parvuspace.com`, `Pablo Nunes Pereira`, `@neoveros`, `(19) 99465-6845`)
  - `public/pablo-pereira.jpg` e `public/pablo-pereira-full.jpg` (**deletar** do pacote de entrega!)
- **Tracking & Env Example:**
  - `src/lib/metaPixel.ts`: substituir `META_PIXEL_ID = '1622113782732102'` por `import.meta.env.VITE_META_PIXEL_ID || ''` (senão o tráfego pago do comprador continua mandando dados para o Gerenciador de Anúncios do Pablo).
  - `.env.example`: trocar `RESEND_FROM_EMAIL="Parvus Intelligence <financeiro@parvuspace.com.br>"` por `<contato@seu-dominio.com>`.
- **Arquivos SEO / GEO Estáticos:**
  - `index.html` (`<meta name="author">`, JSON-LD `sameAs`, `parentOrganization: Parvus Space`, `founder: Pablo Pereira`, `contactPoint: +55-19-99465-6845`)
  - `public/llms.txt`, `public/llms-full.txt`, `public/ai.txt`, `public/sitemap.xml` (limpar referências a Pablo Pereira / O Parvo / `parvuspace.com` / `+55 19 99465-6845` / `pablo-pereira.jpg`).
- **Scripts de Verificação (`scripts/`):**
  - Checar `scripts/migrate_monetization_v4.ts`, `scripts/repackage_projetoparvus1.cjs`, `scripts/verify_audit_all.ts`, `scripts/verify_coupon_and_campaign_system.ts`, `scripts/verify_monetization_fixes.ts`, `scripts/verify_pre_launch_audit_remediation.ts` para atualizar eventuais asserções que ainda esperem `rehitutcontato@gmail.com` para o novo `<NOVO_ADMIN_EMAIL>` (garantindo que `npm test` continue 100% verde!).

### 6.2 Passo a Passo de Criação do Repositório Limpo e Transferência

Após o Agente IA higienizar todos os arquivos acima (ou em uma cópia temporária `/tmp/parvus-handover`):

1. **Remover arquivos privados que NÃO entram no repo de código do comprador:**
   - Remover `parvus-context/` inteiro (contém segredos comerciais, margens, estudos de custo e documentos pessoais).
   - *(Opcional se combinado em contrato):* Copiar **apenas** os 3 guias técnicos puros (`02-arquitetura-sistema-como-funciona.md`, `03-motor-hardware-iot-e-silicio.md`, `04-banco-de-dados-pagamentos-e-seguranca.md`) para uma pasta `docs/` do comprador, removendo antes qualquer citação a `parvus-context`, `parvuspace`, e-mail pessoal ou preços confidenciais.
   - Remover arquivos legados conflitantes da raiz se existirem (`DOCUMENTACAO_SISTEMA.md`, `RELATORIO_STATUS_CLAUDE.md`, zips antigos).
2. **Rodar Varredura Anti-Vazamento Obrigatória (DEVE retornar ZERO resultados):**
   ```bash
   rg -i "rehitutcontato|99465|neoveros|parvuspace|pablo|parvo|162211378" \
     src server.ts index.html public supabase scripts api .env.example
   ```
3. **Validar Build + Lint + 13 Suítes de Teste na pasta limpa:**
   ```bash
   npm ci
   npm run lint
   npm run build
   npm test
   ```
   *(Todos devem sair com código `0` antes da entrega).*
4. **Criar Histórico Git Zerado (Sem histórico antigo de commits pessoais):**
   - Copiar os arquivos higienizados (excluindo `.git/`, `node_modules/`, `dist/`, `.env*` locais com exceção do `.env.example`) para uma nova pasta limpa:
     ```bash
     mkdir -p ../parvus-handover
     rsync -av --exclude='.git' --exclude='node_modules' --exclude='dist' \
       --exclude='.env' --exclude='.env.local' --exclude='.env.production' \
       --exclude='parvus-context' ./ ../parvus-handover/
     ```
   - Iniciar repositório Git novo dentro de `../parvus-handover`:
     ```bash
     git init -b main
     git add .
     git commit -m "chore: initial handover release"
     ```
5. **Subir para um Repositório Privado Novo no GitHub e Transferir:**
   - Crie um repositório privado temporário na sua conta GitHub (ex.: `parvus-handover-release`), faça `git push -u origin main`.
   - Vá em **GitHub → Settings → General → Danger Zone → Transfer ownership**, informe o usuário/organização GitHub do comprador.
   - *(Alternativa para Instituição Pública/Offline que exige pacote fechado)*: Gerar arquivo `parvus-release-clean.tar.gz` ou `.zip` a partir da pasta limpa (sem `.git` antigo) + checksum SHA-256 oficial junto ao Termo de Aceite.

---

## 7. Guia Completo para o Desenvolvedor do Comprador (Configurar APIs e Subir em Produção)

> *Você pode entregar esta seção traduzida/copiada diretamente no `README_DEPLOY_COMPRADOR.md` do repositório de entrega.*

A arquitetura opera com **Frontend SPA (Vercel)** + **Backend Node/Express (`server.ts` no Render)** + **Banco/Auth (Supabase)** + **IA (Google Gemini + fallback NVIDIA NIM)** + **Pagamentos (Mercado Pago)**.

> **Por que Frontend na Vercel e Backend no Render?**
> Gerações complexas de hardware/firmware C++ podem gerar até 65.536 tokens e demorar mais de 60 segundos — a Vercel corta serverless functions em 60s (`maxDuration: 60`), enquanto o Render mantém o `dist/server.cjs` rodando com timeout estendido (`server.ts`). O frontend na Vercel aponta para o Render via `VITE_API_URL`.

### 7.1 Passo a Passo das 6 Contas que o Desenvolvedor do Comprador Deve Criar

#### 1. Supabase (Banco de Dados PostgreSQL + Auth + RLS)
1. Criar novo projeto em `https://supabase.com` (região `sa-east-1` São Paulo recomendada para latência Brasil).
2. Abrir **SQL Editor** (ou usar Supabase CLI `supabase db push`) e executar **em estrita ordem cronológica** todos os arquivos de `supabase/migrations/`:
   1. `20261016000000_parvus_security_and_quotas_consolidation.sql`
   2. `20261018000000_audit_remediation_integrity.sql`
   3. `20261024000000_monetization_hybrid_and_campaigns.sql`
   4. `20261025000000_complete_monetization_anti_fraud_and_campaigns.sql`
   5. `20261027000000_fix_projects_persistence_and_rls.sql`
   6. `20261104000000_audit_remediation_pre_launch.sql`
   7. `20261105000000_persist_transactions_webhooks_generation_log.sql`
   8. `20261105010000_galao_unificado_e_recorrencia.sql`
   9. `20261106000000_parvus_starter_pro_studio_billing.sql`
   10. `20261106010000_ciso_security_hardening_bola_paywall.sql`
   11. `20261106020000_fix_payment_persistence_and_starter_plan.sql`
   12. `20261107000000_database_connection_pooling_and_resilience.sql`
   13. `20261129000000_p0_security_exportavel_team_subscriptions.sql`
   14. `supabase_security_hardening.sql` *(por último, consolidando todas as travas finais)*
3. Em **Project Settings → API**, copiar:
   - `Project URL` → `SUPABASE_URL` e `VITE_SUPABASE_URL`
   - `anon public` → `VITE_SUPABASE_ANON_KEY`
   - `service_role secret` → `SUPABASE_SERVICE_ROLE_KEY` *(NUNCA expor no front!)*
4. Em **Project Settings → Database → Connection String (Transaction Pooler / Supavisor, porta `6543`)**:
   - Copiar a URI e acrescentar `?pgbouncer=true&sslmode=require` → `DATABASE_URL`.
5. Em **Authentication → URL Configuration**:
   - `Site URL`: `https://<SEU_DOMINIO>`
   - `Redirect URLs`: `https://<SEU_DOMINIO>/**`
   - Ativar **Prevent use of email enumeration** se disponível e configurar SMTP próprio em **Authentication → SMTP Settings** (usando dados do Resend).
6. Criar o primeiro usuário exatamente com o `<NOVO_ADMIN_EMAIL>` definido nas migrations — ele será promovido automaticamente a Master Admin pelo trigger SQL.

#### 2. Google AI Studio / Google Cloud (`GEMINI_API_KEY`) + Contingência NVIDIA NIM
1. Criar chave em `https://aistudio.google.com/apikey` vinculada a projeto Google Cloud com faturamento ativado (*Pay-as-you-go*, evitando cota gratuita limitada).
2. **Obrigatório:** Configurar **Budget Alerts** no Google Cloud Billing (ex.: US$ 30 / US$ 75 / US$ 150) para proteção financeira.
3. *(Opcional recomendado)* Criar chave gratuita/empresarial em `https://build.nvidia.com` (`NVIDIA_API_KEY`) como contingência automática caso o Gemini sofra instabilidade.

#### 3. Mercado Pago Developers (PIX + Cartão + Recorrência)
1. Acessar `https://www.mercadopago.com.br/developers` com a conta PJ/institucional do comprador e criar uma aplicação (Checkout Transparente).
2. Copiar **Access Token de Produção** (`APP_USR-...` → `MP_ACCESS_TOKEN`) e **Public Key de Produção** (`VITE_MP_PUBLIC_KEY`).
3. Em **Webhooks → Configurar Notificações**:
   - URL de produção: `https://<URL_DO_BACKEND_RENDER>/api/webhooks/mercadopago`
   - Eventos: `Pagamentos (payment)` e `Assinaturas (subscription_preapproval)`.
   - Copiar a **Assinatura Secreta** gerada → `MP_WEBHOOK_SECRET`.
4. **NOTA ESPECIAL PARA USO INTERNO / UNIVERSIDADE (UNICAMP / SENAI / LABS):**
   - Se a instituição comprou o sistema **para uso interno de alunos/professores sem cobrar cartão/PIX do aluno**, o dev **não precisa** configurar cobrança comercial no Mercado Pago:
     1. Pode deixar `MP_ACCESS_TOKEN` vazio ou restrito e ocultar/desabilitar os botões de checkout público na UI (ou redirecionar para login institucional).
     2. O coordenador/professor usa o **Painel Admin Master** (ou cria **cupons internos 100% / VIP** ou libera cotas direto por usuário em `/admin`) para distribuir créditos de geração aos alunos da turma!

#### 4. hCaptcha (Anti-Bot no Cadastro e Checkout)
1. Criar conta em `https://dashboard.hcaptcha.com`, adicionar o domínio de produção e copiar:
   - **Site Key** → `VITE_HCAPTCHA_SITE_KEY` (no frontend).
   - **Secret Key** → colar dentro do painel do **Supabase → Authentication → Bot and Abuse Protection (Enable Captcha protection → hCaptcha)**.

#### 5. Resend (E-mails Transacionais, Recuperação de Senha e D-7..D0)
1. Criar conta em `https://resend.com`, adicionar e verificar o domínio do comprador (registros DNS SPF + DKIM).
2. Gerar API Key → `RESEND_API_KEY` e definir remetente autenticado em `RESEND_FROM_EMAIL` (ex.: `Sistema IoT <no-reply@seudominio.com>`).

#### 6. Deploy Backend (Render) + Frontend (Vercel)
1. **Render (Web Service):**
   - Conectar o repositório limpo do comprador.
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start` (roda `node dist/server.cjs`)
   - Configurar todas as variáveis de servidor listadas na tabela abaixo.
   - Copiar a URL gerada pelo Render (ex.: `https://api-parvus-comprador.onrender.com`).
2. **Vercel (Frontend + Crons):**
   - Conectar o mesmo repositório.
   - **Framework Preset:** `Vite` | **Output Directory:** `dist`
   - Configurar as variáveis `VITE_*` (apontando `VITE_API_URL` para a URL do Render!) + `CRON_SECRET` + `SUPABASE_SERVICE_ROLE_KEY` + `MP_ACCESS_TOKEN` + `RESEND_API_KEY` (necessárias caso os crons `/api/cron/billing-reminders` e `/api/cron/reconcile` rodem via `vercel.json`).
3. **Conferência Pós-Deploy:**
   - Checar `GET https://<URL_BACKEND>/api/health/db-pool` (status `200`).
   - Fazer login com `<NOVO_ADMIN_EMAIL>`, gerar 1 projeto IoT completo de ponta a ponta e validar exportação `.ZIP`.

### 7.2 Tabela Completa de Variáveis de Ambiente (`.env`) para o Comprador

| Variável | Onde Configurar | Obrigatória | Descrição / Placeholder |
| :--- | :---: | :---: | :--- |
| `NODE_ENV` | Render + Vercel | Sim | `production` |
| `PORT` | Render | Auto | `3000` (ou padrão Render `10000`) |
| `APP_URL` | Render | Sim | `https://<DOMINIO_FRONTEND>` |
| `CORS_ALLOWED_ORIGIN` | Render | Sim | `https://<DOMINIO_FRONTEND>,https://www.<DOMINIO_FRONTEND>` |
| `GEMINI_API_KEY` | Render | **Sim** | `<GEMINI_API_KEY>` *(Nunca usar prefixo VITE_!)* |
| `AI_PROVIDER` | Render | Sim | `gemini` |
| `GEMINI_TIMEOUT_MS` | Render | Opcional | `110000` |
| `NVIDIA_API_KEY` | Render | Recomendado | `<NVIDIA_API_KEY>` *(Fallback contingência)* |
| `SUPABASE_URL` | Render + Vercel | **Sim** | `https://<PROJECT_REF>.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Render + Vercel | **Crítica** | `<SUPABASE_SERVICE_ROLE_KEY>` *(Nunca expor no browser!)* |
| `DATABASE_URL` | Render + Vercel | **Crítica** | `postgresql://postgres.<REF>:<SENHA>@aws-0-<REGIAO>.pooler.supabase.com:6543/postgres?pgbouncer=true&sslmode=require` |
| `MP_ACCESS_TOKEN` | Render + Vercel | Sim* | `<MP_ACCESS_TOKEN_PRODUCAO>` *(*Opcional se uso interno sem cobrança)* |
| `MP_WEBHOOK_SECRET` | Render | Sim* | `<MP_WEBHOOK_SECRET>` |
| `RESEND_API_KEY` | Render + Vercel | Recomendado | `<RESEND_API_KEY>` |
| `RESEND_FROM_EMAIL` | Render + Vercel | Recomendado | `Nome Sistema <no-reply@<SEU_DOMINIO>>` |
| `CRON_SECRET` | Render + Vercel | Sim | `<TOKEN_ALEATORIO_32_CHARS>` *(Protege `/api/cron/*`)* |
| `ADMIN_SECRET_KEY` | Render | Opcional | `<SENHA_FORTE_MIN_24_CHARS>` |
| `VITE_SUPABASE_URL` | Vercel (Front) | **Sim** | `https://<PROJECT_REF>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Vercel (Front) | **Sim** | `<SUPABASE_ANON_KEY_PUBLICA>` |
| `VITE_API_URL` | Vercel (Front) | **Sim** | `https://<URL_SERVICO_RENDER>` |
| `VITE_HCAPTCHA_SITE_KEY` | Vercel (Front) | **Sim** | `<HCAPTCHA_SITE_KEY_PUBLICA>` |
| `VITE_MP_PUBLIC_KEY` | Vercel (Front) | Sim* | `<APP_USR_PUBLIC_KEY_MP>` |
| `VITE_META_PIXEL_ID` | Vercel (Front) | Opcional | `<PIXEL_ID_DO_COMPRADOR>` |

### 7.3 Modelo Enxuto de Termo de Aceite Técnico de Entrega
*(Para assinar na call final / envio institucional e encerrar formalmente a etapa de implantação)*:

> **TERMO DE ACEITE TÉCNICO E ENTREGA DE SOFTWARE**
> Pelo presente termo, **[NOME / RAZÃO SOCIAL DO COMPRADOR]**, inscrito no CPF/CNPJ nº **[DOCUMENTO]**, declara que recebeu integralmente o código-fonte limpo, as instruções de variáveis de ambiente e o suporte de implantação do sistema objeto do contrato firmado em **[DATA]**.
> Declara ainda que, nesta data, foram verificados em ambiente do Comprador: (i) execução limpa da compilação e suíte de testes automatizados (`npm run build && npm test`), (ii) conexão funcional com banco de dados e autenticação, e (iii) execução bem-sucedida de geração de projeto ponta a ponta.
> Com a assinatura deste termo, dá-se plena e irrestrita quitação à obrigação de entrega técnica do software no estado contratado ("As-Is"), iniciando-se o prazo contratual de transição assistida de **[X]** dias corridos (limitado a **[Y]** horas remotas em horário comercial).
> **[Cidade/UF], [Data].** — Assinatura Comprador / Responsável Técnico & Assinatura Pablo Nunes Pereira.

---

## 8. Checklist Pós-Venda ("Vendi, Caiu na Conta — O Que Faço Agora?")

### 8.1 Checklist de Revogação Imediata (Fazer no Dia 0 Assim que os 100% Caírem na Conta)

> **Apenas para Venda Total Definitiva (Exit):** se foi Licença Não-Exclusiva (Modelo 3A/3B), **NÃO** delete sua própria Vercel/Render/Supabase da Parvus Intelligence — apenas revogue chaves temporárias que eventualmente tenham sido compartilhadas durante testes.

Em caso de **Venda Total (Exit)**:
- [ ] **Google Cloud / AI Studio:** Revogar/deletar sua `GEMINI_API_KEY` usada neste projeto (evita pagar tokens de terceiros no seu cartão!).
- [ ] **NVIDIA NIM:** Revogar sua `NVIDIA_API_KEY`.
- [ ] **Mercado Pago:** Desativar o webhook apontando para a aplicação e revogar/rotacionar as credenciais de aplicação antigas do seu CPF.
- [ ] **Resend & hCaptcha:** Revogar suas chaves `RESEND_API_KEY` e site/secret do hCaptcha vinculadas ao domínio vendido.
- [ ] **Domínio `parvusintelligence.com` (se entrou na venda):** Desbloquear domínio no registrador, entregar o `EPP / AuthCode` ao comprador, confirmar transferência concluída e remover a zona DNS da sua conta Cloudflare.
- [ ] **Render:** Deletar o Web Service do backend na sua conta Render (para encerrar cobrança mensal no seu cartão).
- [ ] **Vercel:** Deletar o projeto na sua conta Vercel.
- [ ] **Supabase:**
  - Se não houver base de clientes reais migrada: fazer backup privado para conferência fiscal caso necessário e **deletar/pausar** seu projeto Supabase antigo (ou excluir definitivamente após o período de carência).
  - Se a venda incluir usuários reais existentes no banco: usar **Organization → Transfer Project** no Supabase para a conta do comprador (após já ter removido suas chaves privadas e revisado dados pessoais).
- [ ] **Meta Ads / Google Ads:** Pausar 100% das campanhas ligadas à Parvus Intelligence e ao Pixel `1622113782732102`.
- [ ] **Imposto (Obrigatório!):**
  - Se recebeu no **CPF (Venda Total)**: baixar o programa **GCAP** da Receita Federal, registrar a venda no mês do recebimento e pagar o **DARF 15% (cód. 4600)** até o último dia útil do mês seguinte.
  - Se recebeu no **CNPJ (SLU)**: enviar a **NFS-e** e os extratos à contabilidade para pagar o DAS no mês seguinte (ou manter Fator R ≥ 28% no pró-labore).

### 8.2 O Que Fazer com `parvuspace.com`, `@neoveros` e Sua Carreira no Dia Seguinte
1. **`parvuspace.com` e `@neoveros` continuam 100% SEUS!**
2. **Atualize seu Portfólio & Posicionamento (Prova Social Máxima):**
   - No `parvuspace.com`, no LinkedIn (`/in/pablo-nunes-pereiraparvus/`) e na bio do `@neoveros`, você passa a carregar o maior selo de autoridade que existe no mercado de tecnologia para um fundador solo jovem:
     > **"Criador da Parvus Intelligence (Adquirida / Exit em 2026)"** *(ou "Implantada na [Instituição]", se foi licença institucional)*.
3. **Como Conduzir os 15–30 Dias de Transição:**
   - Crie um canal organizado (WhatsApp comercial em horário fixo ou Slack/e-mail) respondendo apenas ao contato técnico designado pelo comprador, respeitando o teto de horas do contrato.
   - Nunca dê acesso remoto ao seu computador pessoal nem compartilhe senhas de e-mail pessoal (`rehitutcontato@gmail.com`).
4. **O Que Você Pode Construir Depois (Respeitando o Non-Compete):**
   - Se assinou Non-Compete de 24 meses para ferramentas de hardware/firmware IoT por IA, você continua **100% livre** dentro da `parvuspace.com` para criar SaaS B2B, automações de vendas/financeiro/atendimento, agentes verticais para outros nichos, consultorias de IA aplicada ou novos produtos digitais — agora com **R$ 80k–100k+ de caixa no bolso** e um **Exit comprovado** no currículo!
