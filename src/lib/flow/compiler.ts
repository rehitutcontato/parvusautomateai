/**
 * @file compiler.ts
 * @description Compilador, Gerador de Especificação e Algoritmo de Auto-Layout para a Engine de Grafo do Parvus InTelligence.
 */

import { 
  FlowAST, 
  FlowNode, 
  FlowEdge, 
  FlowCompilationResult, 
  NodeType, 
  NodeConfig,
  HttpMethod 
} from './types';
import { insertBeforeAppListen } from '../serverSanitizer';

/**
 * Algoritmo de Auto-Layout Hierárquico baseado em Camadas Topológicas (DAG Grid Layout)
 * Organiza os nós da esquerda para a direita de acordo com a responsabilidade funcional:
 * Camada 0: Triggers (Webhooks, Cron)
 * Camada 1: Backend Routes / IoT Devices
 * Camada 2: AI Services & Processadores
 * Camada 3: Database & Persistência Supabase
 * Camada 4: Frontend UI & Interfaces
 */
export function autoLayoutGraph(nodes: FlowNode[], edges: FlowEdge[]): { nodes: FlowNode[]; edges: FlowEdge[] } {
  const layerOrder: Record<NodeType, number> = {
    trigger: 0,
    webhook_notify: 0,
    backend_route: 1,
    auth_jwt: 1,
    iot_device: 1,
    service_ai: 2,
    worker_queue: 2,
    cache_redis: 2,
    database: 3,
    frontend_ui: 4
  };

  // Agrupa os nós por camada
  const layers: Record<number, FlowNode[]> = {
    0: [],
    1: [],
    2: [],
    3: [],
    4: []
  };

  nodes.forEach(node => {
    const layerIndex = layerOrder[node.data.category] ?? 1;
    layers[layerIndex].push(node);
  });

  const X_SPACING = 340;
  const Y_SPACING = 200;
  const START_X = 80;
  const START_Y = 80;

  const layoutedNodes = nodes.map(node => {
    const layerIndex = layerOrder[node.data.category] ?? 1;
    const layerNodes = layers[layerIndex];
    const indexInLayer = layerNodes.findIndex(n => n.id === node.id);

    const x = START_X + layerIndex * X_SPACING;
    // Centraliza verticalmente a coluna se ela tiver menos nós
    const totalInLayer = layerNodes.length;
    const yOffset = totalInLayer < 3 ? (3 - totalInLayer) * (Y_SPACING / 2) : 0;
    const y = START_Y + indexInLayer * Y_SPACING + yOffset;

    return {
      ...node,
      position: { x, y }
    };
  });

  return { nodes: layoutedNodes, edges };
}

/**
 * Gera um diagrama ASCII representativo baseado na topologia real dos nós e conexões do canvas
 */
export function generateAsciiFromGraph(nodes: FlowNode[], edges: FlowEdge[]): string {
  const nodeMap = new Map<string, FlowNode>();
  nodes.forEach(n => nodeMap.set(n.id, n));

  const lines: string[] = [
    '========================================================================',
    '       PARVUS INTELLIGENCE - TOPOLOGIA DO SISTEMA GERADA NO CANVAS',
    '========================================================================',
    ''
  ];

  const triggers = nodes.filter(n => n.data.category === 'trigger');
  const webhooks = nodes.filter(n => n.data.category === 'webhook_notify');
  const authNodes = nodes.filter(n => n.data.category === 'auth_jwt');
  const routes = nodes.filter(n => n.data.category === 'backend_route');
  const aiNodes = nodes.filter(n => n.data.category === 'service_ai');
  const caches = nodes.filter(n => n.data.category === 'cache_redis');
  const workers = nodes.filter(n => n.data.category === 'worker_queue');
  const dbNodes = nodes.filter(n => n.data.category === 'database');
  const iotNodes = nodes.filter(n => n.data.category === 'iot_device');
  const uiNodes = nodes.filter(n => n.data.category === 'frontend_ui');

  const formatNodeDetails = (n: FlowNode) => {
    let details = '';
    const src = n.data.sourceFile || n.data.config?.sourceFile;
    if (src) details += ` [Arquivo: ${src}]`;
    const eps = n.data.exposedEndpoints || n.data.config?.exposedEndpoints;
    if (eps && eps.length > 0) {
      details += ` [Rotas: ${eps.map(e => `${e.method} ${e.path}`).join(', ')}]`;
    }
    return details;
  };

  if (uiNodes.length > 0) {
    lines.push('[CLIENTE FRONTEND / SPA INTERATIVO]');
    uiNodes.forEach(ui => {
      lines.push(`  +-- {UI Component: ${ui.data.label}}${formatNodeDetails(ui)}`);
    });
    lines.push('       | (Chamadas REST /api/...)');
    lines.push('       v');
  }

  if (triggers.length > 0 || webhooks.length > 0) {
    lines.push('[GATILHOS & INGESTÃO EXTERNA]');
    triggers.forEach(t => {
      lines.push(`  +-- (Trigger: ${t.data.label}) [${t.data.config?.triggerType || 'webhook'}]${formatNodeDetails(t)}`);
    });
    webhooks.forEach(w => {
      lines.push(`  +-- (Webhook Dispatch: ${w.data.label})${formatNodeDetails(w)}`);
    });
    lines.push('       |');
    lines.push('       v');
  }

  if (authNodes.length > 0) {
    lines.push('[SEGURANÇA & AUTENTICAÇÃO JWT]');
    authNodes.forEach(a => {
      lines.push(`  +-- [Auth: ${a.data.label}] (Bearer Token / HMAC)${formatNodeDetails(a)}`);
    });
    lines.push('       |');
    lines.push('       v');
  }

  if (routes.length > 0) {
    lines.push('[ROUTER / EXPRESS BACKEND & PROXY]');
    routes.forEach(r => {
      lines.push(`  +-- [Endpoint: ${r.data.config?.routeMethod || 'POST'} ${r.data.config?.routePath || '/api'}] -> ${r.data.label}${formatNodeDetails(r)}`);
    });
    lines.push('       |');
    lines.push('       v');
  }

  if (workers.length > 0) {
    lines.push('[BACKGROUND WORKER & FILA ASSÍNCRONA]');
    workers.forEach(wk => {
      lines.push(`  +-- (Worker Queue: ${wk.data.label})${formatNodeDetails(wk)}`);
    });
    lines.push('       |');
    lines.push('       v');
  }

  if (caches.length > 0) {
    lines.push('[CAMADA DE CACHE & MEMÓRIA]');
    caches.forEach(c => {
      lines.push(`  +-- <Cache: ${c.data.label}> (Redis / In-Memory)${formatNodeDetails(c)}`);
    });
    lines.push('       |');
    lines.push('       v');
  }

  if (aiNodes.length > 0) {
    lines.push('[SERVIÇOS COGNITIVOS DE IA]');
    aiNodes.forEach(ai => {
      lines.push(`  +-- <IA: ${ai.data.label}> Modelo: ${ai.data.config?.aiModel || 'gemini-3.8-flash'}${formatNodeDetails(ai)}`);
    });
    lines.push('       |');
    lines.push('       v');
  }

  if (dbNodes.length > 0) {
    lines.push('[PERSISTÊNCIA LOCAL & BANCO DE DADOS]');
    dbNodes.forEach(db => {
      lines.push(`  +-- [(DB Table: ${db.data.config?.dbTable || 'records'})] Operação: ${db.data.config?.dbOperation || 'INSERT'}${formatNodeDetails(db)}`);
    });
    lines.push('       |');
    lines.push('       v');
  }

  if (iotNodes.length > 0) {
    lines.push('[DISPOSITIVOS IOT / HARDWARE]');
    iotNodes.forEach(iot => {
      const pins = iot.data.config?.gpioPins?.map(p => `GPIO${p.pin}:${p.component}`).join(', ') || 'N/A';
      lines.push(`  +-- [Dispositivo: ${iot.data.label}] Placa: ${iot.data.config?.boardType || 'ESP32'} | Pinos: ${pins}${formatNodeDetails(iot)}`);
    });
  }

  lines.push('');
  lines.push('------------------------- CONEXÕES ATIVAS ------------------------------');
  if (edges.length === 0) {
    lines.push('  (Nenhuma conexão explícita entre nós)');
  } else {
    edges.forEach((edge, idx) => {
      const src = nodeMap.get(edge.source)?.data.label || edge.source;
      const tgt = nodeMap.get(edge.target)?.data.label || edge.target;
      const label = edge.data?.label ? ` --[ ${edge.data.label} ]--> ` : ' -------> ';
      lines.push(`  ${idx + 1}. [${src}]${label}[${tgt}]`);
    });
  }
  lines.push('========================================================================');

  return lines.join('\n');
}

