# ==============================================================================
# SCRIPT DE EMPACOTAMENTO E GERAÇÃO DE HASH SHA-512 PARA O INPI
# PRODUTO: Parvus InTelligence
# FINALIDADE: Registro Oficial de Programa de Computador (Lei nº 9.609/1998)
# ==============================================================================

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$outputZip = Join-Path $projectRoot "parvus_intelligence_inpi_source.zip"
$tempFolder = Join-Path $projectRoot "temp_inpi_package"

Write-Host "`n=======================================================" -ForegroundColor Cyan
Write-Host "   PARVUS INTELLIGENCE - GERADOR DE HASH SHA-512 (INPI)" -ForegroundColor Cyan
Write-Host "=======================================================`n" -ForegroundColor Cyan

# 1. Limpeza de pacotes anteriores
if (Test-Path $outputZip) {
    Remove-Item $outputZip -Force
}
if (Test-Path $tempFolder) {
    Remove-Item $tempFolder -Recurse -Force
}

New-Item -ItemType Directory -Path $tempFolder | Out-Null

Write-Host "[1/4] Coletando arquivos do codigo-fonte essencial..." -ForegroundColor Yellow

# Pastas a copiar
$foldersToCopy = @("src", "api", "public", "scripts")
foreach ($folder in $foldersToCopy) {
    $srcPath = Join-Path $projectRoot $folder
    if (Test-Path $srcPath) {
        Copy-Item -Path $srcPath -Destination (Join-Path $tempFolder $folder) -Recurse
    }
}

# Arquivos de configuracao e raiz (excluindo .env para resguardar segredos)
$filesToCopy = @("package.json", "tsconfig.json", "tsconfig.node.json", "vite.config.ts", "server.ts", "tailwind.config.js", "index.html", "README.md", "SUPABASE_MONETIZATION_RLS.sql")
foreach ($file in $filesToCopy) {
    $srcFile = Join-Path $projectRoot $file
    if (Test-Path $srcFile) {
        Copy-Item -Path $srcFile -Destination (Join-Path $tempFolder $file)
    }
}

Write-Host "[2/4] Compactando codigo em arquivo ZIP seguro..." -ForegroundColor Yellow
Compress-Archive -Path "$tempFolder\*" -DestinationPath $outputZip -CompressionLevel Optimal

# Remove temp folder
Remove-Item $tempFolder -Recurse -Force

Write-Host "[3/4] Calculando Hash Criptografico SHA-512..." -ForegroundColor Yellow
$hashResult = Get-FileHash -Path $outputZip -Algorithm SHA512
$sha512 = $hashResult.Hash.ToUpper()

$fileInfo = Get-Item $outputZip
$fileSizeKb = [math]::Round($fileInfo.Length / 1KB, 2)

Write-Host "`n=======================================================" -ForegroundColor Green
Write-Host "   PACOTE GERADO COM SUCESSO PARA REGISTRO NO INPI!    " -ForegroundColor Green
Write-Host "=======================================================" -ForegroundColor Green
Write-Host "`nArquivo ZIP: $outputZip ($fileSizeKb KB)" -ForegroundColor White
Write-Host "`nHASH SHA-512 GERADO (COPIE E COLE NO PORTAL DO INPI):" -ForegroundColor Magenta
Write-Host "--------------------------------------------------------------------------------------------------------------------------------" -ForegroundColor DarkGray
Write-Host "$sha512" -ForegroundColor Green -BackgroundColor Black
Write-Host "--------------------------------------------------------------------------------------------------------------------------------" -ForegroundColor DarkGray

Write-Host "`nPROXIMOS PASSOS NO PORTAL DO INPI (e-INPI / e-Software):" -ForegroundColor Cyan
Write-Host " 1. Acesse https://www.gov.br/inpi/pt-br e entre com sua conta Gov.br." -ForegroundColor White
Write-Host " 2. Emita a GRU com o Servico 730 ('Pedido de Registro de Programa de Computador')." -ForegroundColor White
Write-Host " 3. Pague a taxa de R$ 185,00 (MEI/ME/PF)." -ForegroundColor White
Write-Host " 4. Va em 'e-Software', insira o numero da GRU e cole o HASH SHA-512 acima." -ForegroundColor White
Write-Host " 5. O INPI emitira o Certificado Oficial valido por 50 anos em cerca de 7 a 10 dias!`n" -ForegroundColor White
