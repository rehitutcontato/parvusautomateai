const fs = require('fs');
const path = require('path');

console.log('--- Applying Comprehensive Fixes to Parvus Intelligence ---');

// ========================================================
// 1. UPDATE src/lib/serverSanitizer.ts
// ========================================================
const sanitizerPath = path.resolve('src/lib/serverSanitizer.ts');
let sanitizerCode = fs.readFileSync(sanitizerPath, 'utf8');

// A. Replace the default server initialization (around line 440) to add openDefaultBrowser and dynamic port
const oldServerListen = `// 7. Inicialização do Servidor
const server = app.listen(PORT, () => {
  console.log('====================================================');
  console.log(\`  🚀 SISTEMA ONLINE: http://localhost:\${PORT}\`);
  console.log('  📁 Persistência de dados ativa em: ./data/database.json');
  console.log('====================================================');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error('\\n====================================================');
    console.error(\`[ERRO CRITICO DE PORTA] A porta \${PORT} ja esta ocupada por outro processo.\`);
    console.error('Por favor, encerre o processo anterior ou altere a porta em .env (PORT=3001).');
    console.error('====================================================\\n');
    process.exit(1);
  } else {
    console.error('[ERRO NO SERVIDOR]', err);
    process.exit(1);
  }
});`;

const newServerListen = `// --- TRADING & FINANCIAL ENDPOINTS (AURA QUANT DESK & PARVUS ENTERPRISE) ---
app.get('/api/v1/portfolio', (req, res) => {
  const db = readDb();
  res.json(db.portfolio || {
    nav: 1250000.00,
    dailyPnl: 14250.80,
    dailyPnlPercent: 1.15,
    openPositionsCount: (db.orders || []).length,
    var95: 18400.00,
    sharpeRatio: 2.45
  });
});

app.get('/api/v1/orders', (req, res) => {
  const db = readDb();
  res.json(db.orders || []);
});

app.post('/api/v1/orders', (req, res) => {
  const db = readDb();
  if (!Array.isArray(db.orders)) db.orders = [];
  const order = {
    id: req.body?.id || 'ord_' + Date.now().toString(36),
    asset: req.body?.asset || 'PETR4',
    side: req.body?.side || 'BUY',
    qty: Number(req.body?.qty) || 100,
    price: Number(req.body?.price) || 38.50,
    status: 'FILLED',
    timestamp: new Date().toISOString()
  };
  db.orders.unshift(order);
  writeDb(db);
  res.status(201).json(order);
});

app.delete('/api/v1/orders/:id', (req, res) => {
  const db = readDb();
  if (Array.isArray(db.orders)) {
    db.orders = db.orders.filter(o => String(o.id) !== String(req.params.id));
    writeDb(db);
    return res.json({ success: true, message: 'Ordem removida' });
  }
  res.status(404).json({ error: 'Ordem não encontrada' });
});

app.post('/api/v1/risk/breaker', (req, res) => {
  const db = readDb();
  if (!db.settings) db.settings = {};
  db.settings.riskBreakerActive = true;
  writeDb(db);
  res.json({ success: true, circuitBreaker: 'TRIGGERED', message: 'Circuit breaker acionado com sucesso' });
});

app.post('/api/v1/dma/quick-signal', (req, res) => {
  const signal = {
    id: 'sig_' + Date.now().toString(36),
    type: req.body?.type || 'EMA_CROSSOVER',
    asset: req.body?.asset || 'PETR4',
    confidence: 0.94,
    status: 'EXECUTED',
    timestamp: new Date().toISOString()
  };
  res.json({ success: true, signal });
});

// 7. Inicialização do Servidor com Auto-Abertura de Navegador e Tolerância de Porta
function openDefaultBrowser(targetUrl) {
  try {
    const { exec } = require('child_process');
    const plat = process.platform;
    const cmd = plat === 'win32' ? \`start "" "\${targetUrl}"\` : plat === 'darwin' ? \`open "\${targetUrl}"\` : \`xdg-open "\${targetUrl}"\`;
    exec(cmd, () => {});
  } catch (e) {}
}

function startListening(portToTry) {
  const srv = app.listen(portToTry, '0.0.0.0', () => {
    const actualPort = srv.address().port;
    console.log('====================================================');
    console.log(\`  🚀 SISTEMA ONLINE: http://localhost:\${actualPort}\`);
    console.log(\`  🌐 IP Local: http://127.0.0.1:\${actualPort}\`);
    console.log('  📁 Persistência de dados ativa em: ./data/database.json');
    console.log('  🧭 Abrindo seu navegador padrão automaticamente...');
    console.log('====================================================');
    setTimeout(() => {
      openDefaultBrowser(\`http://localhost:\${actualPort}\`);
    }, 400);
  });

  srv.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(\`[AVISO] Porta \${portToTry} ocupada. Tentando porta \${portToTry + 1}...\`);
      startListening(portToTry + 1);
    } else {
      console.error('[ERRO NO SERVIDOR]', err);
      process.exit(1);
    }
  });

  return srv;
}

const requestedPort = parseInt(process.env.PORT, 10) || 3000;
startListening(requestedPort);`;

