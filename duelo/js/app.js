// Duelo Cultura v8 — Orquestador principal
// - 5 secciones claras (Solo / 2 Jugadores / Online / Colección / Ajustes)
// - 19 modos reales jugables (17 v7 + Pasar y Jugar 2P + Cooperativo 2P)
// - 2P mejorado: chibis propios, comodines por jugador, muerte súbita, revancha y stats por jugador
// - Online determinista por código/enlace (?sala=...&r=...) con sonda opcional KV /api/rooms
// - Carga diferida de Three.js (scene3d.js) + modo ligero 2D + confeti + audio 4 temas

import { audio } from './audio.js?v=8';
import { MODE_GROUPS, MODE_MAP, MODES } from './modes.js?v=8';
import {
  buildInviteUrl,
  generateRoomId,
  parseInviteFromSearch,
  parseRoomInput,
  probeRealtimeApi,
} from './online.js?v=8';
import {
  BASTA_ITEMS,
  CATEGORIES,
  createSeededRng,
  HANGMAN_WORDS,
  hashDateSeed,
  pickQuestions,
  QUESTIONS,
  shuffle,
} from './questions.js?v=8';
import {
  ACHIEVEMENTS,
  ARENAS,
  CHIBIS,
  exportBackup,
  FRAMES,
  importBackup,
  loadState,
  recordMatchResult,
  recordOnlineHistory,
  recordRecentQuestions,
  saveState,
  todayISO,
  TROPHIES,
  xpForNextLevel,
} from './storage.js?v=8';

const $ = (id) => document.getElementById(id);

let state = loadState();
let activeHub = 'solo';
let activeGroup = 'Todos';
let activeColTab = 'chibis';
let match = null;
let onlineSession = null; // { config, rivalResult }
let lastOnlineResultUrl = '';
let tickTimer = null;
let nextTimeout = null;
let simonTimers = [];
let toastTimer = null;
let menuStage = null;
let playStage = null;
let Stage3DClass = null;

const TAUNTS = [
  '¿Listos para el punto?',
  '¡Demuestra tu cultura!',
  'El tiempo sobrante suma bono.',
  '¡Racha encendida!',
  'Arena neón en vivo.',
];

const RU_MODS = [
  { label: 'Bono x2', mult: 2, bonusTime: 0, shield: false },
  { label: 'Escudo activo', mult: 1, bonusTime: 0, shield: true },
  { label: '+5s extra', mult: 1, bonusTime: 5, shield: false },
  { label: 'Ronda Difícil x2.5', mult: 2.5, bonusTime: 0, shield: false, hard: true },
];

function showToast(msg) {
  const el = $('errorToast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3600);
}

function clearTimers() {
  if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
  if (nextTimeout) { clearTimeout(nextTimeout); nextTimeout = null; }
  simonTimers.forEach((t) => clearTimeout(t));
  simonTimers = [];
}

function arenaById(id) { return ARENAS.find((a) => a.id === id) || ARENAS[0]; }
function chibiById(id) { return CHIBIS.find((c) => c.id === id) || CHIBIS[0]; }
function catArena(catName) {
  const c = CATEGORIES.find((x) => x.id === catName);
  return c ? c.arena : state.equipped.arena;
}

function diffBounds(diffKey) {
  if (diffKey === 'facil') return { minDiff: 1, maxDiff: 1, progressive: false };
  if (diffKey === 'media') return { minDiff: 2, maxDiff: 2, progressive: false };
  if (diffKey === 'dificil') return { minDiff: 3, maxDiff: 3, progressive: false };
  return { minDiff: 1, maxDiff: 3, progressive: true };
}

function makePlayerStats() {
  return { correct: 0, wrong: 0, streak: 0, maxStreak: 0, totalTimeMs: 0, answers: 0, catHits: {} };
}

function bestCategory(catHits) {
  const entries = Object.entries(catHits || {});
  if (!entries.length) return '—';
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

function avgTimeSec(ps) {
  if (!ps || !ps.answers) return '—';
  return `${(ps.totalTimeMs / ps.answers / 1000).toFixed(1)}s`;
}

// --- CONFETI ---
function launchConfetti() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = $('confettiCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ['#22d3ee', '#f0abfc', '#fbbf24', '#4ade80', '#fb7185', '#fde68a'];
  const parts = Array.from({ length: 90 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 140,
    vx: (Math.random() - 0.5) * 4,
    vy: 2.8 + Math.random() * 4.5,
    s: 5 + Math.random() * 6,
    c: colors[Math.floor(Math.random() * colors.length)],
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.2,
  }));
  let frames = 0;
  const step = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
      ctx.restore();
    });
    frames++;
    if (frames < 130) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  requestAnimationFrame(step);
}

// --- CARGA DIFERIDA DE THREE.JS ---
async function loadStageClass() {
  if (Stage3DClass) return Stage3DClass;
  try {
    const mod = await import('./scene3d.js?v=8');
    Stage3DClass = mod.Stage3D;
    return Stage3DClass;
  } catch (err) {
    showToast('No se pudo cargar el motor 3D; continuando sin escena.');
    return null;
  }
}

async function ensureMenuStage() {
  const canvas = $('menuStage3d');
  if (!canvas || menuStage) return;
  const Cls = await loadStageClass();
  if (!Cls) return;
  menuStage = new Cls(canvas, { force2d: state.graphicsMode === '2d' });
  menuStage.setArena(state.equipped.arena);
  menuStage.setCharacters(state.equipped.chibi, 'kaito', false);
}

async function ensurePlayStage() {
  const canvas = $('stage3d');
  if (!canvas) return null;
  const Cls = await loadStageClass();
  if (!Cls) return null;
  if (!playStage) {
    playStage = new Cls(canvas, { force2d: state.graphicsMode === '2d' });
  }
  return playStage;
}

function recreateStages() {
  if (menuStage) { menuStage.dispose(); menuStage = null; }
  if (playStage) { playStage.dispose(); playStage = null; }
  ensureMenuStage();
}

// --- NAVEGACIÓN DEL HUB ---
function switchHub(tab) {
  activeHub = tab;
  document.querySelectorAll('.hub-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.hub === tab);
  });
  $('hubSolo').classList.toggle('hidden', tab !== 'solo');
  $('hubLocal2p').classList.toggle('hidden', tab !== 'local2p');
  $('hubOnline').classList.toggle('hidden', tab !== 'online');
  $('hubCollection').classList.toggle('hidden', tab !== 'collection');
  $('hubSettings').classList.toggle('hidden', tab !== 'settings');

  if (tab === 'collection') renderCollection();
  if (tab === 'settings') renderProfile();
  if (tab === 'online') renderOnlineHistory();
  if (tab === 'solo' && menuStage) setTimeout(() => menuStage.resize(), 40);
}

function showScreen(name) {
  $('menuScreen').classList.toggle('hidden', name !== 'menu');
  $('playScreen').classList.toggle('hidden', name !== 'play');
  $('resultsScreen').classList.toggle('hidden', name !== 'results');
  $('btnPause').classList.toggle('hidden', name !== 'play');
  $('btnQuit').classList.toggle('hidden', name !== 'play');
  $('topBadge').textContent = name === 'play' && match ? `${match.def.icon} ${match.def.name}` : `v8 · ${MODES.length} modos`;
  if (name === 'menu') {
    audio.setTheme('menu');
    if (menuStage) setTimeout(() => menuStage.resize(), 40);
  }
}

// --- UI RENDER ---
function applyFrame() { document.body.dataset.frame = state.equipped.frame || 'neon'; }

function applyAudioConfig() {
  audio.configure({
    muted: Boolean(state.audio.muted),
    musicVol: Number(state.audio.musicVol ?? 0.25),
    sfxVol: Number(state.audio.sfxVol ?? 0.55),
  });
  $('btnMute').textContent = state.audio.muted ? '🔇 Silencio' : '🔊 Sonido';
  $('volMusic').value = String(Math.round((state.audio.musicVol ?? 0.25) * 100));
  $('volSfx').value = String(Math.round((state.audio.sfxVol ?? 0.55) * 100));
  $('volMusicVal').textContent = `${$('volMusic').value}%`;
  $('volSfxVal').textContent = `${$('volSfx').value}%`;
}

