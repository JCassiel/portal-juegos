// Persistencia v8.1 con migración automática desde v7 (dueloCulturaV7), v6 (duelo_cg_show_v5 / v4) y claves heredadas.

export const STORAGE_KEY = 'dueloCulturaV8';
export const LEGACY_V7_KEY = 'dueloCulturaV7';
export const LEGACY_V6_KEYS = ['duelo_cg_show_v5', 'duelo_cg_show_v4'];

export const CHIBIS = [
  { id: 'nova', name: 'Nora', color: '#D86840', accent: '#F6E4C8', shape: 'antenna', cost: 0, desc: 'Curiosa y lista para la trivia' },
  { id: 'kaito', name: 'Mateo', color: '#4A8571', accent: '#F4D58D', shape: 'crown', cost: 0, desc: 'Anfitrión de la sobremesa' },
  { id: 'capibara', name: 'Capibara', color: '#B57B4C', accent: '#F9E7C4', shape: 'ears', cost: 0, desc: 'Tranquilo, zen y veloz' },
  { id: 'luchador', name: 'Luchador', color: '#C74B4B', accent: '#E3A336', shape: 'horns', cost: 0, desc: 'Clásico del ring familiar' },
  { id: 'michi', name: 'Michi', color: '#D98E73', accent: '#FFF3E4', shape: 'ears', cost: 80, desc: 'Gatito curioso de café' },
  { id: 'lomito', name: 'Lomito', color: '#D99B3D', accent: '#FFF6D8', shape: 'ears', cost: 80, desc: 'Leal y muy buen equipo' },
  { id: 'elote', name: 'Elote', color: '#E3B63D', accent: '#558B4F', shape: 'plume', cost: 110, desc: 'Con chile, limón y humor' },
  { id: 'concha', name: 'Concha', color: '#D98A4E', accent: '#FFF4DF', shape: 'halo', cost: 110, desc: 'Pan dulce legendario' },
  { id: 'calaverita', name: 'Calaverita', color: '#F3ECE2', accent: '#D86840', shape: 'crown', cost: 140, desc: 'Dulce de azúcar y color' },
  { id: 'maya', name: 'Maya', color: '#448957', accent: '#E3A336', shape: 'plume', cost: 120, desc: 'Exploradora de historias' },
  { id: 'rex', name: 'Rex', color: '#C96A5B', accent: '#F9E2B3', shape: 'horns', cost: 200, desc: 'Valiente y competitivo' },
  { id: 'luna', name: 'Luna', color: '#7D6FA3', accent: '#F4D58D', shape: 'ears', cost: 260, desc: 'Observadora de estrellas' },
  { id: 'jefe', name: 'Don Sabio', color: '#B57B2E', accent: '#C74B4B', shape: 'visor', cost: 400, desc: 'Maestro de la mesa' },
];

export const ACCESSORIES = [
  { id: 'none', name: 'Sin accesorio', cost: 0, icon: '🚫' },
  { id: 'lentes', name: 'Lentes de sol', cost: 0, icon: '🕶️' },
  { id: 'sombrero', name: 'Sombrero charro', cost: 90, icon: '🤠' },
  { id: 'estetoscopio', name: 'Estetoscopio', cost: 100, icon: '🩺' },
  { id: 'audifonos', name: 'Audífonos', cost: 120, icon: '🎧' },
  { id: 'corona', name: 'Corona dorada', cost: 180, icon: '👑' },
  { id: 'aureola', name: 'Aureola tibia', cost: 150, icon: '😇' },
];

export const BOSSES = [
  { id: 'dragon', name: 'Dragón de Barro', color: '#C74B4B', accent: '#E3A336', hp: 8, icon: '🐉' },
  { id: 'robot', name: 'Autómata de Madera', color: '#4A8571', accent: '#F4D58D', hp: 9, icon: '🤖' },
  { id: 'octopus', name: 'Pulpo Sabio', color: '#7D6FA3', accent: '#D86840', hp: 10, icon: '🐙' },
];

