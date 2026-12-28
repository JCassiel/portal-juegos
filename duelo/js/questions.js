// Banco de preguntas v10.0 de Chispazo — fusión curada de 9 categorías,
// +1,500 preguntas de opción múltiple, +60 V/F, +50 Emojis, +35 Aproximación,
// +14 Melodías, +145 palabras de Ahorcado y 50 retos de Basta verificados.

import { ARTE } from './bank/arte.js';
import { CHISPAZO_EXTRA } from './bank/chispazo_extra.js?v=11.2.0';
import {
  CHISPAZO_APPROX,
  CHISPAZO_BASTA_EXTRA,
  CHISPAZO_EMOJIS,
  CHISPAZO_HANGMAN,
  CHISPAZO_MELODY,
  CHISPAZO_VF,
} from './bank/chispazo_specials.js';
import { CIENCIA } from './bank/ciencia.js';
import { CINE } from './bank/cine.js';
import { DEPORTE } from './bank/deporte.js';
import { GASTRONOMIA } from './bank/gastronomia.js';
import { GEOGRAFIA } from './bank/geografia.js';
import { HISTORIA } from './bank/historia.js';
import { MEXICO } from './bank/mexico.js';
import { TECNOLOGIA } from './bank/tecnologia.js';
import { V6_CLASSIC } from './bank/v6_classic.js';
import {
  BASTA_CATEGORIES,
  HOT_POTATO_PROMPTS,
  V6_APPROX as BASE_V6_APPROX,
  V6_EMOJIS as BASE_V6_EMOJIS,
  V6_HANGMAN,
  V6_MELODY as BASE_V6_MELODY,
  V6_VF as BASE_V6_VF,
} from './bank/v6_specials.js';

export { BASTA_CATEGORIES, HOT_POTATO_PROMPTS };

export const CATEGORIES = [
  { id: 'Geografía', label: '🌎 Geografía', color: '#3E7C8A', arena: 'observatorio' },
  { id: 'Ciencia', label: '🔬 Ciencia', color: '#4A8571', arena: 'synthwave' },
  { id: 'Historia', label: '📜 Historia', color: '#C68A2E', arena: 'coliseo' },
  { id: 'Arte y Literatura', label: '🎨 Arte y Literatura', color: '#A35E7E', arena: 'observatorio' },
  { id: 'Cine y Música', label: '🎬 Cine y Música', color: '#D86840', arena: 'synthwave' },
  { id: 'Deporte', label: '⚽ Deporte', color: '#6E8E46', arena: 'estadio' },
  { id: 'México', label: '🇲🇽 México', color: '#3B7F62', arena: 'azteca' },
  { id: 'Tecnología y Mundo', label: '💻 Tecnología y Mundo', color: '#63689B', arena: 'fortaleza' },
  { id: 'Gastronomía y Cultura Pop', label: '🍜 Gastronomía y Pop', color: '#C96A42', arena: 'cafe_lluvia' },
];

const SOURCES = [
  ['Geografía', 'geo', GEOGRAFIA],
  ['Ciencia', 'sci', CIENCIA],
  ['Historia', 'his', HISTORIA],
  ['Arte y Literatura', 'art', ARTE],
  ['Cine y Música', 'cin', CINE],
  ['Deporte', 'dep', DEPORTE],
  ['México', 'mex', MEXICO],
  ['Tecnología y Mundo', 'tec', TECNOLOGIA],
  ['Gastronomía y Cultura Pop', 'gas', GASTRONOMIA],
];

function normKey(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function dedupeBy(list, keyFn) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const k = keyFn(item);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(item);
  }
  return out;
}

export const QUESTIONS = [];
const seenQ = new Set();

for (const [cat, prefix, list] of SOURCES) {
  list.forEach((item, idx) => {
    const k = normKey(item[1]);
    if (seenQ.has(k)) return;
    seenQ.add(k);
    QUESTIONS.push({
      id: `${prefix}_${idx + 1}`,
      cat,
      diff: item[0],
      q: item[1],
      opts: item[2],
      ans: item[3],
      exp: item[4],
    });
  });
}

