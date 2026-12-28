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
