/**
 * @file verify_fullstack_and_topology.ts
 * Teste de Verificação Automatizado e E2E para o Sprint Full-Stack Real,
 * Auto-Runner e Topologia Dinâmica Bidirecional do Parvus InTelligence.
 */

import { generate1ClickLaunchers, generateRobustDefaultServer, initialDatabaseJson } from '../src/lib/serverSanitizer';
import { synthesizeProjectTopology, compileAndPatchProject, generateAsciiFromGraph, autoLayoutGraph } from '../src/lib/flow/compiler';
import { exportCompleteProjectZip } from '../src/lib/projectExporter';
import { FlowAST } from '../src/lib/flow/types';

function runAssertions() {
  console.log('================================================================');
  console.log('🧪 INICIANDO BATERIA DE TESTES: PARVUS INTELLIGENCE MASTER SPRINT');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    if (condition) {
      console.log(`✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${testName}`);
      if (detail) console.error(`   Detalhe: ${detail}`);
      failed++;
    }
  }

  // TESTE 1: Auto-Runner Defensivo (start.bat / start.sh)
  console.log('--- TESTE 1: AUTO-RUNNERS DEFENSIVOS ---');
  const launchers = generate1ClickLaunchers('NexusStream Player');
  assert(Boolean(launchers.startBat), 'Gera start.bat');
  assert(Boolean(launchers.startSh), 'Gera start.sh');
  assert(launchers.startBat.includes('@echo off'), 'start.bat contém @echo off');
  assert(launchers.startBat.includes('chcp 65001 >nul'), 'start.bat define UTF-8 chcp 65001');
  assert(launchers.startBat.includes('node -v'), 'start.bat verifica instalação do Node.js');
  assert(launchers.startBat.includes('if not exist "node_modules"'), 'start.bat auto-instala dependências');
  assert(launchers.startBat.includes('start "" "http://localhost:3000"'), 'start.bat abre navegador na porta 3000');
  assert(launchers.startBat.includes('node server.js'), 'start.bat executa o servidor');
  assert(launchers.startBat.includes('call npm run dev'), 'start.bat suporta call npm run dev');
  assert(launchers.startBat.includes('pause'), 'start.bat inclui pause defensivo no final');
  assert(launchers.startSh.includes('#!/usr/bin/env bash'), 'start.sh possui shebang bash');
  assert(launchers.startSh.includes('trap'), 'start.sh possui trap de saída defensivo');
  assert(!launchers.startSh.includes('set -e'), 'start.sh não usa set -e para evitar fechamento prematuro');
  assert(launchers.startSh.includes('read -p'), 'start.sh possui pausa defensiva no encerramento');

  // TESTE 2: Backend Streaming e Mídia Real (Anti-Cenográfico)
  console.log('\n--- TESTE 2: SERVIDOR ROBUSTO & ROTAS REAIS ---');
  const serverJs = generateRobustDefaultServer('NexusStream');
  assert(serverJs.includes('/api/media/search'), 'Servidor implementa /api/media/search');
  assert(serverJs.includes('/api/media/stream/:id'), 'Servidor implementa /api/media/stream/:id');
  assert(serverJs.includes('/api/media/resolve'), 'Servidor implementa /api/media/resolve');
  assert(serverJs.includes('/api/media/queue'), 'Servidor implementa /api/media/queue');
  assert(serverJs.includes('/api/media/favorites'), 'Servidor implementa /api/media/favorites');
  assert(serverJs.includes('/api/media/history'), 'Servidor implementa /api/media/history');
  assert(serverJs.includes('/api/v1/metrics'), 'Servidor implementa /api/v1/metrics');
  assert(serverJs.includes('MEDIA_CATALOG'), 'Servidor possui catálogo pré-carregado');
  assert(serverJs.includes('database.json'), 'Servidor possui persistência em database.json');
  assert(serverJs.includes('EADDRINUSE'), 'Servidor trata erro de porta ocupada (EADDRINUSE)');

  const initialDb = initialDatabaseJson('NexusStream');
  assert(Array.isArray(initialDb.queue) && initialDb.queue.length > 0, 'Database inicial contém fila de reprodução');
  assert(Array.isArray(initialDb.favorites), 'Database inicial contém array de favoritos');
  assert(Array.isArray(initialDb.history), 'Database inicial contém array de histórico');

  // TESTE 3: Topologia Dinâmica do Projeto NexusStream
  console.log('\n--- TESTE 3: SINTETIZADOR DE TOPOLOGIA DINÂMICA (NexusStream) ---');
  const streamAst = synthesizeProjectTopology(
    'NexusStream - Player Sem Anúncios',
    'SOFTWARE'
  );
  assert(streamAst.nodes.length === 5, 'NexusStream sintetiza exatamente os 5 nós arquiteturais reais');
  assert(streamAst.nodes.some(n => n.id === 'node-stream-ui' && n.data.sourceFile === 'public/index.html'), 'Nó 1: Search & Player Interface vinculado a public/index.html');
  assert(streamAst.nodes.some(n => n.id === 'node-stream-proxy' && n.data.sourceFile === 'server.js'), 'Nó 2: Stream Ingestion & Media Proxy vinculado a server.js');
  assert(streamAst.nodes.some(n => n.id === 'node-stream-queue' && n.data.sourceFile === 'data/database.json'), 'Nó 3: Queue & Playback State Manager vinculado a data/database.json');
  assert(streamAst.nodes.some(n => n.id === 'node-stream-extractor' && n.data.sourceFile === 'server/services/extractor.ts'), 'Nó 4: YouTube Extraction Engine vinculado a extractor.ts');
  assert(streamAst.nodes.some(n => n.id === 'node-stream-metrics' && n.data.sourceFile === 'server/services/diagnostics.ts'), 'Nó 5: Stream Diagnostics & Error Tracker vinculado a diagnostics.ts');
  assert(streamAst.edges.length >= 4, 'Topologia possui conexões direcionadas entre os nós');

  // Teste de detecção de mock genérico antigo
  const oldGenericAst: FlowAST = {
    version: '1.0.0',
    id: 'mock-old-ast',
    name: 'Old Mock',
    description: 'Generic Template Mock',
    nodes: [
      { id: 'node-trigger-1', type: 'trigger', position: { x: 0, y: 0 }, data: { label: 'Webhook HTTP', category: 'trigger', description: 'desc', sourceFile: 'server.js', status: 'ready', inputs: [], outputs: [] } },
      { id: 'node-route-1', type: 'backend_route', position: { x: 0, y: 0 }, data: { label: 'Pipeline Controller', category: 'backend_route', description: 'desc', sourceFile: 'server.js', status: 'ready', inputs: [], outputs: [] } },
      { id: 'node-ai-1', type: 'service_ai', position: { x: 0, y: 0 }, data: { label: 'Cognitive Engine IA', category: 'service_ai', description: 'desc', sourceFile: 'server.js', status: 'ready', inputs: [], outputs: [] } },
      { id: 'node-db-1', type: 'database', position: { x: 0, y: 0 }, data: { label: 'Supabase Repository', category: 'database', description: 'desc', sourceFile: 'server.js', status: 'ready', inputs: [], outputs: [] } }
    ],
    edges: [],
    metadata: {
      version: '1.0.0',
      id: 'mock-old-ast',
      name: 'Old Mock',
      description: 'Generic Template Mock',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      projectType: 'SOFTWARE',
      complexity: 'INTERMEDIARIO',
      technologies: ['Node.js']
    }
  };
  const replacedAst = synthesizeProjectTopology({
    projectTitle: 'NexusStream Media Hub',
    projectType: 'SOFTWARE',
    existingAst: oldGenericAst
  });
  assert(replacedAst.nodes.length === 5, 'Sintetizador detecta mock genérico e substitui por topologia real do NexusStream');

  // TESTE 4: Compilador Bidirecional (Node-to-Code AST)
  console.log('\n--- TESTE 4: COMPILADOR BIDIRECIONAL (PATCHES DE CÓDIGO) ---');
  const customAst: FlowAST = {
    ...streamAst,
    nodes: [
      ...streamAst.nodes,
      {
        id: 'block-auth-jwt',
        type: 'auth_jwt',
        position: { x: 420, y: 550 },
        data: {
          label: 'Auth JWT Controller',
          category: 'auth_jwt',
          description: 'Autenticação e RBAC',
          sourceFile: 'server.js',
          status: 'ready',
          inputs: [],
          outputs: [],
          exposedEndpoints: [{ method: 'POST', path: '/api/v1/auth/login' }]
        }
      },
      {
        id: 'block-cache-redis',
        type: 'cache_redis',
        position: { x: 790, y: 550 },
        data: {
          label: 'Cache Redis & In-Memory',
          category: 'cache_redis',
          description: 'Cache chave-valor',
          sourceFile: 'server.js',
          status: 'ready',
          inputs: [],
          outputs: []
        }
      },
      {
        id: 'block-worker-queue',
        type: 'worker_queue',
        position: { x: 1100, y: 550 },
        data: {
          label: 'Background Job Worker',
          category: 'worker_queue',
          description: 'Fila de processamento assíncrono',
          sourceFile: 'server.js',
          status: 'ready',
          inputs: [],
          outputs: []
        }
      }
    ]
  };

  const patchResult = compileAndPatchProject(customAst, {
    server_js: serverJs,
    package_json: '{"name":"nexus-stream","dependencies":{"express":"^4.21.2"}}',
    env_example: 'PORT=3000'
  });

  assert(patchResult.appliedPatches.includes('Módulo de Autenticação JWT'), 'Patch aplica Módulo de Autenticação JWT');
  assert(patchResult.appliedPatches.includes('Camada de Cache em Memória'), 'Patch aplica Camada de Cache');
  assert(patchResult.appliedPatches.includes('Fila de Background Worker'), 'Patch aplica Fila de Background Worker');
  assert(patchResult.server_js.includes('/api/v1/auth/login'), 'server.js patched contém /api/v1/auth/login');
  assert(patchResult.server_js.includes('/api/v1/cache/stats'), 'server.js patched contém /api/v1/cache/stats');
  assert(patchResult.server_js.includes('/api/v1/queue/jobs'), 'server.js patched contém /api/v1/queue/jobs');
  assert(patchResult.package_json.includes('jsonwebtoken'), 'package.json patched inclui jsonwebtoken');
  assert(patchResult.env_example.includes('JWT_SECRET'), '.env.example patched inclui JWT_SECRET');

  // TESTE 5: Diagrama ASCII e Auto-Layout
  console.log('\n--- TESTE 5: DIAGRAMA ASCII & AUTO-LAYOUT ---');
  const ascii = generateAsciiFromGraph(customAst.nodes, customAst.edges);
  assert(ascii.includes('TOPOLOGIA DO SISTEMA GERADA NO CANVAS'), 'ASCII header correto');
  assert(ascii.includes('SEGURANÇA & AUTENTICAÇÃO JWT'), 'ASCII documenta camada de Auth');
  assert(ascii.includes('CAMADA DE CACHE & MEMÓRIA'), 'ASCII documenta camada de Cache');
  assert(ascii.includes('BACKGROUND WORKER & FILA ASSÍNCRONA'), 'ASCII documenta camada de Worker');

  const layouted = autoLayoutGraph(customAst.nodes, customAst.edges);
  assert(layouted.nodes.length === customAst.nodes.length, 'Auto-Layout preserva todos os nós');
  assert(layouted.nodes[0].position.x !== undefined, 'Auto-Layout calcula posições válidas');

  // TESTE 6: Empacotador ZIP com topology_manifest.json e Launchers
  console.log('\n--- TESTE 6: EMPACOTAMENTO ZIP COMPLETO ---');
  const mockGeneratedNode: any = {
    title: 'NexusStream Test',
    server_js: patchResult.server_js,
    package_json: patchResult.package_json,
    env_example: patchResult.env_example,
    readme_md: '# NexusStream',
    arquitetura_ascii: patchResult.arquitetura_ascii,
    schema_sql: '-- Schema',
    flow_ast: customAst
  };

  exportCompleteProjectZip({
    generatedHtml: '<html><body>NexusStream SPA</body></html>',
    generatedNode: mockGeneratedNode,
    classification: { tipo: 'SOFTWARE', resumo: 'NexusStream Player' } as any,
    problemDescription: 'NexusStream Player'
  }).then(zipBlob => {
    assert(zipBlob.size > 0, `Exportação de ZIP gera blob binário válido (${zipBlob.size} bytes)`);
    console.log(`\n================================================================`);
    console.log(`🏁 RESULTADO FINAL: ${passed} PASSOU | ${failed} FALHOU`);
    console.log(`================================================================`);
    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  }).catch(err => {
    console.error('Falha na geração do ZIP:', err);
    process.exit(1);
  });
}

runAssertions();
