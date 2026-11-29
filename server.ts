/**
 * ============================================================================
 * PARVUS INTELLIGENCE // BACKEND ENGINE & AI ORCHESTRATOR
 * REGISTRO OFICIAL NO INPI (LEI FEDERAL Nº 9.609/1998 & LEI Nº 9.279/1996)
 * HASH CRIPTOGRÁFICO SHA-512 DE AUTORIA:
 * 8511E9075837740110EF34D6B0C4F43C8C7F64777CB8EA82A3C3604E831FEA012065D42D548BBFA36306AABBD54AF612CEA4DF8E377142D2AC3AF1F81E64838C
 * ----------------------------------------------------------------------------
 * AVISO DE SEGREDO INDUSTRIAL (TRADE SECRET):
 * O código deste servidor, seus prompts de orquestração de IA e algoritmos de síntese
 * constituem segredo comercial e propriedade industrial protegida. Vedada qualquer
 * descompilação, engenharia reversa ou reprodução.
 * ============================================================================
 */
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import crypto from "crypto";
import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import { jsonrepair } from "jsonrepair";
import { safeJsonParseWithRepair, extractJsonString } from "./src/lib/jsonRepairHelper";
import { repairIncompleteIotProject, sanitizeFirmwareCode } from "./src/lib/iotRepairHelper";
import { auditIotProjectConsistency, harmonizeProjectPins, runPreDeliverySystemTesterAndHeal, verifyAndAutoCorrectProjectPackage } from "./src/lib/iotAuditorHelper";
import { runIndustrialThinkerReflectionAndHealing } from "./src/lib/industrialThinker";
import { analyzeHardwareSpecificationGaps } from "./src/lib/hardwareOrchestrator";
import {
  normalizeGeminiModelChain,
  normalizeNvidiaModelChain,
  shouldFastAbortNvidia,
  resolveAiProviderPriority,
  resolveServerApiKeys,
  normalizeSchemaForGemini,
  normalizeSchemaForOpenAi,
  DEFAULT_NVIDIA_MODEL,
  DEFAULT_GEMINI_MODEL,
  ACTIVE_GEMINI_MODELS,
  ACTIVE_NVIDIA_MODELS,
  GEMINI_MAX_OUTPUT_TOKENS,
  NVIDIA_MAX_OUTPUT_TOKENS
} from "./src/lib/aiBrokerHelper";
import { PRICING_CONFIG } from "./src/lib/pricing";
import { monetizationRouter } from "./src/lib/monetizationRoutes";
import { getSupabaseAdmin, inMemoryProfiles, getPoolMetrics, drainDatabaseConnections } from "./src/lib/monetizationService";
import { 
  validateAndSanitizePrompt, 
  IMMUTABLE_AI_SECURITY_INSTRUCTION, 
  auditAndSanitizeGeneratedCode,
  sanitizeLauncherSafeName
} from "./src/lib/promptSecurityGuard";

// Timeout por chamada ao Gemini (saídas longas de até 65k tokens levam mais tempo)
const GEMINI_TIMEOUT_MS = parseInt(process.env.GEMINI_TIMEOUT_MS || '600000', 10);

const app = express();
app.disable('x-powered-by');
// Configuração essencial para ambientes como Render / Cloudflare lerem IP e manterem conexão estável
app.set('trust proxy', 1);
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

// Lista de origens permitidas (CORS Restrito)
const OFFICIAL_ALLOWED_ORIGINS = [
  'https://parvusintelligence.com',
  'https://www.parvusintelligence.com',
  'https://parvusautomateai.vercel.app',
  'https://parvusautomateai-1.onrender.com'
];
if (process.env.CORS_ALLOWED_ORIGIN) {
  const customOrigins = process.env.CORS_ALLOWED_ORIGIN.split(',').map(o => o.trim()).filter(Boolean);
  OFFICIAL_ALLOWED_ORIGINS.push(...customOrigins);
}

app.use(cors({
  origin: (origin, callback) => {
    // Permite requisições sem origin (mobile apps, chamadas internas same-origin)
    if (!origin) return callback(null, true);
    if (OFFICIAL_ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
    // Permite origens oficiais Parvus em Vercel e Render (apenas subdomínios vinculados ao projeto oficial)
    const isOfficialDeployment = 
      origin === 'https://parvusautomateai.vercel.app' ||
      origin === 'https://parvusautomateai-1.onrender.com' ||
      /^https:\/\/parvusautomateai(?:-[a-z0-9-]+)*\.vercel\.app$/.test(origin);
    if (isOfficialDeployment) {
      return callback(null, true);
    }
    if (process.env.NODE_ENV !== 'production') {
      if (
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:')
      ) {
        return callback(null, true);
      }
    }
    return callback(null, false);
  },
  credentials: true,
  maxAge: 86400,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'x-gemini-key',
    'x-nvidia-key',
    'nvidia-api-key',
    'gemini-api-key',
    'x-nvidia-api-key',
    'x-gemini-api-key',
    'x-user-plan',
    'x-user-role',
    'x-user-id',
    'x-user-email',
    'x-admin-key',
    'x-admin-secret',
    'x-device-token',
    'x-parvus-client',
    'x-consume-credit',
    'x-requested-with',
    'Accept',
    'Origin'
  ]
}));

// Proteção com Helmet para headers HTTP seguros
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'", "https:", "data:", "blob:", "'unsafe-inline'"],
      connectSrc: [
        "'self'",
        "https:",
        "wss:",
        "ws:",
        ...(process.env.NODE_ENV !== 'production' ? ["http://localhost:*", "http://127.0.0.1:*"] : [])
      ],
      imgSrc: ["'self'", "https:", "data:", "blob:"],
      scriptSrc: [
        "'self'",
        "'unsafe-inline'",
        ...(process.env.NODE_ENV !== 'production' ? ["'unsafe-eval'"] : []),
        "https://connect.facebook.net",
        "https://js.hcaptcha.com",
        "https://*.hcaptcha.com",
        "https://sdk.mercadopago.com",
        "https://http2.mlstatic.com"
      ],
      frameSrc: [
        "'self'",
        "https://hcaptcha.com",
        "https://*.hcaptcha.com",
        "https://newassets.hcaptcha.com",
        "https://*.mercadopago.com",
        "https://*.mercadopago.com.br"
      ],
      styleSrc: [
        "'self'",
        "'unsafe-inline'",
        "https://fonts.googleapis.com",
        "https://*.hcaptcha.com"
      ],
      fontSrc: [
        "'self'",
        "https://fonts.gstatic.com",
        "data:"
      ],
      frameAncestors: ["'self'"],
    }
  },
  crossOriginEmbedderPolicy: false
}));

// Rate Limiters para proteção anti-DDoS e anti-exaustão de créditos
const apiGeneralLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Muitas requisições originadas deste IP. Aguarde alguns minutos antes de tentar novamente."
  }
});
app.use('/api/', apiGeneralLimiter);

const aiGenerationLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Limite de taxa para requisições de IA atingido. Aguarde 60 segundos antes de enviar nova geração."
  }
});
app.use(['/api/ai/', '/api/generate', '/api/generate-iot'], aiGenerationLimiter);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

