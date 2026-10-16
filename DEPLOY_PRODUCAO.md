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

Variáveis `VITE_*` são públicas (vão para o navegador). Access Token, Client Secret, service role e chaves de IA ficam **sem** prefixo.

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
- Para que o plano persista entre dispositivos/deploys, configure o Supabase (sem ele, o plano fica salvo só no navegador).
