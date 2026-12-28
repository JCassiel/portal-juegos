import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, createSeededRng, pickQuestions } from './js/questions.js';
import { encodeRoomConfig, decodeRoomConfig } from './js/online.js';

test('Cada jugador recibe un turno por dificultad y la mesa reparte las categorías', () => {
  for (let seats = 2; seats <= 8; seats++) {
    for (let seed = 1; seed <= 20; seed++) {
      const count = seats * 3;
      const cards = pickQuestions({ count, rng: createSeededRng(seed) });
      assert.equal(new Set(cards.map(q => q.id)).size, count);
      cards.forEach((q, i) => assert.equal(q.diff, 1 + Math.floor(i / seats)));
      for (const cat of new Set(QUESTIONS.map(q => q.cat))) {
        const n = cards.filter(q => q.cat === cat).length;
        assert.ok(n >= Math.floor(count / 9) && n <= Math.ceil(count / 9));
      }
    }
  }
});

test('Al agotar un tema vuelven primero las preguntas más antiguas', () => {
  const cat = 'México';
  const ids = QUESTIONS.filter(q => q.cat === cat).map(q => q.id);
  const cards = pickQuestions({ cat, count: 5, recentIds: ids.slice(0, -2) });
  assert.deepEqual(new Set(cards.map(q => q.id)), new Set([...ids.slice(-2), ...ids.slice(0, 3)]));
});

test('Las salas reproducen su edición y semilla', () => {
  for (const edition of [undefined, 11]) {
    const cfg = decodeRoomConfig(encodeRoomConfig({ seed: 123, edition }));
    assert.equal(cfg.edition, edition);
    const play = () => pickQuestions({
      rng: createSeededRng(cfg.seed), legacyRoom: !cfg.edition,
    }).map(q => q.id);
    assert.deepEqual(play(), play());
    if (!edition) assert.deepEqual(play(), [
      'tec_11', 'his_10', 'cin_23', 'v6_68', 'cx_166',
      'dep_82', 'sci_60', 'mex_55', 'tec_106', 'mex_135',
    ]);
  }
});

// --- Pruebas de integración para Sala con amigos en vivo (/api/rooms) ---
import { onRequest as roomsHandler, normalizeCode } from '../functions/api/rooms.js';

function makeMockKv() {
  const store = new Map();
  return {
    async get(k) { return store.has(k) ? store.get(k) : null; },
    async put(k, v) { store.set(k, String(v)); },
    async list({ prefix = '' } = {}) {
      const keys = [];
      for (const name of store.keys()) {
        if (name.startsWith(prefix)) keys.push({ name });
      }
      return { keys };
    },
  };
}