export const ARENAS = [
  { id: 'coliseo', name: 'Patio de Sobremesa', bg: 0xf7efe2, fog: 0xefe2cf, accent: 0xd86840, accent2: 0xe3a336, cost: 0 },
  { id: 'observatorio', name: 'Mirador de Estrellas', bg: 0xeaeff2, fog: 0xdce4ea, accent: 0x4a8571, accent2: 0x7d6fa3, cost: 0 },
  { id: 'azteca', name: 'Plaza del Sol', bg: 0xf8eed9, fog: 0xeddcb8, accent: 0xe3a336, accent2: 0x448957, cost: 100 },
  { id: 'synthwave', name: 'Terraza al Atardecer', bg: 0xf9e8e0, fog: 0xf1d4c8, accent: 0xd86840, accent2: 0xc96a5b, cost: 160 },
  { id: 'estadio', name: 'Kiosco de Feria', bg: 0xe9f2ea, fog: 0xd6e6d8, accent: 0x448957, accent2: 0xe3a336, cost: 220 },
  { id: 'fortaleza', name: 'Torre de Cantera', bg: 0xf2e8e4, fog: 0xe2d2cc, accent: 0xc74b4b, accent2: 0xd99b3d, cost: 320 },
];

export const FRAMES = [
  { id: 'neon', name: 'Sobremesa', cost: 0 },
  { id: 'atardecer', name: 'Barro al Atardecer', cost: 80 },
  { id: 'esmeralda', name: 'Jardín de Salvia', cost: 120 },
  { id: 'galaxia', name: 'Café de Noche', cost: 180 },
  { id: 'dorado', name: 'Miel y Canela', cost: 240 },
  { id: 'cyberpunk', name: 'Talavera', cost: 300 },
];

export const TROPHIES = [
  { id: 't_first', name: 'Primera Copa', icon: '🥉', desc: 'Termina tu primera partida' },
  { id: 't_five', name: 'Aspirante', icon: '🥈', desc: 'Juega 5 partidas' },
  { id: 't_win5', name: 'Campeón', icon: '🥇', desc: 'Gana 5 partidas' },
  { id: 't_streak5', name: 'Imparable', icon: '🔥', desc: 'Logra racha de 5 aciertos' },
  { id: 't_streak10', name: 'Leyenda de Racha', icon: '⚡', desc: 'Logra racha de 10 aciertos' },
  { id: 't_boss', name: 'Cazajefes', icon: '👹', desc: 'Derrota al Jefe Final' },
  { id: 't_daily', name: 'Constancia', icon: '📅', desc: 'Completa el Reto Diario' },
  { id: 't_modes5', name: 'Explorador', icon: '🧭', desc: 'Juega 5 modos distintos' },
  { id: 't_modes15', name: 'Maestro Arcade', icon: '🎮', desc: 'Juega 15 modos distintos' },
  { id: 't_modes26', name: 'Leyenda Total', icon: '👑', desc: 'Juega los 26 modos' },
  { id: 't_score1500', name: 'Élite 1500', icon: '💎', desc: 'Supera 1,500 pts en una partida' },
  { id: 't_collector', name: 'Coleccionista', icon: '✨', desc: 'Desbloquea 8 cosméticos extra' },
];

