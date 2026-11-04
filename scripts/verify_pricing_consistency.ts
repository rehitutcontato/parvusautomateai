import { PRICING_CONFIG, getOfferPrice, getExpectedMinimumPrice } from '../src/lib/pricing';
import { PLANS } from '../src/lib/plans.config';

console.log('=== TESTE DE CONSISTÊNCIA DE PREÇOS ===');

// 1. Validar Single Project
if (PRICING_CONFIG.single_project.priceMonthly !== 97) throw new Error('Single project deve ser 97');
if (PRICING_CONFIG.single_project.totalGenerationsPool !== 4) throw new Error('Single project deve ter 4 gerações');
console.log('✔ Passe Avulso validado: R$ 97 com 4 cotas unificadas.');

// 2. Validar Maker Pro
if (PRICING_CONFIG.maker.priceMonthly !== 249) throw new Error('Maker deve ser 249');
if (PRICING_CONFIG.maker.totalGenerationsPool !== 15) throw new Error('Maker deve ter 15 gerações');
console.log('✔ Maker Pro validado: R$ 249 com 15 cotas unificadas.');

// 3. Validar Studio Integrador
if (PRICING_CONFIG.studio.priceMonthly !== 549) throw new Error('Studio deve ser 549');
if (PRICING_CONFIG.studio.totalGenerationsPool !== 40) throw new Error('Studio deve ter 40 gerações');
console.log('✔ Studio Integrador validado: R$ 549 com 40 cotas unificadas.');

// 4. Validar Corporate Squad
if (PRICING_CONFIG.corporate.priceMonthly !== 1290) throw new Error('Corporate deve ser 1290');
if (PRICING_CONFIG.corporate.totalGenerationsPool !== 120) throw new Error('Corporate deve ter 120 gerações');
console.log('✔ Corporate Squad validado: R$ 1.290 com 120 cotas unificadas e 5 assentos.');

// 5. Validar Enterprise
if (PRICING_CONFIG.enterprise.priceMonthly !== 3490) throw new Error('Enterprise deve ser 3490');
if (PRICING_CONFIG.enterprise.totalGenerationsPool !== 350) throw new Error('Enterprise deve ter 350 gerações');
console.log('✔ Enterprise validado: a partir de R$ 3.490 com 350 cotas.');

// 6. Validar Ofertas mensais e anuais
const annualStudio = getOfferPrice('studio', 'annual');
if (annualStudio.amount !== 5490) throw new Error('Studio anual deve ser 5.490');
console.log('✔ Anual Studio validado: R$ 5.490 à vista (2 meses grátis).');

// 7. Validar PLANS sincronizado
if (PLANS.single_project.price !== 97) throw new Error('PLANS single_project diverge');
if (PLANS.maker.price !== 249) throw new Error('PLANS maker diverge');
if (PLANS.studio.price !== 549) throw new Error('PLANS studio diverge');
if (PLANS.corporate.price !== 1290) throw new Error('PLANS corporate diverge');
if (PLANS.enterprise.price !== 3490) throw new Error('PLANS enterprise diverge');
console.log('✔ PLANS config sincronizado perfeitamente.');

console.log('TODOS OS TESTES DE INTEGRIDADE PASSARAM COM SUCESSO! 100% OK');
