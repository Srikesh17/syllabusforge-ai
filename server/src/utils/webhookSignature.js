import crypto from 'node:crypto';

export function buildCanonicalSignaturePayload({ method, path, timestamp, nonce, body }) {
  const bodyStr = typeof body === 'string' ? body : JSON.stringify(body || {});
  return `${method.toUpperCase()}\n${path}\n${timestamp}\n${nonce}\n${bodyStr}`;
}

export function signWebhookPayload({ secret, method, path, timestamp, nonce, body }) {
  const canonical = buildCanonicalSignaturePayload({ method, path, timestamp, nonce, body });
  return crypto.createHmac('sha256', secret).update(canonical).digest('hex');
}

export function verifyWebhookSignature({ secret, signature, method, path, timestamp, nonce, body }) {
  if (!secret || !signature) return false;
  const expected = signWebhookPayload({ secret, method, path, timestamp, nonce, body });
  const a = Buffer.from(String(signature), 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