async function callRooms(env, method, path, body) {
  const url = `https://duelo.cassielrom.com${path}`;
  const req = new Request(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const res = await roomsHandler({ request: req, env });
  const data = await res.json();
  return { status: res.status, data };
}

test('Fallback transparente cuando KV DUELO_ROOMS no está configurado', async () => {
  const r = await callRooms({}, 'GET', '/api/rooms');
  assert.equal(r.status, 200);
  assert.equal(r.data.ok, true);
  assert.equal(r.data.realtimeAvailable, false);
  assert.equal(r.data.mode, 'async-code');
});

test('Sala en vivo: 2 a 8 jugadores, límite de 8, respuestas concurrentes y revancha', async () => {
  const env = { DUELO_ROOMS: makeMockKv() };
  const host = await callRooms(env, 'POST', '/api/rooms', {
    action: 'create', name: 'Cassiel', chibi: 'nova', rounds: 4, timeSec: 15, format: 'classic',
  });
  assert.equal(host.status, 200);
  assert.equal(host.data.realtimeAvailable, true);
  const code = host.data.code;
  assert.equal(normalizeCode(code.replace('CHP-', '')), code);

  // Unir 7 jugadores más -> total 8
  const players = [{ id: host.data.playerId, token: host.data.token, name: 'Cassiel' }];
  for (let i = 2; i <= 8; i++) {
    const j = await callRooms(env, 'POST', '/api/rooms', {
      action: 'join', code: code.replace('CHP-', ''), name: `J${i}`, chibi: 'kaito',
    });
    assert.equal(j.status, 200);
    assert.equal(j.data.room.activeCount, i);
    players.push({ id: j.data.playerId, token: j.data.token, name: `J${i}` });
  }

  // El 9° jugador debe ser rechazado con 409
  const extra = await callRooms(env, 'POST', '/api/rooms', {
    action: 'join', code, name: 'Extra', chibi: 'rex',
  });
  assert.equal(extra.status, 409);

  // Nadie fuera del anfitrión puede iniciar
  const badStart = await callRooms(env, 'POST', '/api/rooms', {
    action: 'start', code, token: players[1].token,
  });
  assert.equal(badStart.status, 403);

  // Anfitrión inicia
  const started = await callRooms(env, 'POST', '/api/rooms', {
    action: 'start', code, token: players[0].token,
  });
  assert.equal(started.status, 200);
  assert.equal(started.data.room.status, 'playing');

  // Los 8 responden simultáneamente la pregunta 0 (sin pérdida de escrituras en KV)
  await Promise.all(players.map((p, idx) =>
    callRooms(env, 'POST', '/api/rooms', {
      action: 'answer', code, token: p.token, qIndex: 0, choice: idx % 4,
      correct: idx < 4, timeMs: 1200 + idx * 300,
    })
  ));

  const afterQ0 = await callRooms(env, 'GET', `/api/rooms?code=${code}&token=${players[0].token}`);
  assert.equal(afterQ0.data.room.status, 'reveal');
  assert.equal(afterQ0.data.room.players.filter(p => p.answeredCurrent).length, 8);
  assert.equal(afterQ0.data.room.players.filter(p => p.correct === 1).length, 4);

  // Avanzar manualmente con el anfitrión por las rondas restantes
  for (let q = 1; q < 4; q++) {
    const adv = await callRooms(env, 'POST', '/api/rooms', {
      action: 'advance', code, token: players[0].token,
    });
    assert.equal(adv.data.room.status, 'playing');
    assert.equal(adv.data.room.qIndex, q);
    await Promise.all(players.map((p, idx) =>
      callRooms(env, 'POST', '/api/rooms', {
        action: 'answer', code, token: p.token, qIndex: q, choice: 0,
        correct: idx === 0, timeMs: 1000,
      })
    ));
  }

  // Finalizar
  const fin = await callRooms(env, 'POST', '/api/rooms', {
    action: 'advance', code, token: players[0].token,
  });
  assert.equal(fin.data.room.status, 'finished');
  assert.equal(fin.data.room.players[0].name, 'Cassiel');
  assert.equal(fin.data.room.players[0].correct, 4);

  // Revancha en la misma sala
  const rematch = await callRooms(env, 'POST', '/api/rooms', {
    action: 'rematch', code, token: players[0].token,
  });
  assert.equal(rematch.status, 200);
  assert.equal(rematch.data.room.status, 'playing');
  assert.equal(rematch.data.room.matchNum, 2);
  assert.equal(rematch.data.room.qIndex, 0);
  assert.ok(rematch.data.room.players.every(p => p.score === 0 && p.correct === 0));
});

test('Sala en vivo: comodines, salida con transferencia de anfitrión y reconexión', async () => {
  const env = { DUELO_ROOMS: makeMockKv() };
  const p1 = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'create', name: 'Host', chibi: 'nova', rounds: 4,
  })).data;
  const p2 = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'join', code: p1.code, name: 'Ana', chibi: 'mia',
  })).data;
  const p3 = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'join', code: p1.code, name: 'Luis', chibi: 'leo',
  })).data;

  await callRooms(env, 'POST', '/api/rooms', { action: 'start', code: p1.code, token: p1.token });

  // Ana usa 50/50 y +5s
  const fRes = await callRooms(env, 'POST', '/api/rooms', { action: 'lifeline', code: p1.code, token: p2.token, type: 'f' });
  assert.equal(fRes.status, 200);
  assert.equal(fRes.data.room.me.lifelines.f, true);
  const pRes = await callRooms(env, 'POST', '/api/rooms', { action: 'lifeline', code: p1.code, token: p2.token, type: 'p' });
  assert.equal(pRes.status, 200);
  assert.equal(pRes.data.room.me.lifelines.p, true);

  // Anfitrión sale -> Ana hereda anfitrión automáticamente y la partida sigue
  const left = await callRooms(env, 'POST', '/api/rooms', { action: 'leave', code: p1.code, token: p1.token });
  assert.equal(left.data.room.hostId, p2.playerId);

  // Ana responde y Luis salta -> pasa a reveal sin esperar al host que salió
  await callRooms(env, 'POST', '/api/rooms', {
    action: 'answer', code: p1.code, token: p2.token, qIndex: 0, choice: 1, correct: true, timeMs: 1200,
  });
  const afterSkip = await callRooms(env, 'POST', '/api/rooms', {
    action: 'answer', code: p1.code, token: p3.token, qIndex: 0, skipped: true, timeMs: 900,
  });
  assert.equal(afterSkip.data.room.status, 'reveal');

  // Ana se reconecta con su token y conserva puntaje y comodines
  const reconn = await callRooms(env, 'POST', '/api/rooms', {
    action: 'join', code: p1.code, token: p2.token,
  });
  assert.equal(reconn.status, 200);
  assert.equal(reconn.data.reconnected, true);
  assert.ok(reconn.data.room.me.score > 0);
  assert.equal(reconn.data.room.me.lifelines.f, true);
  assert.equal(reconn.data.room.me.lifelines.p, true);

  // Ningún jugador ve tokens de otros
  assert.ok(reconn.data.room.players.every((pl) => pl.token === undefined));
});

