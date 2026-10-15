# Parvus InTelligence — Deploy em Produção (Vercel + Mercado Pago)

## Variáveis de ambiente (Vercel → Project → Settings → Environment Variables)

| Variável | Onde | Obrigatória | Valor |
|---|---|---|---|
| `MP_ACCESS_TOKEN` | servidor | ✅ | Access Token de **produção** (`APP_USR-...`) |
| `VITE_MP_PUBLIC_KEY` | navegador | ✅ | Public Key de **produção** (`APP_USR-...`) |
| `APP_URL` | servidor | ✅ | URL pública com https, ex.: `https://seudominio.com.br` (usada no webhook) |
| `MP_WEBHOOK_SECRET` | servidor | ✅ recomendado | "Assinatura secreta" gerada em Webhooks no painel do MP |
| `NVIDIA_API_KEY` | servidor | ✅ | Chave NVIDIA NIM (IA principal) |
| `GEMINI_API_KEY` | servidor | opcional | Fallback de IA |
| `VITE_SUPABASE_URL` | navegador | ✅ | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | navegador | ✅ | anon key do Supabase |
| `SUPABASE_URL` | servidor | ✅ | mesma URL do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | servidor | ✅ | service role (NUNCA com prefixo `VITE_`) |

Variáveis `VITE_*` são públicas (vão para o navegador). Access Token, Client Secret, service role e chaves de IA ficam **sem** prefixo.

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
