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

  // Anfitrión inicia (saltando countdown en test de concurrencia)
  const started = await callRooms(env, 'POST', '/api/rooms', {
    action: 'start', code, token: players[0].token, skipCountdown: true,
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

  // Revancha en la misma sala (con skipCountdown)
  const rematch = await callRooms(env, 'POST', '/api/rooms', {
    action: 'rematch', code, token: players[0].token, skipCountdown: true,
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

  await callRooms(env, 'POST', '/api/rooms', { action: 'start', code: p1.code, token: p1.token, skipCountdown: true });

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

// --- Pruebas v11.2.0: countdown 3-2-1, rondas especiales, dificultad adaptativa y personalidad ---
import { createHostVoice, getRivalryBanter, HOST_LINES } from './js/personality.js';

test('Sala en vivo v11.2: countdown 3-2-1, rondas especiales, pickCategory y dificultad adaptativa', async () => {
  const env = { DUELO_ROOMS: makeMockKv() };
  const h = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'create', name: 'Cassiel', chibi: 'michi', rounds: 6, timeSec: 15, diff: 'progresiva',
  })).data;
  const g = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'join', code: h.code, name: 'Ana', chibi: 'lomito',
  })).data;

  // Start sin skipCountdown -> entra en countdown 3-2-1
  const started = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'start', code: h.code, token: h.token,
  })).data;
  assert.equal(started.room.status, 'countdown');
  assert.ok(started.room.countdownUntil > started.serverNow);

  // Rondas 0 y 1: ambos aciertan para subir dificultad adaptativa
  const p2Start = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'start', code: h.code, token: h.token, skipCountdown: true,
  })).data;
  assert.ok(p2Start.room);

  // Forzar playing en segunda sala para probar last_picks + adaptativa
  const h2 = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'create', name: 'Cassiel', chibi: 'taco', rounds: 6, timeSec: 15, diff: 'progresiva',
  })).data;
  const g2 = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'join', code: h2.code, name: 'Luis', chibi: 'elote',
  })).data;
  await callRooms(env, 'POST', '/api/rooms', { action: 'start', code: h2.code, token: h2.token, skipCountdown: true });

  // Ronda 0: ambos aciertan -> dificultad de ronda 1 debe subir a 2
  await callRooms(env, 'POST', '/api/rooms', { action: 'answer', code: h2.code, token: h2.token, qIndex: 0, choice: 0, correct: true, timeMs: 1000 });
  const r0 = (await callRooms(env, 'POST', '/api/rooms', { action: 'answer', code: h2.code, token: g2.token, qIndex: 0, choice: 0, correct: true, timeMs: 1200 })).data;
  assert.equal(r0.room.status, 'reveal');
  assert.equal(r0.room.qDiffByQ[1], 2);

  // Avanzar a ronda 1, responder -> debe preparar last_picks para ronda 2 (Math.floor(6*0.4)=2)
  await callRooms(env, 'POST', '/api/rooms', { action: 'advance', code: h2.code, token: h2.token });
  await callRooms(env, 'POST', '/api/rooms', { action: 'answer', code: h2.code, token: h2.token, qIndex: 1, choice: 0, correct: true, timeMs: 1000 });
  const r1 = (await callRooms(env, 'POST', '/api/rooms', { action: 'answer', code: h2.code, token: g2.token, qIndex: 1, choice: 1, correct: false, timeMs: 1200 })).data;
  assert.equal(r1.room.nextSpecialRound, 'last_picks');
  assert.equal(r1.room.pickerCats.length, 3);
  assert.equal(r1.room.lastPlacePickerId, g2.playerId);

  const chosenCat = r1.room.pickerCats[1];
  const pickRes = (await callRooms(env, 'POST', '/api/rooms', { action: 'pickCategory', code: h2.code, token: g2.token, cat: chosenCat })).data;
  assert.equal(pickRes.ok, true);
  assert.equal(pickRes.room.specialCatByQ[2], chosenCat);
});

test('Don Chispa no repite frases en la misma partida y detecta rivalidades', () => {
  const hv = createHostVoice();
  const seen = new Set();
  for (let i = 0; i < HOST_LINES.correct.length; i++) {
    const line = hv.say('correct');
    assert.ok(!seen.has(line), `Frase repetida: ${line}`);
    seen.add(line);
  }
  assert.equal(seen.size, HOST_LINES.correct.length);
  const banter = getRivalryBanter('michi', 'Ana', 'lomito', 'Luis');
  assert.ok(banter.includes('Michi vs Lomito'));
});

// --- Pruebas v11.3.0: catálogo unificado y sala cooperativa/competitiva con modo ---
import { MODES, getModePlayConfig, resolveMode } from './js/modes.js';

