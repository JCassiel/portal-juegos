// Duelo Online por Código / Enlace (Determinista Asíncrono) + sonda opcional para KV /api/rooms.
// Códigos nuevos usan prefijo CHP-; mantiene compatibilidad total con enlaces DC8- heredados.

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function b64urlEncode(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(str) {
  let b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function generateRoomId() {
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  let out = 'CHP-';
  for (let i = 0; i < 5; i++) {
    out += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  }
  return out;
}

export function encodeRoomConfig(config) {
  const compact = {
    k: config.code || generateRoomId(),
    n: Number(config.rounds) || 10,
    c: config.cat || '',
    d: config.diff || 'progresiva',
    f: config.format || 'classic',
    s: Number(config.seed) || Math.floor(Math.random() * 0xffffffff),
    h: String(config.hostName || 'Anfitrión').slice(0, 18),
    a: String(config.hostChibi || 'nova').slice(0, 16),
  };
  return b64urlEncode(JSON.stringify(compact));
}

export function decodeRoomConfig(token) {
  let parsed;
  try {
    parsed = JSON.parse(b64urlDecode(token));
  } catch {
    throw new Error('Código o enlace no válido.');
  }
  if (!parsed || typeof parsed !== 'object' || !parsed.s) {
    throw new Error('Código o enlace no válido.');
  }
  const fmt = ['classic', 'mix', 'vf', 'emojis'].includes(parsed.f) ? parsed.f : 'classic';
  return {
    code: String(parsed.k || 'CHP-SALA'),
    rounds: Math.max(4, Math.min(20, Number(parsed.n) || 10)),
    cat: String(parsed.c || ''),
    diff: String(parsed.d || 'progresiva'),
    format: fmt,
    seed: Number(parsed.s) >>> 0,
    hostName: String(parsed.h || 'Anfitrión').slice(0, 18),
    hostChibi: String(parsed.a || 'nova').slice(0, 16),
  };
}

export function encodeResultPayload(res) {
  const compact = {
    h: String(res.name || 'Jugador').slice(0, 18),
    a: String(res.chibi || 'nova').slice(0, 16),
    p: Math.max(0, Math.round(Number(res.score) || 0)),
    ok: Math.max(0, Math.round(Number(res.correct) || 0)),
    er: Math.max(0, Math.round(Number(res.wrong) || 0)),
    st: Math.max(0, Math.round(Number(res.maxStreak) || 0)),
    ms: Math.max(0, Math.round(Number(res.avgTimeMs) || 0)),
    bc: String(res.bestCat || '—').slice(0, 24),
  };
  return b64urlEncode(JSON.stringify(compact));
}

export function decodeResultPayload(token) {
  if (!token) return null;
  try {
    const p = JSON.parse(b64urlDecode(token));
    if (!p || typeof p !== 'object') return null;
    return {
      name: String(p.h || 'Rival').slice(0, 18),
      chibi: String(p.a || 'kaito').slice(0, 16),
      score: Math.max(0, Number(p.p) || 0),
      correct: Math.max(0, Number(p.ok) || 0),
      wrong: Math.max(0, Number(p.er) || 0),
      maxStreak: Math.max(0, Number(p.st) || 0),
      avgTimeMs: Math.max(0, Number(p.ms) || 0),
      bestCat: String(p.bc || '—'),
    };
  } catch {
    return null;
  }
}

export function buildInviteUrl(config, hostResult = null) {
  const base = location.origin + location.pathname;
  const params = new URLSearchParams();
  params.set('sala', encodeRoomConfig(config));
  if (hostResult) {
    params.set('r', encodeResultPayload(hostResult));
  }
  return `${base}?${params.toString()}`;
}

export function parseInviteFromSearch(search) {
  const params = new URLSearchParams(search || '');
  const sala = params.get('sala');
  if (!sala) return null;
  try {
    const config = decodeRoomConfig(sala);
    const rivalResult = decodeResultPayload(params.get('r'));
    return { config, rivalResult };
  } catch {
    return null;
  }
}

export function parseRoomInput(rawInput) {
  const txt = String(rawInput || '').trim();
  if (!txt) throw new Error('Pega un enlace o código de sala.');
  try {
    if (txt.includes('?')) {
      const u = new URL(txt.startsWith('http') ? txt : `https://duelo.cassielrom.com/${txt.replace(/^\/+/, '')}`);
      const parsed = parseInviteFromSearch(u.search);
      if (parsed) return parsed;
    }
  } catch {
    // probar como token directo
  }
  const cleanToken = txt.replace(/^sala=/i, '').trim();
  return { config: decodeRoomConfig(cleanToken), rivalResult: null };
}

export async function probeRealtimeApi() {
  if (typeof location !== 'undefined' && (location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
    return { realtimeAvailable: false, mode: 'async-code' };
  }
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch('/api/rooms', { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) return { realtimeAvailable: false, mode: 'async-code' };
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return { realtimeAvailable: false, mode: 'async-code' };
    const data = await res.json();
    return {
      realtimeAvailable: Boolean(data.realtimeAvailable),
      mode: data.mode || 'async-code',
    };
  } catch {
    return { realtimeAvailable: false, mode: 'async-code' };
  }
}
