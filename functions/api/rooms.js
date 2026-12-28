/**
 * Cloudflare Pages Function para «Sala con amigos» en tiempo real (/api/rooms).
 * Soporta de 2 a 8 jugadores simultáneos usando el binding KV gratuito `DUELO_ROOMS`.
 *
 * Diseño sin condiciones de carrera en KV:
 * - `room:${code}:meta`: configuración, fase, reloj autoritativo, hostId y playerIds[].
 * - `room:${code}:p:${playerId}`: estado y respuestas individuales de cada jugador.
 * Cada jugador escribe únicamente su propia clave, evitando colisiones cuando 2–8
 * jugadores responden al mismo tiempo. Las lecturas (GET/state) no escriben en KV
 * salvo cuando ocurre una transición real de fase (playing -> reveal -> playing/finished).
 *
 * Si no existe `env.DUELO_ROOMS`, responde con `{ realtimeAvailable: false, mode: 'async-code' }`
 * para que el cliente use el duelo determinista por enlace `?sala=...`.
 */

const ROOM_TTL_SECONDS = 3600; // 60 minutos
const MAX_PLAYERS = 8;
const MIN_PLAYERS = 2;
const REVEAL_MS = 4500;
const ANSWER_GRACE_MS = 1500;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ALLOWED_FORMATS = new Set(['classic', 'mix', 'vf', 'emojis']);
const ALLOWED_DIFFS = new Set(['progresiva', 'facil', 'media', 'dificil']);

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

function makeToken(byteLen = 12) {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function makePlayerId() {
  return `p_${makeToken(6)}`;
}

export function normalizeCode(raw) {
  const clean = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 12);
  if (!clean) return '';
  if (/^[A-Z0-9]{5}$/.test(clean)) return `CHP-${clean}`;
  return clean;
}

function cleanName(raw, fallback) {
  const s = String(raw || '').trim().replace(/\s+/g, ' ').slice(0, 18);
  return s || fallback;
}

function cleanChibi(raw, fallback = 'nova') {
  const s = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 16);
  return s || fallback;
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function freshLifelines() {
  return { f: false, p: false, s: false };
}

function makePlayerRecord({ id, token, name, chibi, now, matchNum }) {
  return {
    id,
    token,
    name,
    chibi,
    joinedAt: now,
    left: false,
    matchNum,
    score: 0,
    correct: 0,
    wrong: 0,
    streak: 0,
    maxStreak: 0,
    totalTimeMs: 0,
    lifelines: freshLifelines(),
    extraTimeQ: -1,
    answers: {},
  };
}

function resetPlayerForRematch(player, matchNum) {
  player.matchNum = matchNum;
  player.score = 0;
  player.correct = 0;
  player.wrong = 0;
  player.streak = 0;
  player.maxStreak = 0;
  player.totalTimeMs = 0;
  player.lifelines = freshLifelines();
  player.extraTimeQ = -1;
  player.answers = {};
}

function metaKey(code) {
  return `room:${code}:meta`;
}

function playerKey(code, playerId) {
  return `room:${code}:p:${playerId}`;
}

