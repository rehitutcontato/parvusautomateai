/**
 * Helper avançado, seguro e defensivo para rastreamento de dados completos no Meta Pixel (Facebook & Instagram Ads)
 * Pixel ID Oficial: 1622113782732102
 */

import { hasAnalyticsConsent, COOKIE_CONSENT_EVENT } from './cookieConsent';

export const META_PIXEL_ID = '1622113782732102';

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    _fbq?: any;
  }
}

let metaPixelInitialized = false;

/**
 * P1-04 (LGPD): Carrega dinamicamente fbevents.js e inicializa o Meta Pixel
 * SOMENTE quando o usuário concedeu consentimento explícito para analytics/marketing.
 */
export function initMetaPixel(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (!hasAnalyticsConsent()) return false;
  if (metaPixelInitialized && typeof window.fbq === 'function') return true;

  try {
    if (!window.fbq) {
      const fbqFn: any = function (...args: any[]) {
        if (fbqFn.callMethod) {
          fbqFn.callMethod.apply(fbqFn, args);
        } else {
          fbqFn.queue.push(args);
        }
      };
      if (!window._fbq) window._fbq = fbqFn;
      fbqFn.push = fbqFn;
      fbqFn.loaded = true;
      fbqFn.version = '2.0';
      fbqFn.queue = [];
      window.fbq = fbqFn;

      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      const firstScript = document.getElementsByTagName('script')[0];
      if (firstScript?.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript);
      } else {
        document.head.appendChild(script);
      }
    }

    window.fbq('init', META_PIXEL_ID);
    window.fbq('track', 'PageView');
    metaPixelInitialized = true;
    return true;
  } catch (e) {
    console.warn('[MetaPixel] Falha ao inicializar dinamicamente:', e);
    return false;
  }
}

// Auto-bootstrap condicionado ao consentimento LGPD
if (typeof window !== 'undefined') {
  if (hasAnalyticsConsent()) {
    initMetaPixel();
  }
  window.addEventListener(COOKIE_CONSENT_EVENT, () => {
    if (hasAnalyticsConsent()) {
      initMetaPixel();
    }
  });
}

/**
 * Normaliza e associa dados de usuário ao Meta Pixel (Advanced Matching)
 */
export function setMetaPixelUserData(userData: {

  email?: string;
  name?: string;
  phone?: string;
  externalId?: string;
}) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  if (!hasAnalyticsConsent()) return;

  try {
    const payload: Record<string, string> = {};
    if (userData.email) {
      payload.em = userData.email.trim().toLowerCase();
    }
    if (userData.name) {
      const parts = userData.name.trim().split(/\s+/);
      payload.fn = parts[0]?.toLowerCase() || '';
      if (parts.length > 1) {
        payload.ln = parts.slice(1).join(' ').toLowerCase();
      }
    }
    if (userData.phone) {
      payload.ph = userData.phone.replace(/\D/g, '');
    }
    if (userData.externalId) {
      payload.external_id = userData.externalId;
    }

    if (Object.keys(payload).length > 0) {
      window.fbq('init', META_PIXEL_ID, payload);
    }
  } catch (e) {
    console.warn('[MetaPixel] Falha ao configurar dados avançados do usuário:', e);
  }
}

/**
 * Dispara evento padrão do Meta Pixel
 */
export function trackMetaPixelEvent(eventName: string, params?: Record<string, any>) {
  if (!hasAnalyticsConsent()) return;

  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    try {
      if (params) {
        window.fbq('track', eventName, {
          ...params,
          timestamp: new Date().toISOString()
        });
      } else {
        window.fbq('track', eventName);
      }
    } catch (e) {
      console.warn('[MetaPixel] Falha ao disparar evento:', eventName, e);
    }
  }
}

/**
 * Dispara evento personalizado (Custom Event)
 */
export function trackCustomEvent(eventName: string, params?: Record<string, any>) {
  if (!hasAnalyticsConsent()) return;
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    try {
      window.fbq('trackCustom', eventName, {
        ...params,
        timestamp: new Date().toISOString()
      });
    } catch (e) {
      console.warn('[MetaPixel] Falha ao disparar evento customizado:', eventName, e);
    }
  }
}

/**
 * PageView com enriquecimento opcional de contexto
 */
export function trackPageView(pageTitle?: string) {
  trackMetaPixelEvent('PageView', pageTitle ? { page_title: pageTitle } : undefined);
}

/**
 * Visualização de Conteúdo (ViewContent)
 */
export function trackViewContent(
  contentName: string,
  category: string = 'Software & Hardware',
  value?: number,
  extra?: Record<string, any>
) {
  trackMetaPixelEvent('ViewContent', {
    content_name: contentName,
    content_category: category,
    value: value ?? 0,
    currency: 'BRL',
    ...extra
  });
}

/**
 * Cadastro concluído / Criação de conta (CompleteRegistration)
 */
export function trackCompleteRegistration(params?: {
  email?: string;
  name?: string;
  method?: string;
  status?: string;
  plan?: string;
}) {
  if (params?.email || params?.name) {
    setMetaPixelUserData({ email: params.email, name: params.name });
  }

  const payload = {
    content_name: 'Criação de Conta Parvus',
    status: params?.status || 'completed',
    method: params?.method || 'email',
    plan: params?.plan || 'free',
    currency: 'BRL',
    value: 0.00
  };

  trackMetaPixelEvent('CompleteRegistration', payload);
  trackCustomEvent('UserRegistered', payload);
}

/**
 * Captação de Lead
 */
