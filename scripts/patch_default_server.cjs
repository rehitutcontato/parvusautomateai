const fs = require('fs');
const path = require('path');

const sanitizerPath = path.resolve('src/lib/serverSanitizer.ts');
let code = fs.readFileSync(sanitizerPath, 'utf8');

const startMarker = '// 7. Inicialização do Servidor';
const startIdx = code.indexOf(startMarker);
const endMarker = 'server.on(\'error\'';
const errorIdx = code.indexOf(endMarker, startIdx);
const closeIdx = code.indexOf('});', errorIdx);

if (startIdx !== -1 && closeIdx !== -1) {
  const replacementStr = `// --- TRADING & FINANCIAL ENDPOINTS (AURA QUANT DESK & PARVUS ENTERPRISE) ---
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
    const cmd = plat === 'win32' ? 'start "" "' + targetUrl + '"' : plat === 'darwin' ? 'open "' + targetUrl + '"' : 'xdg-open "' + targetUrl + '"';
    exec(cmd, () => {});
  } catch (e) {}
}

function startListening(portToTry) {
  const srv = app.listen(portToTry, '0.0.0.0', () => {
    const actualPort = srv.address().port;
    console.log('====================================================');
    console.log('  🚀 SISTEMA ONLINE: http://localhost:' + actualPort);
    console.log('  🌐 IP Local: http://127.0.0.1:' + actualPort);
    console.log('  📁 Persistência de dados ativa em: ./data/database.json');
    console.log('  🧭 Abrindo seu navegador padrão automaticamente...');
    console.log('====================================================');
    setTimeout(() => {
      openDefaultBrowser('http://localhost:' + actualPort);
    }, 400);
  });

  srv.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn('[AVISO] Porta ' + portToTry + ' ocupada. Tentando porta ' + (portToTry + 1) + '...');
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

  code = code.substring(0, startIdx) + replacementStr + code.substring(closeIdx + 3);
  fs.writeFileSync(sanitizerPath, code, 'utf8');
  console.log('[SUCCESS] Default server patched successfully!');
} else {
  console.log('[FAIL] Marker not found: startIdx=' + startIdx + ', closeIdx=' + closeIdx);
}
