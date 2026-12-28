// Duelo Online por Código / Enlace (Determinista Asíncrono).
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
    v: config.edition,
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
    edition: parsed.v === 11 ? 11 : undefined,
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

// ============================================================
// SALAS EN TIEMPO REAL (2 A 8 JUGADORES) VÍA /api/rooms
// ============================================================

const LIVE_SESSION_KEY = 'chispazo_live_room_v1';
const LIVE_SESSION_TTL_MS = 45 * 60 * 1000;

export function normalizeLiveCode(raw) {
  const txt = String(raw || '').trim();
  if (!txt) return null;
  if (txt.includes('?')) {
    try {
      const u = new URL(txt.startsWith('http') ? txt : `https://duelo.cassielrom.com/${txt.replace(/^\/+/, '')}`);
      const roomParam = u.searchParams.get('room');
      if (roomParam) return normalizeLiveCode(roomParam);
    } catch {
      // continuar
    }
  }
  const clean = txt.toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (/^CHP-[A-Z0-9]{5}$/.test(clean)) return clean;
  if (/^[A-Z0-9]{5}$/.test(clean)) return `CHP-${clean}`;
  return null;
}

export function buildLiveRoomUrl(code) {
  const base = location.origin + location.pathname;
  return `${base}?room=${encodeURIComponent(code)}`;
}

export function parseLiveRoomFromSearch(search) {
  const params = new URLSearchParams(search || '');
  const raw = params.get('room');
  if (!raw) return null;
  return normalizeLiveCode(raw);
}

export function saveLiveSession(sess) {
  try {
    if (!sess || !sess.code || !sess.token) return;
    localStorage.setItem(
      LIVE_SESSION_KEY,
      JSON.stringify({
        code: sess.code,
        token: sess.token,
        playerId: sess.playerId || '',
        savedAt: Date.now(),
      })
    );
  } catch {
    // ignorar si storage no disponible
  }
}

export function loadLiveSession() {
  try {
    const raw = localStorage.getItem(LIVE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.code || !parsed.token) return null;
    if (Date.now() - (Number(parsed.savedAt) || 0) > LIVE_SESSION_TTL_MS) {
      localStorage.removeItem(LIVE_SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearLiveSession() {
  try {
    localStorage.removeItem(LIVE_SESSION_KEY);
  } catch {
    // ignorar
  }
}

export async function apiProbeRooms() {
  const res = await fetch('/api/rooms', { cache: 'no-store' });
  if (!res.ok) return { ok: false, realtimeAvailable: false };
  return res.json();
}

export async function apiGetRoom(code, token = '') {
  const qs = new URLSearchParams({ code });
  if (token) qs.set('token', token);
  const res = await fetch(`/api/rooms?${qs.toString()}`, { cache: 'no-store' });
  const data = await res.json().catch(() => ({ ok: false, error: 'Respuesta inválida del servidor.' }));
  if (!res.ok && !data.error) data.error = `Error ${res.status}`;
  return { status: res.status, ...data };
}

export async function apiRoomAction(payload, opts = {}) {
  const res = await fetch('/api/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload || {}),
    cache: 'no-store',
    keepalive: Boolean(opts.keepalive),
  });
  const data = await res.json().catch(() => ({ ok: false, error: 'Respuesta inválida del servidor.' }));
  if (!res.ok && !data.error) data.error = `Error ${res.status}`;
  return { status: res.status, ...data };
}

