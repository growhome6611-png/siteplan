import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { googleClientId } from '../scripts/google-client.mjs';

const scope = 'https://www.googleapis.com/auth/drive.readonly';
const path = '/api/google-session';
const flowCookie = '__Host-siteplan_oauth';
const sessionCookie = '__Host-siteplan_session';
const flowLifetime = 600;
const sessionLifetime = 30 * 24 * 60 * 60;
const tokenEndpoint = 'https://oauth2.googleapis.com/token';

function seal(key, label, value) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(label));
  return Buffer.concat([iv, cipher.update(JSON.stringify(value)), cipher.final(), cipher.getAuthTag()]).toString('base64url');
}

function unseal(key, label, value) {
  if (!value || value.length > 4000) return null;
  try {
    const data = Buffer.from(value, 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', key, data.subarray(0, 12));
    decipher.setAAD(Buffer.from(label));
    decipher.setAuthTag(data.subarray(-16));
    const dataJson = JSON.parse(Buffer.concat([decipher.update(data.subarray(12, -16)), decipher.final()]));
    return dataJson.exp > Date.now() ? dataJson : null;
  } catch {
    return null;
  }
}

function cookieValue(req, name) {
  const prefix = name + '=';
  return req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(prefix))?.slice(prefix.length);
}

function cookie(name, value, age) {
  return `${name}=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${age}`;
}

function json(res, status, payload) {
  res.status(status).json(payload);
}

function sameState(actual, expected) {
  if (!actual || !expected) return false;
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function safeReturn(value, origin) {
  try {
    if (typeof value !== 'string' || value.length > 1000 || !value.startsWith('/') || value.startsWith('//')) return '/';
    const url = new URL(value, origin);
    if (url.origin !== origin || !['/', '/index.html'].includes(url.pathname)) return '/';
    return url.pathname + url.search;
  } catch {
    return '/';
  }
}

function callbackResult(res, origin, returnPath, result) {
  const url = new URL(returnPath, origin);
  url.searchParams.set('google_session', result);
  res.redirect(303, url.pathname + url.search);
}

async function googleToken(secret, params) {
  const response = await fetch(tokenEndpoint, {
    method: 'POST',
    signal: AbortSignal.timeout(8000),
    body: new URLSearchParams({ client_id: googleClientId, client_secret: secret, ...params })
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error('Google token request failed');
    error.oauth = data.error;
    throw error;
  }
  if (!data.access_token || !Number.isFinite(Number(data.expires_in))) throw new Error('Missing Google token');
  if (data.scope && !data.scope.split(/\s+/).includes(scope)) {
    const error = new Error('Drive scope not granted');
    error.oauth = 'access_denied';
    throw error;
  }
  return data;
}

function sessionMeta(data) {
  const seconds = Math.max(1, Number(data.expires_in));
  return { token: data.access_token, tokenExp: Date.now() + seconds * 1000 };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  const origin = process.env.SITEPLAN_ORIGIN?.trim() || '';
  const secret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const keyText = process.env.SITEPLAN_SESSION_KEY?.trim() || '';
  let host;
  try {
    const url = new URL(origin);
    if (url.protocol === 'https:' && url.origin === origin) host = url.host;
  } catch {}
  if (!host || !secret || !/^[0-9a-f]{64}$/i.test(keyText)) {
    return json(res, 503, { enabled: false, code: 'not_configured' });
  }
  if (req.headers.host !== host) return json(res, 421, { enabled: false, code: 'wrong_origin', origin });
  const key = Buffer.from(keyText, 'hex');
  const request = new URL(req.url, origin);
  const action = request.searchParams.get('action');
  const redirectUri = origin + path;

  if (req.method === 'GET' && action === 'start') {
    const state = randomBytes(24).toString('base64url');
    const verifier = randomBytes(32).toString('base64url');
    const returnPath = safeReturn(request.searchParams.get('return'), origin);
    res.setHeader('Set-Cookie', cookie(flowCookie, seal(key, flowCookie, {
      state, verifier, returnPath, exp: Date.now() + flowLifetime * 1000
    }), flowLifetime));
    const authorization = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authorization.search = new URLSearchParams({
      client_id: googleClientId, redirect_uri: redirectUri, response_type: 'code',
      scope, access_type: 'offline', prompt: 'consent select_account', state,
      code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256'
    }).toString();
    return res.redirect(303, authorization.toString());
  }

  if (req.method === 'GET' && (request.searchParams.has('code') || request.searchParams.has('error'))) {
    const flow = unseal(key, flowCookie, cookieValue(req, flowCookie));
    const cleared = cookie(flowCookie, '', 0);
    res.setHeader('Set-Cookie', cleared);
    if (!flow || !sameState(request.searchParams.get('state'), flow.state)) {
      return callbackResult(res, origin, '/', 'expired');
    }
    if (request.searchParams.has('error')) return callbackResult(res, origin, flow.returnPath, 'denied');
    try {
      const data = await googleToken(secret, {
        code: request.searchParams.get('code'), redirect_uri: redirectUri, code_verifier: flow.verifier,
        grant_type: 'authorization_code'
      });
      if (!data.refresh_token) return callbackResult(res, origin, flow.returnPath, 'no_refresh');
      const session = {
        refresh: data.refresh_token, exp: Date.now() + sessionLifetime * 1000, ...sessionMeta(data)
      };
      res.setHeader('Set-Cookie', [cleared, cookie(sessionCookie, seal(key, sessionCookie, session), sessionLifetime)]);
      return callbackResult(res, origin, flow.returnPath, 'connected');
    } catch (error) {
      const result = ['invalid_client', 'redirect_uri_mismatch', 'unauthorized_client'].includes(error.oauth) ? 'setup' : 'failed';
      return callbackResult(res, origin, flow.returnPath, result);
    }
  }

  if (req.method !== 'POST' || req.headers.origin !== origin) {
    return json(res, 403, { code: 'forbidden' });
  }
  if (action === 'logout') {
    res.setHeader('Set-Cookie', [cookie(sessionCookie, '', 0), cookie(flowCookie, '', 0)]);
    return json(res, 200, { enabled: true, connected: false });
  }
  if (action !== 'status') return json(res, 404, { code: 'not_found' });

  const session = unseal(key, sessionCookie, cookieValue(req, sessionCookie));
  if (!session?.refresh) return json(res, 200, { enabled: true, connected: false });
  try {
    if (session.tokenExp - Date.now() <= 60000) {
      const data = await googleToken(secret, { grant_type: 'refresh_token', refresh_token: session.refresh });
      Object.assign(session, sessionMeta(data));
      if (data.refresh_token) session.refresh = data.refresh_token;
      const remaining = Math.max(0, Math.ceil((session.exp - Date.now()) / 1000));
      res.setHeader('Set-Cookie', cookie(sessionCookie, seal(key, sessionCookie, session), remaining));
    }
    return json(res, 200, {
      enabled: true, connected: true, access_token: session.token,
      expires_in: Math.max(1, Math.floor((session.tokenExp - Date.now()) / 1000))
    });
  } catch (error) {
    if (['invalid_grant', 'access_denied'].includes(error.oauth)) {
      res.setHeader('Set-Cookie', cookie(sessionCookie, '', 0));
      return json(res, 200, { enabled: true, connected: false, code: 'expired' });
    }
    return json(res, 502, { enabled: true, code: 'temporary_failure' });
  }
}
