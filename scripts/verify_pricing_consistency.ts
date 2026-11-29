import fs from 'node:fs';
import path from 'node:path';
import { PRICING_CONFIG, getOfferPrice, resolveCanonicalPlanKey } from '../src/lib/pricing';
import { PLANS } from '../src/lib/plans.config';

console.log('=== TESTE DE CONSISTÊNCIA DE PREÇOS & DESIGN SYSTEM PARVUS ===');

// 1. Validar Plano Starter (R$ 97 / 4 gerações / R$ 970 anual)
if (PRICING_CONFIG.starter.priceMonthly !== 97) throw new Error('Starter deve ser 97');
if (PRICING_CONFIG.starter.totalGenerationsPool !== 4) throw new Error('Starter deve ter 4 gerações');
if (PRICING_CONFIG.single_project.priceMonthly !== 97) throw new Error('Alias single_project deve ser 97');
if (getOfferPrice('plan_starter', 'monthly').amount !== 97) throw new Error('plan_starter mensal deve ser 97');
if (getOfferPrice('plan_starter', 'annual').amount !== 970) throw new Error('plan_starter anual deve ser 970');
console.log('✔ Plano Starter validado: R$ 97/mês (R$ 970/ano) com 4 gerações.');

// 2. Validar Plano Pro Builder (R$ 297 / 20 gerações / R$ 2.970 anual) e zero colisão de 'pro' (P0-04)
if (PRICING_CONFIG.pro.priceMonthly !== 297) throw new Error('Pro Builder deve ser 297');
if (PRICING_CONFIG.pro.totalGenerationsPool !== 20) throw new Error('Pro Builder deve ter 20 gerações');
if (PRICING_CONFIG.maker.priceMonthly !== 297) throw new Error('Alias maker deve ser 297');
if (getOfferPrice('plan_pro_builder', 'monthly').amount !== 297) throw new Error('plan_pro_builder mensal deve ser 297');
if (getOfferPrice('plan_pro_builder', 'annual').amount !== 2970) throw new Error('plan_pro_builder anual deve ser 2970');
if (getOfferPrice('pro', 'monthly').amount !== 297) throw new Error("Chave 'pro' deve mapear para Pro Builder (R$ 297)");
if (resolveCanonicalPlanKey('plan_pro_builder') !== 'pro') throw new Error("resolveCanonicalPlanKey('plan_pro_builder') deve ser 'pro'");
if (resolveCanonicalPlanKey('pro') !== 'pro') throw new Error("resolveCanonicalPlanKey('pro') deve ser 'pro'");
console.log('✔ Plano Pro Builder validado: R$ 297/mês (R$ 2.970/ano) com 20 gerações e zero colisão P0-04.');

// 3. Validar Plano Studio Lab (R$ 549 / 40 gerações / 3 assentos / R$ 5.490 anual)
if (PRICING_CONFIG.studio.priceMonthly !== 549) throw new Error('Studio Lab deve ser 549');
if (PRICING_CONFIG.studio.totalGenerationsPool !== 40) throw new Error('Studio Lab deve ter 40 gerações');
if (getOfferPrice('plan_studio_lab', 'monthly').amount !== 549) throw new Error('plan_studio_lab mensal deve ser 549');
if (getOfferPrice('plan_studio_lab', 'annual').amount !== 5490) throw new Error('plan_studio_lab anual deve ser 5.490');
if (resolveCanonicalPlanKey('plan_studio_lab') !== 'studio') throw new Error("resolveCanonicalPlanKey('plan_studio_lab') deve ser 'studio'");
console.log('✔ Plano Studio Lab validado: R$ 549/mês (R$ 5.490/ano) com 40 gerações.');

// 4. Validar PLANS sincronizado
if (PLANS.starter.price !== 97) throw new Error('PLANS starter diverge');
if (PLANS.pro.price !== 297) throw new Error('PLANS pro diverge');
if (PLANS.studio.price !== 549) throw new Error('PLANS studio diverge');
if (PLANS.free.exportCredits !== 0) throw new Error('PLANS free deve bloquear exportação');
console.log('✔ PLANS config sincronizado perfeitamente.');

// 5. Varredura estática zero-leak em src/, public/ e index.html (P1-05, P2-01)
function walkFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else if (/\.(ts|tsx|css|html|txt|xml|webmanifest)$/i.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const scanTargets = [
  ...walkFiles(path.resolve(process.cwd(), 'src')),
  ...walkFiles(path.resolve(process.cwd(), 'public')),
  path.resolve(process.cwd(), 'index.html')
];

const violations: string[] = [];
for (const filePath of scanTargets) {
  const rel = path.relative(process.cwd(), filePath);
  const content = fs.readFileSync(filePath, 'utf8');

  if (/\b(1\.290|2\.890|6\.900)\b/.test(content)) {
    violations.push(`[PREÇO LEGADO] ${rel}`);
  }
  if (/\bNF-e\b/.test(content)) {
    violations.push(`[NF-e EM VEZ DE NFS-e] ${rel}`);
  }
  if (rel.startsWith('src/') || rel === 'index.html') {
    if (/#00ff88|#00d4ff|#9b59b6|#33ddff|rgba\(\s*0\s*,\s*212\s*,\s*255|rgba\(\s*0\s*,\s*255\s*,\s*136/i.test(content)) {
      violations.push(`[COR PROIBIDA EVENT HORIZON] ${rel}`);
    }
    if (/bg-\[var\(--fg-1\)\][^\n]*text-black|bg-white[^\n]*text-black/.test(content)) {
      violations.push(`[CONTRASTE MINERAL LIGHT QUEBRADO] ${rel}`);
    }
  }
}

if (violations.length > 0) {
  throw new Error(`Violações de consistência encontradas:\n  - ${violations.join('\n  - ')}`);
}
console.log(`✔ Varredura estática zero-leak aprovada em ${scanTargets.length} arquivos (preços, NFS-e, paleta Event Horizon e contraste).`);

console.log('TODOS OS TESTES DE INTEGRIDADE PASSARAM COM SUCESSO! 100% OK');
