import crypto from 'node:crypto';
import { automationConfig, isN8nConfigured } from '../config/automation.js';
import { signWebhookPayload } from '../utils/webhookSignature.js';

let n8nTriggerOverride = null;

export function setN8nTriggerOverride(fn) {
  n8nTriggerOverride = fn;
}

export function clearN8nTriggerOverride() {
  n8nTriggerOverride = null;
}

export async function triggerN8nWorkflow({ runId, automationConfigId, workflowType }) {
  const payload = { runId, automationConfigId, workflowType };

  if (n8nTriggerOverride) {
    return n8nTriggerOverride(payload);
  }

  if (!isN8nConfigured()) {
    return { triggered: false, reason: 'n8n_unconfigured' };
  }

  const path = automationConfig.n8nWebhookPath.startsWith('/')
    ? automationConfig.n8nWebhookPath
    : `/${automationConfig.n8nWebhookPath}`;
  const url = `${automationConfig.n8nBaseUrl.replace(/\/$/, '')}${path}`;
  const timestamp = String(Math.floor(Date.now() / 1000));
  const nonce = crypto.randomUUID();
  const headers = {
    'Content-Type': 'application/json',
    'x-webhook-timestamp': timestamp,
    'x-webhook-nonce': nonce
  };

  if (automationConfig.outboundAuthSecret) {
    headers['x-webhook-signature'] = signWebhookPayload({
      secret: automationConfig.outboundAuthSecret,
      method: 'POST',
      path,
      timestamp,
      nonce,
      body: payload
    });
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`n8n webhook returned status ${response.status}`);
  }

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  return {
    triggered: true,
    externalExecutionId: data.executionId || null
  };
}