const ACH_BASE = [
  ['first_game', 'Primera partida', 'Completa 1 partida', (s) => s.stats.games >= 1],
  ['first_win', 'Primera victoria', 'Gana 1 partida', (s) => s.stats.wins >= 1],
  ['games_5', 'Habitual', 'Juega 5 partidas', (s) => s.stats.games >= 5],
  ['games_15', 'Veterano', 'Juega 15 partidas', (s) => s.stats.games >= 15],
  ['games_30', 'Maratón arcade', 'Juega 30 partidas', (s) => s.stats.games >= 30],
  ['streak_3', 'Racha x3', '3 aciertos seguidos', (s) => s.stats.bestStreak >= 3],
  ['streak_5', 'Racha x5', '5 aciertos seguidos', (s) => s.stats.bestStreak >= 5],
  ['streak_8', 'Racha x8', '8 aciertos seguidos', (s) => s.stats.bestStreak >= 8],
  ['streak_12', 'Racha x12', '12 aciertos seguidos', (s) => s.stats.bestStreak >= 12],
  ['score_500', 'Buen comienzo', '500 pts en una partida', (s) => s.stats.bestScore >= 500],
  ['score_1000', 'Mil puntos', '1,000 pts en una partida', (s) => s.stats.bestScore >= 1000],
  ['score_1500', '1,500 puntos', '1,500 pts en una partida', (s) => s.stats.bestScore >= 1500],
  ['score_2500', 'Leyenda de la Mesa', '2,500 pts en una partida', (s) => s.stats.bestScore >= 2500],
  ['correct_10', '10 aciertos', 'Suma 10 respuestas correctas', (s) => s.stats.correct >= 10],
  ['correct_50', '50 aciertos', 'Suma 50 respuestas correctas', (s) => s.stats.correct >= 50],
  ['correct_100', '100 aciertos', 'Suma 100 respuestas correctas', (s) => s.stats.correct >= 100],
  ['correct_250', '250 aciertos', 'Suma 250 respuestas correctas', (s) => s.stats.correct >= 250],
  ['mode_clasico', 'Clásico dominado', 'Juega modo Clásico', (s) => (s.stats.modes.clasico || 0) >= 1],
  ['mode_relampago', 'Rayo veloz', 'Juega modo Relámpago', (s) => (s.stats.modes.relampago || 0) >= 1],
  ['mode_racha', 'Sin freno', 'Juega Racha Infinita', (s) => (s.stats.modes.racha || 0) >= 1],
  ['mode_supervivencia', 'Superviviente', 'Juega Supervivencia', (s) => (s.stats.modes.supervivencia || 0) >= 1],
  ['mode_extrema', 'Sin miedo', 'Juega Nivel Picante', (s) => (s.stats.modes.extrema || 0) >= 1],
  ['mode_duelo', 'Duelista 2P', 'Juega Duelo 2P', (s) => (s.stats.modes.duelo || 0) >= 1],
  ['mode_pasar', 'Pasar y Jugar', 'Juega Pasar y Jugar', (s) => (s.stats.modes.pasar_jugar || 0) >= 1],
  ['mode_coop', 'Equipo unido', 'Juega En Equipo 2P', (s) => (s.stats.modes.coop_2p || 0) >= 1],
  ['mode_online', 'Retador Online', 'Juega una sala con código', (s) => (s.stats.modes.online || 0) >= 1],
  ['mode_cup', 'Trío de Juegos', 'Juega Trío de Juegos', (s) => (s.stats.modes.cup || 0) >= 1],
  ['mode_school', 'Graduado', 'Juega Escala Escolar', (s) => (s.stats.modes.school || 0) >= 1],
  ['mode_auction', 'Apostador', 'Juega Apuesta en Mesa', (s) => (s.stats.modes.auction || 0) >= 1],
  ['mode_buzzer', 'Mano rápida', 'Juega Duelo de Timbre', (s) => (s.stats.modes.buzzer || 0) >= 1],
  ['mode_steal', 'Maestro del robo', 'Juega Robo de Turno', (s) => (s.stats.modes.steal || 0) >= 1],
  ['mode_blitz', 'Sprint 60s', 'Juega Ráfaga 60s', (s) => (s.stats.modes.blitz || 0) >= 1],
  ['mode_bomb', 'Precisión bajo presión', 'Juega Reloj de Arena', (s) => (s.stats.modes.bomb || 0) >= 1],
  ['mode_jefe', 'Frente al Jefe', 'Juega Jefe de la Mesa', (s) => (s.stats.modes.jefe || 0) >= 1],
  ['mode_diario', 'Reto diario', 'Completa un Reto Diario', (s) => s.daily.history.length >= 1],
  ['mode_ruleta', 'Ruleta afortunada', 'Juega Ruleta de Mesa', (s) => (s.stats.modes.ruleta || 0) >= 1],
  ['mode_ahorcado', 'Ahorcado pro', 'Juega Ahorcado', (s) => (s.stats.modes.ahorcado || 0) >= 1],
  ['mode_simon', 'Buen oído', 'Juega Simón Musical', (s) => (s.stats.modes.simon || 0) >= 1],
  ['mode_basta', 'Basta preciso', 'Juega Basta Rápido', (s) => (s.stats.modes.basta || 0) >= 1],
  ['cat_geo', 'Maestría Geografía', '5 aciertos en Geografía', (s) => (s.stats.categories.Geografía || 0) >= 5],
  ['cat_sci', 'Maestría Ciencia', '5 aciertos en Ciencia', (s) => (s.stats.categories.Ciencia || 0) >= 5],
  ['cat_his', 'Maestría Historia', '5 aciertos en Historia', (s) => (s.stats.categories.Historia || 0) >= 5],
  ['cat_art', 'Maestría Arte', '5 aciertos en Arte y Literatura', (s) => (s.stats.categories['Arte y Literatura'] || 0) >= 5],
  ['cat_cin', 'Maestría Cine y Música', '5 aciertos en Cine y Música', (s) => (s.stats.categories['Cine y Música'] || 0) >= 5],
  ['cat_dep', 'Maestría Deporte', '5 aciertos en Deporte', (s) => (s.stats.categories.Deporte || 0) >= 5],
  ['cat_mex', 'Orgullo México', '5 aciertos en México', (s) => (s.stats.categories.México || 0) >= 5],
  ['cat_tec', 'Gurú Tech', '5 aciertos en Tecnología', (s) => (s.stats.categories['Tecnología y Mundo'] || 0) >= 5],
  ['boss_kill', 'Jefe derrotado', 'Vence al Jefe Final', (s) => s.stats.bossWins >= 1],
  ['daily_3', '3 días seguidos', 'Racha diaria de 3 días', (s) => s.daily.streak >= 3],
  ['daily_7', '7 días seguidos', 'Racha diaria de 7 días', (s) => s.daily.streak >= 7],
  ['modes_5', 'Multiusos', 'Prueba 5 modos distintos', (s) => Object.keys(s.stats.modes).length >= 5],
  ['modes_15', 'Todoterreno', 'Prueba 15 modos distintos', (s) => Object.keys(s.stats.modes).length >= 15],
  ['modes_26', 'Coleccionista Total', 'Prueba los 26 modos', (s) => Object.keys(s.stats.modes).length >= 26],
  ['level_3', 'Nivel 3', 'Alcanza nivel 3', (s) => s.level >= 3],
  ['level_5', 'Nivel 5', 'Alcanza nivel 5', (s) => s.level >= 5],
  ['stars_500', 'Ahorrador estelar', 'Acumula 500 estrellas', (s) => s.stars >= 500],
];