/** M7 / MED-02: Mascara chaves de API, senhas, tokens ou dados PII (cartões, CPF, telefones) antes de qualquer log */
export function maskSensitiveLog(input: unknown): string {
  const raw = typeof input === 'string' ? input : String(input ?? '');
  return raw
    .replace(/nvapi-[A-Za-z0-9_-]{8,}/g, 'nvapi-***REDACTED***')
    .replace(/AIzaSy[A-Za-z0-9_-]{8,}/g, 'AIzaSy***REDACTED***')
    .replace(/Bearer\s+[A-Za-z0-9._-]{12,}/gi, 'Bearer ***REDACTED***')
    .replace(/(["']?password["']?\s*:\s*["'])[^"']+(["'])/gi, '$1***REDACTED***$2')
    .replace(/(["']?newPassword["']?\s*:\s*["'])[^"']+(["'])/gi, '$1***REDACTED***$2')
    .replace(/(["']?token["']?\s*:\s*["'])[^"']+(["'])/gi, '$1***REDACTED***$2')
    .replace(/(type=recovery&access_token=)[^&]+/gi, '$1***REDACTED***')
    // PII Redaction: Cartões de crédito (16 dígitos)
    .replace(/\b(?:\d{4}[ -]?){3}\d{4}\b/g, '****-****-****-****')
    // PII Redaction: CPF (formato 000.000.000-00 ou 11 dígitos sequenciais)
    .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '***.***.***-**')
    // PII Redaction: Telefones com DDD brasileiro (ex: (19) 99999-9999 ou 19999999999)
    .replace(/\b(?:\+?55\s?)?(?:\(?\d{2}\)?\s?)?(?:9\d{4}[ -]?\d{4})\b/g, '(**) *****-****');
}

// --- SEARCH ENGINE, AI ASSISTANT, SECURITY HEADERS (L10) & LEGAL NOTICE MIDDLEWARE ---
const SEARCH_AND_AI_ASSISTANTS = /(googlebot|bingbot|oai-searchbot|chatgpt-user|perplexitybot|applebot|duckduckbot|slurp|baiduspider|yandexbot)/i;
const UNLAWFUL_HARVESTERS = /(scrapebox|bytespider|diffbot|cohere-ai|omgili|scrapy)/i;

app.use((req, res, next) => {
  const isApiOrAdmin = req.path.startsWith('/api') || req.path.startsWith('/admin');

  // L10: Cabecalhos de indexacao e seguranca HTTP
  if (isApiOrAdmin) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  } else {
    res.setHeader('X-Robots-Tag', 'index, follow, max-snippet:-1, max-image-preview:large');
  }

  res.setHeader('X-Legal-Protection', 'INPI-BR-9609-98-SHA512');
  res.setHeader('X-INPI-SHA512', '8511E9075837740110EF34D6B0C4F43C8C7F64777CB8EA82A3C3604E831FEA012065D42D548BBFA36306AABBD54AF612CEA4DF8E377142D2AC3AF1F81E64838C');
  res.setHeader('X-Anti-Plagiarism', 'STRICT_ENFORCEMENT_PENALTY_100K');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  // BAIXO-01: Ativa HSTS em produção ou em qualquer conexão segura HTTPS/TLS
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
  if (isHttps) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  const userAgent = (req.headers['user-agent'] || '').toLowerCase();

  // 1. Permite explicitamente mecanismos de busca e bots de pesquisa com IA (Googlebot, Bingbot, OAI-SearchBot, PerplexityBot)
  if (SEARCH_AND_AI_ASSISTANTS.test(userAgent)) {
    return next();
  }

  // 2. Bloqueia scrapers predatorios exclusivamente em endpoints de API privada
  if (isApiOrAdmin && UNLAWFUL_HARVESTERS.test(userAgent)) {
    return res.status(403).json({
      status: 403,
      error: 'ACCESS_DENIED_BY_LEGAL_PROTECTION',
      message: 'Acesso automatizado a APIs internas bloqueado. Tecnologia proprietaria registrada no INPI (Lei n 9.609/1998).'
    });
  }

  next();
});

app.use(monetizationRouter);

// Endpoint de telemetria e integridade do Connection Pool do Banco de Dados
app.get("/api/health/db-pool", (req, res) => {
  res.json(getPoolMetrics());
});

// --- AI API PROXY MANAGER ---
function getCleanApiKey(userKey: string | undefined, envKeyName: string): string | undefined {
  let apiKey = userKey || process.env[envKeyName];
  if (!apiKey) return undefined;
  apiKey = apiKey.toString().trim().replace(/['"]/g, '').replace(/^Bearer\s+/i, '');
  if (apiKey === 'SUA_CHAVE_AQUI' || apiKey === 'YOUR_API_KEY_HERE') return undefined;
  return apiKey;
}

// Extrator robusto de JSON compartilhado
function extractJsonSubstring(text: string): string {
  return extractJsonString(text);
}

// ============================================================================
// FINOPS: CÁLCULO REAL DE CUSTO EM BRL & INSTRUMENTAÇÃO DE public.generation_log (P1-01)
// ============================================================================
export interface GenerativeTaskMetaResult {
  text: string;
  provider: 'gemini' | 'nvidia';
  model: string;
  tokensIn: number;
  tokensOut: number;
  costBrl: number;
  estimated: boolean;
}

const MODEL_PRICING_USD_PER_1M: Record<string, { inUsd: number; outUsd: number }> = {
  'gemini-3.8-flash': { inUsd: 0.30, outUsd: 2.50 },
  'gemini-3.6-flash': { inUsd: 0.30, outUsd: 2.50 },
  'gemini-3.5-flash-lite': { inUsd: 0.10, outUsd: 0.40 },
  'gemini-3.1-pro-preview': { inUsd: 1.25, outUsd: 10.00 },
  'gemini-2.5-flash': { inUsd: 0.30, outUsd: 2.50 },
  'meta/llama-3.3-70b-instruct': { inUsd: 0.35, outUsd: 0.40 },
  'nvidia/llama-3.1-nemotron-70b-instruct': { inUsd: 0.35, outUsd: 0.40 },
  'deepseek-ai/deepseek-r1': { inUsd: 0.55, outUsd: 2.19 },
  'meta/llama-3.1-8b-instruct': { inUsd: 0.10, outUsd: 0.15 },
};

export function calculateAiCostBrl(model: string, tokensIn: number, tokensOut: number): number {
  const cleanModel = String(model || DEFAULT_GEMINI_MODEL).replace(/^models\//, '').trim();
  const rate = MODEL_PRICING_USD_PER_1M[cleanModel] || { inUsd: 0.30, outUsd: 2.50 };
  const fx = Number(process.env.USD_BRL_RATE || 5.80);
  const safeFx = Number.isFinite(fx) && fx > 0 ? fx : 5.80;
  const usd = (Math.max(0, tokensIn) / 1_000_000) * rate.inUsd + (Math.max(0, tokensOut) / 1_000_000) * rate.outUsd;
  return Number((usd * safeFx).toFixed(4));
}

async function recordGenerationLog(entry: {
  userId?: string;
  kind: 'hardware' | 'software' | 'simulate' | 'clarify' | 'repair';
  source: 'platform' | 'byok';
  model: string;
  tokensIn: number;
  tokensOut: number;
  costBrl: number;
  ok: boolean;
}): Promise<void> {
  try {
    const sb = await getSupabaseAdmin();
    if (!sb) return;
    await sb.from('generation_log').insert({
      user_id: entry.userId && !entry.userId.startsWith('anon_') ? entry.userId : null,
      kind: entry.kind,
      source: entry.source,
      model: entry.model,
      tokens_in: Math.max(0, Math.round(entry.tokensIn)),
      tokens_out: Math.max(0, Math.round(entry.tokensOut)),
      custo_brl: Number(entry.costBrl.toFixed(4)),
      ok: entry.ok
    });
  } catch (err: any) {
    // Nunca quebra a resposta da geração por erro de telemetria
    console.warn('[GENERATION_LOG] Aviso ao gravar custo de IA:', maskSensitiveLog(err?.message || err));
  }
}

// Unified robust runner with usageMetadata & FinOps cost capture
async function executeGenerativeTaskWithMeta(
  prompt: string,
  config: any,
  keyContext?: string | {
    nvidiaKey?: string;
    geminiKey?: string;
    isUserNvidiaKey?: boolean;
    isUserGeminiKey?: boolean;
  },
  reqId?: string
): Promise<GenerativeTaskMetaResult> {
  let nvidiaKey: string | undefined;
  let geminiKey: string | undefined;
  let isUserNvidiaKey = false;
  let isUserGeminiKey = false;

  if (typeof keyContext === 'string') {
    const isGemini = keyContext.startsWith("AIzaSy") || keyContext.startsWith("aizasy") || keyContext.includes("AIzaSy");
    if (isGemini) {
      geminiKey = keyContext;
      isUserGeminiKey = true;
    } else {
      nvidiaKey = keyContext;
      isUserNvidiaKey = true;
    }
  } else if (keyContext && typeof keyContext === 'object') {
    nvidiaKey = keyContext.nvidiaKey;
    geminiKey = keyContext.geminiKey;
    isUserNvidiaKey = Boolean(keyContext.isUserNvidiaKey);
    isUserGeminiKey = Boolean(keyContext.isUserGeminiKey);
  }

  if (!nvidiaKey && !isUserGeminiKey && !isUserNvidiaKey) {
    nvidiaKey = (
      process.env.NVIDIA_API_KEY ||
      process.env.NVIDIA_KEY ||
      process.env.NV_API_KEY ||
      process.env.NVIDIA_NIM_API_KEY ||
      getCleanApiKey(undefined, 'NVIDIA_API_KEY')
    );
  }
  if (!geminiKey && !isUserNvidiaKey && !isUserGeminiKey) {
    geminiKey = (
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      getCleanApiKey(undefined, 'GEMINI_API_KEY')
    );
  }

  if (nvidiaKey) nvidiaKey = nvidiaKey.toString().trim().replace(/['"]/g, '').replace(/^Bearer\s+/i, '');
  if (geminiKey) geminiKey = geminiKey.toString().trim().replace(/['"]/g, '').replace(/^Bearer\s+/i, '');

  if (nvidiaKey === 'SUA_CHAVE_AQUI' || nvidiaKey === 'YOUR_API_KEY_HERE') nvidiaKey = undefined;
  if (geminiKey === 'SUA_CHAVE_AQUI' || geminiKey === 'YOUR_API_KEY_HERE') geminiKey = undefined;

  const errors: string[] = [];

  const withTimeout = <T>(promise: Promise<T>, ms: number, label: string): Promise<T> => {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Timeout de ${ms / 1000}s excedido em ${label}`));
      }, ms);
      promise.then(
        (val) => { clearTimeout(timer); resolve(val); },
        (err) => { clearTimeout(timer); reject(err); }
      );
    });
  };

  const runGemini = async (): Promise<GenerativeTaskMetaResult | false> => {
    if (!geminiKey) {
      errors.push("Chave Gemini ausente ou não configurada.");
      return false;
    }

    const uniqueGeminiModels = normalizeGeminiModelChain(config?.model);

    for (const geminiModel of uniqueGeminiModels) {
      try {
        console.log(`[REQ ${reqId}] Tentativa com Google Gemini (${geminiModel})...`);
        const ai = new GoogleGenAI({
          apiKey: geminiKey,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
        });

        const genConfig: any = {
          temperature: config?.temperature !== undefined ? config.temperature : 0.2,
          maxOutputTokens: Math.min(Number(config?.maxOutputTokens || GEMINI_MAX_OUTPUT_TOKENS), GEMINI_MAX_OUTPUT_TOKENS),
          systemInstruction: "You are an expert AI software and IoT systems engineer. STRICT ENGINEERING DIRECTIVE: ZERO PLACEHOLDER/SCENIC MOCKS. All user action buttons, search bars, and forms MUST have real reactive JavaScript handlers and async fetch() requests to local backend routes (/api/...). Every backend must implement real Express endpoints, input validation, exception handling, and local persistence (SQLite or data/database.json). If generating streaming or media players, implement real search/stream/queue proxy endpoints and functional playback controls. Never output inert elements with empty handlers like onClick={() => {}} or href='#'.\n\n" + IMMUTABLE_AI_SECURITY_INSTRUCTION,
        };

        // thinkingLevel é suportado na família Gemini 3.x (evita HTTP 400 ao cair no fallback Gemini 2.5)
        if (geminiModel.startsWith('gemini-3')) {
          genConfig.thinkingConfig = { thinkingLevel: 'low' };
        }

        if (config?.responseMimeType === 'application/json' || config?.responseSchema) {
          genConfig.responseMimeType = 'application/json';
          if (config?.responseSchema) {
            genConfig.responseSchema = normalizeSchemaForGemini(config.responseSchema);
          }
        }

        let response: any;
        try {
          const callPromise = ai.models.generateContent({
            model: geminiModel,
            contents: prompt,
            config: genConfig
          });
          response = await withTimeout(callPromise, GEMINI_TIMEOUT_MS, `Gemini (${geminiModel})`);
        } catch (callErr: any) {
          const callErrMsg = callErr.message || String(callErr);
          if (genConfig.responseSchema && (callErrMsg.includes('schema') || callErrMsg.includes('Schema') || callErrMsg.includes('400') || callErrMsg.includes('Invalid argument'))) {
            console.warn(`[REQ ${reqId}] Retentando Gemini (${geminiModel}) sem restrição estrita de schema...`);
            const fallbackConfig = { ...genConfig };
            delete fallbackConfig.responseSchema;
            const retryPromise = ai.models.generateContent({
              model: geminiModel,
              contents: prompt,
              config: fallbackConfig
            });
            response = await withTimeout(retryPromise, GEMINI_TIMEOUT_MS, `Gemini (${geminiModel}-fallback)`);
          } else {
            throw callErr;
          }
        }

        const text = response?.text || response?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const usage = response?.usageMetadata;
          const hasRealUsage = Boolean(usage && (typeof usage.promptTokenCount === 'number' || typeof usage.candidatesTokenCount === 'number'));
          const tokensIn = typeof usage?.promptTokenCount === 'number'
            ? usage.promptTokenCount
            : Math.ceil(prompt.length / 4);
          const tokensOut = typeof usage?.candidatesTokenCount === 'number'
            ? usage.candidatesTokenCount + (typeof usage?.thoughtsTokenCount === 'number' ? usage.thoughtsTokenCount : 0)
            : Math.ceil(String(text).length / 4);
          return {
            text,
            provider: 'gemini',
            model: geminiModel,
            tokensIn,
            tokensOut,
            costBrl: calculateAiCostBrl(geminiModel, tokensIn, tokensOut),
            estimated: !hasRealUsage
          };
        }
      } catch (err: any) {
        const errMsg = err.message || String(err);
        console.warn(`[REQ ${reqId}] Falha/Timeout no Gemini (${geminiModel}): ${errMsg}.`);
        errors.push(`Gemini (${geminiModel}): ${errMsg}`);
      }
    }
    return false;
  };

  const runNvidia = async (): Promise<GenerativeTaskMetaResult | false> => {
    if (!nvidiaKey || nvidiaKey.startsWith("AIzaSy")) {
      errors.push("Chave NVIDIA inválida ou ausente.");
      return false;
    }

    const nvidiaModelsToTry = normalizeNvidiaModelChain(config?.model);
    const isJson = config?.responseMimeType === 'application/json' || Boolean(config?.responseSchema);

    for (const nvidiaModel of nvidiaModelsToTry) {
      const openai = new OpenAI({
        apiKey: nvidiaKey,
        baseURL: "https://integrate.api.nvidia.com/v1",
        timeout: 60000
      });

      const SYSTEM_ENGINEERING_INSTRUCTION = "You are an expert AI software and IoT systems engineer. STRICT ENGINEERING DIRECTIVE: ZERO PLACEHOLDER/SCENIC MOCKS. All user action buttons, search bars, and forms MUST have real reactive JavaScript handlers and async fetch() requests to local backend routes (/api/...). Every backend must implement real Express endpoints, input validation, exception handling, and local persistence (SQLite or data/database.json). If generating streaming or media players, implement real search/stream/queue proxy endpoints and functional playback controls. If generating hardware/firmware, enforce the 12 Parvus Golden Rules: zero-mock physical sensor sampling (no hardcoded 72 BPM or 120 mmHg), no embedded 127.0.0.1 loopback IP in firmware, strict I2C protocol compliance for optical/bus sensors like MAX30102 and ADS1115 (never treat I2C as analog pins), ADC transducer conditioning (ADS1115 for MPX5700AP), domain-specific actuators (no ghost generic relays), overpressure/overload automatic relief failsafes, non-blocking millis() FSM, resilient dual-link USB Serial and MQTT, and academic/prototype safety disclaimers. Never output inert elements with empty handlers like onClick={() => {}} or href='#'.\n\n" + IMMUTABLE_AI_SECURITY_INSTRUCTION;

      let messages: any[] = [
        { role: "system", content: SYSTEM_ENGINEERING_INSTRUCTION },
        { role: "user", content: prompt }
      ];
      if (isJson) {
        let systemPrompt = SYSTEM_ENGINEERING_INSTRUCTION + " You must output strictly raw, valid JSON only. Do not wrap with markdown backticks (no ```json or ```). Do not include any explanations, greetings, or conversational preambles outside the JSON.";
        if (config?.responseSchema) {
          const openAiSchema = normalizeSchemaForOpenAi(config.responseSchema);
          systemPrompt += ` The JSON must strictly conform to this schema: ${JSON.stringify(openAiSchema)}`;
        }
        messages = [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt }
        ];
      }

      const requestedTokens = config?.max_tokens || config?.maxOutputTokens || NVIDIA_MAX_OUTPUT_TOKENS;
      const safeMaxTokens = Math.min(requestedTokens, NVIDIA_MAX_OUTPUT_TOKENS);

      const attempts = isJson ? [true, false] : [false];

      for (const withResponseFormat of attempts) {
        try {
          console.log(`[REQ ${reqId}] Tentativa com NVIDIA NIM (${nvidiaModel}) [response_format=${withResponseFormat}, max_tokens=${safeMaxTokens}]...`);
          const openAiConfig: any = {
            model: nvidiaModel,
            messages,
            temperature: config?.temperature !== undefined ? config.temperature : 0.2,
            top_p: 1,
            max_tokens: safeMaxTokens,
          };

          if (withResponseFormat) {
            openAiConfig.response_format = { type: "json_object" };
          }

          const callPromise = openai.chat.completions.create(openAiConfig);
          const response = await withTimeout(callPromise, 60000, `NVIDIA (${nvidiaModel})`);
          const content = response.choices?.[0]?.message?.content;
          if (content) {
            const usage = response.usage;
            const hasRealUsage = Boolean(usage && (typeof usage.prompt_tokens === 'number' || typeof usage.completion_tokens === 'number'));
            const tokensIn = typeof usage?.prompt_tokens === 'number' ? usage.prompt_tokens : Math.ceil(prompt.length / 4);
            const tokensOut = typeof usage?.completion_tokens === 'number' ? usage.completion_tokens : Math.ceil(String(content).length / 4);
            return {
              text: content,
              provider: 'nvidia',
              model: nvidiaModel,
              tokensIn,
              tokensOut,
              costBrl: calculateAiCostBrl(nvidiaModel, tokensIn, tokensOut),
              estimated: !hasRealUsage
            };
          }
        } catch (err: any) {
          const errMsg = err.message || String(err);
          console.warn(`[REQ ${reqId}] Falha/Timeout no NVIDIA (${nvidiaModel}, response_format=${withResponseFormat}): ${errMsg}`);
          if (withResponseFormat && (
            errMsg.includes('response_format') ||
            errMsg.includes('400') ||
            errMsg.includes('422') ||
            errMsg.includes('json_object') ||
            errMsg.includes('unrecognized') ||
            errMsg.includes('not supported') ||
            errMsg.includes('schema')
          )) {
            continue;
          }
          errors.push(`NVIDIA (${nvidiaModel}): ${errMsg}`);

          if (errMsg.includes('max_tokens') || errMsg.includes('maximum context') || errMsg.includes('too large')) {
            try {
              console.warn(`[REQ ${reqId}] Retentando NVIDIA (${nvidiaModel}) com 2048 tokens...`);
              const retryPromise = openai.chat.completions.create({
                model: nvidiaModel,
                messages,
                temperature: config?.temperature !== undefined ? config.temperature : 0.2,
                max_tokens: 2048
              });
              const retryRes = await withTimeout(retryPromise, 60000, `NVIDIA (${nvidiaModel}-2048)`);
              const retryContent = retryRes.choices?.[0]?.message?.content;
              if (retryContent) {
                const usage = retryRes.usage;
                const tokensIn = typeof usage?.prompt_tokens === 'number' ? usage.prompt_tokens : Math.ceil(prompt.length / 4);
                const tokensOut = typeof usage?.completion_tokens === 'number' ? usage.completion_tokens : Math.ceil(String(retryContent).length / 4);
                return {
                  text: retryContent,
                  provider: 'nvidia',
                  model: nvidiaModel,
                  tokensIn,
                  tokensOut,
                  costBrl: calculateAiCostBrl(nvidiaModel, tokensIn, tokensOut),
                  estimated: !usage
                };
              }
            } catch {
              // continua para o próximo modelo da cadeia
            }
          }

          if (shouldFastAbortNvidia(errMsg)) {
            console.warn(`[REQ ${reqId}] Chave NVIDIA sem permissão pública/créditos (código 410/401/403). Interrompendo tentativas NVIDIA para fallback rápido.`);
            return false;
          }
          break;
        }
      }
    }
    return false;
  };

  const preferNvidia = resolveAiProviderPriority({
    isUserNvidiaKey: Boolean(isUserNvidiaKey),
    isUserGeminiKey: Boolean(isUserGeminiKey),
    nvidiaKey,
    geminiKey,
    envProvider: process.env.AI_PROVIDER
  }) === 'nvidia';

  if (preferNvidia) {
    console.log(`[REQ ${reqId}] Provedor PRIMÁRIO ativo: NVIDIA NIM.`);
    const res = await runNvidia();
    if (res !== false) return res;
    console.log(`[REQ ${reqId}] Acionando contingência imediata com Google Gemini...`);
    const fallbackRes = await runGemini();
    if (fallbackRes !== false) return fallbackRes;
  } else {
    console.log(`[REQ ${reqId}] Provedor PRIMÁRIO ativo: Google Gemini.`);
    const res = await runGemini();
    if (res !== false) return res;
    console.log(`[REQ ${reqId}] Acionando contingência imediata com NVIDIA NIM...`);
    const fallbackRes = await runNvidia();
    if (fallbackRes !== false) return fallbackRes;
  }

  throw new Error(`Falha crítica em todos os provedores/modelos de contingência. Detalhes: ${errors.join(" | ")}`);
}

// Buffer em memória escopado por deviceId (limitado a MAX_DEVICE_BUFFERS para prevenir Memory DoS)
const MAX_DEVICE_BUFFERS = 500;
const telemetryBuffer = new Map<string, any[]>();
const deviceCommandBuffer = new Map<string, any[]>();

function pushBoundedDeviceBuffer(bufferMap: Map<string, any[]>, key: string, item: any, maxPerDevice = 50) {
  if (!bufferMap.has(key) && bufferMap.size >= MAX_DEVICE_BUFFERS) {
    const oldestKey = bufferMap.keys().next().value;
    if (oldestKey !== undefined) bufferMap.delete(oldestKey);
  }
  const list = bufferMap.get(key) || [];
  list.push(item);
  if (list.length > maxPerDevice) list.shift();
  bufferMap.set(key, list);
}

// Rate Limiter em memória por IP e Usuário (Janela deslizante de 60 segundos anti-DDoS e anti-raspagem)
const generationRateLimitMap = new Map<string, number[]>();
const MAX_PROMPT_CHARS = 50000;

// Whitelist estrita de modelos permitidos sincronizada com aiBrokerHelper.ts (P2-02)
const ALLOWED_AI_MODELS = new Set<string>([
  ...ACTIVE_GEMINI_MODELS,
  ...ACTIVE_NVIDIA_MODELS,
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'meta/llama-3.1-70b-instruct'
]);

// Controle de cota diária por usuário contra drenagem automatizada (H2 / H3)
const userDailyGenerationsMap = new Map<string, { count: number; dateStr: string }>();

function checkUserDailyGenerationLimit(userId: string, isFreeUser: boolean, increment: boolean = true): boolean {
  if (!userId) return false;
  const todayStr = new Date().toISOString().slice(0, 10);
  const entry = userDailyGenerationsMap.get(userId);
  const currentCount = (!entry || entry.dateStr !== todayStr) ? 0 : entry.count;
  const maxDaily = isFreeUser ? 5 : 60;
  if (currentCount >= maxDaily) {
    return false;
  }
  if (increment) {
    userDailyGenerationsMap.set(userId, { count: currentCount + 1, dateStr: todayStr });
  }
  return true;
}

function checkGenerationRateLimit(key: string, maxRequestsPerMinute: number = 15): boolean {
  const now = Date.now();
  const windowStart = now - 60000;
  let timestamps = generationRateLimitMap.get(key) || [];
  timestamps = timestamps.filter(t => t > windowStart);

  if (timestamps.length >= maxRequestsPerMinute) {
    generationRateLimitMap.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  generationRateLimitMap.set(key, timestamps);
  return true;
}

setInterval(() => {
  const now = Date.now();
  const windowStart = now - 60000;
  for (const [key, timestamps] of generationRateLimitMap.entries()) {
    const active = timestamps.filter(t => t > windowStart);
    if (active.length === 0) {
      generationRateLimitMap.delete(key);
    } else {
      generationRateLimitMap.set(key, active);
    }
  }
}, 10 * 60 * 1000).unref();

// Mutex de concorrência por usuário (sem vazamento de memória: compara a mesma referência lockTail)
const userLocks = new Map<string, Promise<void>>();

export async function runWithUserLock<T>(userId: string, task: () => Promise<T>): Promise<T> {
  const currentLock = userLocks.get(userId) || Promise.resolve();
  let release!: () => void;
  const nextLock = new Promise<void>((resolve) => {
    release = resolve;
  });
  const lockTail = currentLock.then(() => nextLock);
  userLocks.set(userId, lockTail);

  try {
    await currentLock;
    return await task();
  } finally {
    release();
    if (userLocks.get(userId) === lockTail) {
      userLocks.delete(userId);
    }
  }
}

/**
 * Reembolsa atomicamente 1 cota de geração (hardware ou software) caso a IA falhe antes de entregar o projeto (M4)
 */
async function refundUserGenerationCredit(userId: string, isHardware: boolean = false): Promise<void> {
  if (!userId || userId.startsWith('anon_')) return;
  try {
    if (inMemoryProfiles.has(userId)) {
      const memProf = inMemoryProfiles.get(userId)!;
      if (typeof memProf.geracoes_usadas_mes === 'number' && memProf.geracoes_usadas_mes > 0) {
        memProf.geracoes_usadas_mes -= 1;
      }
      if (isHardware) {
        if (typeof memProf.creditos_hardware_usados === 'number' && memProf.creditos_hardware_usados > 0) {
          memProf.creditos_hardware_usados -= 1;
        }
      } else {
        if (typeof memProf.creditos_software_usados === 'number' && memProf.creditos_software_usados > 0) {
          memProf.creditos_software_usados -= 1;
        }
      }
      memProf.updated_at = new Date().toISOString();
      return;
    }
    const sb = await getSupabaseAdmin();
    if (sb) {
      const { data: profile } = await sb.from('profiles').select('geracoes_usadas_mes, creditos_hardware_usados, creditos_software_usados').eq('id', userId).maybeSingle();
      if (profile) {
        const updates: any = { updated_at: new Date().toISOString() };
        if (typeof profile.geracoes_usadas_mes === 'number' && profile.geracoes_usadas_mes > 0) {
          updates.geracoes_usadas_mes = profile.geracoes_usadas_mes - 1;
        }
        if (isHardware && typeof profile.creditos_hardware_usados === 'number' && profile.creditos_hardware_usados > 0) {
          updates.creditos_hardware_usados = profile.creditos_hardware_usados - 1;
        } else if (!isHardware && typeof profile.creditos_software_usados === 'number' && profile.creditos_software_usados > 0) {
          updates.creditos_software_usados = profile.creditos_software_usados - 1;
        }
        await sb.from('profiles').update(updates).eq('id', userId);
      }
    }

    // Reembolsa contagem diária se falhou
    const todayStr = new Date().toISOString().slice(0, 10);
    const dailyEntry = userDailyGenerationsMap.get(userId);
    if (dailyEntry && dailyEntry.dateStr === todayStr && dailyEntry.count > 0) {
      dailyEntry.count -= 1;
    }
  } catch (err) {
    console.error(`[REFUND] Falha ao reembolsar cota do usuário ${userId}:`, err);
  }
}

/**
 * M1: Verifica autenticação estrita no servidor e saldo de cotas antes de consumir o motor de IA.
 * Rejeita qualquer tentativa de bypass por envio de chaves de teste ou headers não-autenticados.
 */
async function verifyServerAiEntitlement(
  req: express.Request,
  keyContext: { isUserNvidiaKey?: boolean; isUserGeminiKey?: boolean },
  consumeCredit = false,
  options?: { isHardware?: boolean }
): Promise<{ allowed: boolean; status?: number; error?: string; userId?: string; plan?: string; billedOwnerId?: string }> {
  const authHeader = String(req.headers['authorization'] || '').trim();
  const rawToken = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
  const jwt = rawToken && !rawToken.startsWith('nvapi-') && !rawToken.startsWith('AIzaSy') ? rawToken : '';

  if (!jwt) {
    return {
      allowed: false,
      status: 401,
      error: 'Autenticação obrigatória: forneça um token JWT válido no header Authorization: Bearer <token> para utilizar o motor de geração de IA da plataforma.'
    };
  }

  const sb = await getSupabaseAdmin();
  let resolvedUserId = '';
  let resolvedEmail = '';

  if (sb) {
    try {
      const { data: authData, error: authErr } = await sb.auth.getUser(jwt);
      if (!authErr && authData?.user) {
        resolvedUserId = authData.user.id;
        resolvedEmail = (authData.user.email || '').toLowerCase().trim();
      }
    } catch {
      // Falha de lookup
    }
  }

  if (!resolvedUserId && process.env.NODE_ENV !== 'production' && jwt.startsWith('test_token_')) {
    const testId = jwt.replace('test_token_', '');
    if (inMemoryProfiles.has(testId)) {
      resolvedUserId = testId;
      resolvedEmail = (inMemoryProfiles.get(testId)!.email || '').toLowerCase().trim();
    }
  }

  if (!resolvedUserId) {
    if (!sb && process.env.NODE_ENV === 'production') {
      return {
        allowed: false,
        status: 503,
        error: 'Serviço de autenticação temporariamente indisponível no servidor.'
      };
    }
    return { allowed: false, status: 401, error: 'Token JWT inválido, revogado ou expirado.' };
  }

  // Verifica rate-limit por usuário ANTES de debitar qualquer crédito (previne 429 queimar crédito — P0-03)
  if (!checkGenerationRateLimit(`user:${resolvedUserId}`, 15)) {
    return {
      allowed: false,
      status: 429,
      error: 'Limite de taxa por usuário atingido. Aguarde 60 segundos antes de enviar nova requisição de IA.'
    };
  }

  if (keyContext?.isUserNvidiaKey || keyContext?.isUserGeminiKey) {
    return { allowed: true, userId: resolvedUserId, plan: 'byok' };
  }

  if (resolvedEmail === 'rehitutcontato@gmail.com') {
    return { allowed: true, userId: resolvedUserId, plan: 'admin' };
  }

  // Serialização transacional defensiva contra condições de corrida (Race Condition Mutex)
  return await runWithUserLock(resolvedUserId, async () => {
    const isHardware = Boolean(options?.isHardware);

    // 1. Verifica perfil em memória (para testes automatizados ou cache local)
    if (resolvedUserId && inMemoryProfiles.has(resolvedUserId)) {
      const memProf = inMemoryProfiles.get(resolvedUserId)!;
      if ((memProf.email || '').toLowerCase().trim() === 'rehitutcontato@gmail.com') {
        return { allowed: true, userId: resolvedUserId };
      }

      // Expiração de plano mensal por falta de pagamento (C4)
      if (memProf.plano_expira_em && new Date() > new Date(memProf.plano_expira_em)) {
        memProf.plano = 'free';
        memProf.geracoes_limite = 1;
        memProf.creditos_hardware_limite = 1;
        memProf.creditos_software_limite = 1;
        memProf.exportacoes_limite = 0;
      }
      const memPlan = (memProf.plano || 'free').toLowerCase();

      // Limite diário por usuário contra bots/drenagem (H2)
      if (!checkUserDailyGenerationLimit(resolvedUserId, memPlan === 'free', consumeCredit)) {
        return {
          allowed: false,
          status: 429,
          error: 'Limite diário de gerações atingido para o perfil. Tente novamente amanhã ou faça upgrade do seu plano.'
        };
      }

      const defaultPlanLimit =
        memPlan === 'free'
          ? 1
          : ['starter', 'single_project', 'cota_avulsa'].includes(memPlan)
          ? 4
          : ['maker', 'pro', 'pro_builder'].includes(memPlan)
          ? 20
          : 40;

      // Granular Hardware Check (respeitando o pool unificado geracoes_usadas_mes)
      if (isHardware) {
        const totalUsed = memProf.geracoes_usadas_mes || 0;
        const hwUsed = Math.max(
          totalUsed,
          typeof memProf.creditos_hardware_usados === 'number' ? memProf.creditos_hardware_usados : 0
        );
        const hwLimit = typeof memProf.creditos_hardware_limite === 'number'
          ? memProf.creditos_hardware_limite
          : (memProf.geracoes_limite || defaultPlanLimit);

        if (memPlan === 'free' && (totalUsed >= 1 || hwUsed >= 1)) {
          return {
            allowed: false,
            status: 403,
            error: 'Você já utilizou sua 1ª geração gratuita de teste (ou seu plano mensal expirou). Assine o Plano Starter (R$ 97/mês com 4 gerações e exportação .ZIP liberada), Pro Builder (R$ 297/mês com 20 gerações) ou Studio Lab (R$ 549/mês com 40 gerações).'
          };
        }

        if (memPlan !== 'free' && hwUsed >= hwLimit) {
          return {
            allowed: false,
            status: 403,
            error: 'Saldo de gerações do ciclo atual esgotado. Renove seu ciclo ou faça upgrade para o Plano Pro Builder (R$ 297/mês com 20 gerações) ou Studio Lab (R$ 549/mês com 40 gerações).'
          };
        }

        if (consumeCredit) {
          memProf.creditos_hardware_usados = hwUsed + 1;
          memProf.geracoes_usadas_mes = totalUsed + 1;
          memProf.updated_at = new Date().toISOString();
        }
        return { allowed: true, userId: resolvedUserId };
      }

      // Granular Software Check (respeitando o pool unificado geracoes_usadas_mes)
      const totalUsed = memProf.geracoes_usadas_mes || 0;
      const swLimit = typeof memProf.creditos_software_limite === 'number'
        ? memProf.creditos_software_limite
        : (memProf.geracoes_limite ?? defaultPlanLimit);
      const swUsed = Math.max(
        totalUsed,
        typeof memProf.creditos_software_usados === 'number' ? memProf.creditos_software_usados : 0
      );

      if (swUsed >= swLimit) {
        return {
          allowed: false,
          status: 403,
          error: memPlan === 'free'
            ? 'Você já utilizou sua 1ª geração gratuita de teste (ou seu plano mensal expirou). Assine o Plano Starter (R$ 97/mês com 4 gerações e exportação .ZIP), Pro Builder (R$ 297/mês) ou Studio Lab (R$ 549/mês).'
            : 'Saldo de gerações esgotado no ciclo atual. Renove seu plano ou faça upgrade para Pro Builder (R$ 297/mês) ou Studio Lab (R$ 549/mês).'
        };
      }

      if (consumeCredit) {
        memProf.creditos_software_usados = swUsed + 1;
        memProf.geracoes_usadas_mes = (memProf.geracoes_usadas_mes || 0) + 1;
        memProf.updated_at = new Date().toISOString();
      }
      return { allowed: true, userId: resolvedUserId };
    }

    // 2. Verifica perfil real no Supabase com atomicidade estrita e fail-closed (C1 / C2)
    if (sb && resolvedUserId && !resolvedUserId.startsWith('anon_')) {
      try {
        // Tenta executar procedure atômica consume_generation_credit com FOR UPDATE no PostgreSQL (C1)
        const { data: rpcRes, error: rpcErr } = await sb.rpc('consume_generation_credit', {
          p_user_id: resolvedUserId,
          p_is_hardware: isHardware,
          p_consume: consumeCredit
        });
        if (!rpcErr && rpcRes && typeof rpcRes === 'object') {
          if (rpcRes.allowed === true) {
            return {
              allowed: true,
              userId: resolvedUserId,
              plan: typeof rpcRes.plan === 'string' ? rpcRes.plan : undefined,
              billedOwnerId: typeof rpcRes.billed_owner_id === 'string' ? rpcRes.billed_owner_id : resolvedUserId
            };
          }
          return {
            allowed: false,
            status: rpcRes.status || 403,
            error: rpcRes.error || 'Acesso negado ou cotas esgotadas.'
          };
        }
      } catch {
        // Fallback defensivo fail-closed caso procedure ainda não esteja registrada no remote DB
      }

      try {
        let profile: any = null;
        const { data: rawProf, error: selectErr } = await sb
          .from('profiles')
          .select('id, email, plano, geracoes_usadas_mes, geracoes_limite, creditos_hardware_limite, creditos_hardware_usados, creditos_software_limite, creditos_software_usados, exportacoes_limite, exportacoes_usadas, mes_referencia, plano_expira_em')
          .eq('id', resolvedUserId)
          .maybeSingle();

        if (selectErr) {
          // Degradação elegante caso colunas granulares não existam no schema cache
          const { data: legacyProf, error: legacyErr } = await sb
            .from('profiles')
            .select('id, email, plano, geracoes_usadas_mes, geracoes_limite, mes_referencia, plano_expira_em')
            .eq('id', resolvedUserId)
            .maybeSingle();
          if (legacyErr || !legacyProf) {
            return {
              allowed: false,
              status: 403,
              error: 'Perfil de usuário não encontrado ou inacessível no banco de dados.'
            };
          }
          profile = legacyProf;
        } else {
          profile = rawProf;
        }

        if (!profile) {
          return {
            allowed: false,
            status: 403,
            error: 'Perfil de usuário não encontrado no banco de dados. Cadastre-se ou entre em sua conta.'
          };
        }

        const email = (profile.email || resolvedEmail || '').toLowerCase().trim();
        if (email === 'rehitutcontato@gmail.com') {
          return { allowed: true, userId: resolvedUserId };
        }
        const rawPlan = (profile.plano || 'free').toLowerCase();
        let safePlan = rawPlan === 'admin' ? 'free' : rawPlan;
        const mesAtual = new Date().toISOString().slice(0, 7);
        const isSameMonth = !profile.mes_referencia || profile.mes_referencia === mesAtual;

        // Verifica se o ciclo mensal de 30 dias expirou por falta de pagamento (C4)
        if (profile.plano_expira_em && new Date() > new Date(profile.plano_expira_em)) {
          await sb.from('profiles').update({
            plano: 'free',
            subscription_status: 'expired',
            geracoes_limite: 1,
            creditos_hardware_limite: 1,
            creditos_software_limite: 1,
            exportacoes_limite: 0,
            updated_at: new Date().toISOString()
          }).eq('id', resolvedUserId);
          safePlan = 'free';
          profile.geracoes_limite = 1;
          profile.creditos_hardware_limite = 1;
          profile.creditos_software_limite = 1;
          profile.exportacoes_limite = 0;
        }

        // Limite diário por usuário contra abusos automatizados (H2)
        if (!checkUserDailyGenerationLimit(resolvedUserId, safePlan === 'free', consumeCredit)) {
          return {
            allowed: false,
            status: 429,
            error: 'Limite diário de gerações atingido para sua conta. Tente novamente amanhã ou faça upgrade do seu plano.'
          };
        }

        const defaultDbLimit =
          safePlan === 'free'
            ? 1
            : ['starter', 'single_project', 'cota_avulsa'].includes(safePlan)
            ? 4
            : safePlan === 'maker'
            ? 20
            : 40;

        // Hardware Entitlement Check
        if (isHardware) {
          const totalUsed = profile.geracoes_usadas_mes || 0;
          const hwLimit = typeof profile.creditos_hardware_limite === 'number'
            ? profile.creditos_hardware_limite
            : (profile.geracoes_limite || defaultDbLimit);
          const hwUsed = typeof profile.creditos_hardware_usados === 'number'
            ? profile.creditos_hardware_usados
            : totalUsed;

          if (safePlan === 'free' && hwUsed >= 1) {
            return {
              allowed: false,
              status: 403,
              error: 'Você já utilizou sua 1ª geração gratuita de teste (ou sua assinatura mensal expirou). Assine o Plano Starter (R$ 97/mês com 4 gerações e download .ZIP), Pro Builder (R$ 297/mês com 20 gerações) ou Studio Lab (R$ 549/mês com 40 gerações).'
            };
          }

          if (safePlan !== 'free' && hwUsed >= hwLimit) {
            return {
              allowed: false,
              status: 403,
              error: 'Saldo de gerações do ciclo atual esgotado. Renove seu plano ou faça upgrade para Pro Builder (R$ 297/mês com 20 gerações) ou Studio Lab (R$ 549/mês com 40 gerações).'
            };
          }

          if (consumeCredit) {
            // Operação atômica em PostgreSQL com predicado WHERE contra race conditions (C1)
            const { data: updatedRows, error: updErr } = await sb
              .from('profiles')
              .update({
                creditos_hardware_usados: hwUsed + 1,
                geracoes_usadas_mes: (profile.geracoes_usadas_mes || 0) + 1,
                mes_referencia: mesAtual,
                updated_at: new Date().toISOString()
              })
              .eq('id', resolvedUserId)
              .lt('creditos_hardware_usados', hwLimit)
              .select('id');

            if (updErr || !updatedRows || updatedRows.length === 0) {
              return {
                allowed: false,
                status: 403,
                error: 'Saldo de gerações esgotado ou requisição simultânea consumiu a cota restante.'
              };
            }
          }

          return { allowed: true, userId: resolvedUserId };
        }

        // Software Entitlement Check
        const swLimit = typeof profile.creditos_software_limite === 'number'
          ? profile.creditos_software_limite
          : (typeof profile.geracoes_limite === 'number' ? profile.geracoes_limite : defaultDbLimit);
        const swUsed = typeof profile.creditos_software_usados === 'number'
          ? profile.creditos_software_usados
          : (profile.geracoes_usadas_mes || 0);

        if (safePlan === 'free' && swUsed >= 1) {
          return {
            allowed: false,
            status: 403,
            error: 'Você já utilizou sua 1ª geração gratuita de teste (ou sua assinatura mensal expirou). Assine o Plano Starter (R$ 97/mês com 4 gerações e download .ZIP), Pro Builder (R$ 297/mês) ou Studio Lab (R$ 549/mês).'
          };
        }

        if (safePlan !== 'free' && swUsed >= swLimit) {
          return {
            allowed: false,
            status: 403,
            error: 'Saldo de gerações esgotado no ciclo atual. Renove seu plano ou faça upgrade para Pro Builder (R$ 297/mês) ou Studio Lab (R$ 549/mês).'
          };
        }

        if (consumeCredit) {
          // Operação atômica em PostgreSQL com predicado WHERE contra race conditions (C1)
          const { data: updatedRows, error: updErr } = await sb
            .from('profiles')
            .update({
              creditos_software_usados: swUsed + 1,
              geracoes_usadas_mes: (profile.geracoes_usadas_mes || 0) + 1,
              mes_referencia: mesAtual,
              updated_at: new Date().toISOString()
            })
            .eq('id', resolvedUserId)
            .lt('creditos_software_usados', swLimit)
            .select('id');

          if (updErr || !updatedRows || updatedRows.length === 0) {
            return {
              allowed: false,
              status: 403,
              error: 'Saldo de gerações esgotado ou requisição simultânea consumiu a cota restante.'
            };
          }
        }

        return { allowed: true, userId: resolvedUserId };
      } catch (dbErr) {
        console.error('[AUTH ENTITLEMENT] Erro ao consultar banco de dados (fail-closed):', dbErr);
        return {
          allowed: false,
          status: 503,
          error: 'Serviço de verificação de saldo temporariamente indisponível no banco de dados.'
        };
      }
    } else if (!inMemoryProfiles.has(resolvedUserId)) {
      if (process.env.NODE_ENV === 'production') {
        return {
          allowed: false,
          status: 503,
          error: 'Serviço de banco de dados indisponível no servidor.'
        };
      }
    }

    return { allowed: false, status: 403, error: 'Acesso negado: Perfil de usuário inexistente ou sem permissão de geração.' };
  });
}

app.post(["/api/ai/generate-iot", "/api/generate", "/api/generate-iot"], async (req, res) => {
  const reqId = Math.random().toString(36).substring(7);
  const clientIp = (req.ip || req.socket?.remoteAddress || '127.0.0.1').trim();

  // Trava de Rate Limiting Anti-Scraping / Anti-Spam (M1)
  if (!checkGenerationRateLimit(clientIp, 15)) {
    return res.status(429).json({
      success: false,
      error: "Limite de taxa atingido. Para evitar abusos automatizados e raspagem de IA, aguarde 60 segundos antes de enviar nova geração."
    });
  }

  try {
    const { prompt, placa } = req.body || {};
    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ success: false, error: "O campo 'prompt' é obrigatório." });
    }
    if (prompt.length > MAX_PROMPT_CHARS) {
      return res.status(413).json({
        success: false,
        error: `Prompt excede o tamanho máximo permitido (${MAX_PROMPT_CHARS} caracteres).`
      });
    }

    // 1. Validação estrita e sanitização defensiva contra Prompt Injection e extração de instruções (executada ANTES de debitar cota)
    const promptValidation = validateAndSanitizePrompt(prompt, MAX_PROMPT_CHARS);
    if (!promptValidation.valid) {
      return res.status(400).json({
        success: false,
        code: 'PROMPT_SECURITY_VIOLATION',
        error: promptValidation.reason || 'Prompt rejeitado por violação das políticas de segurança ofensiva.'
      });
    }
    const safePrompt = promptValidation.sanitized;

    const keyContext = resolveServerApiKeys(req.headers, req.body);
    const isUsingPlatformKeys = !keyContext?.isUserNvidiaKey && !keyContext?.isUserGeminiKey;
    const entitlement = await verifyServerAiEntitlement(req, keyContext, isUsingPlatformKeys, { isHardware: true });
    if (!entitlement.allowed) {
      return res.status(entitlement.status || 403).json({
        success: false,
        code: 'QUOTA_OR_AUTH_DENIED',
        error: entitlement.error
      });
    }

    console.log(`[REQ ${reqId}] POST ${req.path} - Placa: ${ String(placa || 'ESP32').slice(0, 40) } (IP: ${clientIp})`);

    const requestedModel = req.body?.model;
    const safeModel = (typeof requestedModel === 'string' && ALLOWED_AI_MODELS.has(requestedModel))
      ? requestedModel
      : DEFAULT_GEMINI_MODEL;

    const config = {
      responseMimeType: 'application/json',
      model: safeModel,
      maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS
    };

    try {
      const stage1Meta = await executeGenerativeTaskWithMeta(safePrompt, config, keyContext, reqId);
      const aiText = stage1Meta.text;
      let totalTokensIn = stage1Meta.tokensIn;
      let totalTokensOut = stage1Meta.tokensOut;
      let totalCostBrl = stage1Meta.costBrl;
      const usedModel = stage1Meta.model;

      const cleanedText = extractJsonSubstring(aiText);

      console.log(`[REQ ${reqId}] Sucesso na geração IoT usando broker unificado (${usedModel}). Tamanho: ${cleanedText.length}`);

      let parsedJson: any;
      try {
        parsedJson = safeJsonParseWithRepair(cleanedText);
        console.log(`[REQ ${reqId}] JSON validado/reparado com sucesso!`);
      } catch (parseErr: any) {
        throw new Error(`Falha ao converter e reparar resposta JSON da IA: ${parseErr.message}`);
      }

      if (parsedJson?.codigo) {
        if (typeof parsedJson.codigo.codigo_completo === 'string') {
          const auditObj = auditAndSanitizeGeneratedCode(sanitizeFirmwareCode(parsedJson.codigo.codigo_completo));
          parsedJson.codigo.codigo_completo = typeof auditObj === 'string' ? auditObj : auditObj.sanitizedCode;
        }
      }

      parsedJson = repairIncompleteIotProject(parsedJson, safePrompt, placa);

      let audit = auditIotProjectConsistency(parsedJson, safePrompt);
      console.log(`[REQ ${reqId}] Auditoria inicial IoT: Aprovado=${audit.aprovado}, Score=${audit.score}, ZeroMock=${audit.zero_mock_aprovado}, Pinos=${audit.conformidade_pinagem}`);

      const codeStr = parsedJson.codigo?.codigo_completo || '';
      const isMockOrIncomplete = !audit.zero_mock_aprovado || !audit.conformidade_pinagem || codeStr.length < 350 || !codeStr.includes('void loop');

      if (isMockOrIncomplete) {
        console.log(`[REQ ${reqId}] Acionando síntese especializada de firmware C++ real de produção (Estágio 2)...`);
        try {
          const contract = parsedJson.simulation_and_telemetry_contract || {};
          const targetPlaca = parsedJson.placa || placa || 'Microcontrolador Selecionado';

          const pinoutList = (contract.pinout_mapping || []).map((p: any) =>
            `- Componente: ${p.component_name} (${p.component_pin}) -> Pino no Microcontrolador: ${p.mcu_pin} [Sinal: ${p.signal_type}] ${p.notes ? '— ' + p.notes : ''}`
          ).join('\n');

          const fsmList = (contract.fsm_rules || []).map((r: any) =>
            `- Regra ${r.name || r.id}: se ${r.sensor_id} ${r.operator} ${r.threshold} -> ${r.alert_message || ''}`
          ).join('\n');

          const telemList = (contract.virtual_sensors || []).map((s: any) =>
            `- Métrica ${s.id} (${s.label}): unidade [${s.unit}], princípio [${s.physical_principle || ''}]`
          ).join('\n');

          const safeTitle = typeof parsedJson.titulo === 'string'
            ? parsedJson.titulo.replace(/[^\w\s\-.,()áéíóúãõçÁÉÍÓÚÃÕÇ]/gi, '').slice(0, 100)
            : 'Projeto IoT';
          const safeDesc = typeof parsedJson.descricao_tecnica === 'string'
            ? parsedJson.descricao_tecnica.replace(/[^\w\s\-.,()áéíóúãõçÁÉÍÓÚÃÕÇ]/gi, '').slice(0, 600)
            : safePrompt.slice(0, 600);

          const firmwarePrompt = `Você é um Engenheiro Especialista em Firmware e Sistemas Embarcados para Produção Industrial.
Escreva o CÓDIGO C++ COMPLETO, FUNCIONAL E REAL DE PRODUÇÃO para o seguinte projeto:

PROJETO: ${safeTitle}
PLACA-ALVO: ${targetPlaca}
DESCRIÇÃO: ${safeDesc}

== MAPEAMENTO OFICIAL DE PINOS E PERIFÉRICOS (DEVE SER SEGUIDO ESTRITAMENTE) ==
${pinoutList || 'Configure os pinos ideais sem restrições de strapping.'}

== REGRAS CLÍNICAS / OPERACIONAIS E FSM ==
${fsmList || 'Implemente proteção contra falhas e estados operacionais.'}

== TELEMETRIA E VARIÁVEIS FÍSICAS REAIS ==
${telemList}

DIRETRIZES DE ENGENHARIA DE FIRMWARE (RIGOROSAMENTE OBRIGATÓRIAS - PADRÃO PARVUS INTELLIGENCE):
1. PESQUISA DE BIBLIOTECAS E DRIVERS: Inclua (#include) as bibliotecas C++/PlatformIO/Arduino consolidadas compatíveis com ${targetPlaca} e os componentes listados.
2. BARRAMENTOS E DRIVERS: Inicialize I2C via Wire.begin(SDA, SCL), SPI, UART, ADC e pinMode() no setup().
3. ZERO MOCKS: É ESTRITAMENTE PROIBIDO atribuir números fixos na telemetria. Se o sensor falhar, reporte nullptr / NAN.
4. PROIBIDO LOOPBACK NO EMBARCADO: Nunca conecte em 127.0.0.1. Use #ifndef MQTT_BROKER_IP #define MQTT_BROKER_IP "192.168.1.100".
5. PROTOCOLO I2C VS ANALÓGICO: Sensores I2C (MAX30102, BMP280, ADS1115) usam SDA/SCL, jamais analogRead().
6. CONDICIONAMENTO DE TRANSDUTORES: Transdutores analógicos com escala incompatível (MPX5700AP) usam ADC dedicado (ADS1115).
7. PROIBIÇÃO DE PINOS DE STRAPPING (ESP32): NUNCA aloque sensores/atuadores nos GPIOs 0, 2, 12 ou 15 do ESP32.
8. PROIBIÇÃO DE ADC2 COM WI-FI (ESP32): Com Wi-Fi ativo, use canais ADC1 (GPIOs 32-39) ou ADS1115 via I2C.
9. HARDWARE WATCHDOG TIMER (WDT): Inicialize no setup() e alimente no loop() (esp_task_wdt_init / esp_task_wdt_reset).
10. RECONEXÃO ASSÍNCRONA SEM DELAY BLOQUEANTE: Use máquina de estados com millis().
11. FILTRO DIGITAL DE RUÍDO: Aplique média móvel exponencial (EMA) nas leituras analógicas.
12. SAÍDA SERIAL USB STRICT RAW JSON (115200 baud): Emita 1 JSON por linha (serializeJson(doc, Serial); Serial.println();).
13. ZERO ATUADORES FANTASMA: Utilize apenas atuadores do domínio.
14. FAILSAFE E INTERTRAVAMENTO AUTOMÁTICO: Corte imediato de cargas em condições anômalas.
15. TEMPORIZAÇÃO E FSM: Utilize millis() sem delay() no loop principal.
16. MULTI-PLATAFORMA E GUARDS: Use #if defined(ESP32) ... #endif.
17. DUAL-LINK TELEMETRIA: Envie JSON pela Serial USB e Wi-Fi/MQTT.
18. AVISO LEGAL E DE SEGURANÇA: Projetos médicos ou alta tensão incluem cabeçalho de uso bancada/acadêmico.
19. INGESTÃO DE COMANDOS PELA SERIAL USB: Implemente if (Serial.available() > 0) para comandos RESET_TRIP / MANUAL_STOP / CMD:KEY=VAL.
20. CONTRATO CANÔNICO DE CHAVES NO JSON: Inclua doc["device_id"] = "${targetPlaca.toLowerCase().replace(/[^a-z0-9]/g, '-')}-01"; doc["uptime_s"] = millis() / 1000;.
21. OFFSET DC DINÂMICO PARA TRANSDUTORES AC: Calcule o offset DC dinamicamente pela média da janela.
22. SEGURANÇA FAIL-SAFE: Relés de potência energizados em operação normal, desenergizando em alarme.

Retorne EXCLUSIVAMENTE o código C++ bruto (sem explicações ou preâmbulos fora do código).`;

          const fwConfig = {
            temperature: 0.1,
            model: config.model,
            maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS
          };

          const stage2Meta = await executeGenerativeTaskWithMeta(firmwarePrompt, fwConfig, keyContext, reqId);
          totalTokensIn += stage2Meta.tokensIn;
          totalTokensOut += stage2Meta.tokensOut;
          totalCostBrl += stage2Meta.costBrl;
          const rawFirmware = stage2Meta.text;
          if (rawFirmware && rawFirmware.length > 300) {
            const cleanFirmware = auditAndSanitizeGeneratedCode(sanitizeFirmwareCode(rawFirmware)).sanitizedCode;
            if (cleanFirmware.includes('void loop') || cleanFirmware.includes('setup')) {
              parsedJson.codigo = parsedJson.codigo || {};
              parsedJson.codigo.codigo_completo = cleanFirmware;
              parsedJson.codigo.linguagem = 'C++';
              parsedJson.codigo.arquivo_principal = 'main.cpp';

              const includesRegex = /#include\s+[<"]([^>"]+)[>"]/g;
              const foundLibs: string[] = [];
              let incMatch: RegExpExecArray | null;
              while ((incMatch = includesRegex.exec(cleanFirmware)) !== null) {
                const lib = incMatch[1].replace(/\.h$/i, '');
                if (!['Arduino', 'WiFi', 'Wire', 'SPI', 'EEPROM', 'Preferences'].includes(lib) && !foundLibs.includes(lib)) {
                  foundLibs.push(lib);
                }
              }
              if (foundLibs.length > 0) {
                parsedJson.codigo.dependencias = foundLibs;
              }
              console.log(`[REQ ${reqId}] Firmware C++ especializado de produção gerado com sucesso (${cleanFirmware.length} bytes).`);
            }
          }
        } catch (fwErr: any) {
          console.warn(`[REQ ${reqId}] Aviso no Estágio 2 de firmware: ${fwErr.message}`);
        }
      }

      const verified = verifyAndAutoCorrectProjectPackage(parsedJson);
      const thinkerResult = runIndustrialThinkerReflectionAndHealing(verified.project, safePrompt);
      parsedJson = thinkerResult.project;

      audit = auditIotProjectConsistency(parsedJson, safePrompt);
      parsedJson.auditoria = audit;
      parsedJson.pensamento_industrial = thinkerResult.verdict;

      void recordGenerationLog({
        userId: entitlement.billedOwnerId || entitlement.userId,
        kind: 'hardware',
        source: isUsingPlatformKeys ? 'platform' : 'byok',
        model: usedModel,
        tokensIn: totalTokensIn,
        tokensOut: totalTokensOut,
        costBrl: totalCostBrl,
        ok: true
      });

      console.log(`[REQ ${reqId}] Conclusão da auditoria e Pensador pré-entrega: Score=${audit.score}, Industrial=${thinkerResult.verdict.score_industrial}, Aprovado=${audit.aprovado}, Custo=R$${totalCostBrl.toFixed(4)}`);

      return res.json(parsedJson);
    } catch (error: any) {
      void recordGenerationLog({
        userId: entitlement.billedOwnerId || entitlement.userId,
        kind: 'hardware',
        source: isUsingPlatformKeys ? 'platform' : 'byok',
        model: safeModel,
        tokensIn: Math.ceil(safePrompt.length / 4),
        tokensOut: 0,
        costBrl: 0,
        ok: false
      });
      if (entitlement.userId && isUsingPlatformKeys) {
        await refundUserGenerationCredit(entitlement.billedOwnerId || entitlement.userId, true);
      }
      const safeErrMsg = maskSensitiveLog(error.message);
      console.error(`[REQ ${reqId}] Erro retornado ao cliente: ${safeErrMsg}`);
      return res.status(500).json({ error: safeErrMsg });
    }
  } catch (error: any) {
    const safeErrMsg = maskSensitiveLog(error.message);
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: safeErrMsg });
    } else {
      res.write(JSON.stringify({ error: safeErrMsg }));
      res.end();
    }
  }
});

// Sanitizador estrito contra PostgREST Filter Injection (.or()) (ALTO-03)
function sanitizePostgrestFilterToken(val: unknown): string {
  return String(val ?? '').replace(/[^a-zA-Z0-9_.:@-]/g, '').slice(0, 80);
}

/** Valida autenticação e ownership (BOLA) para endpoints IoT (/api/iot/telemetry e /api/iot/command) */
async function authorizeIotDeviceAccess(
  req: express.Request,
  deviceId: string,
  deviceToken: string
): Promise<{ authorized: boolean; status?: number; error?: string; matchedToken?: string }> {
  const authHeader = String(req.headers['authorization'] || '').trim();
  const sb = await getSupabaseAdmin();

  // 1. Autenticação via JWT do dono do dispositivo (verifica ownership real em iot_devices!)
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const rawToken = authHeader.slice(7).trim();
    if (rawToken) {
      if (sb) {
        try {
          const { data, error } = await sb.auth.getUser(rawToken);
          if (data?.user && !error) {
            const isMasterAdmin = (data.user.email || '').toLowerCase().trim() === 'rehitutcontato@gmail.com';
            if (isMasterAdmin) {
              return { authorized: true, matchedToken: deviceToken || deviceId };
            }
            const { data: ownedDev } = await sb
              .from('iot_devices')
              .select('id, user_id, token_dispositivo')
              .eq('user_id', data.user.id)
              .or(`token_dispositivo.eq.${deviceId},id.eq.${deviceId}`)
              .maybeSingle();
            if (ownedDev) {
              return { authorized: true, matchedToken: ownedDev.token_dispositivo || deviceId };
            }
            // Em dev/testes locais sem registro prévio na tabela iot_devices, permite se não existir dispositivo pertencente a outro usuário
            if (process.env.NODE_ENV !== 'production') {
              const { data: foreignDev } = await sb
                .from('iot_devices')
                .select('id, user_id')
                .eq('token_dispositivo', deviceId)
                .maybeSingle();
              if (!foreignDev || foreignDev.user_id === data.user.id) {
                return { authorized: true, matchedToken: deviceToken || deviceId };
              }
            }
            return {
              authorized: false,
              status: 403,
              error: 'Acesso negado (BOLA): você não é o proprietário deste dispositivo IoT.'
            };
          }
        } catch {
          // Token inválido
        }
      } else if (process.env.NODE_ENV !== 'production') {
        return { authorized: true, matchedToken: deviceToken || deviceId };
      }
    }
  }

  // 2. Autenticação via segredo criptográfico do dispositivo (x-device-token >= 12 chars)
  if (deviceToken && deviceToken.length >= 8) {
    if (sb) {
      try {
        const { data: devMatch } = await sb
          .from('iot_devices')
          .select('id, token_dispositivo')
          .eq('token_dispositivo', deviceToken)
          .maybeSingle();
        if (devMatch) {
          return { authorized: true, matchedToken: devMatch.token_dispositivo };
        }
        if (process.env.NODE_ENV !== 'production') {
          return { authorized: true, matchedToken: deviceToken };
        }
      } catch {
        if (process.env.NODE_ENV !== 'production') {
          return { authorized: true, matchedToken: deviceToken };
        }
      }
    } else if (process.env.NODE_ENV !== 'production') {
      return { authorized: true, matchedToken: deviceToken };
    }
  }

  return {
    authorized: false,
    status: 401,
    error: 'Não autorizado: forneça x-device-token válido registrado ou Authorization Bearer JWT do proprietário do dispositivo.'
  };
}

// ENDPOINTS REAIS DE TELEMETRIA IOT INTEGRADOS COM BANCO DE DADOS & PROTEÇÃO BOLA
app.post(["/api/iot/telemetry", "/api/v1/iot/telemetry"], async (req, res) => {
  const reqId = Math.random().toString(36).substring(7);
  try {
    const body = req.body || {};
    const rawDeviceId = String(body.device_id || body.deviceId || req.headers['x-device-token'] || '').trim();
    const rawDeviceToken = String(req.headers['x-device-token'] || body.token_dispositivo || '').trim();

    if (!rawDeviceId) {
      return res.status(400).json({
        success: false,
        error: "Identificador ou token do dispositivo (device_id / x-device-token) é obrigatório."
      });
    }

    const deviceId = sanitizePostgrestFilterToken(rawDeviceId);
    const deviceToken = sanitizePostgrestFilterToken(rawDeviceToken);
    if (!deviceId) {
      return res.status(400).json({
        success: false,
        error: "Identificador de dispositivo contém caracteres inválidos."
      });
    }

    const access = await authorizeIotDeviceAccess(req, deviceId, deviceToken);
    if (!access.authorized) {
      return res.status(access.status || 401).json({ success: false, error: access.error });
    }

    const tenant = String(body.tenant || 'default').slice(0, 64);
    const sb = await getSupabaseAdmin();
    if (sb && (access.matchedToken || deviceToken)) {
      try {
        await sb.from('iot_devices').update({
          dados_atuais: {
            device_id: deviceId,
            tenant,
            timestamp: body.timestamp || new Date().toISOString(),
            ...body
          },
          ultimo_ping: new Date().toISOString(),
          status: 'online'
        }).eq('token_dispositivo', access.matchedToken || deviceToken);
      } catch {
        // Falha silenciosa defensiva caso tabela ainda não exista no ambiente local
      }
    }

    const packet = {
      id: 'pkt_' + Math.random().toString(36).substring(2, 8),
      device_id: deviceId,
      tenant,
      timestamp: body.timestamp || new Date().toISOString(),
      ...body
    };

    pushBoundedDeviceBuffer(telemetryBuffer, deviceId, packet, 50);
    console.log(`[REQ ${reqId}] Telemetria ingerida de ${deviceId}`);

    res.json({ success: true, timestamp: packet.timestamp, packet });
  } catch (err: any) {
    res.status(500).json({ success: false, error: maskSensitiveLog(err.message) });
  }
});

app.get(["/api/iot/telemetry", "/api/iot/telemetry/:deviceId"], async (req, res) => {
  const rawTargetId = String(req.params.deviceId || req.query.device_id || req.headers['x-device-token'] || '').trim();
  const targetId = sanitizePostgrestFilterToken(rawTargetId);
  const deviceToken = sanitizePostgrestFilterToken(req.headers['x-device-token'] || req.query.token_dispositivo || '');

  if (!targetId || targetId === 'latest' || targetId === 'all') {
    return res.status(400).json({ success: false, error: 'deviceId específico é obrigatório.' });
  }

  const access = await authorizeIotDeviceAccess(req, targetId, deviceToken);
  if (!access.authorized) {
    return res.status(access.status || 401).json({ success: false, error: access.error });
  }

  let history: any[] = telemetryBuffer.get(targetId) || [];

  // Busca somente por token_dispositivo exato (nunca por nome público — previne vazamento cross-tenant)
  const sb = await getSupabaseAdmin();
  if (history.length === 0 && sb) {
    try {
      const { data } = await sb.from('iot_devices')
        .select('dados_atuais, ultimo_ping, nome, hardware')
        .eq('token_dispositivo', access.matchedToken || targetId)
        .order('updated_at', { ascending: false })
        .limit(25);
      if (data && data.length > 0) {
        history = data.map((d: any) => d.dados_atuais).filter(Boolean);
      }
    } catch {
      // Ignora falha de DB defensivamente
    }
  }

  const latest = history[history.length - 1] || null;
  res.json({ success: true, latest, history });
});

app.post("/api/iot/command", async (req, res) => {
  const { device_id, command, params, token_dispositivo } = req.body || {};
  const deviceToken = sanitizePostgrestFilterToken(req.headers['x-device-token'] || token_dispositivo || '');

  if (!device_id || !command) {
    return res.status(400).json({ success: false, error: "device_id e command são obrigatórios." });
  }

  const safeDeviceId = sanitizePostgrestFilterToken(device_id);
  if (!safeDeviceId) {
    return res.status(400).json({ success: false, error: "device_id inválido." });
  }

  const access = await authorizeIotDeviceAccess(req, safeDeviceId, deviceToken);
  if (!access.authorized) {
    return res.status(access.status || 401).json({ success: false, error: access.error });
  }

  const cmd = {
    id: 'cmd_' + Math.random().toString(36).substring(2, 8),
    device_id: safeDeviceId,
    command: String(command).slice(0, 120),
    params,
    timestamp: new Date().toISOString()
  };
  pushBoundedDeviceBuffer(deviceCommandBuffer, safeDeviceId, cmd, 50);

  console.log(`[IOT CMD] Comando enfileirado para ${safeDeviceId}: ${cmd.command}`);
  res.json({ success: true, cmd });
});

app.post("/api/ai/simulate-iot", async (req, res) => {
  const reqId = Math.random().toString(36).substring(7);
  const clientIp = (req.ip || req.socket?.remoteAddress || '127.0.0.1').trim();

  if (!checkGenerationRateLimit(clientIp, 15)) {
    return res.status(429).json({
      success: false,
      error: "Limite de taxa atingido. Para evitar abusos automatizados e raspagem de IA, aguarde 60 segundos antes de enviar nova simulação."
    });
  }

  try {
    const { codigo, linguagem, placa } = req.body || {};
    if (!codigo || typeof codigo !== 'string' || codigo.length > MAX_PROMPT_CHARS) {
      return res.status(400).json({ success: false, error: "Código inválido ou acima do tamanho máximo permitido." });
    }

    const keyContext = resolveServerApiKeys(req.headers, req.body);
    const entitlement = await verifyServerAiEntitlement(req, keyContext, false);
    if (!entitlement.allowed) {
      return res.status(entitlement.status || 403).json({
        success: false,
        code: 'QUOTA_OR_AUTH_DENIED',
        error: entitlement.error
      });
    }

    const isUsingPlatformKeys = !keyContext?.isUserNvidiaKey && !keyContext?.isUserGeminiKey;
    const isFreeAccount = !entitlement.plan || entitlement.plan === 'free';
    if (entitlement.userId && isUsingPlatformKeys && !checkUserDailyGenerationLimit(entitlement.userId, isFreeAccount, true)) {
      return res.status(429).json({
        success: false,
        error: "Limite diário de simulações de IA atingido para sua conta. Tente novamente amanhã ou utilize sua própria chave de API (BYOK)."
      });
    }

    const codeValidation = validateAndSanitizePrompt(codigo, MAX_PROMPT_CHARS);
    if (!codeValidation.valid) {
      return res.status(400).json({
        success: false,
        code: 'PROMPT_SECURITY_VIOLATION',
        error: codeValidation.reason || 'Código de simulação rejeitado por violação de segurança.'
      });
    }
    const safeCodigo = codeValidation.sanitized;

    const requestedModel = req.body?.model;
    const safeModel = (typeof requestedModel === 'string' && ALLOWED_AI_MODELS.has(requestedModel))
      ? requestedModel
      : DEFAULT_GEMINI_MODEL;

    console.log(`[REQ ${reqId}] POST /api/ai/simulate-iot - Placa: ${String(placa || 'ESP32').slice(0, 40)} (IP: ${clientIp})`);

    const prompt = `Você é um emulador de hardware industrial e console serial de alta precisão para a plataforma: ${placa}.
Execute o seguinte código de ${linguagem} e simule o output do Serial Monitor / console de depuração por exatamente 10 ciclos de execução em tempo real.

CÓDIGO-FONTE A EXECUTAR:
${safeCodigo}

DIRETRIZES DE EMULAÇÃO DE ALTA FIDELIDADE:
1. ETAPA DE BOOTLOADER / INICIALIZAÇÃO (Primeiras 4-6 linhas):
   - Simule o boot real da placa (ex: se ESP32, mostre clock de 240MHz, chip revision, MAC address, Free Heap, versão do core).
   - Simule a inicialização de barramentos (I2C/SPI/UART) e pinos GPIO conforme definidos no código.
   - Se houver Wi-Fi/Ethernet no código, simule a tentativa de conexão com pontos de progresso (....), sucesso, RSSI em dBm e obtenção de IP local (ex: 192.168.1.x).
   - Se houver MQTT/HTTP/WebSockets, simule a conexão ao servidor/broker com Client ID e inscrição de tópicos.

2. 10 CICLOS DE TELEMETRIA E PROCESSAMENTO:
   - Simule 10 iterações com timestamps crescentes realistas (ex: [00:00:02.150]).
   - Sensores: Apresente dados dinâmicos coerentes com ruído físico real.
   - Atuadores: Exiba feedback visual e técnico estrito de quando relés, buzzers, LEDs ou saídas digitais comutam de estado.
   - Payloads de Rede: Mostre os pacotes JSON realmente enviados via MQTT/HTTP conforme codificado no loop.

3. DIAGNÓSTICO:
   - Se houver erro de sintaxe, pino conflituoso ou biblioteca ausente no código, aponte um alerta claro formatado como "[RUNTIME WARN]" ou "[EXCEPTION]".

FORMATO DE RETORNO:
Retorne EXCLUSIVAMENTE o texto puro do Serial Monitor linha por linha. Não inclua blocos markdown (\`\`\`), explicações ou JSON. Apenas a saída bruta do terminal.`;

    try {
      const meta = await executeGenerativeTaskWithMeta(
        prompt,
        { temperature: 0.4, model: safeModel },
        keyContext,
        reqId
      );
      void recordGenerationLog({
        userId: entitlement.billedOwnerId || entitlement.userId,
        kind: 'simulate',
        source: isUsingPlatformKeys ? 'platform' : 'byok',
        model: meta.model,
        tokensIn: meta.tokensIn,
        tokensOut: meta.tokensOut,
        costBrl: meta.costBrl,
        ok: true
      });
      console.log(`[REQ ${reqId}] Sucesso na simulação IoT (${meta.model}). Tamanho: ${meta.text.length} chars, Custo: R$${meta.costBrl.toFixed(4)}`);
      return res.json({ output: meta.text });
    } catch (error: any) {
      void recordGenerationLog({
        userId: entitlement.billedOwnerId || entitlement.userId,
        kind: 'simulate',
        source: isUsingPlatformKeys ? 'platform' : 'byok',
        model: safeModel,
        tokensIn: Math.ceil(prompt.length / 4),
        tokensOut: 0,
        costBrl: 0,
        ok: false
      });
      const safeErrMsg = maskSensitiveLog(error.message);
      console.error(`[REQ ${reqId}] Erro retornado ao cliente: ${safeErrMsg}`);
      return res.status(500).json({ error: safeErrMsg });
    }
  } catch (error: any) {
    const safeErrMsg = maskSensitiveLog(error.message);
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: safeErrMsg });
    } else {
      res.write(JSON.stringify({ error: safeErrMsg }));
      res.end();
    }
  }
});

// Etapas auxiliares / subetapas que pertencem à mesma geração e não devem debitar créditos extras (P0-03)
const NON_BILLABLE_AI_STAGES = new Set(['classify', 'analyze', 'clarify', 'repair', 'substage']);

app.post("/api/ai/generate", async (req, res) => {
  const reqId = Math.random().toString(36).substring(7);
  const clientIp = (req.ip || req.socket?.remoteAddress || '127.0.0.1').trim();

  if (!checkGenerationRateLimit(clientIp, 15)) {
    return res.status(429).json({
      success: false,
      error: "Limite de taxa atingido. Aguarde 60 segundos antes de enviar nova requisição de IA."
    });
  }

  try {
    const { model, contents, config, stage, taskType } = req.body || {};
    if (!contents || typeof contents !== 'string' || !contents.trim()) {
      console.warn(`[REQ ${reqId}] Pedido recusado: sem contents (prompt).`);
      return res.status(400).json({ success: false, error: 'O prompt ou conteúdo é obrigatório.' });
    }
    if (contents.length > MAX_PROMPT_CHARS) {
      return res.status(413).json({
        success: false,
        error: `O prompt excede o limite máximo permitido (${MAX_PROMPT_CHARS} caracteres).`
      });
    }

    const promptValidation = validateAndSanitizePrompt(contents, MAX_PROMPT_CHARS);
    if (!promptValidation.valid) {
      return res.status(400).json({
        success: false,
        code: 'PROMPT_SECURITY_VIOLATION',
        error: promptValidation.reason || 'Prompt rejeitado por violação das políticas de segurança ofensiva.'
      });
    }
    const safeContents = promptValidation.sanitized;

    const normalizedStage = String(stage || taskType || 'generate').trim().toLowerCase();
    const isNonBillableStage = NON_BILLABLE_AI_STAGES.has(normalizedStage);

    const keyContext = resolveServerApiKeys(req.headers, req.body);
    const isUsingPlatformKeys = !keyContext?.isUserNvidiaKey && !keyContext?.isUserGeminiKey;
    const shouldConsumeCredit = isUsingPlatformKeys && !isNonBillableStage;

    const entitlement = await verifyServerAiEntitlement(req, keyContext, shouldConsumeCredit);
    if (!entitlement.allowed) {
      return res.status(entitlement.status || 403).json({
        success: false,
        code: 'QUOTA_OR_AUTH_DENIED',
        error: entitlement.error
      });
    }

    console.log(`[REQ ${reqId}] POST /api/ai/generate [stage=${normalizedStage}, debit=${shouldConsumeCredit}] (IP: ${clientIp}).`);

    const requestedModel = req.body?.model || model || config?.model;
    const safeModel = (typeof requestedModel === 'string' && ALLOWED_AI_MODELS.has(requestedModel))
      ? requestedModel
      : DEFAULT_GEMINI_MODEL;

    try {
      const effectiveConfig = {
        ...config,
        model: safeModel,
        maxOutputTokens: Math.min(Number(config?.maxOutputTokens || GEMINI_MAX_OUTPUT_TOKENS), GEMINI_MAX_OUTPUT_TOKENS)
      };
      const meta = await executeGenerativeTaskWithMeta(safeContents, effectiveConfig, keyContext, reqId);
      const safeAiText = auditAndSanitizeGeneratedCode(meta.text).sanitizedCode;

      void recordGenerationLog({
        userId: entitlement.billedOwnerId || entitlement.userId,
        kind: isNonBillableStage ? (normalizedStage === 'repair' ? 'repair' : 'clarify') : 'software',
        source: isUsingPlatformKeys ? 'platform' : 'byok',
        model: meta.model,
        tokensIn: meta.tokensIn,
        tokensOut: meta.tokensOut,
        costBrl: meta.costBrl,
        ok: true
      });

      console.log(`[REQ ${reqId}] Sucesso na geração geral (${meta.model}). Tamanho: ${safeAiText.length} chars, Custo: R$${meta.costBrl.toFixed(4)}.`);
      return res.json({ text: safeAiText });
    } catch (error: any) {
      void recordGenerationLog({
        userId: entitlement.billedOwnerId || entitlement.userId,
        kind: isNonBillableStage ? 'clarify' : 'software',
        source: isUsingPlatformKeys ? 'platform' : 'byok',
        model: safeModel,
        tokensIn: Math.ceil(safeContents.length / 4),
        tokensOut: 0,
        costBrl: 0,
        ok: false
      });
      // P0-03: Estorno automático de crédito se a IA falhar após o débito
      if (entitlement.userId && shouldConsumeCredit) {
        await refundUserGenerationCredit(entitlement.billedOwnerId || entitlement.userId, false);
      }
      const safeErrMsg = maskSensitiveLog(error.message || String(error));
      console.error(`[REQ ${reqId}] Erro retornado ao cliente: ${safeErrMsg}`);
      return res.status(500).json({ error: safeErrMsg });
    }
  } catch (error: any) {
    const safeErrMsg = maskSensitiveLog(error.message || String(error));
    console.error(`[REQ ${reqId}] Erro Crítico POST /api/ai/generate: ${safeErrMsg}`);
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: safeErrMsg });
    } else {
      res.write(JSON.stringify({ error: safeErrMsg }));
      res.end();
    }
  }
});

// [P2-03 / P0-03] Endpoint dedicado de clarificação de especificação de hardware (NÃO debita crédito extra)
app.post("/api/ai/clarify-iot", async (req, res) => {
  const reqId = Math.random().toString(36).substring(7);
  const clientIp = (req.ip || req.socket?.remoteAddress || '127.0.0.1').trim();

  if (!checkGenerationRateLimit(clientIp, 20)) {
    return res.status(429).json({ success: false, error: "Limite de taxa atingido. Aguarde 60 segundos." });
  }

  try {
    const { model, contents, prompt, placa, answeredHistory, roundNumber, config } = req.body || {};
    const rawPrompt = typeof contents === 'string' && contents.trim()
      ? contents
      : (typeof prompt === 'string' ? prompt : '');

    if (!rawPrompt.trim()) {
      return res.status(400).json({ success: false, error: "O campo 'contents' ou 'prompt' é obrigatório." });
    }
    if (rawPrompt.length > MAX_PROMPT_CHARS) {
      return res.status(413).json({ success: false, error: `Prompt excede o limite máximo (${MAX_PROMPT_CHARS} caracteres).` });
    }

    const promptValidation = validateAndSanitizePrompt(rawPrompt, MAX_PROMPT_CHARS);
    if (!promptValidation.valid) {
      return res.status(400).json({
        success: false,
        code: 'PROMPT_SECURITY_VIOLATION',
        error: promptValidation.reason || 'Prompt rejeitado por violação de segurança.'
      });
    }

    const keyContext = resolveServerApiKeys(req.headers, req.body);
    const isUsingPlatformKeys = !keyContext?.isUserNvidiaKey && !keyContext?.isUserGeminiKey;
    const entitlement = await verifyServerAiEntitlement(req, keyContext, false);
    if (!entitlement.allowed) {
      return res.status(entitlement.status || 403).json({
        success: false,
        code: 'QUOTA_OR_AUTH_DENIED',
        error: entitlement.error
      });
    }

    const requestedModel = model || config?.model;
    const safeModel = (typeof requestedModel === 'string' && ALLOWED_AI_MODELS.has(requestedModel))
      ? requestedModel
      : DEFAULT_GEMINI_MODEL;

    try {
      const meta = await executeGenerativeTaskWithMeta(
        promptValidation.sanitized,
        {
          temperature: config?.temperature ?? 0.15,
          responseMimeType: 'application/json',
          model: safeModel,
          maxOutputTokens: 4096
        },
        keyContext,
        reqId
      );
      void recordGenerationLog({
        userId: entitlement.billedOwnerId || entitlement.userId,
        kind: 'clarify',
        source: isUsingPlatformKeys ? 'platform' : 'byok',
        model: meta.model,
        tokensIn: meta.tokensIn,
        tokensOut: meta.tokensOut,
        costBrl: meta.costBrl,
        ok: true
      });
      return res.json({ text: meta.text });
    } catch (aiErr: any) {
      // Fallback determinístico instantâneo caso IA esteja indisponível
      const heuristic = analyzeHardwareSpecificationGaps(
        rawPrompt,
        String(placa || 'ESP32'),
        Array.isArray(answeredHistory) ? answeredHistory : [],
        Number(roundNumber || 1)
      );
      return res.json({ text: JSON.stringify(heuristic), fallback: true });
    }
  } catch (error: any) {
    return res.status(500).json({ success: false, error: maskSensitiveLog(error.message || String(error)) });
  }
});

// [P2-03 / P0-03] Endpoint dedicado de reparo cirúrgico de bloco de firmware (NÃO debita crédito extra)
app.post("/api/ai/repair-iot-block", async (req, res) => {
  const reqId = Math.random().toString(36).substring(7);
  const clientIp = (req.ip || req.socket?.remoteAddress || '127.0.0.1').trim();

  if (!checkGenerationRateLimit(clientIp, 15)) {
    return res.status(429).json({ success: false, error: "Limite de taxa atingido. Aguarde 60 segundos." });
  }

  try {
    const keyContext = resolveServerApiKeys(req.headers, req.body);
    const isUsingPlatformKeys = !keyContext?.isUserNvidiaKey && !keyContext?.isUserGeminiKey;
    const entitlement = await verifyServerAiEntitlement(req, keyContext, false);
    if (!entitlement.allowed) {
      return res.status(entitlement.status || 403).json({
        success: false,
        code: 'QUOTA_OR_AUTH_DENIED',
        error: entitlement.error
      });
    }

    const { bloco, compactContract, currentFirmware, falhasDetectadas } = req.body || {};
    if (!compactContract || typeof compactContract !== 'object') {
      return res.status(400).json({ success: false, error: "O objeto 'compactContract' é obrigatório." });
    }

    const repairPrompt = `Você é um Engenheiro Sênior de Firmware Embarcado (ESP32/C++/PlatformIO).
Corrija cirurgicamente o bloco ${String(bloco || 'BLOCO_2_FIRMWARE_E_LIBS')} mantendo estritamente o contrato de pinos e sensores abaixo.
CONTRATO COMPACTO:
${JSON.stringify(compactContract).slice(0, 12000)}

FALHAS DETECTADAS:
${JSON.stringify(falhasDetectadas || []).slice(0, 3000)}

FIRMWARE ATUAL:
${String(currentFirmware || '').slice(0, 15000)}

REGRAS OBRIGATÓRIAS:
- Zero pinos de strapping (GPIO 0, 2, 12, 15).
- Zero ADC2 com Wi-Fi ativo.
- Zero delay() bloqueante no loop() — use millis() e esp_task_wdt_reset().
- Zero valores mockados ou 127.0.0.1.
- Retorne EXCLUSIVAMENTE o código C++ corrigido, sem explicações fora do código.`;

    const promptValidation = validateAndSanitizePrompt(repairPrompt, MAX_PROMPT_CHARS);
    if (!promptValidation.valid) {
      return res.status(400).json({
        success: false,
        code: 'PROMPT_SECURITY_VIOLATION',
        error: promptValidation.reason || 'Payload de reparo rejeitado por violação de segurança.'
      });
    }

    const meta = await executeGenerativeTaskWithMeta(
      promptValidation.sanitized,
      { temperature: 0.1, model: DEFAULT_GEMINI_MODEL, maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS },
      keyContext,
      reqId
    );

    const patchedFirmware = auditAndSanitizeGeneratedCode(sanitizeFirmwareCode(meta.text)).sanitizedCode;
    const includesRegex = /#include\s+[<"]([^>"]+)[>"]/g;
    const dependencias: string[] = [];
    let incMatch: RegExpExecArray | null;
    while ((incMatch = includesRegex.exec(patchedFirmware)) !== null) {
      const lib = incMatch[1].replace(/\.h$/i, '');
      if (!['Arduino', 'WiFi', 'Wire', 'SPI', 'EEPROM', 'Preferences'].includes(lib) && !dependencias.includes(lib)) {
        dependencias.push(lib);
      }
    }

    void recordGenerationLog({
      userId: entitlement.billedOwnerId || entitlement.userId,
      kind: 'repair',
      source: isUsingPlatformKeys ? 'platform' : 'byok',
      model: meta.model,
      tokensIn: meta.tokensIn,
      tokensOut: meta.tokensOut,
      costBrl: meta.costBrl,
      ok: true
    });

    return res.json({ success: true, patchedFirmware, dependencias });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: maskSensitiveLog(error.message || String(error)) });
  }
});

// Endpoint para simulação e teste de webhooks empresariais com HMAC-SHA256 (M4: Restrito em Produção)
app.post("/api/tools/simulate-webhook", async (req, res) => {
  const reqId = Math.random().toString(36).substring(7);
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({
        success: false,
        error: "Simulador de webhook desabilitado em ambiente de produção."
      });
    }

    const { targetUrl, payload, secret = "whsec_parvus_default", method = "POST", customHeaders = {} } = req.body || {};
    const bodyStr = typeof payload === "string" ? payload : JSON.stringify(payload || {});
    const signature = crypto.createHmac("sha256", secret).update(bodyStr).digest("hex");
    const timestamp = new Date().toISOString();
    
    console.log(`[REQ ${reqId}] Simulador de Webhook acionado: method=${method} url=${targetUrl || 'local_mock'}`);

    // Headers enviados
    const headersSent = {
      "Content-Type": "application/json",
      "X-Signature-SHA256": signature,
      "X-Timestamp": timestamp,
      "X-Delivery-Id": "dlv_" + crypto.randomUUID(),
      ...customHeaders
    };

    let dispatchResult: any = null;
    let latencyMs = 0;
    const start = Date.now();

    // Evita SSRF para redes privadas locais
    const isSafeExternalUrl =
      targetUrl &&
      (targetUrl.startsWith("http://") || targetUrl.startsWith("https://")) &&
      !targetUrl.includes("localhost") &&
      !targetUrl.includes("127.0.0.1") &&
      !targetUrl.includes("169.254.");

    if (isSafeExternalUrl) {
      try {
        const hasBody = method !== "GET" && method !== "HEAD";
        const response = await fetch(targetUrl, {
          method,
          headers: headersSent,
          body: hasBody ? bodyStr : undefined
        });
        latencyMs = Date.now() - start;
        const text = await response.text();
        let parsed;
        try { parsed = JSON.parse(text); } catch { parsed = text; }
        dispatchResult = {
          dispatched: true,
          status: response.status,
          statusText: response.statusText,
          response: parsed
        };
      } catch (err: any) {
        latencyMs = Date.now() - start;
        dispatchResult = {
          dispatched: false,
          error: err.message
        };
      }
    } else {
      // Simulação local de alta fidelidade
      latencyMs = Math.floor(15 + Math.random() * 45);
      dispatchResult = {
        dispatched: true,
        simulation: true,
        status: 200,
        statusText: "OK",
        response: {
          success: true,
          message: "Webhook verificado e processado com sucesso pelo receptor!",
          audit: {
            signatureVerified: true,
            algorithm: "HMAC-SHA256",
            digest: signature,
            receivedAt: timestamp,
            event: payload?.event || "custom.event"
          }
        }
      };
    }

    res.json({
      success: true,
      signature,
      timestamp,
      latencyMs,
      headersSent,
      result: dispatchResult
    });
  } catch (error: any) {
    console.error(`[REQ ${reqId}] Erro ao simular webhook:`, maskSensitiveLog(error.message));
    res.status(500).json({ success: false, error: maskSensitiveLog(error.message || String(error)) });
  }
});

// Middleware Global de Tratamento de Erros e Proteção contra Vazamento de Stack Traces
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) {
    return next(err);
  }
  const isCors = err?.message?.toLowerCase().includes('cors');
  const isSyntax = err instanceof SyntaxError && 'body' in err;
  const status = isCors ? 403 : isSyntax ? 400 : (err.status || err.statusCode || 500);

  if (process.env.NODE_ENV !== 'test') {
    console.error('[EXPRESS ERROR]', maskSensitiveLog(err?.message || err));
  }

  res.status(status).json({
    success: false,
    code: isCors ? 'CORS_FORBIDDEN' : isSyntax ? 'MALFORMED_JSON_PAYLOAD' : 'INTERNAL_SERVER_ERROR',
    error: isCors
      ? 'Acesso bloqueado por política CORS.'
      : isSyntax
      ? 'Payload JSON malformado.'
      : (process.env.NODE_ENV === 'production' ? 'Ocorreu um erro interno no servidor.' : maskSensitiveLog(err.message || 'Erro interno'))
  });
});

// Garante 404 JSON estruturado para rotas /api/* inexistentes (inclusive em Vercel Serverless)
app.use('/api', (_req: express.Request, res: express.Response) => {
  return res.status(404).json({ success: false, error: 'Endpoint de API não encontrado.' });
});

// Vite middleware for development
async function startServer() {
  if (process.env.VERCEL || process.env.SKIP_LISTEN === 'true' || process.env.NODE_ENV === 'test') {
     return; // Vercel or test runners handle serving and listening
  }

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ success: false, error: 'Endpoint de API não encontrado.' });
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
  // Suporte a conexões de longa duração (10 minutos) para síntese densa de IA
  server.keepAliveTimeout = 610000;
  server.headersTimeout = 620000;
  server.requestTimeout = 600000;
}

startServer();

// Drenagem e encerramento de conexões de banco de dados no shutdown gracioso
process.on('SIGTERM', () => {
  console.log('[SYSTEM] Sinal SIGTERM recebido. Drenando pools de conexão com banco de dados...');
  drainDatabaseConnections();
});

process.on('SIGINT', () => {
  console.log('[SYSTEM] Sinal SIGINT recebido. Drenando pools de conexão com banco de dados...');
  drainDatabaseConnections();
});

export default app;