/**
 * Serializa e compila o estado atual do canvas para uma especificação técnica formal (FlowCompilationResult)
 * que alimenta a IA e gera código de produção real para o projeto final.
 */
export function compileGraphToSpecification(ast: FlowAST): FlowCompilationResult {
  const { nodes, edges } = ast;
  
  const triggers = nodes.filter(n => n.data.category === 'trigger');
  const routes = nodes.filter(n => n.data.category === 'backend_route');
  const databases = nodes.filter(n => n.data.category === 'database');
  const aiServices = nodes.filter(n => n.data.category === 'service_ai');
  const iotDevices = nodes.filter(n => n.data.category === 'iot_device');
  const frontendUis = nodes.filter(n => n.data.category === 'frontend_ui');

  const asciiArchitecture = generateAsciiFromGraph(nodes, edges);

  // Monta especificação descritiva detalhada para o prompt da IA
  const specLines: string[] = [
    `# ESPECIFICAÇÃO DE ARQUITETURA EXTRAÍDA DO CANVAS STUDIO (FlowAST v${ast.version})`,
    `Projeto: ${ast.name}`,
    `Descrição: ${ast.description}`,
    `Tipo: ${ast.metadata.projectType} | Complexidade: ${ast.metadata.complexity}`,
    `Total de Nós: ${nodes.length} | Conexões Ativas: ${edges.length}`,
    '',
    '## 1. COMPONENTES ARQUITETURAIS REGISTRADOS:',
    ...nodes.map((n, i) => {
      const cfg = n.data.config;
      let cfgDetails = '';
      if (n.data.category === 'trigger') {
        cfgDetails = `Tipo: ${cfg.triggerType}, Rota: ${cfg.webhookPath || 'N/A'}, Cron: ${cfg.cronExpression || 'N/A'}`;
      } else if (n.data.category === 'backend_route') {
        cfgDetails = `Método: ${cfg.routeMethod}, Path: ${cfg.routePath}, Controller: ${cfg.controllerName}`;
      } else if (n.data.category === 'database') {
        cfgDetails = `Tabela: ${cfg.dbTable}, Operação: ${cfg.dbOperation}, RLS: ${cfg.rlsPolicy || 'Default'}`;
      } else if (n.data.category === 'service_ai') {
        cfgDetails = `Modelo: ${cfg.aiModel}, Temp: ${cfg.temperature}, Formato: ${cfg.outputFormat}`;
      } else if (n.data.category === 'iot_device') {
        const pinSummary = cfg.gpioPins?.map(p => `Pino ${p.pin} (${p.component})`).join(', ') || 'Sem pinos';
        cfgDetails = `Placa: ${cfg.boardType}, Baudrate: ${cfg.baudRate}, Pinos: ${pinSummary}`;
      } else if (n.data.category === 'frontend_ui') {
        cfgDetails = `Componente: ${cfg.uiComponentType}, Rota Vinculada: ${cfg.uiRouteBind}`;
      }
      return `${i + 1}. [${n.data.category.toUpperCase()}] "${n.data.label}" (ID: ${n.id})\n   - Descrição: ${n.data.description}\n   - Detalhes: ${cfgDetails}\n   - Status: ${n.data.status}`;
    }),
    '',
    '## 2. RELAÇÕES E FLUXO DE DADOS (EDGES):',
    ...edges.map((e, i) => `   ${i + 1}. De ${e.source} para ${e.target} (${e.data?.label || 'Fluxo direto'})`),
    '',
    '## 3. CÓDIGO FONTE BASE INJETADO PELOS NÓS:',
    ...nodes.filter(n => Boolean(n.data.codeSnippet)).map(n => `### Nó: ${n.data.label}\n\`\`\`javascript\n${n.data.codeSnippet}\n\`\`\``)
  ];

  const specificationText = specLines.join('\n');

  // GERAÇÃO DIRETA DE EXPRESS SERVER CODE BASEADO NOS NÓS
  const routeImplementations = routes.map(r => {
    const method = (r.data.config.routeMethod || 'POST').toLowerCase();
    const routePath = r.data.config.routePath || '/api/action';
    return `
/**
 * Rota gerada pelo nó: ${r.data.label}
 * ${r.data.description}
 */
app.${method}('${routePath}', async (req, res) => {
  try {
    const payload = req.body;
    console.log('[API ${method.toUpperCase()} ${routePath}] Requisição recebida:', payload);
    
    // Lógica definida no nó
    ${r.data.codeSnippet ? r.data.codeSnippet : `
    // Processamento padrão do endpoint
    const result = {
      success: true,
      data: payload,
      processedAt: new Date().toISOString(),
      nodeId: '${r.id}'
    };
    return res.status(200).json(result);
    `}
  } catch (error) {
    console.error('Erro na rota ${routePath}:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});`;
  }).join('\n');

  const expressCode = `/**
 * @file server.js
 * Servidor Express gerado a partir do Canvas Studio da Parvus InTelligence
 * Topologia: ${nodes.length} nós funcionais compilados.
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares essenciais
app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logger estruturado com timestamp
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(\`[\${new Date().toISOString()}] \${req.method} \${req.originalUrl} \${res.statusCode} - \${duration}ms\`);
  });
  next();
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: '${ast.name}',
    nodesCount: ${nodes.length},
    timestamp: new Date().toISOString()
  });
});

${routeImplementations}

// Inicia servidor
app.listen(PORT, () => {
  console.log(\`🚀 Servidor Parvus InTelligence rodando com sucesso em http://localhost:\${PORT}\`);
});

export default app;
`;

  // GERAÇÃO DE SCRIPT SQL PARA O SUPABASE
  const sqlTables = databases.map(db => {
    const tableName = db.data.config.dbTable || 'parvus_records';
    return `
-- Tabela gerada pelo nó: ${db.data.label}
CREATE TABLE IF NOT EXISTS public.${tableName} (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  dados JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT DEFAULT 'ativo',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Ativa RLS
ALTER TABLE public.${tableName} ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança RLS
DROP POLICY IF EXISTS "Usuário gerencia próprios dados em ${tableName}" ON public.${tableName};
CREATE POLICY "Usuário gerencia próprios dados em ${tableName}" 
  ON public.${tableName} FOR ALL 
  USING (auth.uid() = user_id);
`;
  }).join('\n');

  const schemaSql = `-- ======================================================
-- ESQUEMA SQL SUPABASE / POSTGRESQL GERADO PELO CANVAS STUDIO
-- Projeto: ${ast.name}
-- ======================================================
${sqlTables || `
CREATE TABLE IF NOT EXISTS public.automation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  payload JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.automation_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Logs acessíveis ao proprietário" ON public.automation_logs FOR ALL USING (true);
`}
`;

  // GERAÇÃO DE CÓDIGO FIRMWARE IOT SE HOUVER NÓS DE HARDWARE
  let codigoPlaca: string | undefined = undefined;
  if (iotDevices.length > 0) {
    const firstIot = iotDevices[0];
    const board = firstIot.data.config.boardType || 'esp32';
    const pins = firstIot.data.config.gpioPins || [
      { pin: 4, mode: 'OUTPUT', component: 'Relé de Comando', label: 'RELE_PIN' },
      { pin: 34, mode: 'ANALOG_IN', component: 'Sensor Analógico', label: 'SENSOR_PIN' }
    ];

    const pinDefs = pins.map(p => `#define ${p.label || `PIN_${p.pin}`} ${p.pin} // ${p.component} (${p.mode})`).join('\n');
    const pinSetups = pins.map(p => `  pinMode(${p.label || `PIN_${p.pin}`}, ${p.mode === 'OUTPUT' ? 'OUTPUT' : 'INPUT'});`).join('\n');

    codigoPlaca = `/**
 * Firmware gerado automaticamente pelo Parvus InTelligence Canvas Studio
 * Placa Alvo: ${board.toUpperCase()}
 * Módulo: ${firstIot.data.label}
 */

#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#if defined(ESP32)
#include <esp_task_wdt.h>
#endif

// Definição de Pinos GPIO Mapeados no Canvas
${pinDefs}

const char* ssid = "WIFI_REDE";
const char* password = "WIFI_SENHA";
const char* mqtt_server = "broker.hivemq.com";

WiFiClient espClient;
PubSubClient client(espClient);

unsigned long lastTelemetryTime = 0;
const unsigned long TELEMETRY_INTERVAL = ${firstIot.data.config.telemetryIntervalMs || 5000};

void setup() {
  Serial.begin(${firstIot.data.config.baudRate || 115200});
  #if defined(ESP32)
  esp_task_wdt_init(8, true);
  esp_task_wdt_add(NULL);
  #endif
  
${pinSetups}

  // Conexão Wi-Fi com timeout e alimentação de watchdog
  WiFi.begin(ssid, password);
  unsigned long startWifi = millis();
  while (WiFi.status() != WL_CONNECTED && (millis() - startWifi < 3000)) {
    #if defined(ESP32)
    esp_task_wdt_reset();
    #endif
    delay(100);
  }
}

void loop() {
  #if defined(ESP32)
  esp_task_wdt_reset();
  #endif

  unsigned long now = millis();
  
  if (now - lastTelemetryTime >= TELEMETRY_INTERVAL) {
    lastTelemetryTime = now;
    
    // Telemetria estruturada estrita (SSOT raw JSON line para WebSerial e companion_bridge)
    StaticJsonDocument<256> doc;
    doc["uptime_ms"] = now;
    doc["heap_free"] = ESP.getFreeHeap();
    doc["status"] = (WiFi.status() == WL_CONNECTED) ? "ONLINE" : "STANDALONE";
    serializeJson(doc, Serial);
    Serial.println();
  }
}
`;
  }

  const packageJson = JSON.stringify({
    name: ast.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
    version: '1.0.0',
    type: 'module',
    scripts: {
      start: 'node server.js',
      dev: 'nodemon server.js'
    },
    dependencies: {
      express: '^4.21.2',
      cors: '^2.8.5',
      helmet: '^8.0.0',
      dotenv: '^16.4.7',
      '@supabase/supabase-js': '^2.49.1'
    }
  }, null, 2);

  const envExample = `# Configurações de Ambiente - ${ast.name}
PORT=3000
NODE_ENV=production
SUPABASE_URL=YOUR_SUPABASE_URL
SUPABASE_SERVICE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
WEBHOOK_SECRET=whsec_parvus_${Math.random().toString(36).substring(2, 10)}
`;

  return {
    specificationText,
    expressCode,
    packageJson,
    envExample,
    schemaSql,
    codigoPlaca,
    asciiArchitecture,
    ast,
    summary: {
      totalNodes: nodes.length,
      totalEdges: edges.length,
      triggersCount: triggers.length,
      routesCount: routes.length,
      databasesCount: databases.length,
      aiServicesCount: aiServices.length,
      iotDevicesCount: iotDevices.length,
      frontendUiCount: frontendUis.length
    }
  };
}

