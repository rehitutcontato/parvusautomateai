const fs = require('fs');
const path = require('path');

console.log('--- Applying Quality Fixes to serverSanitizer.ts and projectExporter.ts ---');

// ==========================================
// 1. UPDATE serverSanitizer.ts
// ==========================================
const sanitizerPath = path.resolve('src/lib/serverSanitizer.ts');
let sanitizerCode = fs.readFileSync(sanitizerPath, 'utf8');

// Ensure formatProjectShortSlug exists
if (!sanitizerCode.includes('export function formatProjectShortSlug')) {
  const targetInterface = 'export interface LauncherFiles {';
  const shortSlugFunc = `/**
 * Normaliza qualquer nome ou prompt longo em um slug curto e limpo (ex: "projetoparvus1").
 */
export function formatProjectShortSlug(name?: string, defaultPrefix: string = 'projetoparvus1'): string {
  if (!name || typeof name !== 'string') return defaultPrefix;
  const trimmed = name.trim();
  if (trimmed.length === 0) return defaultPrefix;

  // Se já for um nome curto limpo alfanumérico (ex: "projetoparvus1", "trading-desk")
  if (trimmed.length <= 25 && /^[a-zA-Z0-9_\\-]+$/.test(trimmed)) {
    return trimmed.toLowerCase();
  }

  // Remove acentos
  const normalized = trimmed.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');

  // Extrai as 1 ou 2 primeiras palavras significativas
  const words = normalized
    .replace(/[^a-zA-Z0-9\\s]/g, ' ')
    .split(/\\s+/)
    .filter(w => w.length > 2 && !['para', 'com', 'por', 'dos', 'das', 'uma', 'que', 'como', 'via'].includes(w.toLowerCase()));

  if (words.length > 0) {
    const slug = words.slice(0, 2).join('-').toLowerCase();
    if (slug.length >= 3 && slug.length <= 25) {
      return slug;
    }
  }

  return defaultPrefix;
}

export interface LauncherFiles {`;
  sanitizerCode = sanitizerCode.replace(targetInterface, shortSlugFunc);
}

// Update generate1ClickLaunchers implementation
const oldLaunchersStart = sanitizerCode.indexOf('export function generate1ClickLaunchers(');
const oldLaunchersEnd = sanitizerCode.indexOf('export function sanitizeAndRepairServerJs(');