// Fusionar las preguntas únicas de CHISPAZO_EXTRA
CHISPAZO_EXTRA.forEach((item, idx) => {
  const k = normKey(item[2]);
  if (seenQ.has(k)) return;
  seenQ.add(k);
  QUESTIONS.push({
    id: `cx_${idx + 1}`,
    cat: item[1],
    diff: item[0],
    q: item[2],
    opts: item[3],
    ans: item[4],
    exp: item[5],
  });
});

// Fusionar las preguntas únicas de CLASSIC_BANK del v6 original
V6_CLASSIC.forEach((item, idx) => {
  const k = normKey(item[2]);
  if (seenQ.has(k)) return;
  seenQ.add(k);
  QUESTIONS.push({
    id: `v6_${idx + 1}`,
    cat: item[1],
    diff: item[0],
    q: item[2],
    opts: item[3],
    ans: item[4],
    exp: item[5],
  });
});

// Bancos especiales deduplicados (v6 + Chispazo v10)
export const V6_VF = dedupeBy([...BASE_V6_VF, ...CHISPAZO_VF], (x) => normKey(x.q));
export const V6_EMOJIS = dedupeBy([...BASE_V6_EMOJIS, ...CHISPAZO_EMOJIS], (x) => `${x.e}|${normKey(x.a)}`);
export const V6_APPROX = dedupeBy([...BASE_V6_APPROX, ...CHISPAZO_APPROX], (x) => normKey(x.q));
export const V6_MELODY = dedupeBy([...BASE_V6_MELODY, ...CHISPAZO_MELODY], (x) => normKey(x.a));

