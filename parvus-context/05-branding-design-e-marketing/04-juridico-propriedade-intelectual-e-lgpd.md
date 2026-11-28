# Blindagem Jurídica, Propriedade Intelectual (INPI), LGPD e Compliance Fiscal

> Referência jurídica operacional consolidada (Base: Leis Brasileiras nº 9.609/1998, nº 9.279/1996, LGPD nº 13.709/2018, CDC nº 8.078/1990 e LC 116/2003). *Nota: Sempre validar versões finais de contratos e enquadramento tributário com advogado/contador habilitado.*

---

## 1. Os 5 Pilares de Proteção de IP da Parvus Intelligence

1. **Registro de Programa de Computador no INPI (Lei nº 9.609/98):**
   - **Mecanismo:** Depósito sigiloso do **Hash Criptográfico SHA-512** do pacote `.zip` do código-fonte (código não fica público).
   - **Hash SHA-512 Oficial Atual (embarcado nos headers HTTP `X-INPI-SHA512`):**
     `8511E9075837740110EF34D6B0C4F43C8C7F64777CB8EA82A3C3604E831FEA012065D42D548BBFA36306AABBD54AF612CEA4DF8E377142D2AC3AF1F81E64838C`
   - **Pacote Fonte Gerado:** `parvus_intelligence_inpi_source.zip` (script `scripts/gerar_hash_inpi.ps1`).
   - **Validade:** **50 anos** com reconhecimento automático em **181 países** (Convenção de Berna).
   - **Taxa GRU (Código 730):** ~**R$ 185,00** (PF/MEI/ME/EPP/Startup).
2. **Registro de Marca Mista "Parvus Intelligence" no INPI:**
   - **Classes de Nice obrigatórias:** **Classe 42** (SaaS, IA, engenharia de software/hardware em nuvem) e **Classe 09** (programas baixáveis, firmwares, instrumentos IoT).
   - **Taxa GRU (Código 389):** ~**R$ 142,00 por classe** (PF/MEI/ME). Vigência 10 anos renováveis.
3. **Segredo Industrial / Trade Secret (Art. 195, Lei nº 9.279/96):**
   - System prompts de orquestração, heurísticas de backend, precificação interna e este repositório (`parvus-context`) ficam **100% fora do bundle do navegador** (`sourcemap: false`, ofuscação Terser no Vite, repo privado).
4. **Blindagem Contratual (NDA + EULA / Termos de Uso):**
   - Termos de Uso incluem proibição expressa de engenharia reversa, scraping e criação de produto concorrente derivado, com registro de aceite SHA-256 (`POST /api/legal/consent`).
   - **NDA obrigatório** antes de abrir código, prompts ou estratégia a qualquer freelancer, designer, dev ou parceiro.
5. **Prova de Anterioridade Digital:** Commits Git com histórico criptográfico + opção de carimbo do tempo ICP-Brasil/blockchain.

---

## 2. Soberania Intelectual do Usuário (Política Comercial Clara)

- **100% da propriedade intelectual** dos códigos C++, esquemáticos, `diagram.json`, backends e documentos gerados **pertence exclusivamente ao usuário**.
- **Zero Royalties & Zero Vendor Lock-In:** O cliente pode usar os projetos gerados em TCCs, artigos científicos, patentes, produtos comerciais ou revenda para terceiros sem pagar comissão à Parvus.
- **Limitação de Responsabilidade Técnica (Essencial em Hardware):** Os projetos são ferramentas de aceleração e prototipagem assistida. A verificação final de segurança elétrica em cargas de alta tensão/potência AC (127V/220V/trifásico), normas regulamentadoras e certificação (ANATEL/INMETRO/ART-CREA) é de responsabilidade exclusiva do usuário ou engenheiro habilitado executor.

---

## 3. Compliance LGPD, CDC e Fiscal

| Tema | Regra Aplicável | Status Atual / Ação Necessária |
| :--- | :--- | :--- |
| **LGPD — Cookies & Meta Pixel** | Tracking de marketing (`fbq`) exige consentimento prévio explícito; avisos de cobrança/renovação são transacionais (execução de contrato). | Corrigir `index.html` (P1-04) para só disparar `fbq('init')` / `PageView` após aceite no `CookieConsentBanner.tsx`. Adicionar checkbox de ciência de avisos WhatsApp/E-mail no cadastro. |
| **LGPD — Logs e PII** | Não armazenar nem vazar CPF, cartões ou senhas em logs. | `maskSensitiveLog()` já redacta PII em `server.ts`. |
| **CDC — Direito de Arrependimento (Art. 49)** | Pessoa Física tem até **7 dias corridos** da compra online para desistência e reembolso integral. | Alinhar política no suporte e garantir que `applyPaymentRevocation()` revogue créditos não usados e marque `exportavel = false` dos projetos daquele pedido em caso de estorno. |
| **Fiscal — NFS-e vs. NF-e** | Licenciamento/SaaS é prestação de serviço (**item 1.05 da LC 116/03**) → emite **NFS-e**, nunca NF-e. | Substituir todas as 10 ocorrências de "NF-e" no código por "NFS-e" e remover promessa de "emissão automática" até integrar Focus NFe/eNotas. |
| **Simples Nacional & Fator R** | CNAE 6201/6202/6203 começa no Anexo V (**15,5%**), mas cai para Anexo III (**6%**) com Fator R ≥ 28%. | Estruturar pró-labore com contador assim que formalizar CNPJ/faturamento recorrente. |

---

## 4. Modelo Rápido de NDA (Para Terceiros e Parceiros)

> Usar antes de compartilhar código-fonte, prompts internos ou acesso a repositórios com terceiros:
> - **Objeto:** Todo código-fonte, prompts de IA, heurísticas elétricas, estratégia comercial, precificação, design e documentação da Parvus Intelligence.
> - **Obrigações:** Sigilo absoluto por **5 anos**, uso restrito ao escopo contratado, proibição de engenharia reversa ou criação de concorrente.
> - **Penalidade:** Multa compensatória estipulada (ex.: R$ 50.000,00) sem prejuízo de perdas e danos e responsabilização civil/criminal (Art. 184 CP e Art. 195 Lei 9.279/96).
> - **Foro:** Comarca de Santa Bárbara d'Oeste — SP.
