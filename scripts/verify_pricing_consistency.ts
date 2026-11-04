import { PRICING_CONFIG, getOfferPrice } from '../src/lib/pricing';
import { PLANS } from '../src/lib/plans.config';

console.log('=== TESTE DE CONSISTÊNCIA DE PREÇOS PARVUS ===');

// 1. Validar Plano Starter (R$ 97 / 4 gerações)
if (PRICING_CONFIG.starter.priceMonthly !== 97) throw new Error('Starter deve ser 97');
if (PRICING_CONFIG.starter.totalGenerationsPool !== 4) throw new Error('Starter deve ter 4 gerações');
if (PRICING_CONFIG.single_project.priceMonthly !== 97) throw new Error('Alias single_project deve ser 97');
console.log('✔ Plano Starter validado: R$ 97/mês com 4 gerações.');

// 2. Validar Plano Pro Builder (R$ 297 / 20 gerações)
if (PRICING_CONFIG.pro.priceMonthly !== 297) throw new Error('Pro Builder deve ser 297');
if (PRICING_CONFIG.pro.totalGenerationsPool !== 20) throw new Error('Pro Builder deve ter 20 gerações');
if (PRICING_CONFIG.maker.priceMonthly !== 297) throw new Error('Alias maker deve ser 297');
console.log('✔ Plano Pro Builder validado: R$ 297/mês com 20 gerações.');

// 3. Validar Plano Studio Lab (R$ 549 / 40 gerações)
if (PRICING_CONFIG.studio.priceMonthly !== 549) throw new Error('Studio Lab deve ser 549');
if (PRICING_CONFIG.studio.totalGenerationsPool !== 40) throw new Error('Studio Lab deve ter 40 gerações');
console.log('✔ Plano Studio Lab validado: R$ 549/mês com 40 gerações.');

// 4. Validar Ofertas mensais e anuais
const annualStudio = getOfferPrice('studio', 'annual');
if (annualStudio.amount !== 5490) throw new Error('Studio anual deve ser 5.490');
console.log('✔ Anual Studio Lab validado: R$ 5.490 à vista (2 meses grátis).');

// 5. Validar PLANS sincronizado
if (PLANS.starter.price !== 97) throw new Error('PLANS starter diverge');
if (PLANS.pro.price !== 297) throw new Error('PLANS pro diverge');
if (PLANS.studio.price !== 549) throw new Error('PLANS studio diverge');
if (PLANS.free.exportCredits !== 0) throw new Error('PLANS free deve bloquear exportação');
console.log('✔ PLANS config sincronizado perfeitamente.');

console.log('TODOS OS TESTES DE INTEGRIDADE PASSARAM COM SUCESSO! 100% OK');
