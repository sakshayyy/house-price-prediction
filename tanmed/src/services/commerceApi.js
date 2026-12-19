/**
 * TANMEDS Commerce Integration Boundary
 * --------------------------------------------------------------------------
 * This module defines the clean client-to-server contract required for real
 * production commerce (Razorpay or equivalent Indian payment gateway).
 *
 * SECURITY RULES:
 * 1. NEVER place Razorpay Key Secret, webhook secret, or database tokens in
 *    frontend code or VITE_* env vars.
 * 2. NEVER trust client-calculated totals, stock, discounts, or payment flags.
 * 3. Always create orders, validate inventory/prices/GST/coupons, verify
 *    Razorpay signatures (HMAC-SHA256), and process webhooks on the backend.
 * 4. Do NOT simulate successful real orders or payments when backend is unset.
 */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export const isBackendConfigured = () => Boolean(API_BASE_URL);

export const getApiStatus = () => ({
  configured: isBackendConfigured(),
  paymentProvider: 'Razorpay (server-side verification required)',
  endpoints: {
    quoteCart: 'POST /api/cart/quote',
    validateCoupon: 'POST /api/coupons/validate',
    createOrder: 'POST /api/orders',
    verifyPayment: 'POST /api/payments/razorpay/verify',
    webhook: 'POST /api/webhooks/razorpay (server only)',
  },
});

/**
 * Validate cart items, prices, stock, GST, shipping, and promo codes
 * against the authoritative backend when configured.
 */
export async function requestServerCartQuote({ items, promoCode, shippingPin }) {
  if (!isBackendConfigured()) {
    return {
      ok: false,
      reason: 'BACKEND_UNCONFIGURED',
      message: 'Live price, stock, GST, and shipping quotes require VITE_API_BASE_URL.',
    };
  }

  const res = await fetch(`${API_BASE_URL}/api/cart/quote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      items: items.map((i) => ({
        productId: i.productId,
        color: i.color,
        size: i.size,
        quantity: i.quantity,
        embroidery: i.embroidery || undefined,
      })),
      promoCode: promoCode || undefined,
      shippingPin: shippingPin || undefined,
    }),
  });

  if (!res.ok) {
    return {
      ok: false,
      reason: 'REQUEST_FAILED',
      message: 'Unable to verify cart quote with server right now.',
    };
  }

  const data = await res.json();
  return { ok: true, quote: data };
}

/**
 * Create a server-validated order and Razorpay order_id.
 * The backend must recompute totals from the database and reject stale prices/stock.
 */
export async function createServerOrder({ items, shippingAddress, promoCode }) {
  if (!isBackendConfigured()) {
    return {
      ok: false,
      reason: 'BACKEND_UNCONFIGURED',
      message:
        'Order creation and payment processing are disabled until a secure backend and Razorpay server credentials are configured.',
    };
  }

  const res = await fetch(`${API_BASE_URL}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ items, shippingAddress, promoCode }),
  });

  if (!res.ok) {
    const errPayload = await res.json().catch(() => ({}));
    return {
      ok: false,
      reason: 'ORDER_REJECTED',
      message: errPayload?.message || 'Order validation failed on server.',
    };
  }

  return { ok: true, order: await res.json() };
}

/**
 * Submit Razorpay checkout response to backend for HMAC-SHA256 verification.
 */
export async function verifyRazorpayPaymentOnServer(paymentResponse) {
  if (!isBackendConfigured()) {
    return { ok: false, reason: 'BACKEND_UNCONFIGURED' };
  }

  const res = await fetch(`${API_BASE_URL}/api/payments/razorpay/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      razorpay_order_id: paymentResponse.razorpay_order_id,
      razorpay_payment_id: paymentResponse.razorpay_payment_id,
      razorpay_signature: paymentResponse.razorpay_signature,
    }),
  });

  if (!res.ok) {
    return { ok: false, reason: 'VERIFICATION_FAILED' };
  }

  return { ok: true, verification: await res.json() };
}
