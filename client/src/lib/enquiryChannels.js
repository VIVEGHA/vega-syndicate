import api from './api';

export function formatINR(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'Price on Enquiry';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(amount));
}

export function buildWhatsAppUrl(whatsappNumber, product = null, customMessage = '') {
  const digits = String(whatsappNumber || '919876543210').replace(/\D/g, '');
  const defaultMsg = product
    ? `Hello Vega Syndicate! I would like to enquire about "${product.name}"${
        product.sku ? ` (SKU: ${product.sku})` : ''
      } listed at ${formatINR(product.finalPrice ?? product.price)}. Please share availability and dealer details.`
    : 'Hello Vega Syndicate! I would like to enquire about sewing machines and spare parts.';

  const text = encodeURIComponent(customMessage || defaultMsg);
  return `https://wa.me/${digits}?text=${text}`;
}

export async function trackChannelEnquiry({ product = null, channel = 'whatsapp' }) {
  try {
    await api.post('/enquiries/track-channel', {
      productId: product?._id || null,
      channel
    });
  } catch {
    // Non-blocking analytics call
  }
}

export function openChannelEnquiry({ settings, product = null, channel = 'whatsapp', customMessage = '' }) {
  trackChannelEnquiry({ product, channel });

  if (channel === 'whatsapp') {
    const url = buildWhatsAppUrl(settings?.whatsappNumber, product, customMessage);
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }

  if (channel === 'instagram') {
    const url = settings?.instagramUrl || 'https://instagram.com';
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }

  if (channel === 'facebook') {
    const url = settings?.facebookUrl || 'https://facebook.com';
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