export const ACHIEVEMENTS = ACH_BASE.map(([id, name, desc, check]) => ({ id, name, desc, check }));

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function defaultMissions(date) {
  return {
    date,
    items: [
      { id: 'm_correct', title: 'Acierta 8 preguntas hoy', target: 8, progress: 0, reward: 60, claimed: false },
      { id: 'm_games', title: 'Completa 2 partidas hoy', target: 2, progress: 0, reward: 80, claimed: false },
      { id: 'm_streak', title: 'Consigue racha de 3+', target: 3, progress: 0, reward: 70, claimed: false },
    ],
  };
}

export function createDefaultState() {
  return {
    version: 8,
    xp: 0,
    level: 1,
    stars: 160,
    player1: 'Cassiel',
    player2: 'Luisa',
    player1Chibi: 'nova',
    player2Chibi: 'kaito',
    selectedBoss: 'dragon',
    graphicsMode: 'cozy',
    ttsEnabled: false,
    musicStyle: 'funk',
    audio: { muted: false, musicVol: 0.25, sfxVol: 0.55 },
    stats: {
      games: 0,
      wins: 0,
      correct: 0,
      wrong: 0,
      bestScore: 0,
      bestStreak: 0,
      bossWins: 0,
      modes: {},
      categories: {},
    },
    daily: { lastDate: '', streak: 0, history: [] },
    missions: defaultMissions(todayISO()),
    achievements: [],
    trophies: [],
    recentQuestionIds: [],
    onlineHistory: [],
    savedMatch: null,
    unlocked: {
      chibis: ['nova', 'kaito', 'capibara', 'luchador'],
      accessories: ['none', 'lentes'],
      arenas: ['coliseo', 'observatorio'],
      frames: ['neon'],
    },
    equipped: {
      chibi: 'nova',
      accessory: 'none',
      arena: 'coliseo',
      frame: 'neon',
    },
    migratedFromLegacy: false,
  };
}

