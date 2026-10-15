// ============================================================================
// VERIFICAÇÃO AUTOMATIZADA: PARVUS INTELLIGENCE V2.0 MONETIZATION & PAYWALL
// ============================================================================

import assert from "assert";
import {
  applyServerPaywall,
  generateQrCodeSvg,
  buildCompleteProjectZipBuffer,
  inMemoryTransactions,
  inMemoryProjects,
  inMemoryAuditLogs,
  TransactionRecord,
  ProjectRecord
} from "../src/lib/monetizationService";
import { PLANS } from "../src/lib/plans.config";
import { temAcesso, getBadgePlano } from "../src/lib/permissions";
import { formatSafeTimestamp } from "../src/lib/iotRepairHelper";
import JSZip from "jszip";

async function runTests() {
  console.log("================================================================");
  console.log("🧪 INICIANDO BATERIA DE TESTES: PARVUS INTELLIGENCE V2.0 MONETIZATION");
  console.log("================================================================\n");

  let passed = 0;
  let failed = 0;

  function test(name: string, fn: () => void | Promise<void>) {
    try {
      fn();
      console.log(`✅ [PASS] ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`❌ [FAIL] ${name}`);
      console.error(`   Detalhe: ${err.message}`);
      failed++;
    }
  }

  // --- MÓDULO 1: PAYWALL & TRUNCAMENTO ---
  console.log("--- 1. TESTES DO PAYWALL SERVER-SIDE (15 LINHAS) ---");
  
  test("applyServerPaywall lida com string vazia ou undefined", () => {
    assert.strictEqual(applyServerPaywall(""), "");
    assert.strictEqual(applyServerPaywall(undefined as any), "");
  });

  test("applyServerPaywall não trunca códigos com 15 linhas ou menos", () => {
    const shortCode = Array.from({ length: 12 }, (_, i) => `console.log("linha ${i}");`).join("\n");
    assert.strictEqual(applyServerPaywall(shortCode), shortCode);
  });

  test("applyServerPaywall trunca códigos com mais de 15 linhas e inclui aviso", () => {
    const longCode = Array.from({ length: 50 }, (_, i) => `const x${i} = ${i};`).join("\n");
    const truncated = applyServerPaywall(longCode, 15);
    const lines = truncated.split("\n");
    // As primeiras 15 linhas devem ser idênticas ao código original
    assert.strictEqual(lines.slice(0, 15).join("\n"), longCode.split("\n").slice(0, 15).join("\n"));
    assert.ok(truncated.includes("[CONTEÚDO TRUNCADO PELO PAYWALL PARVUS INTELLIGENCE V2.0]"));
    assert.ok(truncated.includes("50 linhas de código-fonte profissional"));
    assert.ok(truncated.includes("R$ 97,00"));
  });

  // --- MÓDULO 2: QR CODE PIX VETORIAL SVG ---
  console.log("\n--- 2. TESTES DE GERAÇÃO DE QR CODE PIX (SVG PURO) ---");

  test("generateQrCodeSvg gera SVG data URI válido", () => {
    const qrDataUri = generateQrCodeSvg("00020126580014br.gov.bcb.pix0136parvus-pix-mock");
    assert.ok(qrDataUri.startsWith("data:image/svg+xml;utf8,"));
    const decoded = decodeURIComponent(qrDataUri.replace("data:image/svg+xml;utf8,", ""));
    assert.ok(decoded.includes("<svg"));
    assert.ok(decoded.includes("</svg>"));
    assert.ok(decoded.includes("PIX"));
    assert.ok(decoded.includes('fill="#00ff88"'));
  });

  // --- MÓDULO 3: PACOTE ZIP COMPLETO ---
  console.log("\n--- 3. TESTES DE EMPACOTAMENTO ZIP NO BACKEND ---");

  test("buildCompleteProjectZipBuffer gera ZIP de Software Full-Stack com launchers e estrutura completa", async () => {
    const softwareProjectData = {
      titulo: "Gestão Financeira OmniMargin",
      tipo: "SOFTWARE",
      htmlGerado: "<!DOCTYPE html><html><body><h1>OmniMargin</h1></body></html>",
      nodeGerado: {
        server_js: "const express = require('express'); const app = express(); app.listen(3000);",
        package_json: '{"name":"omnimargin","version":"1.0.0"}'
      }
    };

    const zipBuffer = await buildCompleteProjectZipBuffer(softwareProjectData);
    assert.ok(zipBuffer.length > 500);

    const jszip = new JSZip();
    const unzipped = await jszip.loadAsync(zipBuffer);
    
    // Verifica arquivos essenciais de Software Full-Stack
    assert.ok(unzipped.file("index.html"), "index.html deve existir");
    assert.ok(unzipped.file("server.js"), "server.js deve existir");
    assert.ok(unzipped.file("package.json"), "package.json deve existir");
    assert.ok(unzipped.file("start.bat"), "start.bat deve existir");
    assert.ok(unzipped.file("start.sh"), "start.sh deve existir");
    assert.ok(unzipped.file("INICIAR_SISTEMA.bat"), "INICIAR_SISTEMA.bat deve existir");
    assert.ok(unzipped.file("iniciar.sh"), "iniciar.sh deve existir");
    assert.ok(unzipped.file("CRIAR_ATALHO_AREA_DE_TRABALHO.bat"), "CRIAR_ATALHO_AREA_DE_TRABALHO.bat deve existir");
    assert.ok(unzipped.file("README.md"), "README.md deve existir");
    assert.ok(unzipped.file("schema.sql"), "schema.sql deve existir");
    assert.ok(unzipped.file("Dockerfile"), "Dockerfile deve existir");
    assert.ok(unzipped.file("docker-compose.yml"), "docker-compose.yml deve existir");
  });

  test("buildCompleteProjectZipBuffer gera ZIP Canônico de Hardware & IoT Industrial (Zero Duplicação)", async () => {
    const iotProjectData = {
      titulo: "Monitor Industrial de pH e Turbidez",
      tipo: "iot",
      full_source_payload: {
        placa: "ESP32 WROOM-32",
        componentes: [
          { nome: "Sensor de pH Industrial", pino_sugerido: "GPIO 34 (ADC)" },
          { nome: "Sensor de Turbidez Óptico", pino_sugerido: "GPIO 35 (ADC)" },
          { nome: "Bomba Dosadora Peristáltica", pino_sugerido: "GPIO 25" }
        ],
        codigo: {
          codigo_completo: "#include <WiFi.h>\nvoid setup() { Serial.begin(115200); }\nvoid loop() {}"
        }
      }
    };

    const zipBuffer = await buildCompleteProjectZipBuffer(iotProjectData);
    assert.ok(zipBuffer.length > 500);

    const jszip = new JSZip();
    const unzipped = await jszip.loadAsync(zipBuffer);

    // Árvore Canônica sem duplicações
    assert.ok(unzipped.file("firmware/src/main.cpp"), "firmware/src/main.cpp deve existir");
    assert.ok(!unzipped.file("firmware/main.cpp"), "firmware/main.cpp NÃO deve ser duplicado");
    assert.ok(!unzipped.file("firmware/firmware.ino"), "firmware/firmware.ino NÃO deve ser duplicado");
    assert.ok(unzipped.file("firmware/include/config.h"), "firmware/include/config.h deve existir");
    assert.ok(unzipped.file("firmware/platformio.ini"), "firmware/platformio.ini deve existir");

    assert.ok(unzipped.file("hardware/esquema.svg"), "hardware/esquema.svg deve existir");
    assert.ok(!unzipped.file("esquema.svg"), "esquema.svg na raiz NÃO deve ser duplicado");
    assert.ok(unzipped.file("hardware/tabela_pinagem.csv"), "hardware/tabela_pinagem.csv deve existir");
    assert.ok(unzipped.file("hardware/diagram.json"), "hardware/diagram.json deve existir");
    assert.ok(unzipped.file("hardware/wokwi.toml"), "hardware/wokwi.toml deve existir");
    assert.ok(!unzipped.file("firmware/diagram.json"), "firmware/diagram.json NÃO deve ser duplicado");

    assert.ok(unzipped.file("dashboard_web/index.html"), "dashboard_web/index.html deve existir");
    assert.ok(!unzipped.file("dashboard.html"), "dashboard.html na raiz NÃO deve ser duplicado");

    assert.ok(unzipped.file("MANUAL_DE_ENGENHARIA_E_MONTAGEM.md"), "MANUAL_DE_ENGENHARIA_E_MONTAGEM.md na raiz deve existir");
    assert.ok(!unzipped.file("GUIA_MONTAGEM_REAL.md"), "GUIA_MONTAGEM_REAL.md NÃO deve ser duplicado");
    assert.ok(!unzipped.file("hardware/MANUAL_DE_ENGENHARIA_E_MONTAGEM.md"), "hardware/MANUAL_DE_ENGENHARIA_E_MONTAGEM.md NÃO deve ser duplicado");

    assert.ok(unzipped.file("MANUAL_INTERATIVO.html"), "MANUAL_INTERATIVO.html na raiz deve existir");
    assert.ok(!unzipped.file("hardware/MANUAL_INTERATIVO.html"), "hardware/MANUAL_INTERATIVO.html NÃO deve ser duplicado");

    assert.ok(unzipped.file("server/server.js"), "server/server.js deve existir");
    assert.ok(unzipped.file("server/docker-compose.yml"), "server/docker-compose.yml deve existir");
    assert.ok(unzipped.file("companion_bridge/companion_bridge.py"), "companion_bridge/companion_bridge.py deve existir");
  });

  // --- MÓDULO 4: PLANOS & PERMISSÕES V2.0 ---
  console.log("\n--- 4. TESTES DE TABELA DE PLANOS & PERMISSÕES V2.0 ---");

  test("PLANS contém exatamente as opções comerciais exigidas", () => {
    assert.ok(PLANS.free, "Free Trial deve existir");
    assert.strictEqual(PLANS.free.price, 0);

    assert.ok(PLANS.single_project, "Passe Projeto Avulso deve existir");
    assert.strictEqual(PLANS.single_project.price, 97);

    assert.ok(PLANS.pro, "Plano Pro Maker deve existir");
    assert.strictEqual(PLANS.pro.price, 297);
    assert.strictEqual(PLANS.pro.generations, 25);

    assert.ok(PLANS.agency, "Plano Agency & B2B deve existir");
    assert.strictEqual(PLANS.agency.price, 897);
    assert.strictEqual(PLANS.agency.generations, 75);
  });

  test("temAcesso respeita a matriz de permissões comerciais", () => {
    // Free não acessa monitor IoT nem export ilimitado
    assert.strictEqual(temAcesso("free", "iot_monitor"), false);
    assert.strictEqual(temAcesso("free", "export_unlimited"), false);
    assert.strictEqual(temAcesso("free", "painel_admin"), false);

    // Pro acessa monitor IoT e export ilimitado, mas não admin
    assert.strictEqual(temAcesso("pro", "iot_monitor"), true);
    assert.strictEqual(temAcesso("pro", "export_unlimited"), true);
    assert.strictEqual(temAcesso("pro", "painel_admin"), false);

    // Agency acessa agency_mode
    assert.strictEqual(temAcesso("agency", "agency_mode"), true);

    // Admin acessa tudo inclusive painel_admin
    assert.strictEqual(temAcesso("admin", "painel_admin"), true);
  });

  // --- MÓDULO 5: TELEMETRIA IOT TIMESTAMPS SEM REPETIÇÃO ---
  console.log("\n--- 5. TESTES DE ESPAÇAMENTO TEMPORAL IOT (5 SEGUNDOS) ---");

  test("Cálculo retroativo de timestamps garante 5 segundos sem repetição de segundos", () => {
    const totalSamples = 10;
    const baseNow = Date.now();
    const timestamps: string[] = [];

    for (let i = 0; i < totalSamples; i++) {
      const t = new Date(baseNow - (totalSamples - 1 - i) * 5000);
      timestamps.push(formatSafeTimestamp(t));
    }

    assert.strictEqual(timestamps.length, 10);
    // Cada timestamp subsequente deve ser único
    const unique = new Set(timestamps);
    assert.strictEqual(unique.size, 10, "Todos os 10 timestamps retroativos devem ter segundos distintos");
  });

  console.log("\n================================================================");
  console.log(`🏁 RESULTADO DOS TESTES: ${passed} PASSOU | ${failed} FALHOU`);
  console.log("================================================================");

  if (failed > 0) process.exit(1);
}

runTests();
