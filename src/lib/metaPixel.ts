/**
 * Helper seguro e defensivo para disparo de eventos do Meta Pixel (Facebook & Instagram Ads)
 * Pixel ID Oficial: 1622113782732102
 */

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
  }
}

export function trackMetaPixelEvent(eventName: string, params?: Record<string, any>) {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    try {
      if (params) {
        window.fbq('track', eventName, params);
      } else {
        window.fbq('track', eventName);
      }
    } catch (e) {
      console.warn('[MetaPixel] Falha ao disparar evento:', eventName, e);
    }
  }
}

export function trackViewContent(contentName: string, category: string = 'Software & Hardware') {
  trackMetaPixelEvent('ViewContent', {
    content_name: contentName,
    content_category: category
  });
}

export function trackInitiateCheckout(title: string, value: number = 97.00) {
  trackMetaPixelEvent('InitiateCheckout', {
    content_name: title,
    value,
    currency: 'BRL',
    num_items: 1
  });
}

export function trackLead(email?: string) {
  trackMetaPixelEvent('Lead', {
    content_category: 'Account Registration',
    status: 'completed'
  });
}

export function trackPurchase(paymentId: string, title: string, value: number = 97.00) {
  trackMetaPixelEvent('Purchase', {
    content_name: title,
    value,
    currency: 'BRL',
    order_id: paymentId
  });
}
