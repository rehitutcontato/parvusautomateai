import assert from 'assert';
import {
  validateJsSyntax,
  sanitizeAndRepairServerJs,
  sanitizeAndRepairPackageJson,
  generate1ClickLaunchers,
  generateRobustDefaultServer
} from '../src/lib/serverSanitizer';

console.log('=== TEST SUITE: SERVER SANITIZER & 1-CLICK LAUNCHERS ===\n');

// --- 1. TEST SYNTAX VALIDATOR ---
console.log('--- 1. Testing validateJsSyntax ---');
const validCode = 'const a = 1; function test() { return a + 2; }';
assert.strictEqual(validateJsSyntax(validCode).valid, true, 'Valid code must pass syntax check');

const brokenCode = 'const { z, ZodError }';
const brokenCheck = validateJsSyntax(brokenCode);
assert.strictEqual(brokenCheck.valid, false, 'Incomplete destructuring must fail syntax check');
console.log('[PASS] validateJsSyntax accurately flags invalid code:', brokenCheck.error);

// --- 2. TEST USER REPORTED ERROR AUTO-REPAIR (MULTIPLE REAL-WORLD PATTERNS) ---
console.log('\n--- 2. Testing User Reported Error: const { z, ZodError } ---');
const aiCodeWithUserBug = `
const express = require('express');
const cors = require('cors');
const { z, ZodError }

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(3000, () => {
  console.log('Server running on 3000');
});
`;

const repairedCode = sanitizeAndRepairServerJs(aiCodeWithUserBug, { projectName: 'Pinta Parvus' });
assert.ok(repairedCode.includes("const { z, ZodError } = require('zod');"), 'Must repair uninitialized zod destructuring');
const syntaxResult = validateJsSyntax(repairedCode);
assert.strictEqual(syntaxResult.valid, true, `Repaired code must have 100% valid syntax, got error: ${syntaxResult.error}`);
console.log('[PASS] User bug "const { z, ZodError }" successfully repaired into valid JS.');

// Test 2B: Destructuring followed by comment
console.log('--- 2B. Testing Destructuring with trailing comment ---');
const codeWithComment = `
const express = require('express');
const { z, ZodError } // Schemas de validação para cálculo de markup
const app = express();
app.listen(3000);
`;
const repairedWithComment = sanitizeAndRepairServerJs(codeWithComment, { projectName: 'Markup Engine' });
assert.ok(repairedWithComment.includes("const { z, ZodError } = require('zod'); // Schemas de validação"), 'Must repair destructuring while preserving comments');
assert.strictEqual(validateJsSyntax(repairedWithComment).valid, true, 'Code with trailing comments must be syntactically valid');
console.log('[PASS] Destructuring with trailing comments successfully sanitized.');

// Test 2C: Hybrid ES module / CommonJS syntax from LLMs
console.log('--- 2C. Testing Hybrid "const { z, ZodError } from \'zod\'" ---');
const hybridCode = `
const express from 'express';
const { z, ZodError } from 'zod';
const app = express();
app.listen(3000);
`;
const repairedHybrid = sanitizeAndRepairServerJs(hybridCode, { projectName: 'Hybrid System' });
assert.ok(repairedHybrid.includes("const { z, ZodError } = require('zod');"), 'Must transpile hybrid destructuring from');
assert.ok(repairedHybrid.includes("const express = require('express');"), 'Must transpile hybrid const from');
assert.strictEqual(validateJsSyntax(repairedHybrid).valid, true, 'Hybrid code must be 100% valid JS');
console.log('[PASS] Hybrid syntax "const ... from ..." successfully converted to require.');

// Test 2D: Pure ES Module imports and exports
console.log('--- 2D. Testing Pure ES Module imports & exports transpilation ---');
const esmCode = `
import express from 'express';
import cors from 'cors';
import { z } from 'zod';

const app = express();
app.use(cors());

export default app;
`;
const repairedEsm = sanitizeAndRepairServerJs(esmCode, { projectName: 'ESM App' });
assert.ok(repairedEsm.includes("const express = require('express');"), 'Must convert import express');
assert.ok(repairedEsm.includes("const { z } = require('zod');"), 'Must convert import { z }');
assert.ok(repairedEsm.includes("module.exports = app;"), 'Must convert export default');
assert.strictEqual(validateJsSyntax(repairedEsm).valid, true, 'Transpiled ESM must be 100% valid CommonJS');
console.log('[PASS] ES Module imports/exports successfully transpiled to CommonJS.');

// Test 2E: TypeScript type annotations removal
console.log('--- 2E. Testing TypeScript type annotations stripping ---');
const tsCode = `
const express = require('express');
interface UserPayload { id: string; name: string; }
type CalcResult = { margin: number };

const app = express();
const PORT: number = 3000;

app.get('/api/calc', (req: any, res: any) => {
  const result = { margin: 25 };
  res.json(result);
});
app.listen(PORT);
`;
const repairedTs = sanitizeAndRepairServerJs(tsCode, { projectName: 'TS Code' });
assert.ok(!repairedTs.includes('interface UserPayload'), 'Must strip interface');
assert.ok(!repairedTs.includes('type CalcResult'), 'Must strip type');
assert.strictEqual(validateJsSyntax(repairedTs).valid, true, 'Stripped TS must be 100% valid CommonJS');
console.log('[PASS] TypeScript types cleanly stripped from server.js.');