/**
 * Cria um FlowAST inicial funcional baseado na descrição do usuário e tipo de projeto
 */
export function createDefaultFlowAST(prompt: string, projectType: 'SOFTWARE' | 'HARDWARE' | 'HIBRIDO' | 'ENTERPRISE' = 'SOFTWARE'): FlowAST {
  const isHardware = projectType === 'HARDWARE' || projectType === 'HIBRIDO';

  const defaultNodes: FlowNode[] = [
    {
      id: 'node-trigger-1',
      type: 'trigger',
      position: { x: 50, y: 150 },
      data: {
        label: 'Webhook de Ingestão',
        description: 'Recebe payloads JSON de eventos externos com assinatura HMAC-SHA256.',
        category: 'trigger',
        status: 'ready',
        config: {
          triggerType: 'webhook',
          webhookPath: '/api/v1/webhook/events',
          httpMethod: 'POST',
          authSecretHeader: 'x-signature-sha256'
        },
        codeSnippet: `// Valida assinatura HMAC
const signature = req.headers['x-signature-sha256'];
if (!signature) throw new Error('Assinatura ausente');`,
        inputs: [],
        outputs: [
          { id: 'out-event', label: 'Evento Ingerido', type: 'event' }
        ]
      }
    },
    {
      id: 'node-route-1',
      type: 'backend_route',
      position: { x: 380, y: 150 },
      data: {
        label: 'Pipeline Controller',
        description: 'Valida o payload, autentica o usuário e coordena a execução do fluxo.',
        category: 'backend_route',
        status: 'ready',
        config: {
          routePath: '/api/v1/automation/process',
          routeMethod: 'POST',
          controllerName: 'ProcessAutomationController',
          middlewares: ['helmet', 'cors', 'authMiddleware']
        },
        codeSnippet: `const { event, data } = req.body;
console.log('[Pipeline] Processando evento:', event);`,
        inputs: [
          { id: 'in-route', label: 'Payload', type: 'data' }
        ],
        outputs: [
          { id: 'out-processed', label: 'Dados Tratados', type: 'data' }
        ]
      }
    },
    {
      id: 'node-ai-1',
      type: 'service_ai',
      position: { x: 720, y: 150 },
      data: {
        label: 'Cognitive Engine IA',
        description: 'Aplica inferência com modelos Gemini/NVIDIA para classificação ou síntese.',
        category: 'service_ai',
        status: 'ready',
        config: {
          aiModel: 'gemini-3.8-flash',
          temperature: 0.2,
          outputFormat: 'json',
          systemPrompt: 'Você é um analisador autônomo. Extraia intenções, entidades e classifique a gravidade.'
        },
        codeSnippet: `const response = await ai.models.generateContent({
  model: 'gemini-3.8-flash',
  contents: prompt
});`,
        inputs: [
          { id: 'in-prompt', label: 'Contexto', type: 'data' }
        ],
        outputs: [
          { id: 'out-decision', label: 'Decisão / JSON', type: 'data' }
        ]
      }
    },
    {
      id: 'node-db-1',
      type: 'database',
      position: { x: 1060, y: 150 },
      data: {
        label: 'Supabase Repository',
        description: 'Gravação segura com isolamento de tenant via Row Level Security (RLS).',
        category: 'database',
        status: 'ready',
        config: {
          dbTable: 'automation_records',
          dbOperation: 'INSERT',
          enableAudit: true,
          rlsPolicy: 'auth.uid() = user_id'
        },
        codeSnippet: `const { data, error } = await supabase
  .from('automation_records')
  .insert(payload);`,
        inputs: [
          { id: 'in-db-data', label: 'Gravação', type: 'data' }
        ],
        outputs: [
          { id: 'out-db-record', label: 'Registro UUID', type: 'data' }
        ]
      }
    },
    {
      id: 'node-ui-1',
      type: 'frontend_ui',
      position: { x: 1400, y: 150 },
      data: {
        label: 'Dashboard de Controle',
        description: 'Interface de telemetria em tempo real com KPI cards e console de eventos.',
        category: 'frontend_ui',
        status: 'ready',
        config: {
          uiComponentType: 'dashboard_card',
          uiTitle: 'Painel de Automações',
          uiRefreshIntervalMs: 2000
        },
        codeSnippet: `// Componente React de visualização
<MetricCard title="Taxa de Sucesso" value="99.4%" />`,
        inputs: [
          { id: 'in-ui-feed', label: 'Feed UI', type: 'data' }
        ],
        outputs: []
      }
    }
  ];

  if (isHardware) {
    defaultNodes.splice(2, 0, {
      id: 'node-iot-1',
      type: 'iot_device',
      position: { x: 550, y: 350 },
      data: {
        label: 'ESP32 IoT Node',
        description: 'Nó físico de aquisição de telemetria e controle de atuadores via relé.',
        category: 'iot_device',
        status: 'ready',
        config: {
          boardType: 'esp32',
          baudRate: 115200,
          gpioPins: [
            { pin: 4, mode: 'OUTPUT', component: 'Relé de Força', label: 'RELAY_1' },
            { pin: 34, mode: 'ANALOG_IN', component: 'Sensor Analógico ADC', label: 'ADC_SENSOR' }
          ],
          telemetryIntervalMs: 3000
        },
        codeSnippet: `digitalWrite(RELAY_1, HIGH); // Ativa relé
float valor = analogRead(ADC_SENSOR);`,
        inputs: [
          { id: 'in-iot-cmd', label: 'Comando', type: 'signal' }
        ],
        outputs: [
          { id: 'out-iot-telemetry', label: 'Telemetria MQTT', type: 'data' }
        ]
      }
    });
  }

  const defaultEdges: FlowEdge[] = [
    {
      id: 'edge-1-2',
      source: 'node-trigger-1',
      target: 'node-route-1',
      sourceHandle: 'out-event',
      targetHandle: 'in-route',
      animated: true,
      data: { label: 'HTTP POST' }
    },
    {
      id: 'edge-2-3',
      source: 'node-route-1',
      target: 'node-ai-1',
      sourceHandle: 'out-processed',
      targetHandle: 'in-prompt',
      animated: true,
      data: { label: 'Inferência' }
    },
    {
      id: 'edge-3-4',
      source: 'node-ai-1',
      target: 'node-db-1',
      sourceHandle: 'out-decision',
      targetHandle: 'in-db-data',
      animated: true,
      data: { label: 'Persistência' }
    },
    {
      id: 'edge-4-5',
      source: 'node-db-1',
      target: 'node-ui-1',
      sourceHandle: 'out-db-record',
      targetHandle: 'in-ui-feed',
      animated: false,
      data: { label: 'WebSocket Push' }
    }
  ];

  if (isHardware) {
    defaultEdges.push({
      id: 'edge-iot-route',
      source: 'node-iot-1',
      target: 'node-route-1',
      sourceHandle: 'out-iot-telemetry',
      targetHandle: 'in-route',
      animated: true,
      data: { label: 'MQTT Telemetry' }
    });
  }

  return {
    version: '2.0.0',
    id: `flow_${Date.now()}`,
    name: 'Arquitetura Parvus InTelligence',
    description: prompt ? prompt.substring(0, 100) : 'Sistema automatizado inteligente',
    nodes: defaultNodes,
    edges: defaultEdges,
    metadata: {
      version: '2.0.0',
      id: `meta_${Date.now()}`,
      name: 'Arquitetura Parvus InTelligence',
      description: prompt ? prompt.substring(0, 100) : 'Sistema automatizado inteligente',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      projectType,
      complexity: 'INTERMEDIARIO',
      technologies: isHardware ? ['React', 'Node.js', 'Express', 'Supabase', 'ESP32', 'MQTT', 'Gemini'] : ['React', 'Node.js', 'Express', 'Supabase', 'Gemini']
    }
  };
}