function mergeDefaults(base, patch) {
  const out = { ...base, ...patch, version: 8 };
  out.audio = { ...base.audio, ...(patch.audio || {}) };
  out.stats = {
    ...base.stats,
    ...(patch.stats || {}),
    modes: { ...(patch.stats?.modes || {}) },
    categories: { ...(patch.stats?.categories || {}) },
  };
  out.daily = {
    ...base.daily,
    ...(patch.daily || {}),
    history: Array.isArray(patch.daily?.history) ? patch.daily.history : [],
  };
  out.unlocked = {
    chibis: Array.isArray(patch.unlocked?.chibis) ? Array.from(new Set([...base.unlocked.chibis, ...patch.unlocked.chibis])) : base.unlocked.chibis,
    accessories: Array.isArray(patch.unlocked?.accessories) ? Array.from(new Set([...base.unlocked.accessories, ...patch.unlocked.accessories])) : base.unlocked.accessories,
    arenas: Array.isArray(patch.unlocked?.arenas) ? Array.from(new Set([...base.unlocked.arenas, ...patch.unlocked.arenas])) : base.unlocked.arenas,
    frames: Array.isArray(patch.unlocked?.frames) ? Array.from(new Set([...base.unlocked.frames, ...patch.unlocked.frames])) : base.unlocked.frames,
  };
  out.equipped = { ...base.equipped, ...(patch.equipped || {}) };
  out.player1Chibi = patch.player1Chibi || out.equipped.chibi || 'nova';
  out.player2Chibi = patch.player2Chibi || 'kaito';
  out.selectedBoss = patch.selectedBoss || 'dragon';
  out.graphicsMode = patch.graphicsMode === '3d' ? '3d' : 'cozy';
  out.musicStyle = ['funk', 'chip', 'pop', 'retro'].includes(patch.musicStyle) ? patch.musicStyle : 'funk';
  out.ttsEnabled = Boolean(patch.ttsEnabled);
  out.recentQuestionIds = Array.isArray(patch.recentQuestionIds) ? patch.recentQuestionIds.slice(-120) : [];
  out.onlineHistory = Array.isArray(patch.onlineHistory) ? patch.onlineHistory.slice(0, 10) : [];
  out.achievements = Array.isArray(patch.achievements) ? patch.achievements : [];
  out.trophies = Array.isArray(patch.trophies) ? patch.trophies : [];
  return out;
}

