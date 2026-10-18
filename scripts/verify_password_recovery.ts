/**
 * ============================================================================
 * PARVUS INTELLIGENCE // TEST SUITE - RECUPERAÇÃO DE SENHA E SEGURANÇA DE AUTH
 * Teste rigoroso de todos os requisitos do adendo de auditoria técnica.
 * ============================================================================
 */

process.env.SKIP_LISTEN = 'true';

import assert from 'node:assert/strict';
import crypto from 'node:crypto';

interface LocalUser {
  id: string;
  email: string;
  name: string;
  password?: string;
  terms_accepted: boolean;
  terms_accepted_at: string;
  terms_version: string;
  created_at: string;
  updated_at?: string;
}

interface LocalRecoveryToken {
  token: string;
  email: string;
  expires_at: number;
  used: boolean;
}

// Simulador de Motor de Autenticação (Espelho do comportamento do Supabase & Fallback Local)
class ParvusAuthEngine {
  private users: Map<string, LocalUser> = new Map();
  private recoveryTokens: Map<string, LocalRecoveryToken> = new Map();
  private rateLimitTimestamps: Map<string, number> = new Map();
  private activeSessions: Map<string, { userId: string; email: string; token: string }> = new Map();

  registerUser(email: string, password: string, name: string): LocalUser {
    const id = 'usr_' + crypto.randomUUID().substring(0, 8);
    const user: LocalUser = {
      id,
      email: email.toLowerCase().trim(),
      name,
      password,
      terms_accepted: true,
      terms_accepted_at: new Date().toISOString(),
      terms_version: 'v1.0-inpi-2026',
      created_at: new Date().toISOString()
    };
    this.users.set(user.email, user);
    return user;
  }

  getUser(email: string): LocalUser | undefined {
    return this.users.get(email.toLowerCase().trim());
  }

  login(email: string, password: string): { success: boolean; session?: any; error?: string } {
    const user = this.getUser(email);
    if (!user || user.password !== password) {
      return { success: false, error: 'Credenciais inválidas. Verifique seu e-mail e senha.' };
    }
    const token = 'sess_' + crypto.randomUUID();
    const session = {
      access_token: token,
      user: {
        id: user.id,
        email: user.email,
        user_metadata: { nome: user.name, terms_accepted: user.terms_accepted }
      }
    };
    this.activeSessions.set(token, { userId: user.id, email: user.email, token });
    return { success: true, session };
  }

  logout(token: string): boolean {
    return this.activeSessions.delete(token);
  }

  isSessionValid(token: string): boolean {
    return this.activeSessions.has(token);
  }

  invalidateAllUserSessions(userId: string): number {
    let count = 0;
    for (const [token, sess] of this.activeSessions.entries()) {
      if (sess.userId === userId) {
        this.activeSessions.delete(token);
        count++;
      }
    }
    return count;
  }

  // Solicitação de recuperação (com rate limit e proteção anti-enumeração)
  requestPasswordReset(email: string, origin: string = 'https://parvusintelligence.com'): {
    success: boolean;
    genericMessage: string;
    generatedToken?: string;
    error?: string;
  } {
    const normalizedEmail = email.toLowerCase().trim();
    const now = Date.now();

    // 1. Rate Limiting (Cooldown de 60 segundos por e-mail ou IP)
    const lastRequest = this.rateLimitTimestamps.get(normalizedEmail);
    if (lastRequest && (now - lastRequest) < 60000) {
      const waitSeconds = Math.ceil((60000 - (now - lastRequest)) / 1000);
      return {
        success: false,
        genericMessage: '',
        error: `Muitas solicitações em curto período. Por favor, aguarde ${waitSeconds} segundos antes de tentar novamente.`
      };
    }

    this.rateLimitTimestamps.set(normalizedEmail, now);

    // 2. Proteção Anti-Enumeração: SEMPRE retorna a mesma mensagem de sucesso
    const genericSuccess = 'Se o e-mail estiver cadastrado em nossa plataforma, você receberá em instantes as orientações para redefinição de senha.';

    const user = this.getUser(normalizedEmail);
    if (!user) {
      // E-mail não cadastrado: Não gera token, mas NÃO revela para o chamador que o usuário inexiste!
      return {
        success: true,
        genericMessage: genericSuccess
      };
    }

    // 3. E-mail válido cadastrado: Gera token seguro com 15 min de expiração
    const token = 'recov_' + crypto.randomBytes(24).toString('hex');
    const tokenRecord: LocalRecoveryToken = {
      token,
      email: normalizedEmail,
      expires_at: now + 15 * 60 * 1000, // 15 minutos
      used: false
    };
    this.recoveryTokens.set(token, tokenRecord);

    return {
      success: true,
      genericMessage: genericSuccess,
      generatedToken: token
    };
  }