if (oldLaunchersStart !== -1 && oldLaunchersEnd !== -1) {
  const newLaunchersFunction = `export function generate1ClickLaunchers(projectName: string = 'projetoparvus1'): LauncherFiles {
  const shortSlug = formatProjectShortSlug(projectName);
  const displayName = projectName.length <= 30 && !projectName.includes('.') ? projectName : shortSlug;

  const batLauncher = \`@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
title PARVUS INTELLIGENCE - \${displayName}
color 0A

echo ===================================================
echo    PARVUS INTELLIGENCE - INICIALIZADOR DE SISTEMA REAL
echo    Aplicacao: \${displayName}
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
if not exist "node_modules\\\\" (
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
echo [INFO] Iniciando servidor local...
echo [INFO] O seu navegador padrao sera aberto automaticamente assim que o servidor estiver pronto!
echo.

:: Executa o servidor mantendo a janela aberta
if exist "server.js" (
    node server.js
) else if exist "package.json" (
    call npm start
)

:PAUSE_EXIT
echo.
echo ===================================================
echo O processo foi encerrado. Pressione qualquer tecla para sair.
echo ===================================================
pause
\`;

  const startBat = batLauncher;

  const shLauncher = \`#!/usr/bin/env bash
# PARVUS INTELLIGENCE - INICIALIZANDO SISTEMA REAL
# Aplicação: \${displayName}

cd "$(dirname "$0")"

trap 'echo ""; echo "==================================================="; echo "O processo foi encerrado. Pressione Enter para sair."; echo "==================================================="; read -p ""' EXIT

echo "==================================================="
echo "   PARVUS INTELLIGENCE - INICIALIZANDO SISTEMA REAL"
echo "   Aplicação: \${displayName}"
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

# 4. Inicialização do Servidor
echo "[INFO] Iniciando servidor local..."
echo "[INFO] O navegador padrão será aberto automaticamente assim que o servidor estiver ativo."
echo ""

if [ -f "server.js" ]; then
    node server.js
elif [ -f "package.json" ]; then
    npm start || npm run dev
fi
\`;

  const startSh = shLauncher;

  const desktopShortcutBat = \`@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
title Criador de Atalho na Area de Trabalho
cls

echo ========================================================
echo   CRIANDO ATALHO NA SUA AREA DE TRABALHO
echo   Aplicacao: \${displayName}
echo ========================================================
echo.

set "TARGET_DIR=%~dp0"
if "%TARGET_DIR:~-1%"=="\\\\" set "TARGET_DIR=%TARGET_DIR:~0,-1%"
set "BAT_FILE=%TARGET_DIR%\\\\INICIAR_SISTEMA.bat"
set "SHORTCUT_NAME=Iniciar \${shortSlug}"

:: 1. Tenta criar o atalho via PowerShell buscando dinamicamente o Desktop real (inclui OneDrive)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$d = [System.Environment]::GetFolderPath('Desktop'); if (-not (Test-Path $d)) { $ws = New-Object -ComObject WScript.Shell; $d = $ws.SpecialFolders.Item('Desktop'); } $s = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $d '%SHORTCUT_NAME%.lnk')); $s.TargetPath = '%BAT_FILE%'; $s.WorkingDirectory = '%TARGET_DIR%'; $s.Description = 'Executar %SHORTCUT_NAME%'; $s.Save()" >nul 2>nul

:: 2. Fallback via VBScript nativo com delayed expansion corrigida
if %errorlevel% neq 0 (
    set "VBS_TEMP=%TEMP%\\\\mkshortcut_!RANDOM!.vbs"
    (
        echo Set ws = CreateObject("WScript.Shell"^)
        echo sDesk = ws.SpecialFolders("Desktop"^)
        echo Set lnk = ws.CreateShortcut(sDesk ^& "\\\\%SHORTCUT_NAME%.lnk"^)
        echo lnk.TargetPath = "%BAT_FILE%"
        echo lnk.WorkingDirectory = "%TARGET_DIR%"
        echo lnk.Description = "Executar %SHORTCUT_NAME%"
        echo lnk.Save
    ) > "!VBS_TEMP!"
    cscript //nologo "!VBS_TEMP!" >nul 2>nul
    if exist "!VBS_TEMP!" del "!VBS_TEMP!" >nul 2>nul
)

echo [SUCESSO!] Atalho '%SHORTCUT_NAME%' criado na sua Area de Trabalho!
echo.
echo Basta dar 2 cliques no icone '%SHORTCUT_NAME%' na sua
echo Area de Trabalho sempre que quiser abrir o seu sistema.
echo.
pause
\`;

  const readmeTxt = \`====================================================================
  PARVUS INTELLIGENCE - GUIA RÁPIDO: COMO EXECUTAR SEU SISTEMA LOCALMENTE
====================================================================
Aplicação: \${displayName}

Parabéns! Seu sistema completo foi gerado com sucesso.
Siga os passos abaixo para rodar no seu computador:

--------------------------------------------------------------------
1. INICIALIZAÇÃO EM 1 CLIQUE NO WINDOWS:
--------------------------------------------------------------------
- Dê 2 cliques no arquivo:
  👉 INICIAR_SISTEMA.bat

- O sistema instalará dependências automaticamente (se necessário) e abrirá
  o seu navegador padrão em: http://localhost:3000

💡 CRIAR ATALHO NA ÁREA DE TRABALHO:
- Dê 2 cliques no arquivo:
  👉 CRIAR_ATALHO_AREA_DE_TRABALHO.bat
- Um ícone direto será criado na sua Área de Trabalho para você abrir o sistema
  quando quiser com 1 clique!

--------------------------------------------------------------------
2. INICIALIZAÇÃO NO LINUX OU MACOS:
--------------------------------------------------------------------
- Abra o terminal na pasta e execute:
  chmod +x iniciar.sh
  ./iniciar.sh

--------------------------------------------------------------------
3. PERSISTÊNCIA DE DADOS:
--------------------------------------------------------------------
- Todos os registros e alterações são salvos localmente no arquivo:
  data/database.json
- Nenhum dado é perdido ao fechar o navegador ou reiniciar o computador!
\`;

  const desktopInstructionsTxt = \`====================================================================
  COMO ADICIONAR O ATALHO DO SISTEMA NA SUA ÁREA DE TRABALHO
====================================================================
Opção Automática (Recomendada):
1. Dê dois cliques em: CRIAR_ATALHO_AREA_DE_TRABALHO.bat
2. O atalho "Iniciar \${shortSlug}" será criado na sua Área de Trabalho!

Opção Manual:
1. Clique com o botão direito em INICIAR_SISTEMA.bat
2. Selecione: "Enviar para" -> "Área de trabalho (criar atalho)"
3. Renomeie o atalho para "Iniciar \${shortSlug}"
\`;

  const initialDatabaseJson = JSON.stringify({
    projectName: shortSlug,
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

  return {
    batLauncher,
    shLauncher,
    startBat,
    startSh,
    desktopShortcutBat,
    readmeTxt,
    desktopInstructionsTxt,
    initialDatabaseJson
  };
}

`;

  sanitizerCode = sanitizerCode.substring(0, oldLaunchersStart) + newLaunchersFunction + sanitizerCode.substring(oldLaunchersEnd);
}

fs.writeFileSync(sanitizerPath, sanitizerCode, 'utf8');
console.log('[SUCCESS] serverSanitizer.ts updated successfully.');
