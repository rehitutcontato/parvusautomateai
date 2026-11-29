# Parvus InTelligence — Deploy em Produção (Vercel + Mercado Pago)

## Variáveis de ambiente (Vercel → Project → Settings → Environment Variables)

| Variável | Onde | Obrigatória | Valor |
|---|---|---|---|
| `MP_ACCESS_TOKEN` | servidor | ✅ | Access Token de **produção** (`APP_USR-...`) |
| `VITE_MP_PUBLIC_KEY` | navegador | ✅ | Public Key de **produção** (`APP_USR-...`) |
| `APP_URL` | servidor | ✅ | URL pública com https, ex.: `https://seudominio.com.br` (usada no webhook) |
| `MP_WEBHOOK_SECRET` | servidor | ✅ recomendado | "Assinatura secreta" gerada em Webhooks no painel do MP |
| `GEMINI_API_KEY` | servidor | ✅ | Chave do Google AI Studio (**motor principal**, modelo `gemini-3.8-flash`) |
| `AI_PROVIDER` | servidor | opcional | `gemini` (padrão) ou `nvidia` |
| `GEMINI_TIMEOUT_MS` | servidor | opcional | Timeout por chamada ao Gemini (padrão `110000`) |
| `NVIDIA_API_KEY` | servidor | opcional | Chave NVIDIA NIM (apenas contingência) |
| `CORS_ALLOWED_ORIGIN` | servidor | ✅ se front e API em domínios diferentes | URL do front na Vercel, ex.: `https://seuapp.vercel.app` |
| `VITE_API_URL` | navegador | ✅ se a API estiver no Render | URL pública da API, ex.: `https://parvus-api.onrender.com` (sem `/` final) |
| `VITE_SUPABASE_URL` | navegador | ✅ | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | navegador | ✅ | anon key do Supabase |
| `SUPABASE_URL` | servidor | ✅ | mesma URL do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | servidor | ✅ | service role (NUNCA com prefixo `VITE_`) |
| `DATABASE_URL` | servidor | opcional / pooler | Connection string na porta **6543** com `?pgbouncer=true` |

Variáveis `VITE_*` são públicas (vão para o navegador). Access Token, Client Secret, service role e chaves de IA ficam **sem** prefixo.

---

## ⚡ Arquitetura de Conexões e Connection Pooling em Serverless

> **A Regra dos 30 Usuários**: *"Seu SaaS não vai cair quando tiver 10.000 usuários cadastrados, vai cair quando 30 usuários clicarem no mesmo botão que executa uma ação pesada no mesmo segundo."*

### Por que sistemas serverless travam com 30 usuários?
Em plataformas como a **Vercel** (Serverless Lambdas), cada requisição simultânea dispara um novo container Node.js efêmero em paralelo:
1. **Conexões Diretas (Porta 5432)**: O PostgreSQL da Supabase (plano Free/Pro) possui um teto `max_connections` (de 60 a 100 conexões no total da máquina). Se 30 instâncias serverless subirem ao mesmo tempo e cada uma abrir de 2 a 5 conexões diretas, o banco **esgota todas as conexões imediatamente**, gerando o erro fatal:
   `FATAL: remaining connection slots are reserved for non-replication superuser connections`.
2. **Re-criação de Clientes sem Singleton**: Sem cache de instância, cada chamada `getSupabaseAdmin()` criava um novo cliente HTTP com novos sockets TCP, provocando tempestade de handshakes TLS e conexões presas em `TIME_WAIT`.
3. **Locks de Linha Indefinidos (`FOR UPDATE`)**: Se 30 usuários tentam debitar cotas ou atualizar dados e uma chamada demora, transações sem `lock_timeout` travam todas as 29 conexões restantes em fila, derrubando o banco em efeito cascata.

### Como o Parvus Intelligence foi blindado contra esse colapso:
1. **Singleton Client Pooling (`src/lib/dbPool.ts`)**:
   - Os clientes Supabase (`adminClientSingleton` e `anonClientSingleton`) são instanciados uma única vez por container.
   - Requisições subsequentes em containers warm reutilizam a mesma instância e conexões abertas.