// Palabras base v8 + 100 del v6 + 25 nuevas de Chispazo v10 (sin duplicar)
const BASE_HANGMAN = [
  { word: 'TENOCHTITLAN', display: 'TENOCHTITLÁN', cat: 'México', clue: 'Gran capital mexica fundada sobre un islote.' },
  { word: 'ACROPOLIS', display: 'ACRÓPOLIS', cat: 'Historia', clue: 'Ciudadela alta más famosa de la antigua Atenas.' },
  { word: 'CHICHENITZA', display: 'CHICHÉN ITZÁ', cat: 'México', clue: 'Zona maya donde se alza la pirámide de Kukulkán.' },
  { word: 'RENACIMIENTO', display: 'RENACIMIENTO', cat: 'Arte', clue: 'Época de esplendor artístico iniciada en Florencia.' },
  { word: 'GRAVEDAD', display: 'GRAVEDAD', cat: 'Ciencia', clue: 'Fuerza que atrae los cuerpos con masa hacia la Tierra.' },
  { word: 'FOTOSINTESIS', display: 'FOTOSÍNTESIS', cat: 'Ciencia', clue: 'Proceso con el que las plantas usan luz solar.' },
  { word: 'CERVANTES', display: 'CERVANTES', cat: 'Literatura', clue: 'Autor español de Don Quijote de la Mancha.' },
  { word: 'BEETHOVEN', display: 'BEETHOVEN', cat: 'Música', clue: 'Compositor de la Novena Sinfonía.' },
  { word: 'CANBERRA', display: 'CANBERRA', cat: 'Geografía', clue: 'Capital oficial de Australia.' },
  { word: 'POPOCATEPETL', display: 'POPOCATÉPETL', cat: 'México', clue: 'Volcán activo conocido como Don Goyo.' },
  { word: 'MARIACHI', display: 'MARIACHI', cat: 'México', clue: 'Música tradicional jalisciense de trompeta y violín.' },
  { word: 'REIKIAVIK', display: 'REIKIAVIK', cat: 'Geografía', clue: 'Capital de Islandia.' },
  { word: 'SURREALISMO', display: 'SURREALISMO', cat: 'Arte', clue: 'Corriente de Salvador Dalí y los sueños.' },
  { word: 'ELECTRON', display: 'ELECTRÓN', cat: 'Ciencia', clue: 'Partícula subatómica con carga negativa.' },
  { word: 'GALAXIA', display: 'GALAXIA', cat: 'Ciencia', clue: 'Enorme sistema de estrellas como la Vía Láctea.' },
  { word: 'AJEDREZ', display: 'AJEDREZ', cat: 'Deporte', clue: 'Juego de estrategia donde se da jaque mate.' },
  { word: 'MARATON', display: 'MARATÓN', cat: 'Deporte', clue: 'Carrera de fondo de 42.195 kilómetros.' },
  { word: 'GUITARRA', display: 'GUITARRA', cat: 'Música', clue: 'Instrumento clásico de seis cuerdas.' },
  { word: 'ORIZABA', display: 'ORIZABA', cat: 'México', clue: 'Pico volcánico más alto de México.' },
  { word: 'GIBRALTAR', display: 'GIBRALTAR', cat: 'Geografía', clue: 'Estrecho que separa España de Marruecos.' },
  { word: 'OLIMPIADAS', display: 'OLIMPIADAS', cat: 'Deporte', clue: 'Justa deportiva global con cinco anillos.' },
  { word: 'SATURNO', display: 'SATURNO', cat: 'Ciencia', clue: 'Planeta famoso por sus anillos de hielo.' },
  { word: 'AMAZONAS', display: 'AMAZONAS', cat: 'Geografía', clue: 'Río más caudaloso de la Tierra.' },
  { word: 'MONALISA', display: 'MONA LISA', cat: 'Arte', clue: 'Famosa pintura de Leonardo da Vinci.' },
  { word: 'ALGORITMO', display: 'ALGORITMO', cat: 'Tecnología', clue: 'Secuencia ordenada de pasos para resolver algo.' },
  { word: 'PIRAMIDE', display: 'PIRÁMIDE', cat: 'Historia', clue: 'Monumento funerario de los faraones egipcios.' },
  { word: 'CINEASTA', display: 'CINEASTA', cat: 'Cine', clue: 'Persona dedicada a dirigir o crear películas.' },
  { word: 'MERCURIO', display: 'MERCURIO', cat: 'Ciencia', clue: 'Único metal líquido a temperatura ambiente.' },
  { word: 'QUIMICA', display: 'QUÍMICA', cat: 'Ciencia', clue: 'Ciencia que estudia la materia y sus enlaces.' },
  { word: 'TEATRO', display: 'TEATRO', cat: 'Arte', clue: 'Arte escénico donde se representan obras en vivo.' },
];

export const HANGMAN_WORDS = dedupeBy(
  [...V6_HANGMAN, ...BASE_HANGMAN, ...CHISPAZO_HANGMAN],
  (h) => String(h.word || '').toUpperCase().trim()
);