export function trackLead(
  emailOrParams?: string | { email?: string; name?: string; category?: string; value?: number }
) {
  let email: string | undefined;
  let category = 'Account Registration';
  let value = 0.00;

  if (typeof emailOrParams === 'string') {
    email = emailOrParams;
  } else if (emailOrParams) {
    email = emailOrParams.email;
    category = emailOrParams.category || category;
    value = emailOrParams.value ?? value;
    if (emailOrParams.email || emailOrParams.name) {
      setMetaPixelUserData({ email: emailOrParams.email, name: emailOrParams.name });
    }
  }

  trackMetaPixelEvent('Lead', {
    content_name: 'Novo Lead Parvus',
    content_category: category,
    status: 'completed',
    currency: 'BRL',
    value
  });
}

/**
 * Gerou um teste / Experimentou a IA / Criou Sistema de Teste (StartTrial & GenerateTest)
 */
export function trackGenerateTest(params?: {
  projectName?: string;
  projectType?: string;
  isFreeTrial?: boolean;
  complexidade?: string;
  prompt?: string;
}) {
  const payload = {
    content_name: params?.projectName || 'Geração de Sistema IA',
    content_category: params?.projectType || 'Software/Hardware',
    is_free_trial: params?.isFreeTrial ?? true,
    complexidade: params?.complexidade || 'Intermediário',
    value: 0.00,
    currency: 'BRL',
    predicted_ltv: 97.00
  };

  // Dispara o evento oficial StartTrial do Meta Ads
  trackMetaPixelEvent('StartTrial', payload);

  // Dispara eventos customizados para segmentação refinada em públicos de anúncios
  trackCustomEvent('GenerateTrial', payload);
  trackCustomEvent('GenerateProject', payload);

  if (params?.isFreeTrial) {
    trackMetaPixelEvent('Lead', {
      content_name: 'Geração de Teste Gratuito',
      content_category: 'Free Trial Generation',
      status: 'completed',
      value: 0.00,
      currency: 'BRL'
    });
  }
}

/**
 * Abriu o Checkout (InitiateCheckout)
 */
export function trackInitiateCheckout(
  titleOrParams: string | { title: string; value?: number; type?: string; projectId?: string },
  legacyValue: number = 97.00
) {
  let title = 'Plano Starter Mensal';
  let value = legacyValue;
  let type: string | undefined;
  let projectId: string | undefined;

  if (typeof titleOrParams === 'string') {
    title = titleOrParams;
  } else if (titleOrParams) {
    title = titleOrParams.title || title;
    value = titleOrParams.value ?? value;
    type = titleOrParams.type;
    projectId = titleOrParams.projectId;
  }

  const payload = {
    content_name: title,
    content_category: type || 'Checkout',
    content_ids: [type || 'checkout_item'],
    content_type: 'product',
    project_id: projectId,
    value,
    currency: 'BRL',
    num_items: 1
  };

  trackMetaPixelEvent('InitiateCheckout', payload);
  trackCustomEvent('OpenCheckout', payload);
}

/**
 * Inseriu dados de pagamento / Selecionou método (AddPaymentInfo)
 */
export function trackAddPaymentInfo(params: {
  title?: string;
  value?: number;
  paymentMethod: 'pix' | 'credit_card' | string;
  type?: string;
}) {
  const payload = {
    content_name: params.title || 'Checkout Parvus',
    content_category: params.type || 'subscription_or_unlock',
    payment_method: params.paymentMethod === 'pix' ? 'PIX Instantâneo' : 'Cartão de Crédito',
    value: params.value ?? 97.00,
    currency: 'BRL',
    status: 'payment_info_submitted'
  };

  trackMetaPixelEvent('AddPaymentInfo', payload);
  trackCustomEvent('PaymentMethodChosen', payload);
}

/**
 * Pagamento aprovado / Comprou tal (Purchase)
 */
export function trackPurchase(
  paymentIdOrParams: string | {
    paymentId: string;
    title: string;
    value?: number;
    type?: string;
    currency?: string;
    customerEmail?: string;
  },
  legacyTitle: string = 'Plano Parvus',
  legacyValue: number = 97.00
) {
  let paymentId: string;
  let title = legacyTitle;
  let value = legacyValue;
  let type: string | undefined;
  let currency = 'BRL';

  if (typeof paymentIdOrParams === 'string') {
    paymentId = paymentIdOrParams;
  } else {
    paymentId = paymentIdOrParams.paymentId;
    title = paymentIdOrParams.title || title;
    value = paymentIdOrParams.value ?? value;
    type = paymentIdOrParams.type;
    currency = paymentIdOrParams.currency || currency;

    if (paymentIdOrParams.customerEmail) {
      setMetaPixelUserData({ email: paymentIdOrParams.customerEmail });
    }
  }

  const payload = {
    content_name: title,
    content_type: 'product',
    content_category: type || 'Plan Unlock',
    content_ids: [type || paymentId],
    value,
    currency,
    order_id: paymentId,
    num_items: 1
  };

  trackMetaPixelEvent('Purchase', payload);
  trackCustomEvent('SuccessfulPurchase', payload);
}

/**
 * Clique em canais de contato ou WhatsApp (Contact)
 */
export function trackContact(params?: {
  channel?: string;
  label?: string;
  ref?: string;
}) {
  const payload = {
    content_name: params?.label || 'Contato Suporte',
    contact_channel: params?.channel || 'WhatsApp',
    reference_id: params?.ref
  };

  trackMetaPixelEvent('Contact', payload);
  trackCustomEvent('WhatsAppClick', payload);
}