2. **HTTP Connection Pooling com Keep-Alive**:
   - Agente HTTPS customizado com `keepAlive: true`, reaproveitamento de sockets TLS, `maxSockets: 10` (por container serverless) e timeout fail-fast de 12 segundos.
   - Sockets ociosos são destruídos proativamente (`pruneIdleSockets` e `drainDatabaseConnections`).
3. **Suporte a PgBouncer / Supavisor (Porta 6543)**:
   - Se utilizar PostgreSQL direto (`DATABASE_URL`), utilize sempre a porta **6543** em modo *Transaction Pooler* com `?pgbouncer=true`.
   - O normalizador `normalizePostgresPoolUrl` reescreve automaticamente portas 5432 para 6543 caso detecte ambiente Serverless.
   - O pool serverless é travado em `max: 2` conexões por lambda e encerramento ocioso em 1 segundo (`idleTimeoutMillis: 1000`).
4. **Timeouts Defensivos no PostgreSQL (`supabase/migrations/20261107000000_database_connection_pooling_and_resilience.sql`)**:
   - `statement_timeout = '8000ms'`: nenhuma query pode travar conexões por mais de 8s.
   - `idle_in_transaction_session_timeout = '4000ms'`: conexões ociosas em transação são abortadas após 4s.
   - `lock_timeout = '3000ms'` (e local `2500ms` em `consume_generation_credit`): se houver disputa na mesma linha, o sistema responde 429 amigável em 2.5s em vez de travar o banco.
5. **Endpoint de Monitoramento de Pool**:
   - `GET /api/health/db-pool` retorna métricas em tempo real de sockets ativos, livres e instâncias cacheadas.

---

## Onde cadastrar as chaves de IA (nunca no código)
Gere a chave em https://aistudio.google.com/apikey e cadastre **somente** no painel de cada plataforma. O arquivo `.env` local está no `.gitignore`.

**Render** (API): Dashboard → seu Web Service → *Environment* → *Add Environment Variable*:
`GEMINI_API_KEY`, `AI_PROVIDER=gemini`, `CORS_ALLOWED_ORIGIN`, `MP_ACCESS_TOKEN`, `SUPABASE_SERVICE_ROLE_KEY` etc. Depois, *Manual Deploy → Deploy latest commit*.

**Vercel** (front e/ou `api/index.ts`): Project → *Settings → Environment Variables*:
- Se a API roda **no Render**: cadastre na Vercel apenas as `VITE_*` (incluindo `VITE_API_URL`). Não é preciso `GEMINI_API_KEY` lá.
- Se a API roda **na própria Vercel**: cadastre também `GEMINI_API_KEY` (marque Production/Preview). Atenção: a função tem `maxDuration` de 60s (`vercel.json`), o que limita respostas muito longas; para saídas grandes prefira o Render.

Depois de alterar variáveis `VITE_*`, faça novo deploy (elas são embutidas no build).

## Modelos de IA
- Primário: `gemini-3.8-flash` (1.048.576 tokens de entrada / **65.536 de saída**).
- Fallback automático: `gemini-3.6-flash` → `gemini-3.1-pro-preview` → `gemini-3.5-flash-lite` → `gemini-2.5-flash`, e por fim NVIDIA NIM (se houver chave).
- O antigo teto de 4096/8192 tokens foi removido do caminho Gemini.


## Webhook no Mercado Pago
Painel → Sua aplicação → Webhooks → Modo produtivo:
- URL: `https://SEU_DOMINIO/api/webhooks/mercadopago`
- Evento: **Pagamentos**
- Copie a "Assinatura secreta" para `MP_WEBHOOK_SECRET`.

## Comportamento em produção
- Com `MP_ACCESS_TOKEN` real, **não existe modo simulação**: falha do MP = erro claro, nunca aprovação falsa.
- `/api/checkout/simulate-approval` retorna 403.
- Cartão é tokenizado no navegador (MercadoPago.js); o servidor só recebe o token.
- Aprovação só é aceita com base no status retornado pela API do Mercado Pago (webhook assinado ou consulta direta).
- **Persistência Fail-Closed:** Em produção (`NODE_ENV=production`), `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` são obrigatórias para checkouts e webhooks (se indisponíveis, o servidor retorna `503` em vez de degradar para memória volátil).
- **Reconciliação automática:** Configure `CRON_SECRET` na Vercel para os crons `/api/cron/billing-reminders` e `/api/cron/reconcile`.
