import crypto from 'node:crypto';

export function isElevenLabsConfigured() {
  return Boolean(process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_AGENT_ID);
}

export async function getSignedConversationUrl() {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const agentId = process.env.ELEVENLABS_AGENT_ID;

  if (!apiKey || !agentId) {
    const err = new Error(
      'Voice service is not configured on the server. Add ELEVENLABS_API_KEY and ELEVENLABS_AGENT_ID to your environment.'
    );
    err.code = 'ELEVENLABS_NOT_CONFIGURED';
    err.statusCode = 503;
    throw err;
  }

  const endpoint = `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(agentId)}`;

  const response = await fetch(endpoint, {
    method: 'GET',
    headers: {
      'xi-api-key': apiKey,
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    const missingPerm = detail.includes('missing_permissions') || detail.includes('convai_write');
    const err = new Error(
      missingPerm
        ? 'ElevenLabs API key is missing Conversational AI (convai_write) permission. Enable Agents write access on your ELEVENLABS_API_KEY.'
        : response.status === 401 || response.status === 403
          ? 'ElevenLabs API authentication failed. Verify ELEVENLABS_API_KEY and ELEVENLABS_AGENT_ID.'
          : 'Unable to authorize voice session with ElevenLabs right now.'
    );
    err.code = 'ELEVENLABS_AUTH_ERROR';
    err.statusCode = 502;
    err.detail = detail.slice(0, 200);
    throw err;
  }

  const data = await response.json();
  if (!data?.signed_url) {
    const err = new Error('ElevenLabs did not return a signed conversation URL.');
    err.code = 'ELEVENLABS_INVALID_RESPONSE';
    err.statusCode = 502;
    throw err;
  }

  return data.signed_url;
}

export function verifyElevenLabsWebhookSignature({ rawBody, signatureHeader, secret }) {
  if (!secret || !signatureHeader || typeof rawBody !== 'string') {
    return { valid: false, reason: 'Missing webhook secret or signature header.' };
  }

  const parts = String(signatureHeader).split(',');
  let timestamp = null;
  let signatureHex = null;

  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith('t=')) {
      timestamp = trimmed.slice(2);
    } else if (trimmed.startsWith('v0=')) {
      signatureHex = trimmed.slice(3);
    }
  }

  if (!timestamp || !signatureHex) {
    return { valid: false, reason: 'Malformed signature header.' };
  }

  const timestampSec = Number(timestamp);
  const nowSec = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(timestampSec) || Math.abs(nowSec - timestampSec) > 300) {
    return { valid: false, reason: 'Webhook signature timestamp outside 5-minute tolerance window.' };
  }

  const signedPayload = `${timestamp}.${rawBody}`;
  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(signedPayload, 'utf8')
    .digest('hex');

  const sigBuf = Buffer.from(signatureHex, 'hex');
  const expBuf = Buffer.from(expectedHex, 'hex');

  if (sigBuf.length === 0 || sigBuf.length !== expBuf.length) {
    return { valid: false, reason: 'Signature length mismatch.' };
  }

  const valid = crypto.timingSafeEqual(sigBuf, expBuf);
  return { valid, reason: valid ? null : 'Signature mismatch.' };
}