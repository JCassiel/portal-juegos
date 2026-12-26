// Validador automático del banco reconciliado Duelo Cultura v8.1 (v6 original + v8)
import {
  QUESTIONS,
  HANGMAN_WORDS,
  BASTA_ITEMS,
  V6_VF,
  V6_EMOJIS,
  V6_APPROX,
  V6_MELODY,
  HOT_POTATO_PROMPTS,
  BASTA_CATEGORIES,
} from './js/questions.js';

function normalize(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const errors = [];
const byCat = {};
const seenPrompts = new Map();

QUESTIONS.forEach((q, i) => {
  const label = `[${q.id || i}] (${q.cat})`;
  if (!byCat[q.cat]) byCat[q.cat] = { total: 0, d1: 0, d2: 0, d3: 0 };
  byCat[q.cat].total += 1;
  if (q.diff === 1) byCat[q.cat].d1 += 1;
  else if (q.diff === 2) byCat[q.cat].d2 += 1;
  else if (q.diff === 3) byCat[q.cat].d3 += 1;
  else errors.push(`${label} dificultad inválida: ${q.diff}`);

  if (!q.q || q.q.trim().length < 10) errors.push(`${label} pregunta demasiado corta`);
  if (!Array.isArray(q.opts) || q.opts.length !== 4) {
    errors.push(`${label} no tiene exactamente 4 opciones`);
  } else {
    const normOpts = q.opts.map((o) => String(o || '').trim().toLowerCase().replace(/\s+/g, ' '));
    if (normOpts.some((o) => !o)) errors.push(`${label} opción vacía`);
    if (new Set(normOpts).size !== 4) errors.push(`${label} opciones duplicadas: ${JSON.stringify(q.opts)}`);
  }
  if (![0, 1, 2, 3].includes(q.ans)) errors.push(`${label} índice ans inválido: ${q.ans}`);
  if (!q.exp || q.exp.trim().length < 15) errors.push(`${label} explicación muy corta`);

  const nq = normalize(q.q);
  if (seenPrompts.has(nq)) errors.push(`${label} DUPLICADA con ${seenPrompts.get(nq)}: "${q.q}"`);
  else seenPrompts.set(nq, q.id);
});

if (QUESTIONS.length < 1180) errors.push(`Total insuficiente: ${QUESTIONS.length}`);
if (V6_VF.length < 13) errors.push(`V6_VF insuficiente: ${V6_VF.length}`);
if (V6_EMOJIS.length < 15) errors.push(`V6_EMOJIS insuficiente: ${V6_EMOJIS.length}`);
if (V6_APPROX.length < 9) errors.push(`V6_APPROX insuficiente: ${V6_APPROX.length}`);
if (V6_MELODY.length < 8) errors.push(`V6_MELODY insuficiente: ${V6_MELODY.length}`);
if (HANGMAN_WORDS.length < 100) errors.push(`HANGMAN_WORDS insuficiente: ${HANGMAN_WORDS.length}`);

console.log('=== VALIDACIÓN BANCO RECONCILIADO v8.1 (v6 + v8) ===');
console.log(`Opción múltiple (QUESTIONS): ${QUESTIONS.length}`);
console.log(`V/F (v6): ${V6_VF.length} · Emojis (v6): ${V6_EMOJIS.length} · Aproximación (v6): ${V6_APPROX.length} · Melodías (v6): ${V6_MELODY.length}`);
console.log(`Ahorcado (v6+v8): ${HANGMAN_WORDS.length} palabras · Papa Caliente (v6): ${HOT_POTATO_PROMPTS.length} prompts · Basta (v6+v8): ${BASTA_CATEGORIES.length} cat / ${BASTA_ITEMS.length} retos`);
console.log(`Total reactivos jugables: ${QUESTIONS.length + V6_VF.length + V6_EMOJIS.length + V6_APPROX.length + V6_MELODY.length + BASTA_ITEMS.length}`);

console.log('\nDesglose de Opción Múltiple por categoría y dificultad:');
console.log('Categoría'.padEnd(24), 'Total', 'Fácil', 'Media', 'Difícil');
console.log('-'.repeat(54));
let sd1 = 0, sd2 = 0, sd3 = 0;
for (const [cat, s] of Object.entries(byCat)) {
  sd1 += s.d1; sd2 += s.d2; sd3 += s.d3;
  console.log(
    cat.padEnd(24),
    String(s.total).padStart(5),
    String(s.d1).padStart(5),
    String(s.d2).padStart(5),
    String(s.d3).padStart(7)
  );
}
console.log('-'.repeat(54));
console.log(
  'TOTAL'.padEnd(24),
  String(QUESTIONS.length).padStart(5),
  String(sd1).padStart(5),
  String(sd2).padStart(5),
  String(sd3).padStart(7)
);

if (errors.length > 0) {
  console.error(`\n❌ ${errors.length} errores encontrados:`);
  errors.slice(0, 30).forEach((e) => console.error(' -', e));
  process.exit(1);
}
console.log('\n✅ VALIDACIÓN COMPLETADA: 0 errores.');