test('Catálogo unificado: 26 modos sin duplicados y excepciones explicadas', () => {
  assert.equal(MODES.length, 26);
  assert.equal(new Set(MODES.map((m) => m.id)).size, 26);
  assert.equal(new Set(MODES.map((m) => m.name)).size, 26);
  assert.equal(resolveMode('pasar_jugar').id, 'clasico');
  assert.equal(resolveMode('duelo_relampago').id, 'relampago');

  let allThree = 0;
  for (const m of MODES) {
    const cfg = getModePlayConfig(m);
    assert.ok(cfg.solo && cfg.coop && cfg.competitive);
    for (const key of ['solo', 'coop', 'competitive']) {
      if (!cfg[key].enabled) {
        assert.ok(typeof cfg[key].reason === 'string' && cfg[key].reason.length > 8, `${m.id}.${key} debe explicar por qué no aplica`);
      }
    }
    if (cfg.solo.enabled && cfg.coop.enabled && cfg.competitive.enabled) allThree += 1;
  }
  assert.equal(allThree, 18);
});

test('Sala online cooperativa: meta compartida, racha de equipo, sin robo y victoria colectiva', async () => {
  const env = { DUELO_ROOMS: makeMockKv() };
  const h = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'create', name: 'Cassiel', chibi: 'nova', rounds: 4, timeSec: 15,
    modeId: 'clasico', modeName: 'Clásico', modeIcon: '⚡',
    playForm: 'coop', coopGoal: 400, coopGoalType: 'points',
  })).data;
  const g = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'join', code: h.code, name: 'Ana', chibi: 'mia',
  })).data;

  assert.equal(h.room.config.playForm, 'coop');
  assert.equal(h.room.config.modeId, 'clasico');
  assert.ok(h.room.team);

  const started = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'start', code: h.code, token: h.token, skipCountdown: true,
  })).data;
  assert.equal(started.room.status, 'playing');

  // Recorrer 4 rondas: ambos aciertan las 4 -> meta superada y sin steal/vs_leader
  for (let q = 0; q < 4; q++) {
    await callRooms(env, 'POST', '/api/rooms', { action: 'answer', code: h.code, token: h.token, qIndex: q, choice: 0, correct: true, timeMs: 1200 });
    const rv = (await callRooms(env, 'POST', '/api/rooms', { action: 'answer', code: h.code, token: g.token, qIndex: q, choice: 0, correct: true, timeMs: 1500 })).data;
    assert.ok(rv.room.specialRound !== 'steal' && rv.room.specialRound !== 'vs_leader');
    assert.equal(rv.room.team.streak, q + 1);
    await callRooms(env, 'POST', '/api/rooms', { action: 'advance', code: h.code, token: h.token });
  }
  const fin = (await callRooms(env, 'GET', `/api/rooms?code=${h.code}&token=${h.token}`)).data;
  assert.equal(fin.room.status, 'finished');
  assert.equal(fin.room.team.won, true);
  assert.ok(fin.room.team.score >= 400);
  assert.equal(fin.room.team.maxStreak, 4);
});

test('Sala online competitiva en modo antes solo: Relámpago (7s, x1.5)', async () => {
  const env = { DUELO_ROOMS: makeMockKv() };
  const h = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'create', name: 'Cassiel', chibi: 'nova', rounds: 4, timeSec: 7,
    modeId: 'relampago', modeName: 'Relámpago', modeIcon: '⚡',
    playForm: 'competitive', multiplier: 1.5,
  })).data;
  const g = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'join', code: h.code, name: 'Luis', chibi: 'leo',
  })).data;
  assert.equal(h.room.config.modeId, 'relampago');
  assert.equal(h.room.config.timeSec, 7);
  assert.equal(h.room.config.multiplier, 1.5);
  await callRooms(env, 'POST', '/api/rooms', { action: 'start', code: h.code, token: h.token, skipCountdown: true });
  const ans = (await callRooms(env, 'POST', '/api/rooms', {
    action: 'answer', code: h.code, token: h.token, qIndex: 0, choice: 0, correct: true, timeMs: 1000,
  })).data;
  assert.ok(ans.room.me.score >= 220, `Relámpago x1.5 debería dar bono mayor, dio ${ans.room.me.score}`);
});

import {
  createDefaultState,
  getInitialTableNames,
  normalizePlayerNames,
  persistTableNames,
} from './js/storage.js';

test('Pass-and-play: valida nombres vacíos, persiste nombres reales y los recupera por número de jugadores', () => {
  const emptyRes = normalizePlayerNames(['Ana', '   ', 'Sofía'], 3);
  assert.equal(emptyRes.ok, false);
  assert.equal(emptyRes.missingIndex, 1);

  const okRes = normalizePlayerNames(['  Ana  ', 'Beto', 'Sofía María'], 3);
  assert.equal(okRes.ok, true);
  assert.deepEqual(okRes.names, ['Ana', 'Beto', 'Sofía María']);

  const st = createDefaultState();
  // Al pedir 3 jugadores sin haberlos guardado, el 3.º queda vacío (sin autocompletar silencioso)
  assert.deepEqual(getInitialTableNames(st, 3), ['Cassiel', 'Luisa', '']);

  persistTableNames(st, okRes.names);
  assert.equal(st.player1, 'Ana');
  assert.equal(st.player2, 'Beto');
  assert.deepEqual(st.tableNames, ['Ana', 'Beto', 'Sofía María']);
  assert.deepEqual(getInitialTableNames(st, 4), ['Ana', 'Beto', 'Sofía María', '']);
});



