// Banco de preguntas v8.1 de Duelo Cultura — fusión completa del banco curado v8 (1,116)
// + todas las preguntas únicas y formatos especiales del v6 original (Duelo_Cultura_v6.html).

import { ARTE } from './bank/arte.js';
import { CIENCIA } from './bank/ciencia.js';
import { CINE } from './bank/cine.js';
import { DEPORTE } from './bank/deporte.js';
import { GEOGRAFIA } from './bank/geografia.js';
import { HISTORIA } from './bank/historia.js';
import { MEXICO } from './bank/mexico.js';
import { TECNOLOGIA } from './bank/tecnologia.js';
import { V6_CLASSIC } from './bank/v6_classic.js';
import {
  BASTA_CATEGORIES,
  HOT_POTATO_PROMPTS,
  V6_APPROX,
  V6_EMOJIS,
  V6_HANGMAN,
  V6_MELODY,
  V6_VF,
} from './bank/v6_specials.js';

export { BASTA_CATEGORIES, HOT_POTATO_PROMPTS, V6_APPROX, V6_EMOJIS, V6_MELODY, V6_VF };

export const CATEGORIES = [
  { id: 'Geografía', label: '🌎 Geografía', color: '#3E7C8A', arena: 'observatorio' },
  { id: 'Ciencia', label: '🔬 Ciencia', color: '#4A8571', arena: 'synthwave' },
  { id: 'Historia', label: '📜 Historia', color: '#C68A2E', arena: 'coliseo' },
  { id: 'Arte y Literatura', label: '🎨 Arte y Literatura', color: '#A35E7E', arena: 'observatorio' },
  { id: 'Cine y Música', label: '🎬 Cine y Música', color: '#D86840', arena: 'synthwave' },
  { id: 'Deporte', label: '⚽ Deporte', color: '#6E8E46', arena: 'estadio' },
  { id: 'México', label: '🇲🇽 México', color: '#3B7F62', arena: 'azteca' },
  { id: 'Tecnología y Mundo', label: '💻 Tecnología y Mundo', color: '#63689B', arena: 'fortaleza' },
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

// Palabras base v8 + las 100 palabras del v6 original (sin duplicar)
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

const seenHang = new Set();
export const HANGMAN_WORDS = [];
for (const h of [...V6_HANGMAN, ...BASE_HANGMAN]) {
  const k = String(h.word || '').toUpperCase().trim();
  if (!k || seenHang.has(k)) continue;
  seenHang.add(k);
  HANGMAN_WORDS.push(h);
}

export const BASTA_ITEMS = [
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
  { letter: 'K', cat: 'Geografía', prompt: 'Con la K: capital de Kenia', opts: ['Kampala', 'Kigali', 'Jartum', 'Kenia (Nairobi)'], ans: 3, exp: 'Nairobi es la capital; aquí la pista inicia con K del país Kenia.' },
  { letter: 'U', cat: 'Geografía', prompt: 'Con la U: país sudamericano cuya capital es Montevideo', opts: ['Uganda', 'Uruguay', 'Ucrania', 'Uzbekistán'], ans: 1, exp: 'Uruguay se ubica entre Argentina y Brasil.' },
  { letter: 'Z', cat: 'Música', prompt: 'Con la Z: género de bailes y cultura popular con zapateado', opts: ['Zarzuela', 'Zamora', 'Zapateado', 'Zamba'], ans: 2, exp: 'El zapateado es parte esencial de muchos sones mexicanos.' },
  { letter: 'B', cat: 'México', prompt: 'Con la B: bebida fermentada tradicional de maíz o cacao en Oaxaca', opts: ['Bate', 'Bebida pozol', 'Batey', 'Bomba'], ans: 1, exp: 'El pozol y bebidas de maíz/cacao tienen raíces mesoamericanas.' },
  { letter: 'P', cat: 'Ciencia', prompt: 'Con la P: planeta más cercano al Sol', opts: ['Plutón', 'Palas', 'Mercurio', 'Polaris'], ans: 2, exp: 'Mercurio orbita más cerca del Sol que cualquier otro planeta.' },
  { letter: 'C', cat: 'México', prompt: 'Con la C: ciudad maya famosa por su pirámide de Kukulkán', opts: ['Cobá', 'Chichén Itzá', 'Calakmul', 'Comalcalco'], ans: 1, exp: 'Chichén Itzá se encuentra en Yucatán.' },
  { letter: 'A', cat: 'Arte', prompt: 'Con la A: arquitecto mexicano ganador del Premio Pritzker en 1980', opts: ['Aurelio Nuño', 'Alberto Kalach', 'Agustín Landa', 'Luis Barragán'], ans: 3, exp: 'Luis Barragán ganó el Pritzker en 1980.' },
  { letter: 'S', cat: 'Ciencia', prompt: 'Con la S: estrella en el centro de nuestro sistema solar', opts: ['Sirio', 'Sol', 'Spica', 'Saturno'], ans: 1, exp: 'El Sol concentra el 99.86% de la masa del sistema solar.' },
  { letter: 'M', cat: 'Cine', prompt: 'Con la M: estudio japonés famoso por Mi vecino Totoro', opts: ['Miramax', 'MGM', 'Mubi', 'Miyazaki (Ghibli)'], ans: 3, exp: 'Hayao Miyazaki cofundó Studio Ghibli.' },
  { letter: 'T', cat: 'Deporte', prompt: 'Con la T: deporte de raqueta que se juega sobre césped en Wimbledon', opts: ['Tenis', 'Taekwondo', 'Triatlón', 'Tiro con arco'], ans: 0, exp: 'Wimbledon es el torneo de tenis más antiguo del mundo.' },
];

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

export function pickQuestions({
  count = 10,
  cat = '',
  minDiff = 1,
  maxDiff = 3,
  progressive = true,
  rng = Math.random,
  recentIds = null,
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

  let fresh = base.filter((q) => !recentSet.has(q.id));
  if (fresh.length < count) {
    fresh = fresh.concat(shuffle(base.filter((q) => recentSet.has(q.id)), rng));
  }
  const dedup = (arr) => {
    const seen = new Set();
    return arr.filter((q) => {
      if (!q || seen.has(q.id)) return false;
      seen.add(q.id);
      return true;
    });
  };
  const pool = dedup(fresh);

  if (!progressive) return shuffle(pool, rng).slice(0, Math.min(count, pool.length));

  const d1 = shuffle(pool.filter((q) => q.diff === 1), rng);
  const d2 = shuffle(pool.filter((q) => q.diff === 2), rng);
  const d3 = shuffle(pool.filter((q) => q.diff === 3), rng);
  const picked = [];
  const t1 = Math.ceil(count * 0.34);
  const t2 = Math.ceil(count * 0.36);
  picked.push(...d1.slice(0, t1));
  picked.push(...d2.slice(0, t2));
  picked.push(...d3.slice(0, Math.max(0, count - picked.length)));
  if (picked.length < count) {
    const extras = shuffle(pool.filter((q) => !picked.includes(q)), rng);
    picked.push(...extras.slice(0, count - picked.length));
  }
  return dedup(picked).slice(0, count);
}