function renderProfileStrip() {
  const nextXp = xpForNextLevel(state.level);
  const dailyDone = state.daily.history.includes(todayISO());
  $('bankTotalLabel').textContent = QUESTIONS.length.toLocaleString('es-MX');
  $('modeCountLabel').textContent = String(MODES.length);
  $('profileStrip').innerHTML = `
    <span class="stat-chip">⭐ ${state.stars}</span>
    <span class="stat-chip">🏅 Niv. ${state.level} (${state.xp}/${nextXp} XP)</span>
    <span class="stat-chip">🏆 Récord ${state.stats.bestScore}</span>
    <span class="stat-chip">📅 Diario: ${dailyDone ? '✅' : 'Pendiente'}</span>
    <span class="stat-chip">🎮 ${Object.keys(state.stats.modes).length}/${MODES.length}</span>
  `;
  const chibi = chibiById(state.equipped.chibi);
  const arena = arenaById(state.equipped.arena);
  $('menuStageLabel').textContent = `${chibi.name} · ${arena.name}`;
  if (menuStage) {
    menuStage.setArena(arena.id);
    menuStage.setCharacters(chibi.id, 'kaito', false);
  }
}

function populateSelectors() {
  $('inpSoloName').value = state.player1 || 'Cassiel';
  $('inp2pName1').value = state.player1 || 'Cassiel';
  $('inp2pName2').value = state.player2 || 'Luisa';
  $('selGraphics').value = state.graphicsMode || '3d';

  ['selCat', 'sel2pCat', 'selOnCat'].forEach((id) => {
    const sel = $(id);
    sel.innerHTML = '<option value="">🎲 Todas las categorías</option>';
    CATEGORIES.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.label;
      sel.appendChild(opt);
    });
  });

  const arenaSel = $('selArena');
  arenaSel.innerHTML = '<option value="auto">🔄 Automática por modo/cat</option>';
  ARENAS.filter((a) => state.unlocked.arenas.includes(a.id)).forEach((a) => {
    const opt = document.createElement('option');
    opt.value = a.id;
    opt.textContent = a.name;
    arenaSel.appendChild(opt);
  });

  const unlockedChibis = CHIBIS.filter((c) => state.unlocked.chibis.includes(c.id));
  ['sel2pChibi1', 'sel2pChibi2'].forEach((id, i) => {
    const sel = $(id);
    sel.innerHTML = '';
    unlockedChibis.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.name;
      sel.appendChild(opt);
    });
    sel.value = i === 0 ? state.player1Chibi || 'nova' : state.player2Chibi || 'kaito';
  });
}

function renderGroupTabs() {
  const wrap = $('groupTabs');
  wrap.innerHTML = '';
  MODE_GROUPS.forEach((g) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `tab-btn${activeGroup === g ? ' active' : ''}`;
    b.textContent = g;
    b.onclick = () => {
      audio.unlock();
      audio.play('click');
      activeGroup = g;
      renderGroupTabs();
      renderModesGrid();
    };
    wrap.appendChild(b);
  });
}

function renderModesGrid() {
  const grid = $('modesGrid');
  grid.innerHTML = '';
  const list = activeGroup === 'Todos' ? MODES : MODES.filter((m) => m.group === activeGroup);
  list.forEach((m) => {
    const played = state.stats.modes[m.id] || 0;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'mode-card';
    card.dataset.modeId = m.id;
    card.innerHTML = `
      <div class="m-top">
        <span class="m-icon" aria-hidden="true">${m.icon}</span>
        <span class="m-group">${m.group}</span>
      </div>
      <h3>${m.name}</h3>
      <p>${m.desc}</p>
      <span style="margin-top:auto;font-size:0.72rem;color:#94a3b8;font-weight:700">${played > 0 ? `Jugado ${played}×` : '¡Nuevo modo!'}</span>
    `;
    card.onclick = () => startMode(m.id);
    grid.appendChild(card);
  });
}

// --- INICIO DE PARTIDA ---
async function startMode(modeId, opts = {}) {
  audio.unlock();
  audio.play('click');
  clearTimers();

  const isOnline = Boolean(opts.onlineConfig);
  const def = isOnline
    ? {
        id: 'online',
        icon: '🌐',
        name: `Sala ${opts.onlineConfig.code}`,
        group: 'Online',
        type: 'trivia',
        questions: opts.onlineConfig.rounds,
        time: 14,
        arena: 'synthwave',
      }
    : MODE_MAP[modeId] || MODES[0];

  const is2p = Boolean(def.twoPlayer);
  state.player1 = (opts.p1Name || (is2p ? $('inp2pName1').value : $('inpSoloName').value) || 'Cassiel').trim().slice(0, 18);
  state.player2 = (opts.p2Name || $('inp2pName2').value || 'Luisa').trim().slice(0, 18);
  if (is2p) {
    state.player1Chibi = $('sel2pChibi1').value || state.equipped.chibi;
    state.player2Chibi = $('sel2pChibi2').value || 'kaito';
  }
  saveState(state);

  const cat = isOnline ? opts.onlineConfig.cat : opts.cat ?? (is2p ? $('sel2pCat').value : $('selCat').value) ?? '';
  const diffKey = isOnline ? opts.onlineConfig.diff : opts.diff || (is2p ? $('sel2pDiff').value : $('selDiff').value) || 'progresiva';
  const bounds = diffBounds(diffKey);
  const rng = isOnline
    ? createSeededRng(opts.onlineConfig.seed)
    : def.daily
      ? createSeededRng(hashDateSeed(todayISO()))
      : Math.random;

  const totalQ = isOnline
    ? opts.onlineConfig.rounds
    : opts.rounds || def.questions || 10;

  const isDual = Boolean(def.twoPlayer || def.vsCpu || def.bossHp || def.raceGoal);
  const p1Chibi = is2p ? state.player1Chibi : state.equipped.chibi;
  const oppChibi = def.bossHp ? 'jefe' : def.vsCpu ? 'rex' : is2p ? state.player2Chibi : 'kaito';

  match = {
    modeId: def.id,
    def,
    isOnline,
    onlineConfig: opts.onlineConfig || null,
    rivalResult: opts.rivalResult || null,
    rng,
    cat,
    diffKey,
    arenaPref: $('selArena').value || 'auto',
    names: [state.player1, is2p ? state.player2 : def.bossHp ? 'Jefe Neón' : 'CPU Neón'],
    chibis: [p1Chibi, oppChibi],
    scores: [0, 0],
    pStats: [makePlayerStats(), makePlayerStats()],
    usedByPlayer: [{ f: false, p: false, s: false }, { f: false, p: false, s: false }],
    turn: 0,
    i: 0,
    lives: def.lives || 3,
    bossHp: def.bossHp || 0,
    racePos: [0, 0],
    feverMeter: 0,
    feverActive: false,
    paused: false,
    locked: false,
    left: 15,
    maxTime: 15,
    qStartAt: 0,
    cur: null,
    order: [0, 1, 2, 3],
    ruMod: null,
    questions: [],
    suddenDeathRounds: 0,
    inSuddenDeath: false,
    hang: null,
    simon: null,
    isDual,
    potatoTime: def.time || 11,
  };

  if (def.type === 'trivia' || def.type === 'ruleta') {
    match.questions = pickQuestions({
      count: totalQ,
      cat: def.daily ? '' : cat,
      minDiff: def.minDiff || bounds.minDiff,
      maxDiff: def.minDiff ? 3 : bounds.maxDiff,
      progressive: def.endless ? false : bounds.progressive,
      rng,
      recentIds: state.recentQuestionIds,
    });
    if (!isOnline && !def.daily) {
      recordRecentQuestions(state, match.questions.map((q) => q.id));
    }
  } else if (def.type === 'basta') {
    match.questions = shuffle(BASTA_ITEMS, rng).slice(0, def.questions || 10).map((b, idx) => ({
      id: `b_${idx}`,
      cat: b.cat,
      diff: 1,
      q: b.prompt,
      opts: b.opts,
      ans: b.ans,
      exp: b.exp,
      letter: b.letter,
    }));
  } else if (def.type === 'ahorcado') {
    match.hang = { words: shuffle(HANGMAN_WORDS, rng).slice(0, def.rounds || 4), idx: 0, guessed: new Set(), misses: 0, maxMisses: 6 };
  } else if (def.type === 'simon') {
    match.simon = { round: 1, maxRound: def.maxRound || 8, seq: [], input: [], showing: false };
  }

  audio.startMusic(def.bossHp || def.hotPotato ? 'tension' : 'game');
  showScreen('play');
  $('raceTrack').classList.toggle('hidden', !def.raceGoal);
  $('raceNameA').textContent = match.names[0];
  $('raceNameB').textContent = match.names[1];
  $('scoreboard2p').classList.toggle('hidden', !is2p);
  $('turnBanner').classList.toggle('hidden', !is2p);
  $('handoffOverlay').classList.add('hidden');

  const arenaId = match.arenaPref !== 'auto' ? match.arenaPref : def.arena || state.equipped.arena;
  $('stageArenaTag').textContent = arenaById(arenaId).name;

  const st = await ensurePlayStage();
  if (st) {
    st.setArena(arenaId);
    st.setCharacters(p1Chibi, oppChibi, isDual);
    st.setFever(false);
    st.highlightActiveTurn('left');
    st.trigger('idle', 'both');
    st.resize();
  }

  updateLifelineButtons();
  updateHud();
  if (def.handoff) {
    promptHandoff();
  } else {
    renderCurrentStep();
  }
}