// --- 3. TEST INJECTION OF LOCAL PERSISTENCE & STATIC SERVING ---
console.log('\n--- 3. Testing Local Persistence & Static Serving ---');
assert.ok(repairedCode.includes('express.static'), 'Must serve static files');
assert.ok(repairedCode.includes('database.json'), 'Must include JSON file database persistence');
assert.ok(repairedCode.includes('/api/v1/storage'), 'Must include storage endpoints');
assert.ok(repairedCode.includes('/api/v1/storage/sync'), 'Must include bidirectional sync endpoint');
console.log('[PASS] Static file serving, persistence, and two-way sync endpoints present.');

// --- 4. TEST SEVERE SYNTAX COLLAPSE FALLBACK ---
console.log('\n--- 4. Testing Catastrophic Syntax Fallback ---');
const totallyGarbageCode = 'this is not javascript at all %%%% &&& ### random garbage';
const fallbackCode = sanitizeAndRepairServerJs(totallyGarbageCode, { projectName: 'Fallback App' });
const fallbackCheck = validateJsSyntax(fallbackCode);
assert.strictEqual(fallbackCheck.valid, true, 'Fallback server must be 100% syntactically valid');
assert.ok(fallbackCode.includes('express'), 'Fallback server must be an Express server');
assert.ok(fallbackCode.includes('database.json'), 'Fallback server must have persistence');
assert.ok(fallbackCode.includes('/api/v1/storage/sync'), 'Fallback server must have sync endpoint');
console.log('[PASS] Catastrophic code smoothly replaced with bulletproof default server.');

// --- 5. TEST PACKAGE.JSON REPAIR ---
console.log('\n--- 5. Testing sanitizeAndRepairPackageJson ---');
const emptyPkg = sanitizeAndRepairPackageJson(undefined, repairedCode, 'pinta-parvus');
const parsedPkg = JSON.parse(emptyPkg);
assert.strictEqual(parsedPkg.dependencies.express, '^4.21.2');
assert.strictEqual(parsedPkg.dependencies.cors, '^2.8.5');
assert.strictEqual(parsedPkg.dependencies.zod, '^3.23.8', 'Zod must be included in dependencies when required in server.js');
assert.strictEqual(parsedPkg.scripts.start, 'node server.js');
assert.strictEqual(parsedPkg.scripts.dev, 'node server.js');
console.log('[PASS] package.json dependencies and scripts properly repaired.');

// --- 6. TEST 1-CLICK LAUNCHERS GENERATION ---
console.log('\n--- 6. Testing 1-Click Launchers Generation ---');
const launchers = generate1ClickLaunchers('Pinta Parvus');
assert.ok(launchers.batLauncher.includes('INICIALIZADOR DE SISTEMA'), 'BAT must have header');
assert.ok(launchers.batLauncher.includes('where node'), 'BAT must check node');
assert.ok(launchers.batLauncher.includes('npm install'), 'BAT must auto install packages');
assert.ok(launchers.batLauncher.includes('ping -n 3 127.0.0.1'), 'BAT must use reliable ping delay without redirection errors');
assert.ok(launchers.batLauncher.includes('start http://localhost:3000'), 'BAT must open browser');

assert.ok(launchers.shLauncher.includes('command -v node'), 'Shell launcher must check node');
assert.ok(launchers.shLauncher.includes('npm install'), 'Shell launcher must auto install packages');

assert.ok(launchers.desktopShortcutBat.includes('CreateShortcut'), 'Desktop shortcut BAT must create .lnk');
assert.ok(launchers.desktopShortcutBat.includes('cscript //nologo'), 'Desktop shortcut BAT must have native VBScript fallback');
assert.ok(launchers.desktopShortcutBat.includes("Join-Path $d '%SHORTCUT_NAME%.lnk'"), 'Desktop shortcut BAT must use safe quotes in PowerShell');

assert.ok(launchers.readmeTxt.includes('INICIAR_SISTEMA.bat'), 'Readme must guide user to INICIAR_SISTEMA.bat');
assert.ok(launchers.initialDatabaseJson.includes('Pinta Parvus'), 'Database seed must contain project name');
assert.ok(launchers.initialDatabaseJson.includes('__localStorage__'), 'Database seed must contain localStorage persistence root');
console.log('[PASS] All 1-click launcher files generated with complete specifications.');

console.log('\n======================================================');
console.log('ALL SERVER SANITIZER TESTS PASSED SUCCESSFULLY! (100% OK)');
console.log('======================================================\n');