export function loadState() {
  let state = null;

  // 1) Cargar v8
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        state = mergeDefaults(createDefaultState(), parsed);
      }
    }
  } catch {
    // ignore
  }

  // 2) Migración desde v7
  if (!state) {
    try {
      const rawV7 = localStorage.getItem(LEGACY_V7_KEY);
      if (rawV7) {
        const parsedV7 = JSON.parse(rawV7);
        if (parsedV7 && typeof parsedV7 === 'object') {
          state = mergeDefaults(createDefaultState(), parsedV7);
          state.migratedFromLegacy = true;
          saveState(state);
        }
      }
    } catch {
      // ignore
    }
  }

  // 3) Migración desde v6 real (duelo_cg_show_v5 / duelo_cg_show_v4) + claves heredadas
  if (!state) {
    state = createDefaultState();
    try {
      for (const k of LEGACY_V6_KEYS) {
        const rawV6 = localStorage.getItem(k);
        if (!rawV6) continue;
        const v6 = JSON.parse(rawV6);
        if (v6 && typeof v6 === 'object') {
          if (Array.isArray(v6.profiles) && v6.profiles.length > 0) {
            state.player1 = String(v6.profiles[0].name || state.player1).slice(0, 18);
            const st = v6.profiles[0].stats;
            if (st) {
              state.stats.games = Math.max(state.stats.games, Number(st.games) || 0);
              state.stats.wins = Math.max(state.stats.wins, Number(st.wins) || 0);
              state.stats.correct = Math.max(state.stats.correct, Number(st.ok || st.correct) || 0);
              state.stats.bestScore = Math.max(state.stats.bestScore, Number(st.best || st.bestScore) || 0);
              state.stats.bestStreak = Math.max(state.stats.bestStreak, Number(st.streak || st.bestStreak) || 0);
            }
          }
          if (Array.isArray(v6.profiles) && v6.profiles.length > 1) {
            state.player2 = String(v6.profiles[1].name || state.player2).slice(0, 18);
          }
          if (v6.audio) {
            if (typeof v6.audio.style === 'string' && ['funk', 'chip', 'pop', 'retro'].includes(v6.audio.style)) {
              state.musicStyle = v6.audio.style;
            }
            if (typeof v6.audio.mVol === 'number') state.audio.musicVol = Math.max(0, Math.min(1, v6.audio.mVol));
            if (typeof v6.audio.sVol === 'number') state.audio.sfxVol = Math.max(0, Math.min(1, v6.audio.sVol));
          }
          state.migratedFromLegacy = true;
          break;
        }
      }

      const legacyBest = Number(localStorage.getItem('dueloBest') || 0);
      if (legacyBest > 0) {
        state.stats.bestScore = Math.max(state.stats.bestScore, legacyBest);
        state.migratedFromLegacy = true;
      }
      const legacyAch = JSON.parse(localStorage.getItem('v7ach') || '[]');
      if (Array.isArray(legacyAch) && legacyAch.length > 0) {
        state.stars += Math.min(200, legacyAch.length * 10);
        state.migratedFromLegacy = true;
      }
      const legacyCos = localStorage.getItem('v7cos') || '';
      if (legacyCos.includes('70deg')) state.equipped.frame = 'atardecer';
      else if (legacyCos.includes('140deg')) state.equipped.frame = 'esmeralda';
      else if (legacyCos.includes('220deg')) state.equipped.frame = 'galaxia';
    } catch {
      // ignore
    }
    saveState(state);
  }

  const today = todayISO();
  if (!state.missions || state.missions.date !== today) {
    state.missions = defaultMissions(today);
    saveState(state);
  }
  return state;
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Cuota llena o modo privado
  }
}

export function recordRecentQuestions(state, ids) {
  if (!Array.isArray(ids) || ids.length === 0) return;
  const merged = Array.from(new Set([...(state.recentQuestionIds || []), ...ids]));
  state.recentQuestionIds = merged.slice(-120);
  saveState(state);
}

export function recordOnlineHistory(state, entry) {
  state.onlineHistory = [entry, ...(state.onlineHistory || [])].slice(0, 10);
  saveState(state);
}

export function xpForNextLevel(level) {
  return 180 + (level - 1) * 90;
}

