// Validador automático del banco de preguntas de Duelo Cultura v8
import { QUESTIONS, HANGMAN_WORDS, BASTA_ITEMS } from './js/questions.js';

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
    const normOpts = q.opts.map((o) => {
      const cleaned = normalize(o);
      return cleaned || String(o || '').trim().toLowerCase();
    });
    if (normOpts.some((o) => !o)) errors.push(`${label} opción vacía`);
    if (new Set(normOpts).size !== 4) errors.push(`${label} opciones duplicadas: ${JSON.stringify(q.opts)}`);
  }
  if (![0, 1, 2, 3].includes(q.ans)) errors.push(`${label} índice ans inválido: ${q.ans}`);
  if (!q.exp || q.exp.trim().length < 15) errors.push(`${label} explicación muy corta`);

  const nq = normalize(q.q);
  if (seenPrompts.has(nq)) {
    errors.push(`${label} DUPLICADA con ${seenPrompts.get(nq)}: "${q.q}"`);
  } else {
    seenPrompts.set(nq, q.id);
  }
});

// Verificar conteo mínimo y balance
if (QUESTIONS.length < 1000) {
  errors.push(`Total de preguntas insuficiente: ${QUESTIONS.length} (< 1000)`);
}
for (const [cat, stats] of Object.entries(byCat)) {
  if (stats.total < 125) errors.push(`Categoría "${cat}" tiene ${stats.total} (< 125)`);
  if (stats.d1 < 30 || stats.d2 < 30 || stats.d3 < 30) {
    errors.push(`Categoría "${cat}" desbalanceada: d1=${stats.d1}, d2=${stats.d2}, d3=${stats.d3}`);
  }
}

console.log('=== VALIDACIÓN BANCO DUELO CULTURA v8 ===');
console.log(`Total preguntas: ${QUESTIONS.length}`);
console.log(`Ahorcado: ${HANGMAN_WORDS.length} palabras · Basta: ${BASTA_ITEMS.length} retos`);
console.log('\nDesglose por categoría y dificultad:');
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
  errors.slice(0, 40).forEach((e) => console.error(' -', e));
  process.exit(1);
}
console.log('\n✅ VALIDACIÓN COMPLETADA: 0 errores.');
