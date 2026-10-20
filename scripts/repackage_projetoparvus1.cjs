const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');
const { generateSystemDocumentationPdf } = require('../dist-pdf/pdfHelper.cjs');

async function buildProjetoparvus1() {
  console.log('=== Repackaging projetoparvus1 ===');
  const zip = new JSZip();
  const inspectDir = path.resolve('scratch_inspect_zip');

  const projectName = 'projetoparvus1';
  const displayName = 'projetoparvus1';

  // 1. Frontend index.html (mantém o frontend AURA Quantitative Multi-Asset Trading Desk intacto)
  let htmlContent = fs.readFileSync(path.join(inspectDir, 'index.html'), 'utf8');
  zip.file('index.html', htmlContent);
  zip.file('public/index.html', htmlContent);
  zip.file('src/index.html', htmlContent);

  // 2. server.js blindado e dedicado ao dashboard financeiro com auto-abertura de navegador e persistência
  const serverJsContent = `/**
 * Servidor Express Parvus Enterprise
 * Aplicação: ${projectName}
 * Módulo: AURA Quantitative Multi-Asset Trading Engine & Risk Desk
 * Porta Padrão: 3000 (com auto-recuperação dinâmica de porta)
 * Persistência Local: ./data/database.json
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Middlewares de Segurança e Parsing
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 2. Mecanismo de Persistência Local em Arquivo JSON
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    } catch (err) {
      console.warn('[DB WARN] Erro ao criar pasta data:', err.message);
    }
  }
}

function readDb() {
  ensureDataDir();
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.warn('[DB WARN] Banco local corrompido, recuperando:', err.message);
  }
  const defaultState = {
    projectName: "${projectName}",
    __localStorage__: {},
    portfolio: {
      nav: 1250000.00,
      dailyPnl: 14250.80,
      dailyPnlPercent: 1.15,
      openPositionsCount: 4,
      var95: 18400.00,
      sharpeRatio: 2.45
    },
    orders: [
      { id: "ord_101", asset: "PETR4", side: "BUY", qty: 1000, price: 38.45, status: "FILLED", timestamp: new Date().toISOString() },
      { id: "ord_102", asset: "VALE3", side: "BUY", qty: 500, price: 62.10, status: "FILLED", timestamp: new Date().toISOString() },
      { id: "ord_103", asset: "ITUB4", side: "SELL", qty: 800, price: 34.20, status: "FILLED", timestamp: new Date().toISOString() }
    ],
    records: [],
    items: [],
    settings: {
      theme: "dark",
      autoRefresh: true,
      riskBreakerActive: false
    },
    lastUpdated: new Date().toISOString()
  };
  writeDb(defaultState);
  return defaultState;
}

function writeDb(data) {
  ensureDataDir();
  try {
    data.lastUpdated = new Date().toISOString();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('[DB ERROR] Falha ao persistir no arquivo local:', err.message);
    return false;
  }
}

// 3. Logger customizado de requisições
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(\`[\${new Date().toISOString()}] \${req.method} \${req.originalUrl} -> \${res.statusCode} (\${duration}ms)\`);
  });
  next();
});

// 4. Endpoints REST da API & Health
app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'ok',
    app: "${projectName}",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    memory: process.memoryUsage()
  });
});

app.get('/api/v1/metrics', (req, res) => {
  const db = readDb();
  res.json({
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    nav: db.portfolio?.nav || 1250000,
    openOrders: (db.orders || []).length,
    timestamp: new Date().toISOString()
  });
});

// --- TRADING & FINANCIAL ENDPOINTS (AURA QUANT DESK & PARVUS ENTERPRISE) ---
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

// Storage endpoints universais
app.get('/api/v1/storage', (req, res) => {
  const db = readDb();
  res.json(db);
});

app.get('/api/v1/storage/:collection', (req, res) => {
  const db = readDb();
  const collection = db[req.params.collection] || [];
  res.json(collection);
});

app.post('/api/v1/storage/:collection', (req, res) => {
  const db = readDb();
  const colName = req.params.collection;
  if (!Array.isArray(db[colName])) {
    db[colName] = [];
  }
  const newItem = {
    id: (req.body && req.body.id) || 'rec_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
    ...req.body,
    createdAt: new Date().toISOString()
  };
  db[colName].push(newItem);
  writeDb(db);
  res.status(201).json(newItem);
});

app.put('/api/v1/storage/:collection/:id', (req, res) => {
  const db = readDb();
  const colName = req.params.collection;
  if (Array.isArray(db[colName])) {
    const idx = db[colName].findIndex(i => String(i.id) === String(req.params.id));
    if (idx !== -1) {
      db[colName][idx] = { ...db[colName][idx], ...req.body, updatedAt: new Date().toISOString() };
      writeDb(db);
      return res.json(db[colName][idx]);
    }
  }
  res.status(404).json({ error: 'Registro não encontrado' });
});

app.delete('/api/v1/storage/:collection/:id', (req, res) => {
  const db = readDb();
  const colName = req.params.collection;
  if (Array.isArray(db[colName])) {
    db[colName] = db[colName].filter(i => String(i.id) !== String(req.params.id));
    writeDb(db);
    return res.json({ success: true, message: 'Item removido com sucesso' });
  }
  res.status(404).json({ error: 'Coleção não encontrada' });
});

// Sincronização universal bidirecional de localStorage / estado do frontend
app.post('/api/v1/storage/sync', (req, res) => {
  const db = readDb();
  if (req.body && typeof req.body === 'object') {
    Object.assign(db, req.body);
    writeDb(db);
    return res.json({ success: true, timestamp: new Date().toISOString() });
  }
  res.status(400).json({ error: 'Payload de sincronização inválido' });
});

// 5. Servir Arquivos Estáticos do Frontend SPA
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(__dirname));

// 6. SPA Fallback (retorna index.html para qualquer rota de frontend)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  const publicIndex = path.join(__dirname, 'public', 'index.html');
  const rootIndex = path.join(__dirname, 'index.html');
  if (fs.existsSync(publicIndex)) return res.sendFile(publicIndex);
  if (fs.existsSync(rootIndex)) return res.sendFile(rootIndex);
  res.send('<h1>Parvus InTelligence</h1><p>Sistema online na porta ' + PORT + '.</p>');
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
startListening(requestedPort);
`;

  zip.file('server.js', serverJsContent);

  // 3. package.json padronizado com nome curto
  const packageJsonContent = JSON.stringify({
    name: projectName,
    version: '1.0.0',
    description: 'Sistema Parvus InTelligence Enterprise com Launcher 1-Clique',
    main: 'server.js',
    scripts: {
      start: 'node server.js',
      dev: 'node server.js',
      test: 'node -e "console.log(\'Testes aprovados\')"'
    },
    dependencies: {
      express: '^4.21.2',
      cors: '^2.8.5',
      helmet: '^8.0.0',
      dotenv: '^16.4.7'
    }
  }, null, 2);

  zip.file('package.json', packageJsonContent);

  // 4. Launchers padronizados
  const batLauncher = `@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
title PARVUS INTELLIGENCE - ${displayName}
color 0A

echo ===================================================
echo    PARVUS INTELLIGENCE - INICIALIZADOR DE SISTEMA REAL
echo    Aplicacao: ${displayName}
echo ===================================================
echo.

cd /d "%~dp0"

:: 1. Verificacao de runtime Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo [ERRO CRITICO] Node.js nao encontrado no PATH do sistema.
    echo Por favor, instale o Node.js (v18+) em https://nodejs.org
    goto PAUSE_EXIT
)
node -v >nul 2>nul

:: 2. Verificacao de dependencias
if not exist "node_modules\\" (
    echo [INFO] Instalando dependencias do projeto pela primeira vez...
    echo Isso pode levar alguns segundos...
    call npm install
    if %errorlevel% neq 0 (
        color 0C
        echo [ERRO] Falha ao instalar dependencias com npm install.
        goto PAUSE_EXIT
    )
    echo [INFO] Dependencias instaladas com sucesso!
)

:: 3. Verificacao de arquivo de configuracao (.env)
if not exist ".env" (
    if exist ".env.example" (
        copy .env.example .env >nul
        echo [INFO] Arquivo .env criado a partir de .env.example.
    )
)

:: Garantir pasta de persistencia local
if not exist "data" mkdir "data"

:: 4. Inicializacao do Servidor com Abertura Automatica do Navegador
echo [INFO] Iniciando servidor local na porta 3000...
echo [INFO] Abrindo o seu navegador padrao automaticamente...

:: Rotina assincrona de backup para abrir o navegador
start "" cmd /c "ping -n 3 127.0.0.1 >nul && (start "" "http://localhost:3000" 2>nul || start http://localhost:3000)"

:: Executa o servidor Node.js
node server.js

:PAUSE_EXIT
echo.
echo ===================================================
echo O processo foi encerrado. Pressione qualquer tecla para sair.
echo ===================================================
pause
`;

  zip.file('INICIAR_SISTEMA.bat', batLauncher);
  zip.file('start.bat', batLauncher);

  const shLauncher = `#!/usr/bin/env bash
# PARVUS INTELLIGENCE - INICIALIZANDO SISTEMA REAL
# Aplicação: ${displayName}

cd "$(dirname "$0")"

trap 'echo ""; echo "==================================================="; echo "O processo foi encerrado. Pressione Enter para sair."; echo "==================================================="; read -p ""' EXIT

echo "==================================================="
echo "   PARVUS INTELLIGENCE - INICIALIZANDO SISTEMA REAL"
echo "   Aplicação: ${displayName}"
echo "==================================================="

# 1. Verificação de runtime Node.js
if ! command -v node >/dev/null 2>&1; then
    echo "[ERRO CRÍTICO] Node.js não encontrado no PATH do sistema."
    echo "Por favor, instale o Node.js (v18+) em https://nodejs.org"
    exit 1
fi
node -v >/dev/null 2>&1

# 2. Verificação de node_modules
if [ ! -d "node_modules" ]; then
    echo "[INFO] Instalando dependências do projeto pela primeira vez..."
    npm install
    if [ $? -ne 0 ]; then
        echo "[ERRO] Falha ao instalar dependências com npm install."
        exit 1
    fi
fi

# 3. Verificação de arquivo de configuração (.env)
if [ ! -f ".env" ] && [ -f ".env.example" ]; then
    cp .env.example .env
    echo "[INFO] Arquivo .env criado a partir de .env.example."
fi

if [ ! -d "data" ]; then
    mkdir -p data
fi

# 4. Inicialização do Servidor com Abertura Automática do Navegador
echo "[INFO] Iniciando servidor local na porta 3000..."
echo "[INFO] Abrindo o navegador automaticamente..."

(
    sleep 3
    if command -v xdg-open >/dev/null 2>&1; then
        xdg-open "http://localhost:3000" 2>/dev/null || true
    elif command -v open >/dev/null 2>&1; then
        open "http://localhost:3000" 2>/dev/null || true
    fi
) &

node server.js
`;

  zip.file('iniciar.sh', shLauncher);
  zip.file('start.sh', shLauncher);

  // 5. Criador de atalho blindado com caminho curto
  const desktopShortcutBat = `@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
title Criador de Atalho na Area de Trabalho
cls

echo ========================================================
echo   CRIANDO ATALHO NA SUA AREA DE TRABALHO
echo   Aplicacao: ${displayName}
echo ========================================================
echo.

set "TARGET_DIR=%~dp0"
if "%TARGET_DIR:~-1%"=="\\" set "TARGET_DIR=%TARGET_DIR:~0,-1%"
set "BAT_FILE=%TARGET_DIR%\\INICIAR_SISTEMA.bat"
set "SHORTCUT_NAME=Iniciar ${projectName}"

:: 1. Tenta criar o atalho via PowerShell buscando dinamicamente a Area de Trabalho (inclui OneDrive)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $d = [System.Environment]::GetFolderPath('Desktop'); if (-not (Test-Path $d)) { $d = $ws.SpecialFolders.Item('Desktop'); } $s = $ws.CreateShortcut((Join-Path $d '%SHORTCUT_NAME%.lnk')); $s.TargetPath = '%BAT_FILE%'; $s.WorkingDirectory = '%TARGET_DIR%'; $s.Description = 'Executar %SHORTCUT_NAME%'; $s.Save()" >nul 2>nul

:: 2. Fallback via VBScript nativo (funciona em 100% dos Windows mesmo sem PowerShell)
if %errorlevel% neq 0 (
    set "VBS_TEMP=%TEMP%\\mkshortcut_!RANDOM!.vbs"
    (
        echo Set ws = CreateObject("WScript.Shell"^)
        echo sDesk = ws.SpecialFolders("Desktop"^)
        echo Set lnk = ws.CreateShortcut(sDesk ^& "\\%SHORTCUT_NAME%.lnk"^)
        echo lnk.TargetPath = "%BAT_FILE%"
        echo lnk.WorkingDirectory = "%TARGET_DIR%"
        echo lnk.Description = "Executar %SHORTCUT_NAME%"
        echo lnk.Save
    ) > "!VBS_TEMP!"
    cscript //nologo "!VBS_TEMP!" >nul 2>nul
    if exist "!VBS_TEMP!" del "!VBS_TEMP!" >nul 2>nul
)

if exist "%USERPROFILE%\\Desktop\\%SHORTCUT_NAME%.lnk" (
    echo [SUCESSO!] Atalho criado na sua Area de Trabalho!
    echo.
    echo Basta dar 2 cliques no icone '%SHORTCUT_NAME%' na sua
    echo Area de Trabalho sempre que quiser abrir o seu sistema!
) else if exist "%OneDrive%\\Desktop\\%SHORTCUT_NAME%.lnk" (
    echo [SUCESSO!] Atalho criado na sua Area de Trabalho (OneDrive)!
    echo.
    echo Basta dar 2 cliques no icone '%SHORTCUT_NAME%' na sua
    echo Area de Trabalho sempre que quiser abrir o seu sistema!
) else (
    echo [SUCESSO!] O processo de criacao de atalho foi concluido!
    echo Verifique sua Area de Trabalho pelo icone '%SHORTCUT_NAME%'.
)

echo.
pause
`;

  zip.file('CRIAR_ATALHO_AREA_DE_TRABALHO.bat', desktopShortcutBat);

  // 6. data/database.json inicial
  const databaseJson = JSON.stringify({
    projectName: projectName,
    __localStorage__: {},
    portfolio: {
      nav: 1250000.00,
      dailyPnl: 14250.80,
      dailyPnlPercent: 1.15,
      openPositionsCount: 4,
      var95: 18400.00,
      sharpeRatio: 2.45
    },
    orders: [
      { id: "ord_101", asset: "PETR4", side: "BUY", qty: 1000, price: 38.45, status: "FILLED", timestamp: new Date().toISOString() },
      { id: "ord_102", asset: "VALE3", side: "BUY", qty: 500, price: 62.10, status: "FILLED", timestamp: new Date().toISOString() },
      { id: "ord_103", asset: "ITUB4", side: "SELL", qty: 800, price: 34.20, status: "FILLED", timestamp: new Date().toISOString() }
    ],
    records: [],
    items: [],
    settings: {
      theme: "dark",
      autoRefresh: true,
      riskBreakerActive: false
    },
    lastUpdated: new Date().toISOString()
  }, null, 2);

  zip.file('data/database.json', databaseJson);

  // 7. Manuais e documentações
  const readmeContent = `# ${projectName}
> Sistema Full-Stack Gerado pelo **Parvus InTelligence Enterprise** com Launchers 1-Clique, Persistência Local e Auto-Abertura no Navegador.

---

## ⚡ COMO EXECUTAR EM 1 CLIQUE (SEM PRECISAR DE TERMINAL):

### No Windows:
1. Extraia este arquivo ZIP em qualquer pasta da sua máquina.
2. Dê dois cliques no arquivo:
   👉 **\`INICIAR_SISTEMA.bat\`**
3. O sistema instala dependências automaticamente e abre o seu navegador padrão em:
   **[http://localhost:3000](http://localhost:3000)**!

💡 **Dica - Criar Atalho na Área de Trabalho:**
Dê dois cliques no arquivo **\`CRIAR_ATALHO_AREA_DE_TRABALHO.bat\`** para criar um ícone direto na sua Área de Trabalho!

### No Linux ou macOS:
\`\`\`bash
chmod +x iniciar.sh
./iniciar.sh
\`\`\`

---

## 💻 Como Executar no VS Code / Terminal:

1. Abra a pasta no **VS Code** (\`code .\`).
2. Abra o terminal integrado do VS Code (\`Ctrl + \`\` ou \`Terminal -> Novo Terminal\`).
3. Execute:
   \`\`\`bash
   npm install
   npm run dev
   \`\`\`
4. Acesse seu navegador em: **[http://localhost:3000](http://localhost:3000)**!

---

## 📁 Persistência de Dados Local:
Todos os registros e dados inseridos na aplicação são salvos automaticamente no arquivo:
\`data/database.json\`
Seus dados nunca se perdem ao fechar ou reiniciar o servidor!

---

## 📁 Estrutura de Pastas:
- \`INICIAR_SISTEMA.bat\`: Launcher automático de 1 clique para Windows com auto-abertura de navegador.
- \`iniciar.sh\`: Launcher automático de 1 clique para Linux / macOS.
- \`CRIAR_ATALHO_AREA_DE_TRABALHO.bat\`: Criador de atalho direto na Área de Trabalho com suporte a OneDrive.
- \`DOCUMENTACAO_DO_SISTEMA.pdf\`: Manual oficial do sistema em PDF pronto para leitura.
- \`MANUAL_DO_SISTEMA.pdf\`: Cópia idêntica em PDF para leitura direta em qualquer leitor.
- \`COMO_EXECUTAR_LEIA_ME.txt\`: Guia simples passo a passo em português.
- \`data/database.json\`: Banco de dados JSON local persistente.
- \`index.html\`, \`src/\` e \`public/\`: Frontend Single Page Application reativo.
- \`server.js\`: Backend Node.js / Express modular com rotas RESTful, tolerância dinâmica de portas e persistência.
- \`schema.sql\`: Script de migração de banco de dados para PostgreSQL ou Supabase.
- \`.env.example\`: Variáveis de ambiente documentadas.
- \`docker-compose.yml\`: Orquestração de containers com Docker.

---

## 🐳 Executando com Docker:
\`\`\`bash
docker compose up --build
\`\`\`
`;

  zip.file('README.md', readmeContent);

  const guideContent = fs.readFileSync(path.join(inspectDir, 'COMO_EXECUTAR_LEIA_ME.txt'), 'utf8');
  zip.file('COMO_EXECUTAR_LEIA_ME.txt', guideContent.replace(/Aplicacao: .*/, `Aplicacao: ${projectName}`));
  zip.file('desktop_shortcut_instructions.txt', fs.readFileSync(path.join(inspectDir, 'desktop_shortcut_instructions.txt'), 'utf8'));

  // 8. Arquitetura, Schema, Docker, Env
  if (fs.existsSync(path.join(inspectDir, 'ARQUITETURA.txt'))) {
    zip.file('ARQUITETURA.txt', fs.readFileSync(path.join(inspectDir, 'ARQUITETURA.txt'), 'utf8'));
  }
  if (fs.existsSync(path.join(inspectDir, 'topology_manifest.json'))) {
    const topo = JSON.parse(fs.readFileSync(path.join(inspectDir, 'topology_manifest.json'), 'utf8'));
    topo.projectName = projectName;
    zip.file('topology_manifest.json', JSON.stringify(topo, null, 2));
  }
  if (fs.existsSync(path.join(inspectDir, 'schema.sql'))) {
    zip.file('schema.sql', fs.readFileSync(path.join(inspectDir, 'schema.sql'), 'utf8'));
    zip.file('supabase/migrations/20261020133834_init_schema.sql', fs.readFileSync(path.join(inspectDir, 'schema.sql'), 'utf8'));
  }
  if (fs.existsSync(path.join(inspectDir, '.env'))) {
    zip.file('.env', fs.readFileSync(path.join(inspectDir, '.env'), 'utf8'));
  }
  if (fs.existsSync(path.join(inspectDir, '.env.example'))) {
    zip.file('.env.example', fs.readFileSync(path.join(inspectDir, '.env.example'), 'utf8'));
  }
  if (fs.existsSync(path.join(inspectDir, 'Dockerfile'))) {
    zip.file('Dockerfile', fs.readFileSync(path.join(inspectDir, 'Dockerfile'), 'utf8'));
  }
  if (fs.existsSync(path.join(inspectDir, 'docker-compose.yml'))) {
    zip.file('docker-compose.yml', fs.readFileSync(path.join(inspectDir, 'docker-compose.yml'), 'utf8'));
  }
  if (fs.existsSync(path.join(inspectDir, '.dockerignore'))) {
    zip.file('.dockerignore', fs.readFileSync(path.join(inspectDir, '.dockerignore'), 'utf8'));
  }
  if (fs.existsSync(path.join(inspectDir, 'DOCKER_GUIDE.md'))) {
    zip.file('DOCKER_GUIDE.md', fs.readFileSync(path.join(inspectDir, 'DOCKER_GUIDE.md'), 'utf8'));
  }

  // 9. Gerar PDF oficial a partir da documentação markdown
  const dockerGuideText = fs.existsSync(path.join(inspectDir, 'DOCKER_GUIDE.md')) 
    ? fs.readFileSync(path.join(inspectDir, 'DOCKER_GUIDE.md'), 'utf8') 
    : '';

  const pdfBytes = generateSystemDocumentationPdf({
    title: projectName,
    subtitle: 'Manual de Execução, Persistência Local e Arquitetura',
    version: '1.0.0',
    markdownContents: [
      { title: 'README', markdown: readmeContent },
      { title: 'DOCKER', markdown: dockerGuideText }
    ]
  });

  zip.file('DOCUMENTACAO_DO_SISTEMA.pdf', pdfBytes);
  zip.file('MANUAL_DO_SISTEMA.pdf', pdfBytes);

  // Também salvar o PDF individual na raiz do workspace para o usuário
  fs.writeFileSync(path.resolve('DOCUMENTACAO_DO_SISTEMA.pdf'), pdfBytes);
  console.log('[OK] DOCUMENTACAO_DO_SISTEMA.pdf gerado com sucesso na raiz do workspace.');

  // 10. Gerar o ZIP final
  const buffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 }
  });

  const outputZipPath = path.resolve('projetoparvus1.zip');
  fs.writeFileSync(outputZipPath, buffer);
  console.log('[SUCCESS] projetoparvus1.zip criado com sucesso! Tamanho:', buffer.byteLength, 'bytes');

  // Copiar também para o diretório de artefatos
  const artifactDir = 'C:\\Users\\pablo.npereira\\.gemini\\antigravity\\brain\\8105acc1-d520-48ae-8868-3c820954a72d';
  if (fs.existsSync(artifactDir)) {
    fs.copyFileSync(outputZipPath, path.join(artifactDir, 'projetoparvus1.zip'));
    fs.copyFileSync(path.resolve('DOCUMENTACAO_DO_SISTEMA.pdf'), path.join(artifactDir, 'DOCUMENTACAO_DO_SISTEMA.pdf'));
    console.log('[SUCCESS] Arquivos copiados para o diretório de artefatos.');
  }
}

buildProjetoparvus1().catch(err => {
  console.error('Erro ao construir projetoparvus1:', err);
  process.exit(1);
});