export function recordMatchResult(state, result) {
  const s = state;
  s.stats.games += 1;
  if (result.won) s.stats.wins += 1;
  s.stats.correct += result.correct || 0;
  s.stats.wrong += result.wrong || 0;
  s.stats.bestScore = Math.max(s.stats.bestScore, result.score || 0);
  s.stats.bestStreak = Math.max(s.stats.bestStreak, result.maxStreak || 0);
  if (result.bossDefeated) s.stats.bossWins += 1;
  s.stats.modes[result.mode] = (s.stats.modes[result.mode] || 0) + 1;

  if (result.catHits) {
    Object.entries(result.catHits).forEach(([k, v]) => {
      s.stats.categories[k] = (s.stats.categories[k] || 0) + v;
    });
  }

  if (result.mode === 'diario') {
    const today = todayISO();
    if (!s.daily.history.includes(today)) {
      const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      s.daily.streak = s.daily.lastDate === yest ? s.daily.streak + 1 : 1;
      s.daily.lastDate = today;
      s.daily.history.push(today);
    }
  }

  const today = todayISO();
  if (!s.missions || s.missions.date !== today) s.missions = defaultMissions(today);
  s.missions.items.forEach((m) => {
    if (m.id === 'm_correct') m.progress = Math.min(m.target, m.progress + (result.correct || 0));
    if (m.id === 'm_games') m.progress = Math.min(m.target, m.progress + 1);
    if (m.id === 'm_streak') m.progress = Math.max(m.progress, Math.min(m.target, result.maxStreak || 0));
  });

  const xpGain = Math.round(35 + (result.correct || 0) * 14 + (result.won ? 40 : 0) + Math.min(60, (result.maxStreak || 0) * 6));
  const starsGain = Math.round(18 + (result.correct || 0) * 6 + (result.won ? 25 : 0));
  s.xp += xpGain;
  s.stars += starsGain;
  let leveledUp = false;
  while (s.xp >= xpForNextLevel(s.level)) {
    s.xp -= xpForNextLevel(s.level);
    s.level += 1;
    s.stars += 40;
    leveledUp = true;
  }

  const newAch = [];
  ACHIEVEMENTS.forEach((a) => {
    if (!s.achievements.includes(a.id) && a.check(s)) {
      s.achievements.push(a.id);
      s.stars += 25;
      newAch.push(a);
    }
  });

  const modeCount = Object.keys(s.stats.modes).length;
  const extraCos =
    (s.unlocked.chibis.length - 4) +
    (s.unlocked.accessories.length - 2) +
    (s.unlocked.arenas.length - 2) +
    (s.unlocked.frames.length - 1);
  const trophyChecks = {
    t_first: s.stats.games >= 1,
    t_five: s.stats.games >= 5,
    t_win5: s.stats.wins >= 5,
    t_streak5: s.stats.bestStreak >= 5,
    t_streak10: s.stats.bestStreak >= 10,
    t_boss: s.stats.bossWins >= 1,
    t_daily: s.daily.history.length >= 1,
    t_modes5: modeCount >= 5,
    t_modes15: modeCount >= 15,
    t_modes26: modeCount >= 26,
    t_score1500: s.stats.bestScore >= 1500,
    t_collector: extraCos >= 8,
  };
  const newTrophies = [];
  TROPHIES.forEach((t) => {
    if (!s.trophies.includes(t.id) && trophyChecks[t.id]) {
      s.trophies.push(t.id);
      newTrophies.push(t);
    }
  });

  try {
    const prev = Number(localStorage.getItem('dueloBest') || 0);
    if (s.stats.bestScore > prev) localStorage.setItem('dueloBest', String(s.stats.bestScore));
  } catch {
    // ignore
  }

  saveState(s);
  return { xpGain, starsGain, leveledUp, newAch, newTrophies };
}

export function exportBackup(state) {
  return JSON.stringify(
    {
      app: 'duelo-cultura-v8.1',
      exportedAt: new Date().toISOString(),
      data: state,
    },
    null,
    2
  );
}

export function importBackup(jsonText) {
  const parsed = JSON.parse(jsonText);
  const payload = parsed && parsed.data ? parsed.data : parsed;
  if (!payload || typeof payload !== 'object' || !payload.stats) {
    throw new Error('Archivo de respaldo inválido.');
  }
  const merged = mergeDefaults(createDefaultState(), payload);
  saveState(merged);
  return merged;
}
