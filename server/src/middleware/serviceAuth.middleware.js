import crypto from 'node:crypto';
import { query } from '../config/db.js';
import { automationConfig } from '../config/automation.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyWebhookSignature } from '../utils/webhookSignature.js';

export async function requireAutomationServiceAuth(req, res, next) {
  try {
    const secret = automationConfig.serviceAuthSecret;
    if (!secret) {
      return next(new ApiError(503, 'Automation service authentication is not configured.', 'AUTOMATION_UNCONFIGURED'));
    }

    const authHeader = req.headers['x-service-token'];
    const signature = req.headers['x-webhook-signature'];
    const timestamp = req.headers['x-webhook-timestamp'];
    const nonce = req.headers['x-webhook-nonce'];

    if (signature && timestamp && nonce) {
      const tsNum = Number(timestamp);
      const nowSec = Math.floor(Date.now() / 1000);
      if (!Number.isFinite(tsNum) || Math.abs(nowSec - tsNum) > automationConfig.webhookToleranceSeconds) {
        return next(ApiError.unauthorized('Webhook timestamp expired or invalid.'));
      }

      const existingNonce = await query('SELECT nonce FROM webhook_nonces WHERE nonce = $1;', [nonce]);
      if (existingNonce.rows.length > 0) {
        return next(ApiError.unauthorized('Replay detected: webhook nonce already used.'));
      }

      const validSig = verifyWebhookSignature({
        secret,
        signature,
        method: req.method,
        path: req.originalUrl,
        timestamp,
        nonce,
        body: req.body
      });
      if (!validSig) {
        return next(ApiError.unauthorized('Invalid webhook signature.'));
      }

      const expiresAt = new Date(Date.now() + automationConfig.webhookToleranceSeconds * 1000).toISOString();
      await query(
        'INSERT INTO webhook_nonces (nonce, expires_at) VALUES ($1, $2) ON CONFLICT (nonce) DO NOTHING;',
        [nonce, expiresAt]
      );
      req.servicePrincipal = { type: 'n8n_signed' };
      return next();
    }

    if (authHeader) {
      const a = Buffer.from(String(authHeader), 'utf8');
      const b = Buffer.from(secret, 'utf8');
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
        req.servicePrincipal = { type: 'n8n_token' };
        return next();
      }
    }

    return next(ApiError.unauthorized('Valid service authentication is required.'));
  } catch (err) {
    return next(err);
  }
}