function promptHandoff() {
  if (!match) return;
  clearTimers();
  $('handoffTitle').textContent = `Pasa el dispositivo a ${match.names[match.turn]}`;
  $('handoffSub').textContent = `Turno de ${match.names[match.turn]} — Ronda ${match.i + 1} de ${match.questions.length}.`;
  $('handoffOverlay').classList.remove('hidden');
  audio.play('turnSwitch');
}

function currentLifelineOwner() {
  return match && match.def.twoPlayer ? match.turn : 0;
}

function updateLifelineButtons() {
  if (!match) return;
  const isTrivia = match.def.type === 'trivia' || match.def.type === 'basta' || match.def.type === 'ruleta';
  $('lifelinesBar').classList.toggle('hidden', !isTrivia);
  const used = match.usedByPlayer[currentLifelineOwner()];
  $('btnFifty').disabled = !isTrivia || used.f;
  $('btnPlus').disabled = !isTrivia || used.p;
  $('btnSkip').disabled = !isTrivia || used.s;
}

function updateHud() {
  if (!match) return;
  const d = match.def;
  const activePs = match.pStats[currentLifelineOwner()];
  $('hudTurnLab').textContent = match.isDual ? 'Turno' : 'Jugador';
  $('hudTurn').textContent = d.twoPlayer ? match.names[match.turn] : match.names[0];
  $('hudScoreLab').textContent = d.coop ? 'Equipo' : 'Puntos';
  $('hudScore').textContent = d.coop
    ? `${match.scores[0] + match.scores[1]}/${d.coopGoal}`
    : match.isDual && !d.bossHp
      ? `${match.scores[0]} — ${match.scores[1]}`
      : String(match.scores[0]);
  $('hudStreak').textContent = `${activePs.streak} 🔥${match.feverActive ? ' x2' : ''}`;

  if (d.twoPlayer) {
    $('sbName1').textContent = match.names[0];
    $('sbName2').textContent = match.names[1];
    $('sbScore1').textContent = String(match.scores[0]);
    $('sbScore2').textContent = String(match.scores[1]);
    $('sbMid').textContent = d.coop ? '+' : 'VS';
    $('sbP1').classList.toggle('active', match.turn === 0);
    $('sbP2').classList.toggle('active', match.turn === 1);

    const tb = $('turnBanner');
    tb.classList.toggle('p2', match.turn === 1);
    tb.classList.toggle('sudden', match.inSuddenDeath);
    $('turnBannerText').textContent = match.inSuddenDeath
      ? `⚡ MUERTE SÚBITA — Turno de ${match.names[match.turn]}`
      : d.coop
        ? `🤝 Equipo (${'❤️'.repeat(Math.max(0, match.lives))}) — Turno de ${match.names[match.turn]}`
        : `🎯 Turno de ${match.names[match.turn]} (P${match.turn + 1})`;
    if (playStage) playStage.highlightActiveTurn(match.turn === 0 ? 'left' : 'right');
  }

  if (d.bossHp) {
    $('hudExtraLab').textContent = 'Jefe / Vidas';
    $('hudExtra').textContent = `👹${match.bossHp} · ❤️${Math.max(0, match.lives)}`;
  } else if ((d.lives || d.coop) && d.type === 'trivia') {
    $('hudExtraLab').textContent = 'Vidas';
    $('hudExtra').textContent = '❤️'.repeat(Math.max(0, match.lives));
  } else if (d.tournament) {
    const phase = match.i < 4 ? 'Cuartos' : match.i < 8 ? 'Semi' : 'Final';
    $('hudExtraLab').textContent = 'Fase';
    $('hudExtra').textContent = `${phase} (${match.i + 1}/${match.questions.length})`;
  } else if (d.type === 'ahorcado') {
    $('hudExtraLab').textContent = 'Palabra';
    $('hudExtra').textContent = `${match.hang.idx + 1}/${match.hang.words.length}`;
  } else if (d.type === 'simon') {
    $('hudExtraLab').textContent = 'Ronda';
    $('hudExtra').textContent = `${match.simon.round}/${match.simon.maxRound}`;
  } else if (d.raceGoal) {
    $('hudExtraLab').textContent = 'Meta';
    $('hudExtra').textContent = `${match.racePos[0]}/${d.raceGoal}`;
    $('raceBarA').style.width = `${Math.min(100, (match.racePos[0] / d.raceGoal) * 100)}%`;
    $('raceBarB').style.width = `${Math.min(100, (match.racePos[1] / d.raceGoal) * 100)}%`;
    $('racePosA').textContent = `${match.racePos[0]}/${d.raceGoal}`;
    $('racePosB').textContent = `${match.racePos[1]}/${d.raceGoal}`;
  } else {
    $('hudExtraLab').textContent = 'Pregunta';
    $('hudExtra').textContent = `${Math.min(match.i + 1, match.questions.length)}/${match.questions.length}`;
  }
}

function hideSubPanels() {
  $('optsGrid').classList.add('hidden');
  $('ruletaPanel').classList.add('hidden');
  $('hangPanel').classList.add('hidden');
  $('simonPanel').classList.add('hidden');
}

function maybeStartSuddenDeath() {
  const d = match.def;
  if (!d.twoPlayer || d.coop) return false;
  if (match.scores[0] !== match.scores[1]) return false;
  if (match.suddenDeathRounds >= 3) return false;
  match.suddenDeathRounds += 1;
  match.inSuddenDeath = true;
  const usedIds = new Set(match.questions.map((q) => q.id));
  const extra = pickQuestions({
    count: 2,
    cat: match.cat,
    minDiff: 2,
    maxDiff: 3,
    progressive: false,
    rng: match.rng,
    recentIds: Array.from(usedIds),
  });
  match.questions.push(...extra);
  match.turn = 0;
  audio.setTheme('tension');
  audio.play('suddenDeath');
  return true;
}