if (sanitizerCode.includes(oldServerListen)) {
  sanitizerCode = sanitizerCode.replace(oldServerListen, newServerListen);
  console.log('[OK] Default server updated with browser opener, dynamic port, and financial endpoints.');
} else {
  console.log('[WARN] oldServerListen not exact match in serverSanitizer.ts');
}

// B. Inject openDefaultBrowser helper in sanitizeAndRepairServerJs if not present
const browserHelperSnippet = `
// --- AUTO-ABERTURA DE NAVEGADOR PADRÃO (PARVUS 1-CLIQUE) ---
function openDefaultBrowser(targetUrl) {
  try {
    const { exec } = require('child_process');
    const plat = process.platform;
    const cmd = plat === 'win32' ? 'start "" "' + targetUrl + '"' : plat === 'darwin' ? 'open "' + targetUrl + '"' : 'xdg-open "' + targetUrl + '"';
    exec(cmd, () => {});
  } catch (e) {}
}
`;

if (!sanitizerCode.includes('function openDefaultBrowser(targetUrl)')) {
  sanitizerCode = sanitizerCode.replace(
    'export function sanitizeAndRepairServerJs(',
    browserHelperSnippet + '\nexport function sanitizeAndRepairServerJs('
  );
}

fs.writeFileSync(sanitizerPath, sanitizerCode, 'utf8');
console.log('[SUCCESS] serverSanitizer.ts written.');

// ========================================================
// 2. UPDATE src/lib/projectExporter.ts
// ========================================================
const exporterPath = path.resolve('src/lib/projectExporter.ts');
let exporterCode = fs.readFileSync(exporterPath, 'utf8');

// Imports
if (!exporterCode.includes('generateSystemDocumentationPdf')) {
  exporterCode = `import { generateSystemDocumentationPdf } from './pdfDocumentationHelper';\n` +
                 `import { formatProjectShortSlug } from './serverSanitizer';\n` +
                 exporterCode;
}

// Update safeName and shortSlug resolution in exportCompleteProjectZip
const oldSlugBlock = `  const rawName = options.projectName || options.classification?.resumo || 'parvus-enterprise-app';
  const projectType = options.projectType || options.classification?.tipo || 'SOFTWARE';
  const safeName = rawName.toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/-+/g, '-');`;

const newSlugBlock = `  const rawName = options.projectName || options.classification?.resumo || 'projetoparvus1';
  const shortSlug = formatProjectShortSlug(rawName);
  const safeName = shortSlug;
  const projectType = options.projectType || options.classification?.tipo || 'SOFTWARE';
  const displayName = (options.projectName && options.projectName.length <= 30 && !options.projectName.includes('.'))
    ? options.projectName
    : shortSlug;`;

if (exporterCode.includes(oldSlugBlock)) {
  exporterCode = exporterCode.replace(oldSlugBlock, newSlugBlock);
}

// Update launchers call to pass displayName
exporterCode = exporterCode.replace(
  'const launchers = generate1ClickLaunchers(rawName);',
  'const launchers = generate1ClickLaunchers(displayName);'
);

// Update sanitizeAndRepairServerJs call to pass shortSlug
exporterCode = exporterCode.replace(
  'projectName: rawName',
  'projectName: shortSlug'
);