async function readJson(kv, key) {
  const raw = await kv.get(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function writeJson(kv, key, value) {
  await kv.put(key, JSON.stringify(value), { expirationTtl: ROOM_TTL_SECONDS });
}

async function loadRoom(kv, code) {
  const meta = await readJson(kv, metaKey(code));
  if (!meta) return null;
  const ids = new Set(Array.isArray(meta.playerIds) ? meta.playerIds : []);
  if (typeof kv.list === 'function') {
    const listed = await kv.list({ prefix: `room:${code}:p:` });
    for (const entry of listed?.keys || []) {
      const prefix = `room:${code}:p:`;
      if (entry.name.startsWith(prefix)) {
        ids.add(entry.name.slice(prefix.length));
      }
    }
  }
  const records = await Promise.all(
    Array.from(ids).map((pid) => readJson(kv, playerKey(code, pid)))
  );
  const players = records
    .filter((p) => p && typeof p.id === 'string' && typeof p.token === 'string')
    .sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
  return { meta, players };
}

const COUNTDOWN_MS = 3000;
const PICK_CATEGORIES = [
  'Geografía', 'Ciencia', 'Historia', 'Arte y Literatura',
  'Cine y Música', 'Deporte', 'México', 'Tecnología y Mundo',
  'Gastronomía y Cultura Pop',
];

function buildSpecialRounds(rounds, seed, playForm = 'competitive') {
  const map = {};
  const s = (Number(seed) >>> 0) || 1;
  const isCoop = playForm === 'coop';
  if (rounds <= 3) return map;
  if (rounds === 4) {
    const opts = isCoop ? ['lightning2x'] : ['lightning2x', 'steal', 'vs_leader'];
    map[2] = opts[s % opts.length];
    return map;
  }
  const mid = Math.max(2, Math.floor(rounds * 0.4));
  const late = Math.max(mid + 1, Math.min(rounds - 2, Math.floor(rounds * 0.7)));
  map[mid] = 'last_picks';
  if (late !== mid && late < rounds - 1) {
    map[late] = isCoop ? 'lightning2x' : (s % 2 === 0 ? 'steal' : 'vs_leader');
  }
  map[rounds - 1] = 'lightning2x';
  return map;
}

function pickThreeCats(seed, qIndex) {
  const s = (((Number(seed) >>> 0) ^ ((qIndex + 1) * 1664525)) >>> 0);
  const out = [];
  for (let i = 0; i < PICK_CATEGORIES.length && out.length < 3; i++) {
    const c = PICK_CATEGORIES[(s + i * 3) % PICK_CATEGORIES.length];
    if (!out.includes(c)) out.push(c);
  }
  return out;
}

function initMatchMetaFields(meta, rounds, seed) {
  meta.specialRounds = buildSpecialRounds(rounds, seed, meta.config?.playForm || 'competitive');
  meta.specialCatByQ = {};
  meta.qDiffByQ = { 0: meta.config?.minDiff || 1 };
  meta.lastPlacePickerId = null;
  meta.pickerCats = [];
  meta.midRanks = {};
  meta.leaderAtRound = {};
  meta.stealAppliedQ = {};
  meta.teamStreak = 0;
  meta.teamMaxStreak = 0;
}

function getRoundDurationMs(meta, qIndex = meta.qIndex) {
  const base = (meta.config.timeSec || 15) * 1000;
  const sp = meta.specialRounds?.[qIndex];
  if (sp === 'lightning2x') return Math.max(6000, base - 3000);
  return Math.max(6000, base);
}

function getCurrentLeaderId(players) {
  const active = players.filter((p) => !p.left);
  if (active.length < 2) return null;
  const sorted = [...active].sort((a, b) => {
    if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
    return (a.joinedAt || 0) - (b.joinedAt || 0);
  });
  return (sorted[0].score || 0) > 0 ? sorted[0].id : null;
}

function getLastPlaceId(players) {
  const active = players.filter((p) => !p.left);
  if (!active.length) return null;
  const sorted = [...active].sort((a, b) => {
    if ((a.score || 0) !== (b.score || 0)) return (a.score || 0) - (b.score || 0);
    return (b.joinedAt || 0) - (a.joinedAt || 0);
  });
  return sorted[0].id;
}

function getEffectiveQuestionEnd(meta, activePlayers) {
  const qKey = String(meta.qIndex);
  const hasActiveExtraTime = activePlayers.some(
    (p) => p.extraTimeQ === meta.qIndex && !p.answers?.[qKey]
  );
  return meta.qStartedAt + meta.qDurationMs + (hasActiveExtraTime ? 5000 : 0);
}

function ensureHost(meta, players) {
  const active = players.filter((p) => !p.left);
  if (!active.length) return false;
  if (!active.some((p) => p.id === meta.hostId)) {
    meta.hostId = active[0].id;
    return true;
  }
  return false;
}

function recordRoundCloseStats(meta, players) {
  const qIdx = meta.qIndex || 0;
  const qKey = String(qIdx);
  const active = players.filter((p) => !p.left);

  // Racha compartida del equipo en modo cooperativo
  if (meta.config.playForm === 'coop' && active.length > 0) {
    const anyCorrect = active.some((p) => p.answers?.[qKey]?.correct);
    meta.teamStreak = anyCorrect ? (meta.teamStreak || 0) + 1 : 0;
    meta.teamMaxStreak = Math.max(meta.teamMaxStreak || 0, meta.teamStreak);
  }

  // Dificultad adaptativa si el modo es progresiva
  if (meta.config.diff === 'progresiva' && active.length > 0) {
    const curDiff = meta.qDiffByQ?.[qIdx] || Math.min(3, 1 + Math.floor((qIdx / Math.max(1, meta.config.rounds)) * 3));
    const okCount = active.filter((p) => p.answers?.[qKey]?.correct).length;
    const rate = okCount / active.length;
    const nextDiff = rate >= 0.75 ? Math.min(3, curDiff + 1) : rate <= 0.35 ? Math.max(1, curDiff - 1) : curDiff;
    if (!meta.qDiffByQ) meta.qDiffByQ = {};
    meta.qDiffByQ[qIdx + 1] = nextDiff;
  }

  // Guardar ranking de mitad de partida para calcular remontada
  if (qIdx === Math.floor(meta.config.rounds / 2) - 1 && Object.keys(meta.midRanks || {}).length === 0) {
    const sorted = [...active].sort((a, b) => (b.score || 0) - (a.score || 0));
    meta.midRanks = {};
    sorted.forEach((p, idx) => { meta.midRanks[p.id] = idx + 1; });
  }

  // Preparar selector si la siguiente ronda es last_picks
  const nextSp = meta.specialRounds?.[qIdx + 1];
  if (nextSp === 'last_picks') {
    meta.lastPlacePickerId = getLastPlaceId(players);
    meta.pickerCats = pickThreeCats(meta.config.seed, qIdx + 1);
  } else {
    meta.lastPlacePickerId = null;
    meta.pickerCats = [];
  }
}

function syncRoomPhase(meta, players, now) {
  let dirty = ensureHost(meta, players);
  const active = players.filter((p) => !p.left);

  if (meta.status === 'countdown') {
    if (!meta.countdownUntil || now >= meta.countdownUntil) {
      meta.status = 'playing';
      meta.qStartedAt = meta.countdownUntil || now;
      meta.qDurationMs = getRoundDurationMs(meta, meta.qIndex);
      meta.countdownUntil = null;
      if (!meta.leaderAtRound) meta.leaderAtRound = {};
      meta.leaderAtRound[meta.qIndex] = getCurrentLeaderId(players);
      meta.updatedAt = now;
      dirty = true;
    }
    return dirty;
  }

  if (meta.status === 'playing') {
    if (!active.length) {
      meta.status = 'finished';
      meta.revealUntil = null;
      meta.updatedAt = now;
      return true;
    }
    const qKey = String(meta.qIndex);
    const allAnswered = active.every((p) => Boolean(p.answers && p.answers[qKey]));
    const endsAt = getEffectiveQuestionEnd(meta, active);
    if (allAnswered || now >= endsAt) {
      recordRoundCloseStats(meta, players);
      meta.status = 'reveal';
      meta.revealUntil = now + (meta.specialRounds?.[meta.qIndex + 1] === 'last_picks' ? REVEAL_MS + 3500 : REVEAL_MS);
      meta.updatedAt = now;
      dirty = true;
    }
  } else if (meta.status === 'reveal') {
    if (!meta.revealUntil || now >= meta.revealUntil) {
      const nextIdx = meta.qIndex + 1;
      if (nextIdx >= meta.config.rounds) {
        meta.status = 'finished';
        meta.revealUntil = null;
      } else {
        // Si nadie eligió categoría para last_picks, asignar la primera automáticamente
        if (meta.specialRounds?.[nextIdx] === 'last_picks' && !meta.specialCatByQ?.[nextIdx] && meta.pickerCats?.length) {
          if (!meta.specialCatByQ) meta.specialCatByQ = {};
          meta.specialCatByQ[nextIdx] = meta.pickerCats[0];
        }
        meta.status = 'playing';
        meta.qIndex = nextIdx;
        meta.qStartedAt = now;
        meta.qDurationMs = getRoundDurationMs(meta, nextIdx);
        meta.revealUntil = null;
        if (!meta.leaderAtRound) meta.leaderAtRound = {};
        meta.leaderAtRound[nextIdx] = getCurrentLeaderId(players);
      }
      meta.updatedAt = now;
      dirty = true;
    }
  }

  return dirty;
}

function sanitizeRoom(meta, players, viewerToken) {
  const viewer = viewerToken ? players.find((p) => p.token === viewerToken) : null;
  const active = players.filter((p) => !p.left);
  const qKey = String(meta.qIndex || 0);
  const showAnswers = meta.status === 'reveal' || meta.status === 'finished';

  const mapped = players.map((p) => {
    const ansObj = p.answers && p.answers[qKey] ? p.answers[qKey] : null;
    const isSelf = Boolean(viewer && p.id === viewer.id);
    const totalAns = (p.correct || 0) + (p.wrong || 0);
    const ansList = Object.values(p.answers || {}).filter((a) => a && a.correct && Number.isFinite(a.timeMs));
    const bestTimeMs = ansList.length ? Math.min(...ansList.map((a) => a.timeMs)) : 0;
    return {
      id: p.id,
      name: p.name,
      chibi: p.chibi,
      isHost: p.id === meta.hostId,
      isSelf,
      left: Boolean(p.left),
      joinedAt: p.joinedAt || 0,
      score: p.score || 0,
      correct: p.correct || 0,
      wrong: p.wrong || 0,
      streak: p.streak || 0,
      maxStreak: p.maxStreak || 0,
      avgTimeMs: totalAns > 0 ? Math.round((p.totalTimeMs || 0) / totalAns) : 0,
      bestTimeMs,
      answeredCurrent: Boolean(ansObj),
      extraTimeOnCurrent: p.extraTimeQ === meta.qIndex,
      lastAnswer:
        ansObj && (showAnswers || isSelf)
          ? {
              choice: ansObj.choice,
              correct: Boolean(ansObj.correct),
              points: ansObj.points || 0,
              timeMs: ansObj.timeMs || 0,
              skipped: Boolean(ansObj.skipped),
              specialBonus: ansObj.specialBonus || 0,
            }
          : null,
      lifelines: isSelf ? { ...(p.lifelines || freshLifelines()) } : undefined,
    };
  });

  if (meta.status === 'lobby') {
    mapped.sort((a, b) => a.joinedAt - b.joinedAt);
  } else {
    mapped.sort((a, b) => {
      if (a.left !== b.left) return a.left ? 1 : -1;
      if (b.score !== a.score) return b.score - a.score;
      if (b.correct !== a.correct) return b.correct - a.correct;
      return a.joinedAt - b.joinedAt;
    });
    mapped.forEach((p, idx) => {
      const midRank = meta.midRanks?.[p.id];
      p.comebackGain = midRank ? Math.max(0, midRank - (idx + 1)) : 0;
    });
  }

  const isCoop = meta.config?.playForm === 'coop';
  const teamScore = players.reduce((acc, p) => acc + (p.score || 0), 0);
  const teamCorrect = players.reduce((acc, p) => acc + (p.correct || 0), 0);
  const coopGoal = Math.max(1, Number(meta.config?.coopGoal) || 1000);
  const coopGoalType = meta.config?.coopGoalType === 'hits' ? 'hits' : 'points';
  const teamCurrent = coopGoalType === 'hits' ? teamCorrect : teamScore;
  const team = isCoop
    ? {
        score: teamScore,
        correct: teamCorrect,
        streak: meta.teamStreak || 0,
        maxStreak: meta.teamMaxStreak || 0,
        goal: coopGoal,
        goalType: coopGoalType,
        current: teamCurrent,
        progressPct: Math.min(100, Math.round((teamCurrent / coopGoal) * 100)),
        won: teamCurrent >= coopGoal,
      }
    : null;

  return {
    code: meta.code,
    status: meta.status,
    matchNum: meta.matchNum || 1,
    hostId: meta.hostId,
    meId: viewer ? viewer.id : null,
    isHost: Boolean(viewer && viewer.id === meta.hostId),
    maxPlayers: MAX_PLAYERS,
    activeCount: active.length,
    config: meta.config,
    team,
    qIndex: meta.qIndex || 0,
    qStartedAt: meta.qStartedAt || null,
    qDurationMs: meta.qDurationMs || 15000,
    countdownUntil: meta.countdownUntil || null,
    revealUntil: meta.revealUntil || null,
    specialRound: meta.specialRounds?.[meta.qIndex || 0] || null,
    nextSpecialRound: meta.specialRounds?.[(meta.qIndex || 0) + 1] || null,
    specialCatByQ: meta.specialCatByQ || {},
    qDiffByQ: meta.qDiffByQ || {},
    lastPlacePickerId: meta.lastPlacePickerId || null,
    pickerCats: meta.pickerCats || [],
    updatedAt: meta.updatedAt || meta.createdAt,
    me: viewer
      ? {
          id: viewer.id,
          name: viewer.name,
          chibi: viewer.chibi,
          left: Boolean(viewer.left),
          score: viewer.score || 0,
          lifelines: { ...(viewer.lifelines || freshLifelines()) },
          extraTimeQ: viewer.extraTimeQ ?? -1,
          answeredCurrent: Boolean(viewer.answers && viewer.answers[qKey]),
          currentAnswer: viewer.answers?.[qKey] || null,
        }
      : null,
    players: mapped,
  };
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
  const now = Date.now();

  if (request.method === 'GET') {
    const code = normalizeCode(url.searchParams.get('code'));
    if (!code) {
      return json({
        ok: true,
        realtimeAvailable: true,
        mode: 'realtime-kv',
        maxPlayers: MAX_PLAYERS,
        serverNow: now,
      });
    }
    const token = String(url.searchParams.get('token') || '');
    const loaded = await loadRoom(kv, code);
    if (!loaded) return json({ ok: false, error: 'Sala no encontrada o expirada.' }, 404);
    const { meta, players } = loaded;
    if (syncRoomPhase(meta, players, now)) {
      await writeJson(kv, metaKey(code), meta);
    }
    return json({
      ok: true,
      realtimeAvailable: true,
      serverNow: now,
      room: sanitizeRoom(meta, players, token),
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
    let code = makeCode();
    for (let attempt = 0; attempt < 4; attempt++) {
      const existing = await kv.get(metaKey(code));
      if (!existing) break;
      code = makeCode();
    }
    const hostId = makePlayerId();
    const token = makeToken();
    const rounds = clamp(Number(body.rounds) || 10, 4, 20);
    const timeSec = clamp(Number(body.timeSec) || 15, 6, 30);
    const format = ALLOWED_FORMATS.has(body.format) ? body.format : 'classic';
    const diff = ALLOWED_DIFFS.has(body.diff) ? body.diff : 'progresiva';
    const seed = Number(body.seed) >>> 0 || Math.floor(Math.random() * 0xffffffff);
    const playForm = body.playForm === 'coop' ? 'coop' : 'competitive';
    const modeId = String(body.modeId || 'clasico').replace(/[^a-z0-9_]/gi, '').slice(0, 24) || 'clasico';
    const modeName = String(body.modeName || 'Clásico').trim().slice(0, 28) || 'Clásico';
    const modeIcon = String(body.modeIcon || '⚡').trim().slice(0, 6) || '⚡';
    const coopGoal = clamp(Number(body.coopGoal) || 1000, 1, 50000);
    const coopGoalType = body.coopGoalType === 'hits' ? 'hits' : 'points';
    const multiplier = clamp(Number(body.multiplier) || 1, 0.5, 4);
    const minDiff = clamp(Number(body.minDiff) || 1, 1, 3);

    const meta = {
      code,
      createdAt: now,
      updatedAt: now,
      status: 'lobby',
      matchNum: 1,
      hostId,
      playerIds: [hostId],
      qIndex: 0,
      qStartedAt: null,
      qDurationMs: timeSec * 1000,
      revealUntil: null,
      teamStreak: 0,
      teamMaxStreak: 0,
      config: {
        edition: 11,
        modeId,
        modeName,
        modeIcon,
        playForm,
        coopGoal,
        coopGoalType,
        multiplier,
        minDiff,
        rounds,
        cat: String(body.cat || '').slice(0, 40),
        diff,
        format,
        timeSec,
        seed,
      },
    };
    const host = makePlayerRecord({
      id: hostId,
      token,
      name: cleanName(body.name, 'Anfitrión'),
      chibi: cleanChibi(body.chibi, 'nova'),
      now,
      matchNum: 1,
    });

    await Promise.all([
      writeJson(kv, metaKey(code), meta),
      writeJson(kv, playerKey(code, hostId), host),
    ]);

    return json({
      ok: true,
      realtimeAvailable: true,
      code,
      token,
      playerId: hostId,
      serverNow: now,
      room: sanitizeRoom(meta, [host], token),
    });
  }

  const code = normalizeCode(body && body.code);
  if (!code) return json({ ok: false, error: 'Falta el código de sala.' }, 400);

  const loaded = await loadRoom(kv, code);
  if (!loaded) return json({ ok: false, error: 'Sala no encontrada o expirada.' }, 404);
  const { meta, players } = loaded;

  if (action === 'join') {
    const existingToken = String(body.token || '');
    const existing = existingToken
      ? players.find((p) => p.token === existingToken)
      : null;

    if (existing) {
      let playerChanged = false;
      if (existing.left) {
        existing.left = false;
        playerChanged = true;
      }
      if (meta.status === 'lobby') {
        const nextName = body.name ? cleanName(body.name, existing.name) : existing.name;
        const nextChibi = body.chibi ? cleanChibi(body.chibi, existing.chibi) : existing.chibi;
        if (nextName !== existing.name || nextChibi !== existing.chibi) {
          existing.name = nextName;
          existing.chibi = nextChibi;
          playerChanged = true;
        }
      }
      if (playerChanged) {
        await writeJson(kv, playerKey(code, existing.id), existing);
      }
      const metaDirty = syncRoomPhase(meta, players, now);
      if (metaDirty) {
        await writeJson(kv, metaKey(code), meta);
      }
      return json({
        ok: true,
        reconnected: true,
        code,
        token: existing.token,
        playerId: existing.id,
        serverNow: now,
        room: sanitizeRoom(meta, players, existing.token),
      });
    }

    if (meta.status !== 'lobby') {
      return json({ ok: false, error: 'La partida ya comenzó. Espera la revancha o crea otra sala.' }, 409);
    }

    const activePlayers = players.filter((p) => !p.left);
    if (activePlayers.length >= MAX_PLAYERS) {
      return json({ ok: false, error: `La sala ya está llena (máximo ${MAX_PLAYERS} jugadores).` }, 409);
    }

    const playerId = makePlayerId();
    const token = makeToken();
    const nextNum = activePlayers.length + 1;
    const newcomer = makePlayerRecord({
      id: playerId,
      token,
      name: cleanName(body.name, `Jugador ${nextNum}`),
      chibi: cleanChibi(body.chibi, 'kaito'),
      now,
      matchNum: meta.matchNum || 1,
    });

    if (!Array.isArray(meta.playerIds)) meta.playerIds = [];
    meta.playerIds.push(playerId);
    meta.updatedAt = now;
    players.push(newcomer);

    await Promise.all([
      writeJson(kv, playerKey(code, playerId), newcomer),
      writeJson(kv, metaKey(code), meta),
    ]);

    return json({
      ok: true,
      reconnected: false,
      code,
      token,
      playerId,
      serverNow: now,
      room: sanitizeRoom(meta, players, token),
    });
  }

  const token = String(body.token || '');
  const player = players.find((p) => p.token === token);
  if (!player) return json({ ok: false, error: 'Token de jugador inválido.' }, 403);

  if (action === 'state') {
    if (syncRoomPhase(meta, players, now)) {
      await writeJson(kv, metaKey(code), meta);
    }
    return json({
      ok: true,
      serverNow: now,
      room: sanitizeRoom(meta, players, token),
    });
  }

  if (action === 'updateProfile') {
    if (meta.status !== 'lobby') {
      return json({ ok: false, error: 'Solo puedes cambiar perfil en el lobby.' }, 409);
    }
    player.name = cleanName(body.name, player.name);
    player.chibi = cleanChibi(body.chibi, player.chibi);
    await writeJson(kv, playerKey(code, player.id), player);
    return json({
      ok: true,
      serverNow: now,
      room: sanitizeRoom(meta, players, token),
    });
  }

  if (action === 'start') {
    ensureHost(meta, players);
    if (meta.hostId !== player.id) {
      return json({ ok: false, error: 'Solo el anfitrión puede iniciar la partida.' }, 403);
    }
    if (meta.status !== 'lobby') {
      return json({ ok: true, serverNow: now, room: sanitizeRoom(meta, players, token) });
    }
    const activePlayers = players.filter((p) => !p.left);
    if (activePlayers.length < MIN_PLAYERS) {
      return json({ ok: false, error: `Se necesitan al menos ${MIN_PLAYERS} jugadores para empezar.` }, 400);
    }
    initMatchMetaFields(meta, meta.config.rounds, meta.config.seed);
    meta.qIndex = 0;
    meta.revealUntil = null;
    if (body.skipCountdown) {
      meta.status = 'playing';
      meta.countdownUntil = null;
      meta.qStartedAt = now;
      meta.qDurationMs = getRoundDurationMs(meta, 0);
    } else {
      meta.status = 'countdown';
      meta.countdownUntil = now + COUNTDOWN_MS;
      meta.qStartedAt = now + COUNTDOWN_MS;
      meta.qDurationMs = getRoundDurationMs(meta, 0);
    }
    meta.updatedAt = now;
    await writeJson(kv, metaKey(code), meta);
    return json({
      ok: true,
      serverNow: now,
      room: sanitizeRoom(meta, players, token),
    });
  }

  if (action === 'pickCategory') {
    if (syncRoomPhase(meta, players, now)) {
      await writeJson(kv, metaKey(code), meta);
    }
    const nextIdx = (meta.qIndex || 0) + 1;
    if (meta.status !== 'reveal' || meta.specialRounds?.[nextIdx] !== 'last_picks') {
      return json({ ok: false, error: 'No toca elegir categoría ahora.' }, 409);
    }
    const allowedCats = Array.isArray(meta.pickerCats) ? meta.pickerCats : [];
    const chosen = String(body.cat || '');
    if (!allowedCats.includes(chosen)) {
      return json({ ok: false, error: 'Categoría no válida para esta ronda.' }, 400);
    }
    const isPicker = !meta.lastPlacePickerId || meta.lastPlacePickerId === player.id;
    if (!isPicker && meta.hostId !== player.id) {
      return json({ ok: false, error: 'Solo el último lugar puede elegir categoría.' }, 403);
    }
    if (!meta.specialCatByQ) meta.specialCatByQ = {};
    meta.specialCatByQ[nextIdx] = chosen;
    meta.updatedAt = now;
    await writeJson(kv, metaKey(code), meta);
    return json({
      ok: true,
      serverNow: now,
      room: sanitizeRoom(meta, players, token),
    });
  }

  if (action === 'lifeline') {
    if (syncRoomPhase(meta, players, now)) {
      await writeJson(kv, metaKey(code), meta);
    }
    if (meta.status !== 'playing') {
      return json({ ok: false, error: 'La pregunta ya terminó.' }, 409);
    }
    const type = body.type;
    if (type !== 'f' && type !== 'p') {
      return json({ ok: false, error: 'Comodín inválido.' }, 400);
    }
    if (!player.lifelines) player.lifelines = freshLifelines();
    if (player.lifelines[type]) {
      return json({ ok: false, error: 'Ya usaste ese comodín.' }, 409);
    }
    player.lifelines[type] = true;
    if (type === 'p') {
      player.extraTimeQ = meta.qIndex;
    }
    await writeJson(kv, playerKey(code, player.id), player);
    return json({
      ok: true,
      serverNow: now,
      room: sanitizeRoom(meta, players, token),
    });
  }

  if (action === 'answer') {
    const reqQIndex =
      typeof body.qIndex === 'number' && Number.isFinite(body.qIndex)
        ? Math.floor(body.qIndex)
        : meta.qIndex;
    const qKey = String(meta.qIndex);

    if (reqQIndex !== meta.qIndex) {
      if (syncRoomPhase(meta, players, now)) {
        await writeJson(kv, metaKey(code), meta);
      }
      return json({ ok: true, stale: true, serverNow: now, room: sanitizeRoom(meta, players, token) });
    }

    if (!player.answers) player.answers = {};
    if (player.answers[qKey]) {
      if (syncRoomPhase(meta, players, now)) {
        await writeJson(kv, metaKey(code), meta);
      }
      return json({ ok: true, duplicate: true, serverNow: now, room: sanitizeRoom(meta, players, token) });
    }

    const activePlayers = players.filter((p) => !p.left);
    const endsAt = getEffectiveQuestionEnd(meta, activePlayers);
    const withinGrace = meta.status === 'playing' || (meta.status === 'reveal' && now <= endsAt + ANSWER_GRACE_MS);
    if (!withinGrace) {
      return json({ ok: false, error: 'Tiempo agotado para esta pregunta.' }, 409);
    }

    const allowedMs = meta.qDurationMs + (player.extraTimeQ === meta.qIndex ? 5000 : 0);
    const serverElapsedMs = meta.qStartedAt ? Math.max(150, now - meta.qStartedAt) : allowedMs;
    const clientElapsedMs = Number.isFinite(Number(body.timeMs)) ? Number(body.timeMs) : serverElapsedMs;
    const timeMs = clamp(Math.round(Math.min(Math.max(clientElapsedMs, 150), serverElapsedMs + 1000)), 150, allowedMs);

    if (body.skipped) {
      if (!player.lifelines) player.lifelines = freshLifelines();
      if (player.lifelines.s) {
        return json({ ok: false, error: 'Ya usaste Saltar.' }, 409);
      }
      player.lifelines.s = true;
      player.answers[qKey] = {
        choice: -1,
        correct: false,
        points: 0,
        timeMs,
        skipped: true,
        at: now,
      };
    } else {
      const isCorrect = Boolean(body.correct);
      const choice = Number.isFinite(Number(body.choice)) ? Math.floor(Number(body.choice)) : -1;
      let points = 0;
      player.totalTimeMs = (player.totalTimeMs || 0) + timeMs;
      if (isCorrect) {
        player.correct = (player.correct || 0) + 1;
        player.streak = (player.streak || 0) + 1;
        player.maxStreak = Math.max(player.maxStreak || 0, player.streak);
        const remSec = Math.max(0, (allowedMs - timeMs) / 1000);
        const sp = meta.specialRounds?.[meta.qIndex] || null;
        const leaderId = meta.leaderAtRound?.[meta.qIndex] || null;
        const isLeader = Boolean(leaderId && leaderId === player.id);
        let mult = (player.streak >= 3 ? 1.5 : 1) * (Number(meta.config?.multiplier) || 1);
        if (sp === 'lightning2x') mult *= 2;
        let specialBonus = 0;
        if (sp === 'steal' && leaderId && !isLeader) specialBonus = 35;
        if (sp === 'vs_leader' && leaderId) specialBonus = isLeader ? 40 : 60;
        points = Math.round((100 + remSec * 9 + Math.min(60, player.streak * 6)) * mult) + specialBonus;
        player.score = (player.score || 0) + points;
        player.answers[qKey] = {
          choice,
          correct: true,
          points,
          timeMs,
          skipped: false,
          specialBonus,
          at: now,
        };
      } else {
        player.wrong = (player.wrong || 0) + 1;
        player.streak = 0;
        player.answers[qKey] = {
          choice,
          correct: false,
          points: 0,
          timeMs,
          skipped: false,
          specialBonus: 0,
          at: now,
        };
      }
    }

    await writeJson(kv, playerKey(code, player.id), player);

    if (syncRoomPhase(meta, players, now)) {
      await writeJson(kv, metaKey(code), meta);
    }

    return json({
      ok: true,
      serverNow: now,
      room: sanitizeRoom(meta, players, token),
    });
  }

  if (action === 'advance') {
    ensureHost(meta, players);
    if (meta.hostId !== player.id) {
      return json({ ok: false, error: 'Solo el anfitrión puede avanzar.' }, 403);
    }
    syncRoomPhase(meta, players, now);
    if (meta.status === 'reveal') {
      const nextIdx = meta.qIndex + 1;
      if (nextIdx >= meta.config.rounds) {
        meta.status = 'finished';
        meta.revealUntil = null;
      } else {
        if (meta.specialRounds?.[nextIdx] === 'last_picks' && !meta.specialCatByQ?.[nextIdx] && meta.pickerCats?.length) {
          if (!meta.specialCatByQ) meta.specialCatByQ = {};
          meta.specialCatByQ[nextIdx] = meta.pickerCats[0];
        }
        meta.status = 'playing';
        meta.qIndex = nextIdx;
        meta.qStartedAt = now;
        meta.qDurationMs = getRoundDurationMs(meta, nextIdx);
        meta.revealUntil = null;
        if (!meta.leaderAtRound) meta.leaderAtRound = {};
        meta.leaderAtRound[nextIdx] = getCurrentLeaderId(players);
      }
      meta.updatedAt = now;
      await writeJson(kv, metaKey(code), meta);
    }
    return json({
      ok: true,
      serverNow: now,
      room: sanitizeRoom(meta, players, token),
    });
  }

  if (action === 'leave') {
    player.left = true;
    await writeJson(kv, playerKey(code, player.id), player);
    const metaDirty = syncRoomPhase(meta, players, now);
    if (metaDirty) {
      await writeJson(kv, metaKey(code), meta);
    }
    return json({
      ok: true,
      serverNow: now,
      room: sanitizeRoom(meta, players, token),
    });
  }

  if (action === 'rematch') {
    ensureHost(meta, players);
    if (meta.hostId !== player.id) {
      return json({ ok: false, error: 'Solo el anfitrión puede iniciar la revancha.' }, 403);
    }
    if (meta.status !== 'finished') {
      return json({ ok: false, error: 'La partida actual aún no termina.' }, 409);
    }
    const activePlayers = players.filter((p) => !p.left);
    if (activePlayers.length < MIN_PLAYERS) {
      return json({ ok: false, error: `Se necesitan al menos ${MIN_PLAYERS} jugadores activos para la revancha.` }, 400);
    }

    const nextMatchNum = (meta.matchNum || 1) + 1;
    meta.matchNum = nextMatchNum;
    meta.config.seed = Math.floor(Math.random() * 0xffffffff);
    meta.playerIds = activePlayers.map((p) => p.id);
    initMatchMetaFields(meta, meta.config.rounds, meta.config.seed);
    meta.qIndex = 0;
    meta.revealUntil = null;
    if (body.skipCountdown) {
      meta.status = 'playing';
      meta.countdownUntil = null;
      meta.qStartedAt = now;
      meta.qDurationMs = getRoundDurationMs(meta, 0);
    } else {
      meta.status = 'countdown';
      meta.countdownUntil = now + COUNTDOWN_MS;
      meta.qStartedAt = now + COUNTDOWN_MS;
      meta.qDurationMs = getRoundDurationMs(meta, 0);
    }
    meta.updatedAt = now;

    const writes = [writeJson(kv, metaKey(code), meta)];
    activePlayers.forEach((p) => {
      resetPlayerForRematch(p, nextMatchNum);
      writes.push(writeJson(kv, playerKey(code, p.id), p));
    });
    await Promise.all(writes);

    return json({
      ok: true,
      serverNow: now,
      room: sanitizeRoom(meta, activePlayers, token),
    });
  }

  return json({ ok: false, error: 'Acción desconocida.' }, 400);
}
