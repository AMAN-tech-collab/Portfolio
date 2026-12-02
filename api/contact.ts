import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleContactSubmission } from '../server/contactService.ts';

interface VercelLikeRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelLikeResponse extends ServerResponse {
  status?: (code: number) => VercelLikeResponse;
  json?: (payload: unknown) => void;
}

const MAX_BODY_BYTES = 16384;

function sendJson(res: VercelLikeResponse, statusCode: number, payload: unknown) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const nextRes = res.status(statusCode);
    if (typeof nextRes.json === 'function') {
      nextRes.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function applyCorsHeaders(req: VercelLikeRequest, res: VercelLikeResponse) {
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (typeof origin === 'string') {
    try {
      const parsed = new URL(origin);
      const configuredOrigins = [
        process.env.FRONTEND_URL,
        process.env.APP_URL,
        ...(process.env.ALLOWED_ORIGINS?.split(',') ?? []),
      ]
        .map((item) => item?.trim().replace(/\/+$/, ''))
        .filter((item): item is string => Boolean(item));

      const isTrusted =
        (host && parsed.host === host) ||
        parsed.hostname === 'localhost' ||
        parsed.hostname === '127.0.0.1' ||
        parsed.hostname.endsWith('.vercel.app') ||
        parsed.hostname.endsWith('.onrender.com') ||
        parsed.hostname.endsWith('.run.app') ||
        configuredOrigins.includes(origin.replace(/\/+$/, ''));
      if (isTrusted) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
      }
    } catch {
      // Ignore malformed Origin header
    }
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
}

async function readRawBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      resolve(Buffer.concat(chunks).toString('utf8'));
    });

    req.on('error', (err) => {
      reject(err);
    });
  });
}

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  applyCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { ok: false, code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed.' });
    return;
  }

  let parsedBody: unknown = req.body;

  if (parsedBody === undefined) {
    try {
      const rawText = await readRawBody(req);
      parsedBody = rawText ? JSON.parse(rawText) : {};
    } catch (err) {
      if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
        sendJson(res, 413, { ok: false, code: 'PAYLOAD_TOO_LARGE', message: 'Request payload is too large.' });
        return;
      }
      sendJson(res, 400, { ok: false, code: 'INVALID_JSON', message: 'Invalid JSON payload.' });
      return;
    }
  } else if (typeof parsedBody === 'string') {
    if (Buffer.byteLength(parsedBody, 'utf8') > MAX_BODY_BYTES) {
      sendJson(res, 413, { ok: false, code: 'PAYLOAD_TOO_LARGE', message: 'Request payload is too large.' });
      return;
    }
    try {
      parsedBody = JSON.parse(parsedBody);
    } catch {
      sendJson(res, 400, { ok: false, code: 'INVALID_JSON', message: 'Invalid JSON payload.' });
      return;
    }
  }

  const forwarded = req.headers['x-forwarded-for'];
  const clientIp =
    typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : Array.isArray(forwarded)
        ? forwarded[0] ?? 'unknown'
        : req.socket?.remoteAddress || 'unknown';

  const result = await handleContactSubmission(parsedBody, clientIp);

  if (result.retryAfterSeconds) {
    res.setHeader('Retry-After', String(result.retryAfterSeconds));
  }

  sendJson(res, result.status, {
    ok: result.ok,
    code: result.code,
    message: result.message,
    ...(result.fieldErrors ? { fieldErrors: result.fieldErrors } : {}),
  });
}