const BASE_BASTA_ITEMS = [
  { letter: 'M', cat: 'Ciencia', prompt: 'Con la M: planeta rojo del sistema solar', opts: ['Mercurio', 'Marte', 'Metano', 'Mimas'], ans: 1, exp: 'Marte es el cuarto planeta del sistema solar.' },
  { letter: 'G', cat: 'México', prompt: 'Con la G: capital del estado de Jalisco', opts: ['Guanajuato', 'Guaymas', 'Guadalajara', 'Guerrero'], ans: 2, exp: 'Guadalajara es la Perla Tapatía.' },
  { letter: 'N', cat: 'Geografía', prompt: 'Con la N: río emblemático de Egipto', opts: ['Níger', 'Nilo', 'Norte', 'Narva'], ans: 1, exp: 'El Nilo atraviesa el noreste de África.' },
  { letter: 'B', cat: 'Música', prompt: 'Con la B: autor de la Novena Sinfonía', opts: ['Brahms', 'Beethoven', 'Bizet', 'Bartók'], ans: 1, exp: 'Ludwig van Beethoven.' },
  { letter: 'P', cat: 'Arte', prompt: 'Con la P: museo famoso de Madrid', opts: ['Pompidou', 'Prado', 'Pergamon', 'Palatino'], ans: 1, exp: 'El Museo Nacional del Prado.' },
  { letter: 'S', cat: 'Geografía', prompt: 'Con la S: desierto cálido más extenso', opts: ['Sonora', 'Sahara', 'Sechura', 'Sinaí'], ans: 1, exp: 'El Sahara cubre el norte de África.' },
  { letter: 'F', cat: 'México', prompt: 'Con la F: pintora de la Casa Azul', opts: ['Frida Kahlo', 'Fernanda Paz', 'Fabiola Ríos', 'Flora Tristán'], ans: 0, exp: 'Frida Kahlo nació en Coyoacán.' },
  { letter: 'A', cat: 'Deporte', prompt: 'Con la A: juego donde existe jaque mate', opts: ['Atletismo', 'Ajedrez', 'Arquitectura', 'Apnea'], ans: 1, exp: 'El ajedrez clásico.' },
  { letter: 'C', cat: 'Geografía', prompt: 'Con la C: capital oficial de Australia', opts: ['Cairns', 'Canberra', 'Christchurch', 'Cebu'], ans: 1, exp: 'Canberra es capital desde 1908.' },
  { letter: 'O', cat: 'Ciencia', prompt: 'Con la O: gas esencial para respirar', opts: ['Ozono', 'Oxígeno', 'Osmio', 'Oganesón'], ans: 1, exp: 'El oxígeno representa ~21% del aire.' },
  { letter: 'T', cat: 'Historia', prompt: 'Con la T: transatlántico hundido en 1912', opts: ['Triumph', 'Titanic', 'Trident', 'Tosca'], ans: 1, exp: 'El RMS Titanic.' },
  { letter: 'J', cat: 'Música', prompt: 'Con la J: género nacido en Nueva Orleans', opts: ['Jota', 'Jazz', 'J-Pop', 'Jive'], ans: 1, exp: 'El jazz floreció en el sur de EE. UU.' },
  { letter: 'R', cat: 'Historia', prompt: 'Con la R: ciudad cuna del Imperio Romano', opts: ['Rávena', 'Roma', 'Ródano', 'Riga'], ans: 1, exp: 'Roma, fundada según la tradición en 753 a.C.' },
  { letter: 'E', cat: 'Geografía', prompt: 'Con la E: montaña más alta del mundo', opts: ['Elbrus', 'Everest', 'Etna', 'Eiger'], ans: 1, exp: '8,849 m sobre el nivel del mar.' },
  { letter: 'H', cat: 'Tecnología', prompt: 'Con la H: lenguaje de estructura web', opts: ['Haskell', 'HTML', 'Hive', 'Hadoop'], ans: 1, exp: 'HyperText Markup Language.' },
  { letter: 'D', cat: 'Arte', prompt: 'Con la D: pintor de la Mona Lisa', opts: ['Dalí', 'Dante', 'Da Vinci', 'Durero'], ans: 2, exp: 'Leonardo da Vinci pintó la Mona Lisa.' },
  { letter: 'V', cat: 'Arte', prompt: 'Con la V: pintor de La noche estrellada', opts: ['Vermeer', 'Van Gogh', 'Velázquez', 'Vivaldi'], ans: 1, exp: 'Vincent van Gogh (1889).' },
  { letter: 'I', cat: 'Geografía', prompt: 'Con la I: país más poblado desde 2023', opts: ['Indonesia', 'India', 'Italia', 'Irán'], ans: 1, exp: 'India superó a China en 2023.' },
  { letter: 'Q', cat: 'Música', prompt: 'Con la Q: banda de Bohemian Rhapsody', opts: ['Queen', 'Quiet Riot', 'Quilapayún', 'Quartet'], ans: 0, exp: 'Queen lanzó el tema en 1975.' },
  { letter: 'L', cat: 'Tecnología', prompt: 'Con la L: sistema cuya mascota es Tux', opts: ['Lua', 'Linux', 'Lisp', 'Laravel'], ans: 1, exp: 'Linux es un kernel libre creado en 1991.' },
  // Corrección v10: la respuesta correcta inicia exactamente con la letra indicada
  { letter: 'K', cat: 'Geografía', prompt: 'Con la K: capital de Malasia', opts: ['Kampala', 'Kigali', 'Katmandú', 'Kuala Lumpur'], ans: 3, exp: 'Kuala Lumpur alberga las famosas Torres Petronas.' },
  { letter: 'U', cat: 'Geografía', prompt: 'Con la U: país sudamericano cuya capital es Montevideo', opts: ['Uganda', 'Uruguay', 'Ucrania', 'Uzbekistán'], ans: 1, exp: 'Uruguay se ubica entre Argentina y Brasil.' },
  { letter: 'Z', cat: 'Música', prompt: 'Con la Z: baile y ritmo tradicional con taconeo sobre tarima', opts: ['Zarzuela', 'Zamora', 'Zapateado', 'Zamba'], ans: 2, exp: 'El zapateado es parte esencial de muchos sones mexicanos.' },
  { letter: 'B', cat: 'México', prompt: 'Con la B: estado del norte famoso por Tijuana y Ensenada', opts: ['Baja California', 'Campeche', 'Chiapas', 'Coahuila'], ans: 0, exp: 'Baja California limita al norte con California, EE. UU.' },
  { letter: 'P', cat: 'Ciencia', prompt: 'Con la P: planeta enano del cinturón de Kuiper descubierto en 1930', opts: ['Palas', 'Polaris', 'Plutón', 'Phobos'], ans: 2, exp: 'Plutón fue reclasificado como planeta enano en 2006.' },
  { letter: 'C', cat: 'México', prompt: 'Con la C: ciudad maya famosa por su pirámide de Kukulkán', opts: ['Cobá', 'Chichén Itzá', 'Calakmul', 'Comalcalco'], ans: 1, exp: 'Chichén Itzá se encuentra en Yucatán.' },
  { letter: 'A', cat: 'Cine', prompt: 'Con la A: director mexicano de Roma y Gravedad', opts: ['Aurelio Nuño', 'Alberto Kalach', 'Agustín Landa', 'Alfonso Cuarón'], ans: 3, exp: 'Alfonso Cuarón ganó múltiples premios Óscar por Gravedad y Roma.' },
  { letter: 'S', cat: 'Ciencia', prompt: 'Con la S: estrella en el centro de nuestro sistema solar', opts: ['Sirio', 'Sol', 'Spica', 'Saturno'], ans: 1, exp: 'El Sol concentra el 99.86% de la masa del sistema solar.' },
  { letter: 'M', cat: 'Cine', prompt: 'Con la M: director japonés famoso por Mi vecino Totoro', opts: ['Miramax', 'MGM', 'Mubi', 'Miyazaki'], ans: 3, exp: 'Hayao Miyazaki cofundó Studio Ghibli.' },
  { letter: 'T', cat: 'Deporte', prompt: 'Con la T: deporte de raqueta que se juega sobre césped en Wimbledon', opts: ['Tenis', 'Taekwondo', 'Triatlón', 'Tiro con arco'], ans: 0, exp: 'Wimbledon es el torneo de tenis más antiguo del mundo.' },
];