function renderCurrentStep() {
  clearTimers();
  if (!match) return;
  const d = match.def;

  if (d.type === 'ahorcado') return renderHangman();
  if (d.type === 'simon') return renderSimonStart();

  if (match.i >= match.questions.length) {
    if (maybeStartSuddenDeath()) {
      $('msgBar').textContent = '⚡ ¡EMPATE! Arranca la Muerte Súbita (1 pregunta por jugador).';
      if (d.handoff) return promptHandoff();
    } else {
      return finishMatch();
    }
  }
  if ((d.lives || d.bossHp) && match.lives <= 0) return finishMatch();
  if (d.bossHp && match.bossHp <= 0) return finishMatch();
  if (d.coop && match.scores[0] + match.scores[1] >= d.coopGoal) return finishMatch();
  if (d.raceGoal && (match.racePos[0] >= d.raceGoal || match.racePos[1] >= d.raceGoal)) return finishMatch();

  if (d.type === 'ruleta' && !match.ruMod) {
    hideSubPanels();
    $('ruletaPanel').classList.remove('hidden');
    $('qCat').textContent = '🎲 Ruleta Cultural';
    $('qBadge').textContent = `Ronda ${match.i + 1}/${match.questions.length}`;
    $('qText').textContent = 'Gira la ruleta para revelar el modificador de esta ronda.';
    $('ruletaWheel').textContent = '🎡 ¿Qué te tocará?';
    $('msgBar').textContent = '';
    $('stageCallout').textContent = '¡Gira la ruleta!';
    $('timerFill').style.width = '100%';
    updateHud();
    return;
  }

  const q = match.questions[match.i];
  match.cur = q;
  match.locked = false;
  match.order = shuffle([0, 1, 2, 3], match.rng);

  let tMax = match.inSuddenDeath ? 10 : d.time || 15;
  if (d.hotPotato) tMax = Math.max(5, match.potatoTime);
  if (match.ruMod && match.ruMod.bonusTime) tMax += match.ruMod.bonusTime;
  match.maxTime = tMax;
  match.left = tMax;
  match.qStartAt = performance.now();

  if (match.arenaPref === 'auto' && playStage && q.cat) {
    const aId = d.bossHp || match.inSuddenDeath ? 'fortaleza' : d.raceGoal ? 'estadio' : catArena(q.cat);
    playStage.setArena(aId);
    $('stageArenaTag').textContent = arenaById(aId).name;
  }

  hideSubPanels();
  $('optsGrid').classList.remove('hidden');
  const diffLabel = q.diff === 3 ? 'Difícil' : q.diff === 2 ? 'Media' : 'Fácil';
  $('qCat').textContent = `${q.cat}${match.ruMod ? ` · ${match.ruMod.label}` : ''}${match.feverActive ? ' · 🔥 FEVER' : ''}`;
  $('qBadge').textContent = q.letter ? `Letra ${q.letter}` : diffLabel;
  $('qText').textContent = q.q;
  $('msgBar').textContent = '';
  $('stageCallout').textContent = d.hotPotato
    ? `🥔 ¡Turno de ${match.names[match.turn]}!`
    : d.bossHp
      ? `👹 Jefe Neón: ${match.bossHp} HP`
      : TAUNTS[match.i % TAUNTS.length];

  const box = $('optsGrid');
  box.innerHTML = '';
  match.order.forEach((origIdx, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt-btn';
    b.innerHTML = `<span class="key">${idx + 1}</span><span></span>`;
    b.lastChild.textContent = q.opts[origIdx];
    b.onclick = () => answerTrivia(b, origIdx);
    box.appendChild(b);
  });

  updateLifelineButtons();
  updateHud();
  $('timerFill').classList.remove('warn');
  $('timerFill').style.width = '100%';
  tickTimer = setInterval(tick, 100);
}

function tick() {
  if (!match || match.paused || match.locked) return;
  match.left = Math.max(0, match.left - 0.1);
  const pct = (match.left / Math.max(1, match.maxTime)) * 100;
  const fill = $('timerFill');
  fill.style.width = `${pct}%`;
  fill.classList.toggle('warn', pct < 30);
  if (match.left <= 3 && Math.abs((match.left * 10) % 10) < 0.2 && match.left > 0.1) {
    audio.play('tick');
  }
  if (match.left <= 0) answerTrivia(null, -1);
}

function answerTrivia(btn, origIdx) {
  if (!match || match.locked || match.paused) return;
  match.locked = true;
  clearTimers();

  const q = match.cur;
  const d = match.def;
  const ok = origIdx === q.ans;
  const elapsed = Math.max(200, Math.round(performance.now() - (match.qStartAt || performance.now())));

  Array.from($('optsGrid').children).forEach((el, k) => {
    el.disabled = true;
    if (match.order[k] === q.ans) el.classList.add('ok');
    else if (el === btn) el.classList.add('bad');
    else el.classList.add('dim');
  });

  const actor = d.twoPlayer ? match.turn : 0;
  const ps = match.pStats[actor];
  ps.answers += 1;
  ps.totalTimeMs += Math.min(elapsed, match.maxTime * 1000);
  const fast = match.left >= match.maxTime * 0.55;
  let note = '';

  if (ok) {
    ps.correct += 1;
    ps.streak += 1;
    ps.maxStreak = Math.max(ps.maxStreak, ps.streak);
    if (q.cat) ps.catHits[q.cat] = (ps.catHits[q.cat] || 0) + 1;

    let mult = d.multiplier || 1;
    if (match.ruMod) mult *= match.ruMod.mult;
    if (d.fever) {
      match.feverMeter = Math.min(100, match.feverMeter + (fast ? 45 : 30));
      if (match.feverMeter >= 100 && !match.feverActive) {
        match.feverActive = true;
        audio.play('fever');
        if (playStage) playStage.setFever(true);
      }
      if (match.feverActive) mult *= 2;
    } else if (ps.streak >= 3) {
      mult *= 1.5;
    }

    const pts = Math.round((100 + match.left * 9 + Math.min(60, ps.streak * 6)) * mult);
    match.scores[actor] += pts;

    if (d.bossHp) {
      const dmg = ps.streak >= 3 ? 2 : 1;
      match.bossHp = Math.max(0, match.bossHp - dmg);
      note = dmg === 2 ? ' · 💥 ¡Golpe crítico x2!' : ' · ⚔️ -1 HP al Jefe';
      audio.play('bossHit');
      if (playStage) { playStage.trigger('correct', 'left'); playStage.trigger('wrong', 'right'); }
    } else {
      audio.play(ps.streak >= 3 ? 'streak' : 'correct');
      if (playStage) playStage.trigger(match.feverActive ? 'celebration' : 'correct', actor === 0 ? 'left' : 'right');
    }

    if (d.raceGoal) {
      const step = fast ? 2 : 1;
      match.racePos[0] = Math.min(d.raceGoal, match.racePos[0] + step);
      note = ` · 🏎️ Avanzas +${step}`;
    }
    if (d.hotPotato) match.potatoTime = Math.max(5, match.potatoTime - 0.7);
    $('msgBar').textContent = `✅ +${pts} pts${note} · ${q.exp}`;
    $('stageCallout').textContent = ps.streak >= 3 ? `🔥 ¡Racha x${ps.streak}!` : '¡Correcto!';
    if (navigator.vibrate) navigator.vibrate(35);
  } else {
    ps.wrong += 1;
    const shielded = match.ruMod && match.ruMod.shield;
    if (!shielded) {
      ps.streak = 0;
      if (d.fever) {
        match.feverActive = false;
        match.feverMeter = 0;
        if (playStage) playStage.setFever(false);
      }
      if (d.lives || d.bossHp) match.lives = Math.max(0, match.lives - 1);
    }
    audio.play('wrong');
    if (playStage) playStage.trigger('wrong', actor === 0 ? 'left' : 'right');
    $('msgBar').textContent = `${origIdx < 0 ? '⏰ ¡Tiempo!' : '❌'} Era: ${q.opts[q.ans]}.${shielded ? ' 🛡️ Escudo.' : ''} ${q.exp}`;
    $('stageCallout').textContent = origIdx < 0 ? '⏰ ¡Tiempo!' : '¡Sigue intentando!';
    if (navigator.vibrate) navigator.vibrate([50, 35, 50]);
  }

  if (d.vsCpu) {
    const cpuOk = match.rng() < (d.cpuAccuracy || 0.62);
    if (cpuOk) {
      match.scores[1] += Math.round(90 + match.rng() * 85);
      match.pStats[1].correct += 1;
      if (d.raceGoal) match.racePos[1] = Math.min(d.raceGoal, match.racePos[1] + 1);
    } else {
      match.pStats[1].wrong += 1;
    }
  }

  match.ruMod = null;
  match.i += 1;
  if (d.twoPlayer) match.turn = 1 - match.turn;
  updateHud();

  nextTimeout = setTimeout(() => {
    if (d.handoff && match.i < match.questions.length && !((d.lives || d.coop) && match.lives <= 0)) {
      promptHandoff();
    } else {
      renderCurrentStep();
    }
  }, 1450);
}