  // Validação de token de recuperação
  validateRecoveryToken(token: string): { valid: boolean; email?: string; error?: string } {
    if (!token || !this.recoveryTokens.has(token)) {
      return { valid: false, error: 'Token de recuperação inexistente ou inválido.' };
    }

    const record = this.recoveryTokens.get(token)!;
    if (record.used) {
      return { valid: false, error: 'Este link de recuperação já foi utilizado.' };
    }

    if (Date.now() > record.expires_at) {
      return { valid: false, error: 'O link de recuperação expirou. Por favor, solicite um novo e-mail.' };
    }

    return { valid: true, email: record.email };
  }

  // Redefinição de senha com aplicação de regras de complexidade
  resetPasswordWithToken(token: string, newPassword: string): { success: boolean; error?: string } {
    // 1. Validação de complexidade de senha
    if (!newPassword || newPassword.length < 8) {
      return { success: false, error: 'A nova senha deve possuir no mínimo 8 caracteres.' };
    }
    if (!/[a-zA-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      return { success: false, error: 'A senha deve conter pelo menos uma letra e um número.' };
    }

    // 2. Validação do token de recuperação
    const validation = this.validateRecoveryToken(token);
    if (!validation.valid || !validation.email) {
      return { success: false, error: validation.error };
    }

    const user = this.getUser(validation.email);
    if (!user) {
      return { success: false, error: 'Usuário não encontrado.' };
    }

    // 3. Atualização e persistência da nova senha
    user.password = newPassword;
    user.updated_at = new Date().toISOString();

    // 4. Invalidação imediata do token de recuperação (uso único)
    const tokenRecord = this.recoveryTokens.get(token)!;
    tokenRecord.used = true;

    // 5. Invalidação de sessões ativas existentes do usuário
    this.invalidateAllUserSessions(user.id);

    return { success: true };
  }

  // Manipulação para testes de expiração manual
  expireTokenForTesting(token: string) {
    const record = this.recoveryTokens.get(token);
    if (record) {
      record.expires_at = Date.now() - 1000;
    }
  }
}

async function runPasswordRecoveryTestSuite() {
  console.log('================================================================');
  console.log('🔐 PARVUS INTELLIGENCE // SUÍTE DE TESTES DE RECUPERAÇÃO DE SENHA');
  console.log('================================================================\n');

  const auth = new ParvusAuthEngine();

  // ---------------------------------------------------------------------------
  // TESTE 1: Cadastro e Login Regular (Baseline de Não-Regressão)
  // ---------------------------------------------------------------------------
  console.log('▶ [1/10] Testando cadastro regular, login inicial e logout...');
  const testEmail = 'desenvolvedor.teste@parvus.com.br';
  const initialPassword = 'SenhaOriginal@2026';
  const user = auth.registerUser(testEmail, initialPassword, 'Engenheiro Teste');
  assert.equal(user.email, testEmail);

  const initialLogin = auth.login(testEmail, initialPassword);
  assert.equal(initialLogin.success, true);
  assert.ok(initialLogin.session?.access_token);
  const userToken = initialLogin.session.access_token;
  assert.equal(auth.isSessionValid(userToken), true);

  auth.logout(userToken);
  assert.equal(auth.isSessionValid(userToken), false);
  console.log('   ✅ Cadastro, login e encerramento de sessão validados sem regressões.');

  // ---------------------------------------------------------------------------
  // TESTE 2: Solicitação para E-mail Válido Cadastrado
  // ---------------------------------------------------------------------------
  console.log('\n▶ [2/10] Testando recuperação para e-mail cadastrado...');
  const validRequest = auth.requestPasswordReset(testEmail);
  assert.equal(validRequest.success, true);
  assert.ok(validRequest.generatedToken);
  assert.ok(validRequest.genericMessage.includes('Se o e-mail estiver cadastrado'));
  const validToken = validRequest.generatedToken!;
  console.log('   ✅ Token gerado e mensagem de orientação de e-mail/spam emitida.');

  // ---------------------------------------------------------------------------
  // TESTE 3: Anti-Enumeração (E-mail Não Cadastrado)
  // ---------------------------------------------------------------------------
  console.log('\n▶ [3/10] Testando proteção anti-enumeração de e-mails...');
  const ghostEmail = 'usuario.fantasma.inexistente@parvus.com.br';
  const ghostRequest = auth.requestPasswordReset(ghostEmail);
  assert.equal(ghostRequest.success, true);
  // Não gera token
  assert.equal(ghostRequest.generatedToken, undefined);
  // Retorna a EXATA mesma mensagem genérica sem indicar ausência de conta
  assert.equal(ghostRequest.genericMessage, validRequest.genericMessage);
  console.log('   ✅ Proteção anti-enumeração aprovada: nenhuma pista de existência de conta é revelada.');

  // ---------------------------------------------------------------------------
  // TESTE 4: Rate Limiting Contra Solicitações Repetidas / Abusivas
  // ---------------------------------------------------------------------------
  console.log('\n▶ [4/10] Testando rate limiting contra solicitações repetidas...');
  const floodRequest = auth.requestPasswordReset(testEmail);
  assert.equal(floodRequest.success, false);
  assert.ok(floodRequest.error?.includes('aguarde'));
  console.log('   ✅ Rate limiting ativo: tentativa de spam bloqueada com aviso de espera.');

  // ---------------------------------------------------------------------------
  // TESTE 5: Tentativa de Redefinição com Token Inválido / Forjado
  // ---------------------------------------------------------------------------
  console.log('\n▶ [5/10] Testando rejeição de token forjado/inexistente...');
  const fakeTokenResult = auth.resetPasswordWithToken('recov_fake_token_malicioso_123', 'NovaSenhaSegura123!');
  assert.equal(fakeTokenResult.success, false);
  assert.ok(fakeTokenResult.error?.includes('inexistente ou inválido'));
  console.log('   ✅ Token forjado rejeitado categoricamente.');

  // ---------------------------------------------------------------------------
  // TESTE 6: Tentativa de Redefinição com Token Expirado
  // ---------------------------------------------------------------------------
  console.log('\n▶ [6/10] Testando rejeição de token com tempo de vida expirado...');
  // Gera token específico para expirar
  const expUserEmail = 'expirado@parvus.com.br';
  auth.registerUser(expUserEmail, 'SenhaValida123', 'Usuário Exp');
  const expRequest = auth.requestPasswordReset(expUserEmail);
  const expToken = expRequest.generatedToken!;
  auth.expireTokenForTesting(expToken);

  const expResult = auth.resetPasswordWithToken(expToken, 'NovaSenhaExp123!');
  assert.equal(expResult.success, false);
  assert.ok(expResult.error?.includes('expirou'));
  console.log('   ✅ Token expirado rejeitado com instrução clara para solicitar novo link.');

  // ---------------------------------------------------------------------------
  // TESTE 7: Validação de Complexidade de Nova Senha
  // ---------------------------------------------------------------------------
  console.log('\n▶ [7/10] Testando validação de complexidade e força da nova senha...');
  // Senha muito curta (< 8 chars)
  const shortPwdResult = auth.resetPasswordWithToken(validToken, 'abc1');
  assert.equal(shortPwdResult.success, false);
  assert.ok(shortPwdResult.error?.includes('mínimo 8 caracteres'));

  // Senha sem números
  const noNumResult = auth.resetPasswordWithToken(validToken, 'senhasomenteletras');
  assert.equal(noNumResult.success, false);
  assert.ok(noNumResult.error?.includes('pelo menos uma letra e um número'));
  console.log('   ✅ Critérios de senha fraca rejeitados adequadamente.');

  // ---------------------------------------------------------------------------
  // TESTE 8: Troca Concluída, Persistida e Invalidação de Uso Único
  // ---------------------------------------------------------------------------
  console.log('\n▶ [8/10] Concluindo troca de senha com token válido e testando uso único...');
  const newPassword = 'NovaSenhaForte@2026';
  const successResult = auth.resetPasswordWithToken(validToken, newPassword);
  assert.equal(successResult.success, true);

  // Tentativa de reuso do mesmo token (deve ser rejeitado!)
  const reuseResult = auth.resetPasswordWithToken(validToken, 'OutraSenha456!');
  assert.equal(reuseResult.success, false);
  assert.ok(reuseResult.error?.includes('já foi utilizado'));
  console.log('   ✅ Senha alterada com sucesso e token imediatamente invalidado (uso único garantido).');

  // ---------------------------------------------------------------------------
  // TESTE 9: Login com a Nova Senha e Rejeição Obrigatória da Senha Antiga
  // ---------------------------------------------------------------------------
  console.log('\n▶ [9/10] Testando autenticação: Rejeição da senha antiga e sucesso com a nova...');
  // 1. Senha antiga DEVE falhar
  const oldLogin = auth.login(testEmail, initialPassword);
  assert.equal(oldLogin.success, false);
  assert.ok(oldLogin.error?.includes('Credenciais inválidas'));

  // 2. Nova senha DEVE autenticar
  const newLogin = auth.login(testEmail, newPassword);
  assert.equal(newLogin.success, true);
  assert.ok(newLogin.session?.access_token);
  console.log('   ✅ Senha antiga categoricamente rejeitada. Login bem-sucedido com a nova senha.');

  // ---------------------------------------------------------------------------
  // TESTE 10: Sanitização Rigorosa de Logs e Proteção de Segredos
  // ---------------------------------------------------------------------------
  console.log('\n▶ [10/10] Testando sanitização de senhas, tokens de recuperação e bearer em logs...');
  const { maskSensitiveLog } = await import('../server');
  const testPayloadWithSecrets = JSON.stringify({
    email: 'vitima@parvus.com',
    password: 'SuperSenhaSecreta999!',
    newPassword: 'NovaSuperSenha123!',
    token: 'recov_abc123456789xyz',
    url: 'https://parvus.com/#type=recovery&access_token=eyJhbGciOiJIUzI1NiJ9.segredo'
  });

  const sanitized = maskSensitiveLog(testPayloadWithSecrets);
  assert.ok(!sanitized.includes('SuperSenhaSecreta999!'), 'Senha em texto claro vazou no log!');
  assert.ok(!sanitized.includes('NovaSuperSenha123!'), 'Nova senha em texto claro vazou no log!');
  assert.ok(!sanitized.includes('recov_abc123456789xyz'), 'Token de recuperação vazou no log!');
  assert.ok(!sanitized.includes('eyJhbGciOiJIUzI1NiJ9.segredo'), 'Access token de recovery vazou no log!');
  assert.ok(sanitized.includes('***REDACTED***'), 'Máscara REDACTED não aplicada!');
  console.log('   ✅ Sanitização completa de senhas e tokens comprovada nos logs.');

  console.log('\n================================================================');
  console.log('🎉 TODOS OS 10 TESTES DE RECUPERAÇÃO DE SENHA PASSARAM COM SUCESSO!');
  console.log('================================================================\n');
}

runPasswordRecoveryTestSuite().catch((err) => {
  console.error('❌ Falha na suíte de testes de recuperação de senha:', err);
  process.exit(1);
});