export const BASTA_ITEMS = dedupeBy(
  [...BASE_BASTA_ITEMS, ...CHISPAZO_BASTA_EXTRA],
  (b) => `${b.letter}|${normKey(b.prompt)}`
);

export function hashDateSeed(dateStr) {
  let h = 2166136261;
  for (let i = 0; i < dateStr.length; i++) {
    h ^= dateStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createSeededRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rng = Math.random) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

// Evita 3+ preguntas seguidas de la misma categoría cuando no hay filtro de categoría
export function pickQuestions({
  count = 10,
  cat = '',
  minDiff = 1,
  maxDiff = 3,
  progressive = true,
  rng = Math.random,
  recentIds = null,
  legacyRoom = false,
} = {}) {
  const isSeeded = rng !== Math.random;
  const recentSet = !isSeeded && Array.isArray(recentIds) ? new Set(recentIds) : new Set();

  let base = QUESTIONS.filter((q) => (!cat || q.cat === cat) && q.diff >= minDiff && q.diff <= maxDiff);
  if (base.length < count) {
    const more = QUESTIONS.filter((q) => !base.includes(q) && (!cat || q.cat === cat));
    base = base.concat(more);
  }
  if (base.length < count) {
    const globalMore = QUESTIONS.filter((q) => !base.includes(q));
    base = base.concat(shuffle(globalMore, rng));
  }

  if (legacyRoom) {
    const original = base.filter(q => !q.id.startsWith('cx_') || Number(q.id.slice(3)) <= 210);
    return pickLegacyRoom(original, count, cat, progressive, rng);
  }

  // Always exhaust unseen cards before recycling the oldest entries.
  const pool = shuffle(base.filter(q => !recentSet.has(q.id)), rng);
  const byId = new Map(base.map(q => [q.id, q]));
  for (const id of recentSet) {
    if (pool.length >= count) break;
    if (byId.has(id)) pool.push(byId.get(id));
  }

  // Break ties in shuffled order. Keep category counts across difficulty changes.
  const usage = new Map();
  const picked = [];
  while (picked.length < count && pool.length) {
    const target = progressive ? 1 + Math.floor(3 * picked.length / count) : 0;
    let best = 0;
    let min = Infinity;
    for (let i = 0; i < pool.length; i++) {
      const q = pool[i];
      const penalty = target ? Math.abs(q.diff - target) * (count + 1) : 0;
      const score = penalty + (usage.get(q.cat) || 0);
      if (score < min) {
        best = i;
        min = score;
        if (!score) break;
      }
    }
    const [q] = pool.splice(best, 1);
    usage.set(q.cat, (usage.get(q.cat) || 0) + 1);
    picked.push(q);
  }
  return picked;
}

// Freeze v10 selection for invitations shared before the upgrade.
function interleaveByCategory(list) {
  if (list.length <= 2) return list;
  const remaining = list.slice();
  const out = [];
  while (remaining.length > 0) {
    const prev1 = out.length > 0 ? out[out.length - 1].cat : null;
    let idx = remaining.findIndex((q) => q.cat !== prev1);
    if (idx === -1) idx = 0;
    out.push(remaining.splice(idx, 1)[0]);
  }
  return out;
}

function pickLegacyRoom(pool, count, cat, progressive, rng) {
  if (!progressive) {
    const picked = shuffle(pool, rng).slice(0, Math.min(count, pool.length));
    return cat ? picked : interleaveByCategory(picked);
  }

  const d1 = shuffle(pool.filter((q) => q.diff === 1), rng);
  const d2 = shuffle(pool.filter((q) => q.diff === 2), rng);
  const d3 = shuffle(pool.filter((q) => q.diff === 3), rng);
  const t1 = Math.ceil(count * 0.34);
  const t2 = Math.ceil(count * 0.36);
  const picked = [
    ...(cat ? d1 : interleaveByCategory(d1)).slice(0, t1),
    ...(cat ? d2 : interleaveByCategory(d2)).slice(0, t2),
  ];
  picked.push(...(cat ? d3 : interleaveByCategory(d3)).slice(0, Math.max(0, count - picked.length)));
  if (picked.length < count) {
    const extras = shuffle(pool.filter((q) => !picked.includes(q)), rng);
    picked.push(...extras.slice(0, count - picked.length));
  }
  return picked.slice(0, count);
}
