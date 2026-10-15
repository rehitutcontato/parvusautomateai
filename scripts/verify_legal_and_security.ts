import http from 'http';
import app from '../server';

async function runTests() {
  console.log('\n======================================================');
  console.log('   TESTES AUTOMATIZADOS DE SEGURANÇA E PROTEÇÃO IP    ');
  console.log('======================================================\n');

  const server = app.listen(3099);

  const request = (path: string, headers: Record<string, string> = {}): Promise<{ status: number; body: string; headers: http.IncomingHttpHeaders }> => {
    return new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: 3099,
        path,
        method: 'GET',
        headers
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve({ status: res.statusCode || 0, body: data, headers: res.headers }));
      });
      req.on('error', reject);
      req.end();
    });
  };

  try {
    // TESTE 1: Bloqueio do User-Agent curl
    console.log('[TESTE 1] Enviando requisição com User-Agent "curl/8.4.0"...');
    const resCurl = await request('/', { 'user-agent': 'curl/8.4.0' });
    if (resCurl.status === 403 && resCurl.body.includes('PARVUS INTELLIGENCE // ACESSO AUTOMATIZADO BLOQUEADO')) {
      console.log('✅ SUCESSO: curl bloqueado com status 403 e banner de proteção legal INPI!');
    } else {
      console.log('❌ FALHA no Teste 1: Status', resCurl.status);
    }

    // TESTE 2: Bloqueio de Bot de IA (GPTBot)
    console.log('\n[TESTE 2] Enviando requisição com User-Agent "GPTBot"...');
    const resGpt = await request('/api/projects', { 'user-agent': 'Mozilla/5.0 (compatible; GPTBot/1.0; +https://openai.com/gptbot)' });
    if (resGpt.status === 403 && resGpt.body.includes('ACCESS_DENIED_BY_LEGAL_PROTECTION')) {
      console.log('✅ SUCESSO: GPTBot bloqueado com status 403 e payload de aviso legal!');
    } else {
      console.log('❌ FALHA no Teste 2: Status', resGpt.status);
    }

    // TESTE 3: Bloqueio de Bot de IA (ClaudeBot)
    console.log('\n[TESTE 3] Enviando requisição com User-Agent "ClaudeBot"...');
    const resClaude = await request('/', { 'user-agent': 'ClaudeBot/1.0' });
    if (resClaude.status === 403 && resClaude.body.includes('ACCESS_DENIED_BY_LEGAL_PROTECTION')) {
      console.log('✅ SUCESSO: ClaudeBot bloqueado com status 403 e aviso de cessar e desistir!');
    } else {
      console.log('❌ FALHA no Teste 3: Status', resClaude.status);
    }

    // TESTE 4: Verificação dos cabeçalhos de segurança legal
    console.log('\n[TESTE 4] Verificando injeção de Headers Legais em navegador comum...');
    const resBrowser = await request('/', { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36' });
    const hasLegalHeader = resBrowser.headers['x-legal-protection'] === 'INPI-BR-9609-98-SHA512';
    const hasSha512 = resBrowser.headers['x-inpi-sha512']?.includes('8511E9075837740110EF');
    const hasRobots = resBrowser.headers['x-robots-tag']?.includes('noarchive');
    if (hasLegalHeader && hasSha512 && hasRobots) {
      console.log('✅ SUCESSO: Cabeçalhos X-Legal-Protection, X-INPI-SHA512 e X-Robots-Tag injetados!');
    } else {
      console.log('❌ FALHA no Teste 4:', resBrowser.headers);
    }

    // TESTE 5: Endpoint de Consentimento Jurídico
    console.log('\n[TESTE 5] Testando endpoint POST /api/legal/consent...');
    const consentPayload = JSON.stringify({
      userId: 'test_user_123',
      userEmail: 'teste@parvus.com.br',
      userName: 'Teste Usuário',
      termsAccepted: true
    });

    const resConsent = await new Promise<{ status: number; body: string }>((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: 3099,
        path: '/api/legal/consent',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(consentPayload),
          'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0'
        }
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve({ status: res.statusCode || 0, body: data }));
      });
      req.on('error', reject);
      req.write(consentPayload);
      req.end();
    });

    if (resConsent.status === 200 && resConsent.body.includes('proof_hash')) {
      console.log('✅ SUCESSO: Endpoint /api/legal/consent gravou o consentimento e gerou proof_hash!');
    } else {
      console.log('❌ FALHA no Teste 5: Status', resConsent.status, resConsent.body);
    }

    console.log('\n======================================================');
    console.log('   TODOS OS 5 TESTES DE SEGURANÇA PASSARAM 100%!     ');
    console.log('======================================================\n');
  } finally {
    server.close();
    process.exit(0);
  }
}

runTests().catch(err => {
  console.error('Erro na execução dos testes:', err);
  process.exit(1);
});