// Update README title to shortSlug
exporterCode = exporterCode.replace(
  'const readmeContent = `# ${rawName}',
  'const readmeContent = `# ${shortSlug}'
);

// Inject PDF generation into ZIP
const targetBeforeReturn = 'return await zip.generateAsync(';
const pdfInjection = `  // 4.1 Gerar Documentação em PDF Profissional a partir dos Manuais Markdown
  try {
    const pdfBytes = generateSystemDocumentationPdf({
      title: shortSlug,
      subtitle: 'Manual de Execução, Persistência Local e Arquitetura',
      version: '1.0.0',
      markdownContents: [
        { title: 'README', markdown: readmeContent },
        { title: 'DOCKER', markdown: dockerFiles.readmeDeploy }
      ]
    });
    zip.file('DOCUMENTACAO_DO_SISTEMA.pdf', pdfBytes);
    zip.file('MANUAL_DO_SISTEMA.pdf', pdfBytes);
  } catch (err) {
    console.warn('[PDF EXPORTER] Falha ao gerar PDF, mantendo markdown:', err);
  }

  ${targetBeforeReturn}`;

if (!exporterCode.includes('DOCUMENTACAO_DO_SISTEMA.pdf') && exporterCode.includes(targetBeforeReturn)) {
  exporterCode = exporterCode.replace(targetBeforeReturn, pdfInjection);
}

// Remove duplicated server/ folder files that cause path confusion
exporterCode = exporterCode.replace(
  `  const serverFolder = zip.folder('server');
  if (serverFolder) {
    serverFolder.file('server.js', serverJsContent);
    serverFolder.file('package.json', packageJsonContent);
  }`,
  `  // Backend unificado na raiz para execução transparente`
);

exporterCode = exporterCode.replace(
  `  if (serverFolder) {
    serverFolder.file('start.bat', launchers.startBat || launchers.batLauncher);
    serverFolder.file('start.sh', launchers.startSh || launchers.shLauncher);
    serverFolder.file('INICIAR_SISTEMA.bat', launchers.batLauncher);
    serverFolder.file('iniciar.sh', launchers.shLauncher);
    serverFolder.file('data/database.json', launchers.initialDatabaseJson);
  }`,
  `  // Raiz como Single Source of Truth`
);

fs.writeFileSync(exporterPath, exporterCode, 'utf8');
console.log('[SUCCESS] projectExporter.ts written.');

// ========================================================
// 3. UPDATE src/App.tsx for short zip file naming
// ========================================================
const appPath = path.resolve('src/App.tsx');
let appCode = fs.readFileSync(appPath, 'utf8');

if (!appCode.includes('formatProjectShortSlug')) {
  appCode = appCode.replace(
    `import { exportCompleteProjectZip, downloadBlob } from './lib/projectExporter';`,
    `import { exportCompleteProjectZip, downloadBlob } from './lib/projectExporter';\nimport { formatProjectShortSlug } from './lib/serverSanitizer';`
  );
}

appCode = appCode.replace(
  `downloadBlob(blob, \`parvus-\${nome.replace(/\\s+/g, '-').toLowerCase()}.zip\`);`,
  `const shortName = formatProjectShortSlug(nome || 'projetoparvus1');\ndownloadBlob(blob, \`\${shortName}.zip\`);`
);

appCode = appCode.replace(
  `downloadBlob(blob, \`parvus-automacao-nodejs-\${Date.now()}.zip\`);`,
  `const shortName = formatProjectShortSlug(classification?.resumo || 'projetoparvus1');\ndownloadBlob(blob, \`\${shortName}.zip\`);`
);

appCode = appCode.replace(
  `downloadBlob(blob, \`parvus-enterprise-\${Date.now()}.zip\`);`,
  `const shortName = formatProjectShortSlug(classification?.resumo || 'projetoparvus1');\ndownloadBlob(blob, \`\${shortName}.zip\`);`
);

fs.writeFileSync(appPath, appCode, 'utf8');
console.log('[SUCCESS] App.tsx written.');

console.log('--- ALL QUALITY FIXES COMPLETED ---');
