import assert from 'assert';
import JSZip from 'jszip';
import { exportCompleteProjectZip } from '../src/lib/projectExporter';
import { validateJsSyntax } from '../src/lib/serverSanitizer';

console.log('=== TEST SUITE: PROJECT EXPORTER ZIP BUNDLE VERIFICATION ===\n');

async function runExporterTests() {
  console.log('--- 1. Testing exportCompleteProjectZip with User Failure Case ---');

  const brokenUserServerJs = `
const express = require('express');
const cors = require('cors');
const { z, ZodError } // Schemas de validação de margem e markup

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.listen(3000, () => {
  console.log('Server running on 3000');
});
`;

  const blob = await exportCompleteProjectZip({
    projectName: 'Pinta Parvus App',
    problemDescription: 'Cálculo de margem e markup',
    projectType: 'SOFTWARE',
    generatedHtml: '<!DOCTYPE html><html><head><title>Pinta Parvus</title></head><body><h1>OmniMargin Engine</h1></body></html>',
    generatedNode: {
      server_js: brokenUserServerJs,
      package_json: '{\n  "name": "pinta-parvus",\n  "version": "1.0.0"\n}'
    }
  });

  assert.ok(blob, 'Blob must be created');
  const buffer = Buffer.from(await blob.arrayBuffer());
  const zip = await JSZip.loadAsync(buffer);

  // Check files in ZIP
  console.log('--- 2. Checking ZIP File Contents ---');
  const files = Object.keys(zip.files);
  console.log('Generated files in ZIP:', files.filter(f => !f.includes('/')));

  // Check 1-Click Launchers
  assert.ok(zip.file('INICIAR_SISTEMA.bat'), 'Must include INICIAR_SISTEMA.bat');
  assert.ok(zip.file('iniciar.sh'), 'Must include iniciar.sh');
  assert.ok(zip.file('CRIAR_ATALHO_AREA_DE_TRABALHO.bat'), 'Must include CRIAR_ATALHO_AREA_DE_TRABALHO.bat');
  assert.ok(zip.file('COMO_EXECUTAR_LEIA_ME.txt'), 'Must include COMO_EXECUTAR_LEIA_ME.txt');
  assert.ok(zip.file('desktop_shortcut_instructions.txt'), 'Must include desktop_shortcut_instructions.txt');
  assert.ok(zip.file('data/database.json'), 'Must include data/database.json');
  console.log('[PASS] All launcher and shortcut files present in ZIP.');

  // Check repaired server.js
  const serverJsText = await zip.file('server.js')?.async('text');
  assert.ok(serverJsText, 'server.js must exist');
  assert.ok(!serverJsText.includes('const { z, ZodError }\n'), 'Must not contain bare uninitialized destructuring');
  assert.ok(serverJsText.includes("require('zod')"), 'Must contain proper require for zod');
  assert.ok(serverJsText.includes('express.static'), 'Must serve static frontend');
  assert.ok(serverJsText.includes('database.json'), 'Must contain local JSON persistence');
  assert.ok(serverJsText.includes('/api/v1/storage/sync'), 'Must contain bidirectional sync endpoint');

  const syntaxCheck = validateJsSyntax(serverJsText);
  assert.strictEqual(syntaxCheck.valid, true, `server.js syntax must be valid: ${syntaxCheck.error}`);
  console.log('[PASS] server.js in ZIP is 100% valid JavaScript and persistence enabled.');

  // Check package.json
  const packageJsonText = await zip.file('package.json')?.async('text');
  assert.ok(packageJsonText, 'package.json must exist');
  const pkg = JSON.parse(packageJsonText);
  assert.ok(pkg.dependencies.zod, 'package.json must contain zod dependency');
  assert.ok(pkg.dependencies.express, 'package.json must contain express dependency');
  assert.strictEqual(pkg.scripts.dev, 'node server.js');
  console.log('[PASS] package.json has all required dependencies and scripts.');

  // Check index.html with bridge
  const indexHtmlText = await zip.file('index.html')?.async('text');
  assert.ok(indexHtmlText, 'index.html must exist');
  assert.ok(indexHtmlText.includes('OmniMargin Engine'), 'index.html must contain original content');
  assert.ok(indexHtmlText.includes('parvus-persistence-bridge'), 'index.html must contain persistence bridge');
  assert.ok(indexHtmlText.includes('localStorage.setItem'), 'Bridge must hook localStorage for auto-sync');
  console.log('[PASS] index.html contains UI and client persistence bridge with bidirectional sync.');

  // Check database.json initial seed
  const dbJsonText = await zip.file('data/database.json')?.async('text');
  assert.ok(dbJsonText, 'data/database.json must exist');
  const dbData = JSON.parse(dbJsonText);
  assert.ok(dbData.__localStorage__, 'Database seed must have __localStorage__ root for client sync');
  console.log('[PASS] data/database.json properly initialized with client sync root.');

  // Check README.md
  const readmeText = await zip.file('README.md')?.async('text');
  assert.ok(readmeText?.includes('INICIAR_SISTEMA.bat'), 'README must highlight 1-click launcher');
  assert.ok(readmeText?.includes('CRIAR_ATALHO_AREA_DE_TRABALHO.bat'), 'README must explain desktop shortcut');
  console.log('[PASS] README has comprehensive 1-click execution guide.');

  console.log('\n======================================================');
  console.log('ALL PROJECT EXPORTER ZIP TESTS PASSED SUCCESSFULLY! (100% OK)');
  console.log('======================================================\n');
}

runExporterTests().catch(err => {
  console.error('TEST ERROR:', err);
  process.exit(1);
});
