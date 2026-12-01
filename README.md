# Parvus Intelligence

Plataforma SaaS brasileira de engenharia IoT ponta a ponta a partir de linguagem natural: síntese de hardware, firmware C++ auditado, simulação Wokwi, Gêmeo Digital, monitor WebSerial USB e backend Docker/MQTT/SQL.

🌐 **Produção:** [parvusintelligence.com](https://parvusintelligence.com)

---

## Principais Recursos

- **Síntese Hardware + Firmware:** Geração de arquitetura eletrônica, pinagem, BOM, esquemático SVG e firmware C++ (ESP32 / Arduino) com auditoria elétrica.
- **Simulação & Gêmeo Digital:** Integração Wokwi (`diagram.json`) e visualização interativa em tempo real.
- **Monitor Serial USB (WebSerial):** Conexão direta via navegador com Reset DTR/RTS para depuração em bancada.
- **Exportação Completa:** Pacotes `.ZIP` com código-fonte, documentação técnica em PDF, esquemático SVG e infraestrutura Docker/MQTT/SQL.
- **Monetização & Segurança:** Checkout PIX e Cartão via Mercado Pago, autenticação Supabase com hCaptcha e RLS/RPCs protegidas.

---

## Stack Principal

- **Frontend:** React 19, Vite 6, TypeScript, Tailwind CSS v4, ReactFlow, Recharts
- **Backend:** Node.js 22+, Express, Serverless (`api/` / `server.ts`)
- **IA:** Google Gemini (primário) + NVIDIA NIM (contingência)
- **Banco & Auth:** PostgreSQL / Supabase
- **Pagamentos & E-mail:** Mercado Pago, Resend, hCaptcha

---

## Como Rodar Localmente

### Pré-requisitos
- Node.js 22+
- Conta/projeto no [Supabase](https://supabase.com) e chave da API do [Google Gemini](https://aistudio.google.com/apikey)

### Instalação

```bash
npm install
cp .env.example .env
```

Preencha as variáveis necessárias no `.env` (veja os comentários em `.env.example`) e inicie o servidor de desenvolvimento:

```bash
npm run dev
```

### Scripts Úteis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia frontend + backend Express em modo desenvolvimento (`server.ts`) |
| `npm run build` | Gera o build de produção (`vite build` + bundle `dist/server.cjs`) |
| `npm run start` | Executa o servidor de produção compilado (`dist/server.cjs`) |
| `npm run lint` | Verifica tipos TypeScript (`tsc --noEmit`) |
| `npm test` | Executa todas as suítes de verificação e auditoria em `scripts/` |

---

## Estrutura do Projeto

```text
├── api/            # Entrypoints serverless (Vercel)
├── public/         # Assets públicos e metadados
├── scripts/        # Suítes de testes e scripts de verificação/deploy
├── src/            # Aplicação React (componentes, libs, rotas de monetização)
├── supabase/       # Migrações SQL e políticas RLS
├── server.ts       # Servidor Express / orquestrador de IA
└── vercel.json     # Configuração de deploy e cron jobs
```

---

## Licença

Projeto proprietário — **Parvus Space** (`parvuspace.com`). Todos os direitos reservados.