// --- RULETA ---
function spinRuleta() {
  if (!match || match.def.type !== 'ruleta') return;
  audio.unlock();
  const btn = $('btnSpinRuleta');
  btn.disabled = true;
  let ticks = 0;
  const iv = setInterval(() => {
    const pick = RU_MODS[ticks % RU_MODS.length];
    $('ruletaWheel').textContent = `🎲 ${pick.label}`;
    audio.play('spin', ticks);
    ticks++;
    if (ticks >= 10) {
      clearInterval(iv);
      match.ruMod = RU_MODS[Math.floor(match.rng() * RU_MODS.length)];
      $('ruletaWheel').textContent = `✨ ${match.ruMod.label}`;
      btn.disabled = false;
      nextTimeout = setTimeout(renderCurrentStep, 550);
    }
  }, 80);
}

// --- AHORCADO ---
function renderHangman() {
  const h = match.hang;
  if (h.idx >= h.words.length) return finishMatch();
  const item = h.words[h.idx];
  hideSubPanels();
  $('hangPanel').classList.remove('hidden');
  $('qCat').textContent = `🪢 Ahorcado · ${item.cat}`;
  $('qBadge').textContent = `Vidas: ${'❤️'.repeat(Math.max(0, h.maxMisses - h.misses))}`;
  $('qText').textContent = 'Descubre la palabra cultural letra por letra';
  $('hangClue').textContent = `Pista: ${item.clue}`;
  $('timerFill').style.width = `${((h.maxMisses - h.misses) / h.maxMisses) * 100}%`;
  $('stageCallout').textContent = `Palabra ${h.idx + 1}/${h.words.length}`;

  const wordBox = $('hangWord');
  wordBox.innerHTML = '';
  for (const ch of item.word) {
    const s = document.createElement('span');
    s.className = 'hang-slot';
    s.textContent = h.guessed.has(ch) ? ch : '_';
    wordBox.appendChild(s);
  }
  const kb = $('hangKb');
  kb.innerHTML = '';
  'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('').forEach((letter) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'kb-btn';
    b.textContent = letter;
    if (h.guessed.has(letter)) {
      b.disabled = true;
      b.classList.add(item.word.includes(letter) ? 'hit' : 'miss');
    }
    b.onclick = () => guessLetter(letter);
    kb.appendChild(b);
  });
  updateHud();
}

function guessLetter(letter) {
  if (!match || match.def.type !== 'ahorcado' || match.paused) return;
  const h = match.hang;
  const item = h.words[h.idx];
  if (!item || h.guessed.has(letter)) return;
  audio.unlock();
  h.guessed.add(letter);
  const ps = match.pStats[0];

  if (item.word.includes(letter)) {
    audio.play('correct');
    if (playStage) playStage.trigger('correct', 'left');
    if (item.word.split('').every((ch) => h.guessed.has(ch))) {
      const pts = 220 + (h.maxMisses - h.misses) * 35;
      match.scores[0] += pts;
      ps.correct += 1;
      ps.streak += 1;
      ps.maxStreak = Math.max(ps.maxStreak, ps.streak);
      $('msgBar').textContent = `✅ ¡${item.display}! +${pts} pts`;
      h.idx += 1; h.guessed = new Set(); h.misses = 0;
    }
  } else {
    h.misses += 1;
    audio.play('wrong');
    if (playStage) playStage.trigger('wrong', 'left');
    if (h.misses >= h.maxMisses) {
      ps.wrong += 1; ps.streak = 0;
      $('msgBar').textContent = `❌ Era: ${item.display}`;
      h.idx += 1; h.guessed = new Set(); h.misses = 0;
    }
  }
  renderHangman();
}

// --- SIMÓN NEÓN ---
function renderSimonStart() {
  const s = match.simon;
  if (s.round > s.maxRound) return finishMatch();
  hideSubPanels();
  $('simonPanel').classList.remove('hidden');
  $('qCat').textContent = '🎵 Simón Neón';
  $('qBadge').textContent = `Secuencia de ${s.round}`;
  $('qText').textContent = 'Observa la secuencia de colores y repítela.';
  $('timerFill').style.width = `${(s.round / s.maxRound) * 100}%`;
  $('msgBar').textContent = 'Escucha y memoriza...';
  $('stageCallout').textContent = `Ronda ${s.round}/${s.maxRound}`;
  updateHud();
  if (s.seq.length < s.round) s.seq.push(Math.floor(match.rng() * 4));
  s.input = []; s.showing = true;
  setSimonPadsDisabled(true);
  s.seq.forEach((pad, idx) => simonTimers.push(setTimeout(() => flashSimonPad(pad), 420 + idx * 520)));
  simonTimers.push(setTimeout(() => {
    s.showing = false;
    setSimonPadsDisabled(false);
    $('msgBar').textContent = '¡Tu turno! Pulsa los pads en orden.';
  }, 480 + s.seq.length * 520));
}

function setSimonPadsDisabled(dis) {
  Array.from($('simonGrid').children).forEach((b) => { b.disabled = dis; });
}
function flashSimonPad(pad) {
  const el = $('simonGrid').querySelector(`[data-pad="${pad}"]`);
  if (!el) return;
  el.classList.add('lit');
  audio.play('simon', pad);
  setTimeout(() => el.classList.remove('lit'), 290);
}
function pressSimonPad(pad) {
  if (!match || match.def.type !== 'simon' || match.simon.showing || match.paused) return;
  audio.unlock();
  flashSimonPad(pad);
  const s = match.simon;
  const ps = match.pStats[0];
  s.input.push(pad);
  if (pad !== s.seq[s.input.length - 1]) {
    ps.wrong += 1; ps.streak = 0;
    audio.play('wrong');
    if (playStage) playStage.trigger('wrong', 'left');
    $('msgBar').textContent = `❌ Fallaste en la ronda ${s.round}.`;
    nextTimeout = setTimeout(finishMatch, 850);
    return;
  }
  if (s.input.length === s.seq.length) {
    const pts = 120 + s.round * 45;
    match.scores[0] += pts;
    ps.correct += 1; ps.streak += 1;
    ps.maxStreak = Math.max(ps.maxStreak, ps.streak);
    audio.play('correct');
    if (playStage) playStage.trigger('correct', 'left');
    $('msgBar').textContent = `✅ ¡Ronda ${s.round} superada! +${pts} pts`;
    s.round += 1;
    setSimonPadsDisabled(true);
    nextTimeout = setTimeout(renderSimonStart, 800);
  }
}

