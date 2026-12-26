/**
 * Cloudflare Pages Function opcional para salas en tiempo real (/api/rooms).
 * Si existe el binding KV `DUELO_ROOMS`, habilita salas con TTL de 30 minutos
 * y validación en servidor. Si no existe, responde de forma transparente con
 * `{ realtimeAvailable: false, mode: 'async-code' }` para que el cliente use
 * el modo de duelo determinista por código/enlace sin simular tiempo real.
 */

const ROOM_TTL_SECONDS = 1800; // 30 minutos
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function makeCode(len = 5) {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  let out = 'CHP-';
  for (let i = 0; i < len; i++) {
    out += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  }
  return out;
}

function makeToken() {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function normalizeCode(raw) {
  return String(raw || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12);
}

export async function onRequest(context) {
  const { request, env } = context;
  const kv = env && env.DUELO_ROOMS;

  if (!kv) {
    return json({
      ok: true,
      realtimeAvailable: false,
      mode: 'async-code',
      message: 'KV DUELO_ROOMS no configurado; usando duelo determinista por código/enlace.',
    });
  }

  const url = new URL(request.url);

  if (request.method === 'GET') {
    const code = normalizeCode(url.searchParams.get('code'));
    if (!code) {
      return json({
        ok: true,
        realtimeAvailable: true,
        mode: 'realtime-kv',
      });
    }
    const raw = await kv.get(`room:${code}`);
    if (!raw) return json({ ok: false, error: 'Sala no encontrada o expirada.' }, 404);
    const room = JSON.parse(raw);
    return json({
      ok: true,
      realtimeAvailable: true,
      room: sanitizeRoom(room),
    });
  }

  if (request.method !== 'POST') {
    return json({ ok: false, error: 'Método no permitido.' }, 405);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'JSON inválido.' }, 400);
  }

  const action = body && body.action;

  if (action === 'create') {
    const code = makeCode();
    const token = makeToken();
    const now = Date.now();
    const room = {
      code,
      createdAt: now,
      updatedAt: now,
      status: 'waiting',
      config: {
        rounds: Math.max(4, Math.min(20, Number(body.rounds) || 10)),
        cat: String(body.cat || ''),
        diff: String(body.diff || 'progresiva'),
        format: String(body.format || 'classic'),
        seed: Number(body.seed) || Math.floor(Math.random() * 0xffffffff),
      },
      players: [
        {
          slot: 0,
          token,
          name: String(body.name || 'Jugador 1').slice(0, 18),
          chibi: String(body.chibi || 'nova').slice(0, 16),
          ready: true,
          score: 0,
          correct: 0,
          wrong: 0,
          answered: 0,
          finished: false,
        },
      ],
    };
    await kv.put(`room:${code}`, JSON.stringify(room), { expirationTtl: ROOM_TTL_SECONDS });
    return json({ ok: true, code, token, slot: 0, room: sanitizeRoom(room) });
  }

  const code = normalizeCode(body && body.code);
  if (!code) return json({ ok: false, error: 'Falta el código de sala.' }, 400);
  const raw = await kv.get(`room:${code}`);
  if (!raw) return json({ ok: false, error: 'Sala no encontrada o expirada.' }, 404);
  const room = JSON.parse(raw);

  if (action === 'join') {
    const existingToken = String(body.token || '');
    const existing = room.players.find((p) => existingToken && p.token === existingToken);
    if (existing) {
      return json({ ok: true, code, token: existing.token, slot: existing.slot, room: sanitizeRoom(room) });
    }
    if (room.players.length >= 2) {
      return json({ ok: false, error: 'La sala ya está llena.' }, 409);
    }
    const token = makeToken();
    room.players.push({
      slot: 1,
      token,
      name: String(body.name || 'Jugador 2').slice(0, 18),
      chibi: String(body.chibi || 'kaito').slice(0, 16),
      ready: false,
      score: 0,
      correct: 0,
      wrong: 0,
      answered: 0,
      finished: false,
    });
    room.updatedAt = Date.now();
    await kv.put(`room:${code}`, JSON.stringify(room), { expirationTtl: ROOM_TTL_SECONDS });
    return json({ ok: true, code, token, slot: 1, room: sanitizeRoom(room) });
  }

  const player = room.players.find((p) => p.token === String(body.token || ''));
  if (!player) return json({ ok: false, error: 'Token de jugador inválido.' }, 403);

  if (action === 'ready') {
    player.ready = Boolean(body.ready !== false);
    if (room.players.length === 2 && room.players.every((p) => p.ready)) {
      room.status = 'playing';
      room.startedAt = Date.now();
    }
    room.updatedAt = Date.now();
    await kv.put(`room:${code}`, JSON.stringify(room), { expirationTtl: ROOM_TTL_SECONDS });
    return json({ ok: true, room: sanitizeRoom(room) });
  }

  if (action === 'answer') {
    const delta = Math.max(0, Math.min(600, Math.round(Number(body.points) || 0)));
    const isCorrect = Boolean(body.correct);
    player.answered = Math.min(room.config.rounds, player.answered + 1);
    if (isCorrect) {
      player.correct += 1;
      player.score += delta;
    } else {
      player.wrong += 1;
    }
    if (player.answered >= room.config.rounds) {
      player.finished = true;
    }
    if (room.players.length === 2 && room.players.every((p) => p.finished)) {
      room.status = 'finished';
    }
    room.updatedAt = Date.now();
    await kv.put(`room:${code}`, JSON.stringify(room), { expirationTtl: ROOM_TTL_SECONDS });
    return json({ ok: true, room: sanitizeRoom(room) });
  }

  if (action === 'rematch') {
    room.status = 'playing';
    room.startedAt = Date.now();
    room.config.seed = Math.floor(Math.random() * 0xffffffff);
    room.players.forEach((p) => {
      p.score = 0;
      p.correct = 0;
      p.wrong = 0;
      p.answered = 0;
      p.finished = false;
      p.ready = true;
    });
    room.updatedAt = Date.now();
    await kv.put(`room:${code}`, JSON.stringify(room), { expirationTtl: ROOM_TTL_SECONDS });
    return json({ ok: true, room: sanitizeRoom(room) });
  }

  if (action === 'state') {
    return json({ ok: true, room: sanitizeRoom(room) });
  }

  return json({ ok: false, error: 'Acción desconocida.' }, 400);
}

function sanitizeRoom(room) {
  return {
    code: room.code,
    status: room.status,
    config: room.config,
    startedAt: room.startedAt || null,
    updatedAt: room.updatedAt,
    players: room.players.map((p) => ({
      slot: p.slot,
      name: p.name,
      chibi: p.chibi,
      ready: p.ready,
      score: p.score,
      correct: p.correct,
      wrong: p.wrong,
      answered: p.answered,
      finished: p.finished,
    })),
  };
}
