/**
 * ============================================================================
 * SERVIÇO DE NOTIFICAÇÕES & AVISOS DE RENOVAÇÃO TRANSACIONAL (RESEND)
 * ============================================================================
 * Dispara e-mails transacionais e avisos de renovação para assinaturas
 * (D-7, D-3, D-1, vencimento hoje e carência).
 */

export interface RenewalEmailData {
  toEmail: string;
  userName: string;
  planName: string;
  daysRemaining: number;
  renewalDateStr: string;
  amountBrl: number;
  pixRenewUrl: string;
}

function escapeHtml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHttpUrl(url: string): string {
  const trimmed = String(url || '').trim();
  if (/^https?:\/\//i.test(trimmed)) return escapeHtml(trimmed);
  return 'https://parvusintelligence.com/configuracoes';
}

/**
 * Envia e-mail de aviso de renovação via API oficial do Resend
 */
export async function sendRenewalReminderEmail(data: RenewalEmailData): Promise<{ success: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || 'Parvus Intelligence <acesso@parvusintelligence.com>';

  if (!apiKey) {
    console.log(`[RESEND MOCK] Aviso de renovação para ${data.toEmail} (${data.planName}, restam ${data.daysRemaining} dias). RESEND_API_KEY não configurada.`);
    return { success: true };
  }

  const safeUserName = escapeHtml(data.userName || 'Cliente');
  const safePlanName = escapeHtml(data.planName || 'Assinatura Parvus');
  const safeRenewalDate = escapeHtml(data.renewalDateStr || '');
  const safeRenewUrl = sanitizeHttpUrl(data.pixRenewUrl);

  const subject = data.daysRemaining > 0
    ? `Lembrete: Sua assinatura do ${data.planName} vence em ${data.daysRemaining} dias`
    : `Aviso: Sua assinatura do ${data.planName} vence hoje`;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background-color: #0a0a0a; color: #ededed; border-radius: 8px; border: 1px solid #27272a;">
      <div style="border-bottom: 1px solid #27272a; padding-bottom: 16px; margin-bottom: 24px;">
        <h2 style="margin: 0; color: #ededed; font-size: 20px; font-weight: 600;">Parvus Intelligence</h2>
        <p style="margin: 4px 0 0; color: #a1a1aa; font-size: 13px;">Engenharia e Síntese de Hardware IoT</p>
      </div>

      <p style="font-size: 15px; line-height: 1.6; color: #e4e4e7;">Olá, <strong>${safeUserName}</strong>!</p>

      <p style="font-size: 14px; line-height: 1.6; color: #a1a1aa;">
        Sua assinatura do plano <strong>${safePlanName}</strong> tem renovação programada para o dia <strong>${safeRenewalDate}</strong>.
      </p>

      <div style="background-color: #111111; border: 1px solid #27272a; border-radius: 6px; padding: 16px; margin: 24px 0;">
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr>
            <td style="color: #a1a1aa; padding: 4px 0;">Plano:</td>
            <td style="color: #ededed; font-weight: 600; text-align: right; padding: 4px 0;">${safePlanName}</td>
          </tr>
          <tr>
            <td style="color: #a1a1aa; padding: 4px 0;">Valor da Renovação:</td>
            <td style="color: #ededed; font-weight: 600; text-align: right; padding: 4px 0;">R$ ${data.amountBrl.toFixed(2).replace('.', ',')}</td>
          </tr>
          <tr>
            <td style="color: #a1a1aa; padding: 4px 0;">Prazo:</td>
            <td style="color: #3ecf8e; font-weight: 600; text-align: right; padding: 4px 0;">${data.daysRemaining > 0 ? `${data.daysRemaining} dias restantes` : 'Vence hoje'}</td>
          </tr>
        </table>
      </div>

      <p style="font-size: 13px; line-height: 1.6; color: #a1a1aa;">
        Para manter suas cotas ativas e continuar gerando firmwares e arquiteturas sem interrupção, você pode renovar com 1-clique via PIX:
      </p>

      <div style="text-align: center; margin: 32px 0;">
        <a href="${safeRenewUrl}" style="display: inline-block; background-color: #ededed; color: #0a0a0a; font-size: 14px; font-weight: 600; text-decoration: none; padding: 12px 28px; border-radius: 6px;">
          Renovar Agora via PIX
        </a>
      </div>

      <div style="border-top: 1px solid #27272a; padding-top: 16px; margin-top: 32px; font-size: 11px; color: #71717a; line-height: 1.5;">
        <p style="margin: 0;">Nota de Segurança: Seus projetos já gerados e pagos permanecem desbloqueados e disponíveis para exportação (.ZIP) mesmo após o término do período.</p>
        <p style="margin: 4px 0 0;">Parvus Space Tecnologia da Informação • Santa Bárbara d'Oeste/SP • Registro INPI Lei nº 9.609/1998</p>
      </div>
    </div>
  `;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [data.toEmail],
        subject,
        html
      })
    });

    const resJson = await res.json();
    if (!res.ok) {
      console.error('[RESEND ERROR]', resJson);
      return { success: false, error: resJson.message || 'Falha ao disparar email' };
    }

    console.log(`[RESEND OK] Email de renovação enviado com sucesso para ${data.toEmail}. ID: ${resJson.id}`);
    return { success: true };
  } catch (err: any) {
    console.error('[RESEND NETWORK ERROR]', err.message);
    return { success: false, error: err.message };
  }
}