// --- FIN DE PARTIDA ---
function finishMatch() {
  clearTimers();
  if (!match) return;
  const d = match.def;
  const p0 = match.pStats[0];
  const p1 = match.pStats[1];
  const total = p0.correct + p0.wrong;
  const acc = total > 0 ? Math.round((p0.correct / total) * 100) : 0;

  let won = match.scores[0] >= 300 || acc >= 60;
  let bossDefeated = false;
  let title = '🎉 ¡Partida terminada!';
  let sub = `${d.icon} ${d.name}`;
  lastOnlineResultUrl = '';

  const compareWrap = $('resCompareWrap');
  compareWrap.innerHTML = '';
  compareWrap.classList.add('hidden');
  $('btnCopyResultUrl').classList.add('hidden');

  if (match.isOnline) {
    const myRes = {
      name: match.names[0],
      chibi: match.chibis[0],
      score: match.scores[0],
      correct: p0.correct,
      wrong: p0.wrong,
      maxStreak: p0.maxStreak,
      avgTimeMs: p0.answers ? Math.round(p0.totalTimeMs / p0.answers) : 0,
      bestCat: bestCategory(p0.catHits),
    };
    lastOnlineResultUrl = buildInviteUrl(match.onlineConfig, myRes);
    $('btnCopyResultUrl').classList.remove('hidden');

    if (match.rivalResult) {
      const rv = match.rivalResult;
      won = myRes.score >= rv.score;
      title = myRes.score === rv.score ? '🤝 ¡Empate en el duelo!' : won ? `👑 ¡Ganaste a ${rv.name}!` : `🥈 ¡Ganó ${rv.name}!`;
      sub = `Sala ${match.onlineConfig.code} · Mismas ${match.onlineConfig.rounds} preguntas`;
      compareWrap.classList.remove('hidden');
      compareWrap.innerHTML = renderCompareCol(myRes, won) + renderCompareCol(rv, rv.score >= myRes.score);
    } else {
      title = '📤 ¡Resultado listo para enviar!';
      sub = `Sala ${match.onlineConfig.code} · Comparte el enlace para que tu rival juegue exactamente estas preguntas.`;
    }
    recordOnlineHistory(state, {
      code: match.onlineConfig.code,
      score: myRes.score,
      rival: match.rivalResult ? `${match.rivalResult.name}: ${match.rivalResult.score}` : 'Esperando rival',
      date: todayISO(),
    });
  } else if (d.coop) {
    const teamScore = match.scores[0] + match.scores[1];
    won = teamScore >= d.coopGoal;
    title = won ? '🏆 ¡Meta cooperativa alcanzada!' : '🤝 ¡Buen trabajo en equipo!';
    sub = `${match.names[0]} + ${match.names[1]}: ${teamScore}/${d.coopGoal} pts`;
    compareWrap.classList.remove('hidden');
    compareWrap.innerHTML = renderLocalCol(0, false) + renderLocalCol(1, false);
  } else if (d.twoPlayer) {
    won = match.scores[0] >= match.scores[1];
    title =
      match.scores[0] === match.scores[1]
        ? '🤝 ¡Empate épico!'
        : `🏆 ¡Gana ${match.scores[0] > match.scores[1] ? match.names[0] : match.names[1]}!`;
    sub = `${d.icon} ${d.name}${match.suddenDeathRounds ? ' · Con Muerte Súbita' : ''}`;
    compareWrap.classList.remove('hidden');
    compareWrap.innerHTML =
      renderLocalCol(0, match.scores[0] >= match.scores[1]) +
      renderLocalCol(1, match.scores[1] >= match.scores[0]);
  } else if (d.bossHp) {
    bossDefeated = match.bossHp <= 0;
    won = bossDefeated;
    title = won ? '👑 ¡Jefe Neón derrotado!' : '💀 El Jefe resistió';
  } else if (d.vsCpu) {
    won = match.scores[0] >= match.scores[1];
    title = won ? `🏆 ¡Ganaste ${match.scores[0]} — ${match.scores[1]}!` : `🥈 Ganó CPU (${match.scores[1]} — ${match.scores[0]})`;
  } else if (d.raceGoal) {
    won = match.racePos[0] >= d.raceGoal || match.racePos[0] >= match.racePos[1];
    title = won ? '🏁 ¡Cruzaste primero la meta!' : '🥈 ¡Buena carrera!';
  } else if (won) {
    title = acc >= 85 ? '👑 ¡Leyenda de Cultura!' : '🏆 ¡Gran partida!';
  }

  audio.setTheme('victory');
  audio.play(won ? 'victory' : 'defeat');
  if (won) launchConfetti();
  if (playStage) playStage.trigger(won ? 'victory' : 'defeat', 'left');

  const reward = recordMatchResult(state, {
    mode: d.id,
    score: match.scores[0],
    correct: p0.correct,
    wrong: p0.wrong,
    maxStreak: p0.maxStreak,
    won,
    bossDefeated,
    catHits: p0.catHits,
  });

  $('resTitle').textContent = title;
  $('resSub').textContent = sub;
  $('resScore').textContent = String(d.coop ? match.scores[0] + match.scores[1] : match.scores[0]);
  $('resAcc').textContent = `${acc}%`;
  $('resReward').textContent = `+${reward.xpGain} XP · +${reward.starsGain} ⭐`;

  const unlocks = $('resUnlocks');
  unlocks.innerHTML = '';
  if (reward.leveledUp) unlocks.innerHTML += `<span class="tag ok">⬆️ ¡Nivel ${state.level}!</span>`;
  reward.newTrophies.forEach((t) => { unlocks.innerHTML += `<span class="tag ok">${t.icon} ${t.name}</span>`; });
  reward.newAch.slice(0, 6).forEach((a) => { unlocks.innerHTML += `<span class="tag ok">🏅 ${a.name}</span>`; });

  renderProfileStrip();
  renderModesGrid();
  showScreen('results');
}

function renderLocalCol(idx, isWinner) {
  const ps = match.pStats[idx];
  const tot = ps.correct + ps.wrong;
  const acc = tot ? Math.round((ps.correct / tot) * 100) : 0;
  return `
    <div class="compare-col${isWinner ? ' winner' : ''}">
      <h3>${isWinner ? '👑 ' : ''}${match.names[idx]}</h3>
      <dl>
        <dt>Puntos</dt><dd>${match.scores[idx]}</dd>
        <dt>Aciertos</dt><dd>${ps.correct}/${tot} (${acc}%)</dd>
        <dt>Mejor racha</dt><dd>${ps.maxStreak} 🔥</dd>
        <dt>Tiempo medio</dt><dd>${avgTimeSec(ps)}</dd>
        <dt>Mejor categoría</dt><dd>${bestCategory(ps.catHits)}</dd>
      </dl>
    </div>
  `;
}

function renderCompareCol(r, isWinner) {
  const tot = r.correct + r.wrong;
  const acc = tot ? Math.round((r.correct / tot) * 100) : 0;
  const sec = r.avgTimeMs ? `${(r.avgTimeMs / 1000).toFixed(1)}s` : '—';
  return `
    <div class="compare-col${isWinner ? ' winner' : ''}">
      <h3>${isWinner ? '👑 ' : ''}${r.name}</h3>
      <dl>
        <dt>Puntos</dt><dd>${r.score}</dd>
        <dt>Aciertos</dt><dd>${r.correct}/${tot} (${acc}%)</dd>
        <dt>Mejor racha</dt><dd>${r.maxStreak} 🔥</dd>
        <dt>Tiempo medio</dt><dd>${sec}</dd>
        <dt>Mejor categoría</dt><dd>${r.bestCat || '—'}</dd>
      </dl>
    </div>
  `;
}

// --- ONLINE ---
function renderOnlineLobby() {
  const card = $('onlineLobbyCard');
  if (!onlineSession) { card.classList.add('hidden'); return; }
  const c = onlineSession.config;
  card.classList.remove('hidden');
  $('lobbyCodeBadge').textContent = c.code;
  $('lobbyTitle').textContent = `Sala de ${c.hostName}`;
  $('lobbyMeta').textContent = `${c.rounds} rondas · Categoría: ${c.cat || 'Todas'} · Dificultad: ${c.diff}`;
  const rvBox = $('lobbyRivalBox');
  if (onlineSession.rivalResult) {
    const rv = onlineSession.rivalResult;
    rvBox.classList.remove('hidden');
    rvBox.textContent = `🏆 Puntaje a vencer de ${rv.name}: ${rv.score} pts (${rv.correct} aciertos, racha ${rv.maxStreak})`;
  } else {
    rvBox.classList.add('hidden');
  }
}

function renderOnlineHistory() {
  const list = $('onlineHistoryList');
  if (!state.onlineHistory || !state.onlineHistory.length) {
    list.innerHTML = '<p class="sub-text" style="font-size:0.84rem">Aún no has jugado duelos por código.</p>';
    return;
  }
  list.innerHTML = state.onlineHistory
    .map((h) => `<div class="history-item"><b>${h.code}</b><span>${h.score} pts vs ${h.rival}</span><span style="color:#94a3b8">${h.date}</span></div>`)
    .join('');
}