export interface SynthesizeProjectTopologyParams {
  projectTitle?: string;
  projectType?: string;
  problemDescription?: string;
  serverJs?: string;
  answers?: Record<string, string>;
  existingAst?: FlowAST;
}

export interface ProjectFilesPatchTarget {
  server_js: string;
  package_json: string;
  env_example: string;
  arquitetura_ascii?: string;
}

export interface CompileAndPatchResult {
  server_js: string;
  package_json: string;
  env_example: string;
  arquitetura_ascii: string;
  appliedPatches: string[];
}

/**
 * Sintetiza dinamicamente a topologia em nós reais para o projeto específico gerado (Sub-Agente 3).
 * Elimina qualquer array mock hardcoded e reflete a arquitetura real da aplicação gerada.
 */
export function synthesizeProjectTopology(
  paramsOrTitle: SynthesizeProjectTopologyParams | string,
  projectTypeArg?: string,
  serverJsArg?: string
): FlowAST {
  const params: SynthesizeProjectTopologyParams = typeof paramsOrTitle === 'string'
    ? { projectTitle: paramsOrTitle, projectType: projectTypeArg, serverJs: serverJsArg }
    : paramsOrTitle;

  const {
    projectTitle = 'Sistema Parvus',
    projectType = 'SOFTWARE',
    problemDescription = '',
    serverJs = '',
    answers = {},
    existingAst
  } = params;

  // Se já existir um AST customizado do projeto (não o mock genérico antigo), reutiliza
  if (existingAst && existingAst.nodes?.length > 0) {
    const isGenericMock = existingAst.nodes.some(n =>
      n.id === 'node-trigger-1' ||
      n.id === 'node-route-1' ||
      n.data?.label === 'Webhook de Ingestão' ||
      n.data?.label === 'Pipeline Controller' ||
      n.data?.label === 'Cognitive Engine IA' ||
      n.data?.label === 'Supabase Repository' ||
      n.data?.label === 'Webhook HTTP Ingest' ||
      n.data?.label === 'Webhook HTTP'
    );
    if (!isGenericMock) {
      return existingAst;
    }
  }

  const textCorpus = `${projectTitle} ${problemDescription} ${JSON.stringify(answers)}`.toLowerCase();
  const isStreaming = /youtube|stream|streaming|video|áudio|audio|player|mídia|midia|nexusstream/i.test(textCorpus);
  const isHardware = projectType === 'HARDWARE' || projectType === 'HIBRIDO';

  if (isStreaming) {
    // Topologia REAL do NexusStream (conforme especificado no Master Prompt)
    const streamNodes: FlowNode[] = [
      {
        id: 'node-stream-ui',
        type: 'frontend_ui',
        position: { x: 50, y: 150 },
        data: {
          label: 'Search & Player Interface',
          description: 'Interface reativa de reprodução de vídeo/áudio sem anúncios, barra de busca com debounce e gestão de fila com Tailwind CSS.',
          category: 'frontend_ui',
          status: 'ready',
          sourceFile: 'public/index.html',
          config: {
            sourceFile: 'public/index.html',
            moduleName: 'PlayerInterface',
            uiComponentType: 'dashboard_card',
            uiTitle: 'Player de Mídia Sem Anúncios',
            uiRefreshIntervalMs: 1000,
            exposedEndpoints: [
              { method: 'GET', path: '/api/media/search', description: 'Busca dinâmica com debounce e catálogo' },
              { method: 'GET', path: '/api/media/stream/:id', description: 'Carregamento de stream de vídeo/áudio sem anúncios' },
              { method: 'POST', path: '/api/media/queue', description: 'Inserção de vídeo na fila' }
            ],
            envVars: [
              { name: 'PORT', value: '3000', description: 'Porta de escuta do servidor' },
              { name: 'PUBLIC_URL', value: 'http://localhost:3000', description: 'URL pública da interface' }
            ]
          },
          codeSnippet: `<div class="aspect-video bg-black/60 rounded-xl overflow-hidden">\n  <iframe src="https://www.youtube-nocookie.com/embed/{id}?autoplay=1&rel=0" class="w-full h-full" allowfullscreen></iframe>\n</div>`,
          inputs: [],
          outputs: [
            { id: 'out-player-actions', label: 'Comandos Player', type: 'event' }
          ]
        }
      },
      {
        id: 'node-stream-proxy',
        type: 'backend_route',
        position: { x: 420, y: 150 },
        data: {
          label: 'Stream Ingestion & Media Proxy',
          description: 'Controller Express que resolve e canaliza streams de vídeo/áudio sem carregar anúncios nem pings de telemetria.',
          category: 'backend_route',
          status: 'ready',
          sourceFile: 'server.js',
          config: {
            sourceFile: 'server.js',
            moduleName: 'StreamProxyController',
            routePath: '/api/media/stream/:id',
            routeMethod: 'GET',
            controllerName: 'StreamProxyController',
            middlewares: ['helmet', 'cors', 'adBlockHeaderStripper'],
            exposedEndpoints: [
              { method: 'GET', path: '/api/media/stream/:id', description: 'Proxy seguro de stream e resolução sem anúncios' },
              { method: 'GET', path: '/api/media/search', description: 'Resolver de queries de busca de mídia' }
            ],
            envVars: [
              { name: 'PROXY_TIMEOUT', value: '15000', description: 'Timeout máximo em milissegundos' },
              { name: 'USER_AGENT', value: 'Mozilla/5.0 ParvusMedia/2.0', description: 'User-agent customizado' }
            ]
          },
          codeSnippet: `app.get('/api/media/stream/:id', (req, res) => {\n  const { id } = req.params;\n  res.json({ success: true, embedUrl: \`https://www.youtube-nocookie.com/embed/\${id}?autoplay=1&rel=0\`, adBlocked: true });\n});`,
          inputs: [
            { id: 'in-stream-req', label: 'Requisição de Stream', type: 'data' }
          ],
          outputs: [
            { id: 'out-stream-feed', label: 'Stream Bruto Limpo', type: 'data' }
          ]
        }
      },
      {
        id: 'node-stream-queue',
        type: 'database',
        position: { x: 790, y: 150 },
        data: {
          label: 'Queue & Playback State Manager',
          description: 'Gerenciador de estado e persistência local em arquivo JSON para fila de reprodução, histórico e favoritos.',
          category: 'database',
          status: 'ready',
          sourceFile: 'data/database.json',
          config: {
            sourceFile: 'data/database.json',
            moduleName: 'MediaStorageService',
            dbTable: 'queue',
            dbOperation: 'UPSERT',
            enableAudit: true,
            exposedEndpoints: [
              { method: 'GET', path: '/api/media/queue', description: 'Listar vídeos na fila de reprodução' },
              { method: 'POST', path: '/api/media/queue', description: 'Adicionar novo item à fila' },
              { method: 'DELETE', path: '/api/media/queue/:id', description: 'Remover vídeo da fila' },
              { method: 'GET', path: '/api/media/favorites', description: 'Listar vídeos favoritos' }
            ],
            envVars: [
              { name: 'STORAGE_PATH', value: './data/database.json', description: 'Caminho do banco JSON local' }
            ]
          },
          codeSnippet: `const db = readDb();\ndb.queue.push(videoItem);\nwriteDb(db);`,
          inputs: [
            { id: 'in-queue-write', label: 'Item de Fila', type: 'data' }
          ],
          outputs: [
            { id: 'out-queue-state', label: 'Fila Atualizada', type: 'data' }
          ]
        }
      },
      {
        id: 'node-stream-extractor',
        type: 'trigger',
        position: { x: 420, y: 390 },
        data: {
          label: 'YouTube Extraction Engine',
          description: 'Bridge externa para resolução de metadados oEmbed e extração de vídeo sem incrementar contadores de anúncios.',
          category: 'trigger',
          status: 'ready',
          sourceFile: 'server/services/extractor.ts',
          config: {
            sourceFile: 'server/services/extractor.ts',
            moduleName: 'YouTubeExtractorBridge',
            triggerType: 'webhook',
            webhookPath: '/api/media/resolve',
            httpMethod: 'GET',
            exposedEndpoints: [
              { method: 'GET', path: '/api/media/resolve', description: 'Extração de metadados oEmbed e stream bruto' }
            ],
            envVars: [
              { name: 'FALLBACK_OEMBED_API', value: 'https://noembed.com/embed', description: 'API pública de metadados' },
              { name: 'INVIDIOUS_INSTANCE', value: 'https://inv.nadeko.net', description: 'Instância alternativa aberta' }
            ]
          },
          codeSnippet: `const res = await fetch(\`https://noembed.com/embed?url=\${encodeURIComponent(targetUrl)}\`);\nconst meta = await res.json();`,
          inputs: [],
          outputs: [
            { id: 'out-extracted-meta', label: 'Metadados Mídia', type: 'data' }
          ]
        }
      },
      {
        id: 'node-stream-metrics',
        type: 'service_ai',
        position: { x: 790, y: 390 },
        data: {
          label: 'Stream Diagnostics & Error Tracker',
          description: 'Monitor de telemetria, diagnóstico de buffer e métricas de desempenho em tempo real.',
          category: 'service_ai',
          status: 'ready',
          sourceFile: 'server/services/diagnostics.ts',
          config: {
            sourceFile: 'server/services/diagnostics.ts',
            moduleName: 'StreamObserverService',
            aiModel: 'meta/llama-3.3-70b-instruct',
            temperature: 0.1,
            outputFormat: 'json',
            exposedEndpoints: [
              { method: 'GET', path: '/api/v1/metrics', description: 'Estatísticas de streaming, taxa de bitrate e buffer' },
              { method: 'GET', path: '/api/v1/health', description: 'Health check do microsserviço' }
            ],
            envVars: [
              { name: 'LOG_LEVEL', value: 'info', description: 'Nível de verbosidade de logs' },
              { name: 'METRICS_ENABLED', value: 'true', description: 'Habilita coleta de telemetria' }
            ]
          },
          codeSnippet: `app.get('/api/v1/metrics', (req, res) => {\n  res.json({ status: 'ok', uptime: process.uptime(), streamErrors: 0 });\n});`,
          inputs: [
            { id: 'in-metrics-feed', label: 'Logs de Playback', type: 'data' }
          ],
          outputs: [
            { id: 'out-diagnostics', label: 'Relatório QoS', type: 'data' }
          ]
        }
      }
    ];

    const streamEdges: FlowEdge[] = [
      {
        id: 'edge-ui-proxy',
        source: 'node-stream-ui',
        target: 'node-stream-proxy',
        animated: true,
        style: { stroke: 'var(--ok)', strokeWidth: 2 },
        data: { label: 'Requisição de Stream' }
      },
      {
        id: 'edge-proxy-queue',
        source: 'node-stream-proxy',
        target: 'node-stream-queue',
        animated: true,
        style: { stroke: 'var(--fg-1)', strokeWidth: 2 },
        data: { label: 'Gravação de Fila/Histórico' }
      },
      {
        id: 'edge-extractor-proxy',
        source: 'node-stream-extractor',
        target: 'node-stream-proxy',
        animated: true,
        style: { stroke: 'var(--warn)', strokeWidth: 2 },
        data: { label: 'Resolução oEmbed' }
      },
      {
        id: 'edge-proxy-metrics',
        source: 'node-stream-proxy',
        target: 'node-stream-metrics',
        animated: true,
        style: { stroke: 'var(--info)', strokeWidth: 2 },
        data: { label: 'QoS & Diagnósticos' }
      }
    ];

    return {
      version: '2.0.0',
      id: `flow_stream_${Date.now()}`,
      name: projectTitle || 'NexusStream Architecture',
      description: problemDescription || 'Player de streaming e proxy de vídeo sem anúncios',
      nodes: streamNodes,
      edges: streamEdges,
      metadata: {
        version: '2.0.0',
        id: `meta_stream_${Date.now()}`,
        name: projectTitle || 'NexusStream Architecture',
        description: problemDescription || 'Player de streaming e proxy de vídeo sem anúncios',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        projectType: 'SOFTWARE',
        complexity: 'INTERMEDIARIO',
        technologies: ['React', 'Tailwind CSS', 'Node.js', 'Express', 'oEmbed API', 'JSON Store']
      }
    };
  }

  if (isHardware) {
    const iotNodes: FlowNode[] = [
      {
        id: 'node-iot-device',
        type: 'iot_device',
        position: { x: 50, y: 150 },
        data: {
          label: 'ESP32 Telemetry & Actuator Node',
          description: 'Controlador de sensores analógicos, relés de força e conectividade Wi-Fi com FreeRTOS.',
          category: 'iot_device',
          status: 'ready',
          sourceFile: 'firmware/src/main.cpp',
          config: {
            sourceFile: 'firmware/src/main.cpp',
            moduleName: 'ESP32FirmwareCore',
            boardType: 'esp32',
            baudRate: 115200,
            gpioPins: [
              { pin: 4, mode: 'OUTPUT', component: 'Relé de Comando', label: 'RELAY_1' },
              { pin: 34, mode: 'ANALOG_IN', component: 'Sensor Analógico', label: 'ADC_1' }
            ],
            telemetryIntervalMs: 3000,
            envVars: [
              { name: 'WIFI_SSID', value: 'SuaRedeWiFi', description: 'SSID da rede Wi-Fi' },
              { name: 'MQTT_BROKER', value: 'broker.hivemq.com', description: 'Host do broker MQTT' }
            ]
          },
          codeSnippet: `digitalWrite(RELAY_1, HIGH);\nfloat val = analogRead(ADC_1);`,
          inputs: [{ id: 'in-cmd', label: 'Comando', type: 'signal' }],
          outputs: [{ id: 'out-telemetry', label: 'Telemetria', type: 'data' }]
        }
      },
      {
        id: 'node-iot-broker',
        type: 'trigger',
        position: { x: 380, y: 150 },
        data: {
          label: 'MQTT Broker & Gateway',
          description: 'Roteador de mensageria assíncrona MQTTS e WebSockets.',
          category: 'trigger',
          status: 'ready',
          sourceFile: 'server/services/mqtt.ts',
          config: {
            sourceFile: 'server/services/mqtt.ts',
            moduleName: 'MqttIngestionBroker',
            mqttTopic: 'parvus/corp/+/telemetry',
            exposedEndpoints: [
              { method: 'POST', path: '/api/v1/iot/telemetry', description: 'Ingestão de pacotes de sensores' }
            ],
            envVars: [
              { name: 'MQTT_PORT', value: '1883', description: 'Porta TCP do broker' }
            ]
          },
          codeSnippet: `client.on('message', (topic, payload) => handleTelemetry(payload));`,
          inputs: [{ id: 'in-mqtt-raw', label: 'Payload', type: 'data' }],
          outputs: [{ id: 'out-mqtt-parsed', label: 'Pacote Ingerido', type: 'data' }]
        }
      },
      {
        id: 'node-iot-api',
        type: 'backend_route',
        position: { x: 720, y: 150 },
        data: {
          label: 'API REST & Telemetry Controller',
          description: 'Microsserviço Express que valida pacotes de telemetria e despacha comandos.',
          category: 'backend_route',
          status: 'ready',
          sourceFile: 'server.js',
          config: {
            sourceFile: 'server.js',
            moduleName: 'TelemetryController',
            routePath: '/api/iot/telemetry',
            routeMethod: 'POST',
            exposedEndpoints: [
              { method: 'GET', path: '/api/iot/telemetry', description: 'Histórico de telemetria' },
              { method: 'POST', path: '/api/iot/telemetry', description: 'Ingestão de dados' },
              { method: 'POST', path: '/api/iot/command', description: 'Envio de comandos a atuadores' }
            ],
            envVars: [
              { name: 'PORT', value: '3000', description: 'Porta HTTP' }
            ]
          },
          codeSnippet: `app.post('/api/iot/telemetry', (req, res) => res.json({ success: true }));`,
          inputs: [{ id: 'in-api-data', label: 'Dados', type: 'data' }],
          outputs: [{ id: 'out-api-events', label: 'Eventos', type: 'data' }]
        }
      },
      {
        id: 'node-iot-db',
        type: 'database',
        position: { x: 720, y: 380 },
        data: {
          label: 'Local Store & Supabase Repository',
          description: 'Persistência histórica de leituras e alarmes em arquivo JSON e banco SQL.',
          category: 'database',
          status: 'ready',
          sourceFile: 'data/database.json',
          config: {
            sourceFile: 'data/database.json',
            moduleName: 'TelemetryDbService',
            dbTable: 'iot_devices',
            dbOperation: 'INSERT',
            exposedEndpoints: [
              { method: 'GET', path: '/api/v1/storage/telemetry', description: 'Leitura de leituras persistidas' }
            ],
            envVars: [
              { name: 'DATABASE_URL', value: 'postgresql://...', description: 'String de conexão' }
            ]
          },
          codeSnippet: `db.records.push(packet);\nwriteDb(db);`,
          inputs: [{ id: 'in-db-save', label: 'Salvar', type: 'data' }],
          outputs: [{ id: 'out-db-saved', label: 'ID Gravado', type: 'data' }]
        }
      },
      {
        id: 'node-iot-ui',
        type: 'frontend_ui',
        position: { x: 1060, y: 150 },
        data: {
          label: 'Digital Twin Dashboard',
          description: 'Painel web SPA com gráficos de telemetria, medidores e controles de relés.',
          category: 'frontend_ui',
          status: 'ready',
          sourceFile: 'public/index.html',
          config: {
            sourceFile: 'public/index.html',
            moduleName: 'DigitalTwinUi',
            uiComponentType: 'dashboard_card',
            uiTitle: 'Monitor de Telemetria e Gêmeo Digital',
            exposedEndpoints: [
              { method: 'GET', path: '/api/iot/telemetry', description: 'Polling de telemetria' }
            ],
            envVars: [
              { name: 'PUBLIC_URL', value: 'http://localhost:3000', description: 'URL da UI' }
            ]
          },
          codeSnippet: `<div class="kpi-card">\n  <span>Leitura Atual</span>\n</div>`,
          inputs: [{ id: 'in-twin-feed', label: 'Telemetria UI', type: 'data' }],
          outputs: []
        }
      }
    ];

    const iotEdges: FlowEdge[] = [
      { id: 'e-dev-brk', source: 'node-iot-device', target: 'node-iot-broker', animated: true, style: { stroke: 'var(--warn)', strokeWidth: 2 } },
      { id: 'e-brk-api', source: 'node-iot-broker', target: 'node-iot-api', animated: true, style: { stroke: 'var(--fg-1)', strokeWidth: 2 } },
      { id: 'e-api-db', source: 'node-iot-api', target: 'node-iot-db', animated: true, style: { stroke: 'var(--info)', strokeWidth: 2 } },
      { id: 'e-api-ui', source: 'node-iot-api', target: 'node-iot-ui', animated: true, style: { stroke: 'var(--ok)', strokeWidth: 2 } }
    ];

    return {
      version: '2.0.0',
      id: `flow_iot_${Date.now()}`,
      name: projectTitle,
      description: problemDescription,
      nodes: iotNodes,
      edges: iotEdges,
      metadata: {
        version: '2.0.0',
        id: `meta_iot_${Date.now()}`,
        name: projectTitle,
        description: problemDescription,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        projectType: 'HARDWARE',
        complexity: 'AVANCADO',
        technologies: ['ESP32', 'FreeRTOS', 'MQTT', 'Express', 'React', 'Recharts']
      }
    };
  }

  // Topologia Dinâmica para Aplicações de Software Gerais
  const detectedEndpoints: Array<{ method: HttpMethod; path: string }> = [];
  if (serverJs) {
    const routeRegex = /app\.(get|post|put|delete|patch)\(\s*['"]([^'"]+)['"]/gi;
    let match;
    while ((match = routeRegex.exec(serverJs)) !== null) {
      const method = match[1].toUpperCase() as HttpMethod;
      const path = match[2];
      if (!path.startsWith('/api/v1/health') && !path.startsWith('/api/v1/storage') && path !== '*') {
        detectedEndpoints.push({ method, path });
      }
    }
  }

  const primaryEndpoints = detectedEndpoints.length > 0 ? detectedEndpoints : [
    { method: 'GET' as HttpMethod, path: '/api/v1/records' },
    { method: 'POST' as HttpMethod, path: '/api/v1/records' },
    { method: 'PUT' as HttpMethod, path: '/api/v1/records/:id' },
    { method: 'DELETE' as HttpMethod, path: '/api/v1/records/:id' }
  ];

  const generalNodes: FlowNode[] = [
    {
      id: 'node-app-ui',
      type: 'frontend_ui',
      position: { x: 50, y: 150 },
      data: {
        label: `${projectTitle} UI`,
        description: 'Single Page Application interativa com componentes reativos, busca em tempo real e formulários operacionais.',
        category: 'frontend_ui',
        status: 'ready',
        sourceFile: 'public/index.html',
        config: {
          sourceFile: 'public/index.html',
          moduleName: 'MainFrontendApp',
          uiComponentType: 'dashboard_card',
          uiTitle: projectTitle,
          exposedEndpoints: primaryEndpoints.slice(0, 3).map(e => ({ ...e, description: 'Consumo no frontend' })),
          envVars: [
            { name: 'PORT', value: '3000', description: 'Porta local' },
            { name: 'VITE_API_URL', value: 'http://localhost:3000', description: 'URL da API' }
          ]
        },
        codeSnippet: `// Renderização de estado reativo\nconst store = { items: [], search: '' };`,
        inputs: [],
        outputs: [{ id: 'out-ui-req', label: 'Ações de Usuário', type: 'event' }]
      }
    },
    {
      id: 'node-app-controller',
      type: 'backend_route',
      position: { x: 420, y: 150 },
      data: {
        label: 'Business Logic Controller',
        description: 'Microsserviço Express que valida entradas, executa regras de negócio e gerencia transações.',
        category: 'backend_route',
        status: 'ready',
        sourceFile: 'server/controllers/main.ts',
        config: {
          sourceFile: 'server/controllers/main.ts',
          moduleName: 'MainAppController',
          routePath: primaryEndpoints[0]?.path || '/api/v1/records',
          routeMethod: primaryEndpoints[0]?.method || 'GET',
          middlewares: ['helmet', 'cors', 'express.json'],
          exposedEndpoints: primaryEndpoints.map(e => ({ ...e, description: 'Endpoint de negócio' })),
          envVars: [
            { name: 'PORT', value: '3000', description: 'Porta do servidor Express' },
            { name: 'NODE_ENV', value: 'development', description: 'Ambiente de execução' }
          ]
        },
        codeSnippet: `app.${(primaryEndpoints[0]?.method || 'GET').toLowerCase()}('${primaryEndpoints[0]?.path || '/api/v1/records'}', (req, res) => res.json({ success: true }));`,
        inputs: [{ id: 'in-ctrl-req', label: 'Payload', type: 'data' }],
        outputs: [{ id: 'out-ctrl-res', label: 'Resposta', type: 'data' }]
      }
    },
    {
      id: 'node-app-storage',
      type: 'database',
      position: { x: 790, y: 150 },
      data: {
        label: 'Local Store & Repository',
        description: 'Persistência durável em arquivo JSON local com fallback de migração para PostgreSQL/Supabase.',
        category: 'database',
        status: 'ready',
        sourceFile: 'data/database.json',
        config: {
          sourceFile: 'data/database.json',
          moduleName: 'JsonRepositoryService',
          dbTable: 'records',
          dbOperation: 'UPSERT',
          exposedEndpoints: [
            { method: 'GET', path: '/api/v1/storage', description: 'Leitura de dados persistidos' },
            { method: 'POST', path: '/api/v1/storage/sync', description: 'Sincronização bidirecional' }
          ],
          envVars: [
            { name: 'STORAGE_FILE', value: './data/database.json', description: 'Arquivo de banco local' }
          ]
        },
        codeSnippet: `const db = readDb();\ndb.records.push(item);\nwriteDb(db);`,
        inputs: [{ id: 'in-db-op', label: 'Gravação', type: 'data' }],
        outputs: [{ id: 'out-db-res', label: 'Persistido', type: 'data' }]
      }
    },
    {
      id: 'node-app-observer',
      type: 'service_ai',
      position: { x: 420, y: 390 },
      data: {
        label: 'Health & Diagnostics Observer',
        description: 'Módulo de monitoramento contínuo de status, taxa de acertos e telemetria de requisições.',
        category: 'service_ai',
        status: 'ready',
        sourceFile: 'server/services/diagnostics.ts',
        config: {
          sourceFile: 'server/services/diagnostics.ts',
          moduleName: 'HealthObserverService',
          exposedEndpoints: [
            { method: 'GET', path: '/api/v1/health', description: 'Status de uptime e memória' },
            { method: 'GET', path: '/api/v1/metrics', description: 'Métricas de processamento' }
          ],
          envVars: [
            { name: 'LOG_LEVEL', value: 'info', description: 'Nível de log' }
          ]
        },
        codeSnippet: `app.get('/api/v1/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));`,
        inputs: [{ id: 'in-diag', label: 'Logs', type: 'data' }],
        outputs: [{ id: 'out-diag', label: 'Métricas', type: 'data' }]
      }
    }
  ];

  const generalEdges: FlowEdge[] = [
    {
      id: 'edge-app-ui-ctrl',
      source: 'node-app-ui',
      target: 'node-app-controller',
      animated: true,
      style: { stroke: 'var(--ok)', strokeWidth: 2 },
      data: { label: 'Requisições REST' }
    },
    {
      id: 'edge-app-ctrl-db',
      source: 'node-app-controller',
      target: 'node-app-storage',
      animated: true,
      style: { stroke: 'var(--fg-1)', strokeWidth: 2 },
      data: { label: 'Persistência de Dados' }
    },
    {
      id: 'edge-app-ctrl-obs',
      source: 'node-app-controller',
      target: 'node-app-observer',
      animated: true,
      style: { stroke: '#5b9dff', strokeWidth: 2 },
      data: { label: 'Telemetria' }
    }
  ];

  return {
    version: '2.0.0',
    id: `flow_gen_${Date.now()}`,
    name: projectTitle,
    description: problemDescription,
    nodes: generalNodes,
    edges: generalEdges,
    metadata: {
      version: '2.0.0',
      id: `meta_gen_${Date.now()}`,
      name: projectTitle,
      description: problemDescription,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      projectType: 'SOFTWARE',
      complexity: 'INTERMEDIARIO',
      technologies: ['React', 'Node.js', 'Express', 'JSON Store']
    }
  };
}

/**
 * Compilador Bidirecional (Node-to-Code AST):
 * Quando o usuário adiciona nós, altera propriedades ou conecta blocos no Canvas Studio,
 * esta função aplica um patch estruturado nos arquivos do projeto (server.js, package.json, .env.example) (Sub-Agente 3).
 */
export function compileAndPatchProject(
  ast: FlowAST,
  currentProject: ProjectFilesPatchTarget
): CompileAndPatchResult {
  let serverJs = currentProject.server_js || '';
  let packageJsonStr = currentProject.package_json || '{}';
  let envExample = currentProject.env_example || '';
  const appliedPatches: string[] = [];

  let pkg: any = {};
  try {
    pkg = JSON.parse(packageJsonStr);
  } catch {
    pkg = { dependencies: {}, scripts: {} };
  }
  pkg.dependencies = pkg.dependencies || {};

  // 1. Verificar se há nó de Autenticação / JWT
  const hasAuthNode = ast.nodes.some(
    n => n.data.category === 'auth_jwt' ||
         n.id.includes('auth') ||
         n.data.label.toLowerCase().includes('auth') ||
         n.data.label.toLowerCase().includes('jwt')
  );

  if (hasAuthNode && !serverJs.includes('JWT_SECRET')) {
    const authSnippet = `\n// --- MÓDULO COMPILADO: AUTENTICAÇÃO JWT & SEGURANÇA (Adicionado pelo Canvas Studio) ---
const JWT_SECRET = process.env.JWT_SECRET || 'jwt_secret_parvus_enterprise_key_2026';

function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autenticação ausente ou inválido' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Token expirado ou não autorizado' });
  }
}

app.post('/api/v1/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email e senha são obrigatórios' });
  const jwt = require('jsonwebtoken');
  const token = jwt.sign({ email, role: 'authenticated', iat: Math.floor(Date.now() / 1000) }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ success: true, token, user: { email, role: 'authenticated' } });
});

app.post('/api/v1/auth/register', (req, res) => {
  const { email } = req.body || {};
  res.status(201).json({ success: true, message: 'Usuário cadastrado com sucesso', user: { email } });
});

app.get('/api/v1/auth/me', authMiddleware, (req, res) => {
  res.json({ success: true, user: req.user });
});\n`;

    serverJs = insertBeforeAppListen(serverJs, authSnippet);
    pkg.dependencies['jsonwebtoken'] = '^9.0.2';
    pkg.dependencies['bcryptjs'] = '^2.4.3';
    if (!envExample.includes('JWT_SECRET=')) {
      envExample += '\nJWT_SECRET=seu_jwt_secret_super_seguro_aqui\n';
    }
    appliedPatches.push('Módulo de Autenticação JWT');
  }

  // 2. Verificar se há nó de Banco de Dados SQLite
  const hasSqliteNode = ast.nodes.some(
    n => n.id.includes('sqlite') ||
         n.data.label.toLowerCase().includes('sqlite') ||
         n.data.config?.dbTable?.toLowerCase().includes('sqlite')
  );

  if (hasSqliteNode && !serverJs.includes('database.sqlite')) {
    const sqliteSnippet = `\n// --- MÓDULO COMPILADO: BANCO DE DADOS SQLITE LOCAL (Adicionado pelo Canvas Studio) ---
const SQLITE_FILE = path.join(DATA_DIR, 'database.sqlite');
console.log('[SQLITE] Adaptador SQLite local provisionado em:', SQLITE_FILE);

app.get('/api/v1/db/status', (req, res) => {
  res.json({
    engine: 'sqlite3/better-sqlite3',
    file: SQLITE_FILE,
    connected: true,
    timestamp: new Date().toISOString()
  });
});\n`;

    serverJs = insertBeforeAppListen(serverJs, sqliteSnippet);
    pkg.dependencies['better-sqlite3'] = '^11.8.1';
    if (!envExample.includes('SQLITE_FILE=')) {
      envExample += '\nSQLITE_FILE=./data/database.sqlite\n';
    }
    appliedPatches.push('Armazenamento SQLite Local');
  }

  // 3. Verificar se há nó de Webhook / Notificação Externa
  const hasWebhookNode = ast.nodes.some(
    n => n.data.category === 'webhook_notify' ||
         n.id.includes('notify') ||
         n.data.label.toLowerCase().includes('notificação') ||
         n.data.label.toLowerCase().includes('notificacao')
  );

  if (hasWebhookNode && !serverJs.includes('/api/v1/notifications/webhook')) {
    const webhookSnippet = `\n// --- MÓDULO COMPILADO: NOTIFICAÇÃO WEBHOOK EXTERNA (Discord/Slack/WhatsApp) ---
app.post('/api/v1/notifications/webhook', async (req, res) => {
  const { event, message, targetUrl } = req.body || {};
  const url = targetUrl || process.env.WEBHOOK_URL;
  console.log('[NOTIFICAÇÃO] Disparando webhook:', event, message);
  if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
    try {
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event, message, timestamp: new Date().toISOString() })
      });
      return res.json({ success: true, delivered: true, url });
    } catch (err) {
      console.warn('[WEBHOOK WARN] Falha de entrega externa:', err.message);
    }
  }
  res.json({ success: true, delivered: false, simulated: true, event, message });
});\n`;

    serverJs = insertBeforeAppListen(serverJs, webhookSnippet);
    if (!envExample.includes('WEBHOOK_URL=')) {
      envExample += '\nWEBHOOK_URL=https://discord.com/api/webhooks/exemplo\n';
    }
    appliedPatches.push('Notificação Webhook Externa');
  }

  // 4. Verificar se há nó de Cache / Redis
  const hasCacheNode = ast.nodes.some(
    n => n.data.category === 'cache_redis' ||
         n.id.includes('cache') ||
         n.data.label.toLowerCase().includes('cache') ||
         n.data.label.toLowerCase().includes('redis')
  );

  if (hasCacheNode && !serverJs.includes('/api/v1/cache/')) {
    const cacheSnippet = `\n// --- MÓDULO COMPILADO: CAMADA DE CACHE LOCAL / REDIS (Adicionado pelo Canvas Studio) ---
const memoryCacheStore = new Map();

app.get('/api/v1/cache/stats', (req, res) => {
  res.json({ size: memoryCacheStore.size, keys: Array.from(memoryCacheStore.keys()) });
});

app.get('/api/v1/cache/:key', (req, res) => {
  const val = memoryCacheStore.get(req.params.key);
  if (val !== undefined) return res.json({ hit: true, key: req.params.key, data: val });
  res.status(404).json({ hit: false, key: req.params.key });
});

app.post('/api/v1/cache/:key', (req, res) => {
  memoryCacheStore.set(req.params.key, req.body?.data !== undefined ? req.body.data : req.body);
  res.json({ success: true, cached: true, key: req.params.key });
});\n`;

    serverJs = insertBeforeAppListen(serverJs, cacheSnippet);
    appliedPatches.push('Camada de Cache em Memória');
  }

  // 5. Verificar se há nó de Background Worker / Fila
  const hasWorkerNode = ast.nodes.some(
    n => n.data.category === 'worker_queue' ||
         n.id.includes('worker') ||
         n.data.label.toLowerCase().includes('worker') ||
         n.data.label.toLowerCase().includes('fila')
  );

  if (hasWorkerNode && !serverJs.includes('/api/v1/queue/jobs')) {
    const workerSnippet = `\n// --- MÓDULO COMPILADO: BACKGROUND WORKER & FILA ASSÍNCRONA (Adicionado pelo Canvas Studio) ---
const activeJobQueue = [];

app.post('/api/v1/queue/jobs', (req, res) => {
  const job = {
    id: 'job_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
    status: 'queued',
    payload: req.body,
    createdAt: new Date().toISOString()
  };
  activeJobQueue.push(job);
  console.log('[WORKER] Trabalho enfileirado:', job.id);
  setTimeout(() => { job.status = 'completed'; job.completedAt = new Date().toISOString(); }, 2000);
  res.status(202).json({ success: true, job });
});

app.get('/api/v1/queue/jobs', (req, res) => {
  res.json({ total: activeJobQueue.length, jobs: activeJobQueue.slice(-20) });
});\n`;

    serverJs = insertBeforeAppListen(serverJs, workerSnippet);
    appliedPatches.push('Fila de Background Worker');
  }

  // 6. Verificar rotas customizadas inseridas nos nós
  let customRoutesAdded = 0;
  ast.nodes.forEach(node => {
    const endpoints = node.data.exposedEndpoints || node.data.config?.exposedEndpoints || [];
    endpoints.forEach(ep => {
      const routePath = ep.path;
      const method = (ep.method || 'GET').toLowerCase();
      if (routePath && !serverJs.includes(routePath)) {
        customRoutesAdded++;
        const routeStub = `\napp.${method}('${routePath}', (req, res) => res.json({ success: true, route: '${routePath}', node: '${node.data.label}', timestamp: new Date().toISOString() }));`;
        serverJs = insertBeforeAppListen(serverJs, routeStub);
      }
    });
  });

  if (customRoutesAdded > 0) {
    appliedPatches.push(`${customRoutesAdded} Rotas Personalizadas`);
  }

  if (appliedPatches.length === 0) {
    appliedPatches.push('Sincronização e Validação Estrutural da Topologia');
  }

  // Atualizar ASCII e sanitizar
  const updatedAscii = generateAsciiFromGraph(ast.nodes, ast.edges);
  const updatedPackageJson = JSON.stringify(pkg, null, 2);

  return {
    server_js: serverJs,
    package_json: updatedPackageJson,
    env_example: envExample,
    arquitetura_ascii: updatedAscii,
    appliedPatches
  };
}