// --- COLECCIÓN Y PERFIL ---
function renderCollection() {
  const body = $('colBody');
  Array.from($('colTabs').children).forEach((b) => {
    b.classList.toggle('active', b.dataset.coltab === activeColTab);
  });

  if (activeColTab === 'chibis') {
    body.innerHTML = '<div class="cos-grid"></div>';
    const grid = body.firstChild;
    CHIBIS.forEach((c) => {
      const owned = state.unlocked.chibis.includes(c.id);
      const eq = state.equipped.chibi === c.id;
      const el = document.createElement('div');
      el.className = `cos-card${eq ? ' equipped' : ''}`;
      el.innerHTML = `
        <div class="swatch" style="background:linear-gradient(90deg,${c.color},${c.accent})"></div>
        <b>${c.name}</b>
        <span style="font-size:0.78rem;color:#cbd5e1">${c.desc}</span>
        <button class="btn small ${eq ? 'ghost' : owned ? '' : 'alt'}" type="button">${eq ? '✅ Equipado' : owned ? 'Equipar' : `Desbloquear (${c.cost} ⭐)`}</button>
      `;
      el.querySelector('button').onclick = () => {
        if (owned) { state.equipped.chibi = c.id; state.player1Chibi = c.id; }
        else if (state.stars >= c.cost) {
          state.stars -= c.cost; state.unlocked.chibis.push(c.id); state.equipped.chibi = c.id; state.player1Chibi = c.id; audio.play('fever');
        } else { showToast(`Necesitas ${c.cost} estrellas.`); return; }
        saveState(state); populateSelectors(); renderProfileStrip(); renderCollection();
      };
      grid.appendChild(el);
    });
  } else if (activeColTab === 'arenas') {
    body.innerHTML = '<div class="cos-grid"></div>';
    const grid = body.firstChild;
    ARENAS.forEach((a) => {
      const owned = state.unlocked.arenas.includes(a.id);
      const eq = state.equipped.arena === a.id;
      const c1 = `#${a.accent.toString(16).padStart(6, '0')}`;
      const c2 = `#${a.accent2.toString(16).padStart(6, '0')}`;
      const el = document.createElement('div');
      el.className = `cos-card${eq ? ' equipped' : ''}`;
      el.innerHTML = `
        <div class="swatch" style="background:linear-gradient(90deg,${c1},${c2})"></div>
        <b>${a.name}</b>
        <button class="btn small ${eq ? 'ghost' : owned ? '' : 'alt'}" type="button">${eq ? '✅ Equipada' : owned ? 'Equipar' : `Desbloquear (${a.cost} ⭐)`}</button>
      `;
      el.querySelector('button').onclick = () => {
        if (owned) state.equipped.arena = a.id;
        else if (state.stars >= a.cost) {
          state.stars -= a.cost; state.unlocked.arenas.push(a.id); state.equipped.arena = a.id; audio.play('fever');
        } else { showToast(`Necesitas ${a.cost} estrellas.`); return; }
        saveState(state); populateSelectors(); renderProfileStrip(); renderCollection();
      };
      grid.appendChild(el);
    });
  } else if (activeColTab === 'frames') {
    body.innerHTML = '<div class="cos-grid"></div>';
    const grid = body.firstChild;
    FRAMES.forEach((f) => {
      const owned = state.unlocked.frames.includes(f.id);
      const eq = state.equipped.frame === f.id;
      const el = document.createElement('div');
      el.className = `cos-card${eq ? ' equipped' : ''}`;
      el.innerHTML = `<b>🎨 ${f.name}</b><button class="btn small ${eq ? 'ghost' : owned ? '' : 'alt'}" type="button">${eq ? '✅ Activo' : owned ? 'Aplicar' : `Desbloquear (${f.cost} ⭐)`}</button>`;
      el.querySelector('button').onclick = () => {
        if (owned) state.equipped.frame = f.id;
        else if (state.stars >= f.cost) {
          state.stars -= f.cost; state.unlocked.frames.push(f.id); state.equipped.frame = f.id; audio.play('fever');
        } else { showToast(`Necesitas ${f.cost} estrellas.`); return; }
        saveState(state); applyFrame(); renderCollection();
      };
      grid.appendChild(el);
    });
  } else if (activeColTab === 'missions') {
    body.innerHTML = '';
    state.missions.items.forEach((m) => {
      const done = m.progress >= m.target;
      const row = document.createElement('div');
      row.className = 'mission-row';
      row.style.marginBottom = '8px';
      row.innerHTML = `
        <div style="flex:1"><b>${m.title}</b> (${m.progress}/${m.target})<div class="mission-bar"><i style="width:${Math.min(100, (m.progress / m.target) * 100)}%"></i></div></div>
        <button class="btn small ${m.claimed ? 'ghost' : done ? '' : 'ghost'}" ${!done || m.claimed ? 'disabled' : ''} type="button">${m.claimed ? '✅' : `+${m.reward} ⭐`}</button>
      `;
      row.querySelector('button').onclick = () => {
        if (done && !m.claimed) { m.claimed = true; state.stars += m.reward; audio.play('fever'); saveState(state); renderProfileStrip(); renderCollection(); }
      };
      body.appendChild(row);
    });
  } else if (activeColTab === 'trophies') {
    body.innerHTML = '<div class="cos-grid"></div>';
    const grid = body.firstChild;
    TROPHIES.forEach((t) => {
      const ok = state.trophies.includes(t.id);
      const el = document.createElement('div');
      el.className = `cos-card${ok ? ' equipped' : ''}`;
      el.innerHTML = `<b>${ok ? t.icon : '🔒'} ${t.name}</b><span style="font-size:0.78rem;color:#cbd5e1">${t.desc}</span>`;
      grid.appendChild(el);
    });
  } else {
    body.innerHTML = `<p class="sub-text" style="margin-bottom:8px">Desbloqueados: <b>${state.achievements.length}/${ACHIEVEMENTS.length}</b></p><div class="unlock-list" style="justify-content:flex-start"></div>`;
    const list = body.lastChild;
    ACHIEVEMENTS.forEach((a) => {
      const ok = state.achievements.includes(a.id);
      const span = document.createElement('span');
      span.className = `tag${ok ? ' ok' : ''}`;
      span.textContent = `${ok ? '🏅' : '🔒'} ${a.name}`;
      span.title = a.desc;
      list.appendChild(span);
    });
  }
}

function renderProfile() {
  const s = state.stats;
  const total = s.correct + s.wrong;
  const acc = total > 0 ? Math.round((s.correct / total) * 100) : 0;
  $('profileBody').innerHTML = `
    <div class="results-stats">
      <div class="res-box"><span>Partidas</span><b>${s.games}</b></div>
      <div class="res-box"><span>Victorias</span><b>${s.wins}</b></div>
      <div class="res-box"><span>Precisión</span><b>${acc}%</b></div>
      <div class="res-box"><span>Récord</span><b>${s.bestScore}</b></div>
      <div class="res-box"><span>Mejor Racha</span><b>${s.bestStreak}</b></div>
      <div class="res-box"><span>Racha Diaria</span><b>${state.daily.streak} d</b></div>
    </div>
    <p class="sub-text" style="margin-top:8px">
      Banco activo: <b>${QUESTIONS.length.toLocaleString('es-MX')}</b> preguntas · Nivel <b>${state.level}</b> · Modos: <b>${Object.keys(s.modes).length}/${MODES.length}</b> · Trofeos: <b>${state.trophies.length}/${TROPHIES.length}</b>
    </p>
  `;
}

// --- EVENTOS ---
function copyText(text, btn, okLabel) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      const prev = btn.textContent;
      btn.textContent = okLabel;
      setTimeout(() => (btn.textContent = prev), 1800);
    }).catch(() => showToast('Copia manual: ' + text));
  } else {
    showToast('Enlace: ' + text);
  }
}

function wireEvents() {
  document.querySelectorAll('.hub-tab').forEach((b) => {
    b.onclick = () => { audio.unlock(); audio.play('click'); switchHub(b.dataset.hub); };
  });

  $('btnQuickPlay').onclick = () => startMode('clasico');
  $('btnDailyPlay').onclick = () => startMode('diario');
  $('btnGo2P').onclick = () => { audio.unlock(); audio.play('click'); switchHub('local2p'); };

  document.querySelectorAll('[data-launch-2p]').forEach((b) => {
    b.onclick = () => startMode(b.getAttribute('data-launch-2p'), {
      rounds: Number($('sel2pRounds').value) || 10,
      cat: $('sel2pCat').value || '',
      diff: $('sel2pDiff').value || 'progresiva',
      p1Name: $('inp2pName1').value,
      p2Name: $('inp2pName2').value,
    });
  });

  $('btnHandoffReady').onclick = () => {
    $('handoffOverlay').classList.add('hidden');
    renderCurrentStep();
  };

  $('btnCreateRoom').onclick = () => {
    audio.unlock();
    audio.play('click');
    const config = {
      code: generateRoomId(),
      rounds: Number($('selOnRounds').value) || 10,
      cat: $('selOnCat').value || '',
      diff: $('selOnDiff').value || 'progresiva',
      seed: Math.floor(Math.random() * 0xffffffff),
      hostName: ($('inpSoloName').value || state.player1 || 'Cassiel').trim().slice(0, 18),
      hostChibi: state.equipped.chibi,
    };
    onlineSession = { config, rivalResult: null };
    $('onlineJoinErr').classList.add('hidden');
    renderOnlineLobby();
  };

  $('btnJoinRoom').onclick = () => {
    audio.unlock();
    try {
      const parsed = parseRoomInput($('inpJoinCode').value);
      onlineSession = parsed;
      $('onlineJoinErr').classList.add('hidden');
      renderOnlineLobby();
    } catch (err) {
      $('onlineJoinErr').textContent = `❌ ${err.message}`;
      $('onlineJoinErr').classList.remove('hidden');
    }
  };

  $('btnCopyRoomLink').onclick = () => {
    if (!onlineSession) return;
    const url = buildInviteUrl(onlineSession.config, onlineSession.rivalResult);
    copyText(url, $('btnCopyRoomLink'), '✅ ¡Enlace copiado!');
  };

  $('btnStartOnline').onclick = () => {
    if (!onlineSession) return;
    startMode('online', {
      onlineConfig: onlineSession.config,
      rivalResult: onlineSession.rivalResult,
    });
  };

  $('btnClearOnline').onclick = () => { onlineSession = null; renderOnlineLobby(); };

  $('btnCopyResultUrl').onclick = () => {
    if (!lastOnlineResultUrl) return;
    copyText(lastOnlineResultUrl, $('btnCopyResultUrl'), '✅ ¡Enlace con resultado copiado!');
  };

  $('btnMute').onclick = () => {
    audio.unlock();
    state.audio.muted = !state.audio.muted;
    applyAudioConfig();
    saveState(state);
  };

  $('colTabs').onclick = (e) => {
    const btn = e.target.closest('[data-coltab]');
    if (!btn) return;
    activeColTab = btn.dataset.coltab;
    renderCollection();
  };

  $('btnPause').onclick = togglePause;
  $('btnResume').onclick = togglePause;
  $('btnQuit').onclick = exitToMenu;
  $('btnPauseQuit').onclick = () => { $('pauseModal').classList.add('hidden'); exitToMenu(); };

  $('btnReplay').onclick = () => {
    if (!match) return showScreen('menu');
    if (match.isOnline) {
      startMode('online', { onlineConfig: match.onlineConfig, rivalResult: match.rivalResult });
    } else {
      startMode(match.modeId, {
        rounds: match.def.twoPlayer ? Number($('sel2pRounds').value) : undefined,
        cat: match.cat,
        diff: match.diffKey,
      });
    }
  };
  $('btnResMenu').onclick = exitToMenu;

  $('btnShare').onclick = () => {
    const txt = match ? `Duelo Cultura v8 (${match.def.name}): ${match.scores[0]} pts` : 'Duelo Cultura v8';
    if (lastOnlineResultUrl) copyText(lastOnlineResultUrl, $('btnShare'), '✅ ¡Copiado!');
    else if (navigator.share) navigator.share({ title: 'Duelo Cultura v8', text: txt, url: location.href }).catch(() => {});
    else copyText(`${txt} ${location.href}`, $('btnShare'), '✅ ¡Copiado!');
  };

  $('btnFifty').onclick = () => {
    if (!match || match.locked) return;
    const used = match.usedByPlayer[currentLifelineOwner()];
    if (used.f) return;
    used.f = true;
    updateLifelineButtons();
    const wrongs = shuffle(match.order.map((o, idx) => ({ o, idx })).filter((x) => x.o !== match.cur.ans)).slice(0, 2);
    wrongs.forEach((w) => {
      const btn = $('optsGrid').children[w.idx];
      if (btn) { btn.classList.add('dim'); btn.disabled = true; }
    });
    audio.play('click');
  };

  $('btnPlus').onclick = () => {
    if (!match) return;
    const used = match.usedByPlayer[currentLifelineOwner()];
    if (used.p) return;
    used.p = true;
    match.left += 5;
    updateLifelineButtons();
    audio.play('fever');
    $('msgBar').textContent = '⏳ +5 segundos agregados.';
  };

  $('btnSkip').onclick = () => {
    if (!match || match.locked) return;
    const used = match.usedByPlayer[currentLifelineOwner()];
    if (used.s) return;
    used.s = true;
    match.locked = true;
    clearTimers();
    updateLifelineButtons();
    $('msgBar').textContent = `⏭️ Saltada · Era: ${match.cur.opts[match.cur.ans]}`;
    match.i += 1;
    if (match.def.twoPlayer) match.turn = 1 - match.turn;
    nextTimeout = setTimeout(() => (match.def.handoff ? promptHandoff() : renderCurrentStep()), 850);
  };

  $('btnSpinRuleta').onclick = spinRuleta;
  $('simonGrid').onclick = (e) => {
    const pad = e.target.closest('[data-pad]');
    if (!pad || pad.disabled) return;
    pressSimonPad(Number(pad.dataset.pad));
  };

  $('volMusic').oninput = () => {
    audio.unlock();
    state.audio.musicVol = Number($('volMusic').value) / 100;
    applyAudioConfig();
    saveState(state);
  };
  $('volSfx').oninput = () => {
    audio.unlock();
    state.audio.sfxVol = Number($('volSfx').value) / 100;
    applyAudioConfig();
    saveState(state);
  };
  $('btnAudioTest').onclick = () => { audio.unlock(); audio.play('fever'); };

  $('selGraphics').onchange = () => {
    state.graphicsMode = $('selGraphics').value === '2d' ? '2d' : '3d';
    saveState(state);
    recreateStages();
  };

  $('btnExportJson').onclick = () => {
    const blob = new Blob([exportBackup(state)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `duelo-cultura-v8-${todayISO()}.json`;
    a.click();
    $('profileMsg').textContent = '✅ Respaldo exportado.';
  };
  $('inpImportJson').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    file.text().then((txt) => {
      try {
        state = importBackup(txt);
        applyFrame(); applyAudioConfig(); populateSelectors(); renderProfileStrip(); renderProfile();
        $('profileMsg').textContent = '✅ Respaldo importado con éxito.';
      } catch (err) {
        $('profileMsg').textContent = `❌ ${err.message}`;
      }
    });
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (match && match.paused) togglePause();
      return;
    }
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (!$('playScreen').classList.contains('hidden') && match) {
      if (!$('handoffOverlay').classList.contains('hidden')) {
        if (e.key === 'Enter' || e.key === ' ') $('btnHandoffReady').click();
        return;
      }
      if (e.key.toLowerCase() === 'p') { togglePause(); return; }
      if (match.paused) return;
      if (match.def.type === 'ahorcado' && /^[a-zñ]$/i.test(e.key)) { guessLetter(e.key.toUpperCase()); return; }
      if (match.def.type === 'simon' && ['1', '2', '3', '4'].includes(e.key)) { pressSimonPad(Number(e.key) - 1); return; }
      if (['1', '2', '3', '4'].includes(e.key) && !match.locked) {
        const b = $('optsGrid').children[Number(e.key) - 1];
        if (b && !b.disabled) b.click();
        return;
      }
      if (e.key.toLowerCase() === 'f') $('btnFifty').click();
      if (e.key.toLowerCase() === 't') $('btnPlus').click();
      if (e.key.toLowerCase() === 's') $('btnSkip').click();
    }
  });
}

function togglePause() {
  if (!match) return;
  match.paused = !match.paused;
  $('pauseModal').classList.toggle('hidden', !match.paused);
  $('btnPause').textContent = match.paused ? '▶️ Seguir' : '⏸️ Pausa';
}

function exitToMenu() {
  clearTimers();
  match = null;
  $('pauseModal').classList.add('hidden');
  $('handoffOverlay').classList.add('hidden');
  showScreen('menu');
  renderProfileStrip();
  renderModesGrid();
}

async function init() {
  applyFrame();
  applyAudioConfig();
  populateSelectors();
  renderGroupTabs();
  renderModesGrid();
  renderProfileStrip();
  wireEvents();
  ensureMenuStage();

  // Sonda de API real-time opcional (/api/rooms)
  probeRealtimeApi().then((info) => {
    if (info.realtimeAvailable) {
      $('onlineStatusBanner').innerHTML = '✅ <b>Salas en tiempo real activas (KV):</b> puedes crear salas en vivo o usar códigos deterministas.';
    }
  });

  // Si venimos con ?sala=... en la URL, abrir directo la pestaña Online
  const invited = parseInviteFromSearch(location.search);
  if (invited) {
    onlineSession = invited;
    switchHub('online');
    renderOnlineLobby();
  }
}

init();
