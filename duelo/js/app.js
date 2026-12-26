// Duelo Cultura v8.2 — Interfaz exacta del original v6, pulida y refinada
// Conserva: 26 modos, 5 formatos, 1,188 MC + especiales (1,253 reactivos), 13 chibis, 7 accesorios,
// 3 jefes, 2P local mejorado, Online determinista por código, TTS, WakeLock, reanudación y migración v4-v7.

import { audio } from './audio.js?v=8.2';
import { FORMATS, MODE_MAP, MODES } from './modes.js?v=8.2';
import {
  buildInviteUrl,
  generateRoomId,
  parseInviteFromSearch,
  parseRoomInput,
  probeRealtimeApi,
} from './online.js?v=8.2';
import {
  BASTA_ITEMS,
  CATEGORIES,
  createSeededRng,
  HANGMAN_WORDS,
  hashDateSeed,
  HOT_POTATO_PROMPTS,
  pickQuestions,
  QUESTIONS,
  shuffle,
  V6_APPROX,
  V6_EMOJIS,
  V6_MELODY,
  V6_VF,
} from './questions.js?v=8.2';
import {
  ACCESSORIES,
  ACHIEVEMENTS,
  ARENAS,
  BOSSES,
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
} from './storage.js?v=8.2';

const $ = (id) => document.getElementById(id);

let state = loadState();
let selectedModeId = 'clasico';
let selectedFormat = 'classic';
let selectedCat = '';
let selectedTime = 15;
let activeColTab = 'chibis';
let match = null;
let onlineSession = null;
let lastOnlineResultUrl = '';
let tickTimer = null;
let nextTimeout = null;
let simonTimers = [];
let toastTimer = null;
let wakeLock = null;
let menuStage = null;
let previewStage = null;
let playStage = null;
let Stage3DClass = null;

const ARCADE_MODES = ['cup', 'ahorcado', 'simon', 'papa', 'carrera', 'basta', 'ruleta', 'blitz', 'bomb'];
const TRIVIA_MODES = ['clasico', 'school', 'duelo', 'pasar_jugar', 'buzzer', 'steal', 'auction', 'vs_cpu', 'torneo', 'relampago'];
const COOP_MODES = ['jefe', 'coop_2p', 'diario', 'fiebre', 'racha', 'supervivencia', 'extrema'];

const SCHOOL_GRADES = ['Primaria', 'Secundaria', 'Preparatoria', 'Universidad', 'Posgrado'];
const TAUNTS = ['¡A demostrar cultura!', '¡Racha encendida!', '¡El tiempo suma bono!', 'Arcade Show en vivo'];
const RU_MODS = [
  { label: 'Bono ×2', mult: 2, bonusTime: 0, shield: false },
  { label: 'Escudo activo', mult: 1, bonusTime: 0, shield: true },
  { label: '+5s extra', mult: 1, bonusTime: 5, shield: false },
  { label: 'Difícil ×2.5', mult: 2.5, bonusTime: 0, shield: false },
];

function showToast(msg) {
  const el = $('errorToast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3400);
}

function screenShake() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.body.classList.remove('screen-shake');
  void document.body.offsetWidth;
  document.body.classList.add('screen-shake');
  setTimeout(() => document.body.classList.remove('screen-shake'), 380);
}

async function reqWakeLock() {
  try { if ('wakeLock' in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request('screen'); } catch {}
}
function relWakeLock() {
  try { if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } } catch {}
}

function clearTimers() {
  if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
  if (nextTimeout) { clearTimeout(nextTimeout); nextTimeout = null; }
  simonTimers.forEach((t) => clearTimeout(t));
  simonTimers = [];
}

function arenaById(id) { return ARENAS.find((a) => a.id === id) || ARENAS[0]; }
function chibiById(id) { return CHIBIS.find((c) => c.id === id) || CHIBIS[0]; }
function bossById(id) { return BOSSES.find((b) => b.id === id) || BOSSES[0]; }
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
  const e = Object.entries(catHits || {});
  if (!e.length) return '—';
  e.sort((a, b) => b[1] - a[1]);
  return e[0][0];
}
function avgTimeSec(ps) { return !ps || !ps.answers ? '—' : `${(ps.totalTimeMs / ps.answers / 1000).toFixed(1)}s`; }

function launchConfetti() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = $('confettiCanvas'); if (!canvas) return;
  const ctx = canvas.getContext('2d'); if (!ctx) return;
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const colors = ['#22d3ee', '#fb7185', '#fbbf24', '#22c55e', '#a78bfa', '#fde68a'];
  const parts = Array.from({ length: 85 }, () => ({
    x: Math.random() * canvas.width, y: -20 - Math.random() * 140,
    vx: (Math.random() - 0.5) * 4, vy: 2.8 + Math.random() * 4.5,
    s: 5 + Math.random() * 6, c: colors[Math.floor(Math.random() * colors.length)],
    r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.2,
  }));
  let frames = 0;
  const step = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts.forEach((p) => {
      p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); ctx.restore();
    });
    if (++frames < 125) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  requestAnimationFrame(step);
}

// --- CARGA DIFERIDA DE THREE.JS ---
async function loadStageClass() {
  if (Stage3DClass) return Stage3DClass;
  try {
    const mod = await import('./scene3d.js?v=8.2');
    Stage3DClass = mod.Stage3D;
    return Stage3DClass;
  } catch {
    showToast('No se pudo cargar Three.js; usando modo 2D.');
    return null;
  }
}

async function ensureMenuStage() {
  const c = $('menuStageCanvas'); if (!c) return;
  const Cls = await loadStageClass(); if (!Cls) return;
  if (!menuStage) menuStage = new Cls(c, { force2d: state.graphicsMode === '2d' });
  menuStage.setArena(state.equipped.arena);
  menuStage.setCharacters(state.player1Chibi || 'nova', state.player2Chibi || 'kaito', true, state.equipped.accessory || 'none', 'none');
  menuStage.resize();
}

async function ensurePreviewStage() {
  const c = $('previewCanvas'); if (!c) return;
  const Cls = await loadStageClass(); if (!Cls) return;
  if (!previewStage) previewStage = new Cls(c, { force2d: state.graphicsMode === '2d' });
  const ch = chibiById(state.equipped.chibi);
  $('previewCharName').textContent = ch.name;
  previewStage.setArena(state.equipped.arena);
  previewStage.setCharacters(ch.id, 'kaito', false, state.equipped.accessory || 'none', 'none');
  previewStage.resize();
}

async function ensurePlayStage() {
  const c = $('stage3d'); if (!c) return null;
  const Cls = await loadStageClass(); if (!Cls) return null;
  if (!playStage) playStage = new Cls(c, { force2d: state.graphicsMode === '2d' });
  return playStage;
}

function recreateStages() {
  if (menuStage) { menuStage.dispose(); menuStage = null; }
  if (previewStage) { previewStage.dispose(); previewStage = null; }
  if (playStage) { playStage.dispose(); playStage = null; }
  ensureMenuStage();
}

// --- VISTAS / TABS v6 ---
function setTab(tab) {
  document.body.classList.remove('in-game');
  document.querySelectorAll('.seg-tabs .tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  $('viewPlay').classList.toggle('hidden', tab !== 'play');
  $('viewOnline').classList.toggle('hidden', tab !== 'online');
  $('viewPlayers').classList.toggle('hidden', tab !== 'players');
  $('viewRecords').classList.toggle('hidden', tab !== 'records');
  $('viewGame').classList.add('hidden');
  $('resultsScreen').classList.add('hidden');
  relWakeLock();
  audio.stopSpeak();
  audio.setTheme('menu');

  if (tab === 'play') { renderResumeBanner(); ensureMenuStage(); }
  if (tab === 'online') renderOnlineHistory();
  if (tab === 'players') { renderCollection(); ensurePreviewStage(); }
  if (tab === 'records') renderRecords();
}

function showGameScreen() {
  document.body.classList.add('in-game');
  ['viewPlay', 'viewOnline', 'viewPlayers', 'viewRecords', 'resultsScreen'].forEach((id) => $(id).classList.add('hidden'));
  $('audioPopover').classList.add('hidden');
  $('viewGame').classList.remove('hidden');
}

function showResultsScreen() {
  document.body.classList.remove('in-game');
  ['viewPlay', 'viewOnline', 'viewPlayers', 'viewRecords', 'viewGame'].forEach((id) => $(id).classList.add('hidden'));
  $('resultsScreen').classList.remove('hidden');
}

// --- RENDER MENÚ v6 ---
function applyFrame() { document.body.dataset.frame = state.equipped.frame || 'neon'; }

function applyAudioUI() {
  audio.configure({
    muted: Boolean(state.audio.muted),
    musicVol: Number(state.audio.musicVol ?? 0.25),
    sfxVol: Number(state.audio.sfxVol ?? 0.55),
    style: state.musicStyle || 'funk',
  });
  const mOn = !state.audio.muted;
  $('btnMusicTop').textContent = mOn ? '🎵' : '🔇';
  $('btnMusicGame').textContent = mOn ? '🎵' : '🔇';
  $('btnMusicTop').classList.toggle('on', mOn);
  $('btnToggleMute').textContent = mOn ? 'ON' : 'OFF';
  $('btnTtsTop').classList.toggle('on', state.ttsEnabled);
  $('btnTtsGame').classList.toggle('on', state.ttsEnabled);
  $('chkTtsMenu').checked = Boolean(state.ttsEnabled);
  $('musicVolSlider').value = String(Math.round((state.audio.musicVol ?? 0.25) * 100));
  $('sfxVolSlider').value = String(Math.round((state.audio.sfxVol ?? 0.55) * 100));
  $('musicVolLabel').textContent = `${$('musicVolSlider').value}%`;
  $('sfxVolLabel').textContent = `${$('sfxVolSlider').value}%`;
  $('btnToggleGfx').textContent = state.graphicsMode === '2d' ? '2D Ligero' : '3D WebGL';
  document.querySelectorAll('#styleRow [data-style]').forEach((b) => {
    b.classList.toggle('btn-p1', b.dataset.style === state.musicStyle);
  });
}

function populatePlayerPickers() {
  $('inpP1').value = state.player1 || 'Cassiel';
  $('inpP2').value = state.player2 || 'Luisa';
  const unlocked = CHIBIS.filter((c) => state.unlocked.chibis.includes(c.id));
  ['selChibi1', 'selChibi2'].forEach((id, i) => {
    const sel = $(id); sel.innerHTML = '';
    unlocked.forEach((c) => {
      const o = document.createElement('option'); o.value = c.id; o.textContent = c.name; sel.appendChild(o);
    });
    sel.value = i === 0 ? state.player1Chibi || 'nova' : state.player2Chibi || 'kaito';
  });

  const onCat = $('selOnCat');
  onCat.innerHTML = '<option value="">🎲 Todas</option>';
  CATEGORIES.forEach((c) => {
    const o = document.createElement('option'); o.value = c.id; o.textContent = c.label; onCat.appendChild(o);
  });
}

function renderModeCard(modeId) {
  const m = MODE_MAP[modeId];
  if (!m) return null;
  const el = document.createElement('button');
  el.type = 'button';
  el.className = `mode-card${selectedModeId === m.id ? ' active' : ''}`;
  el.dataset.modeId = m.id;
  el.innerHTML = `<h4>${m.icon} ${m.name}</h4><p>${m.desc}</p>`;
  el.onclick = () => {
    audio.unlock(); audio.play('click');
    selectedModeId = m.id;
    renderModeGrids();
    updateSubOpts();
  };
  return el;
}

function renderModeGrids() {
  const fill = (id, list) => {
    const box = $(id); box.innerHTML = '';
    list.forEach((mid) => { const c = renderModeCard(mid); if (c) box.appendChild(c); });
  };
  fill('modesGridArcade', ARCADE_MODES);
  fill('modesGridTrivia', TRIVIA_MODES);
  fill('modesGridCoop', COOP_MODES);
  $('modeCountLabel').textContent = String(MODES.length);
  updateSubOpts();
}

function updateSubOpts() {
  const def = MODE_MAP[selectedModeId] || MODES[0];
  $('bossOptsBox').classList.toggle('hidden', !def.bossHp);
  $('local2pOptsBox').classList.toggle('hidden', !def.twoPlayer && def.type !== 'trivia' && def.type !== 'auction');
}

function renderFormatAndCatChips() {
  const fc = $('formatChips'); fc.innerHTML = '';
  FORMATS.forEach((f) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `chip${selectedFormat === f.id ? ' sel-cult' : ''}`;
    b.textContent = f.label;
    b.onclick = () => { audio.unlock(); audio.play('click'); selectedFormat = f.id; renderFormatAndCatChips(); };
    fc.appendChild(b);
  });

  const cc = $('catChips'); cc.innerHTML = '';
  CATEGORIES.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `chip${selectedCat === c.id ? ' sel-acad' : ''}`;
    b.textContent = c.label;
    b.onclick = () => { audio.unlock(); audio.play('click'); selectedCat = selectedCat === c.id ? '' : c.id; renderFormatAndCatChips(); };
    cc.appendChild(b);
  });

  $('bankTotalLabel').textContent = `${QUESTIONS.length.toLocaleString('es-MX')} MC · ${QUESTIONS.length + V6_VF.length + V6_EMOJIS.length + V6_APPROX.length + V6_MELODY.length + BASTA_ITEMS.length} reactivos`;
}

function renderResumeBanner() {
  const b = $('resumeBanner');
  if (!state.savedMatch || !state.savedMatch.modeId) { b.classList.add('hidden'); return; }
  const sm = state.savedMatch; const def = MODE_MAP[sm.modeId] || MODES[0];
  $('resumeSummary').textContent = `${def.icon} ${def.name} · Ronda ${sm.i + 1} · ${sm.scores[0]} pts`;
  b.classList.remove('hidden');
}
function saveInProgress() {
  if (!match || match.isOnline || match.def.type === 'simon' || match.def.blitz) return;
  state.savedMatch = {
    modeId: match.modeId, i: match.i, scores: match.scores, turn: match.turn,
    lives: match.lives, bossHp: match.bossHp, cat: match.cat, diffKey: match.diffKey,
    format: match.format, questions: match.questions.slice(0, 30),
  };
  saveState(state);
}
function clearSavedMatch() { state.savedMatch = null; saveState(state); renderResumeBanner(); }

// --- CONSTRUCCIÓN DE PREGUNTAS ---
function buildQuestionsForFormat(format, count, cat, bounds, rng, isOnline, isDaily) {
  if (format === 'vf') {
    return shuffle(V6_VF, rng).slice(0, Math.min(count, V6_VF.length)).map((item, i) => ({
      id: `vf_${i}`, cat: item.cat, diff: Math.min(3, item.lv || 1), q: item.q,
      opts: ['✅ Verdadero', '❌ Falso'], ans: item.a ? 0 : 1, exp: item.exp, isVf: true,
    }));
  }
  if (format === 'emojis') {
    return shuffle(V6_EMOJIS, rng).slice(0, Math.min(count, V6_EMOJIS.length)).map((item, i) => ({
      id: `em_${i}`, cat: item.cat, diff: Math.min(3, item.lv || 1), q: `Adivina por emojis: ${item.e}`,
      opts: item.opts, ans: item.ans, exp: `Era: ${item.a}.`, isEmoji: true,
    }));
  }
  if (format === 'approx') {
    return shuffle(V6_APPROX, rng).slice(0, Math.min(count, V6_APPROX.length)).map((item, i) => ({
      id: `ap_${i}`, cat: item.cat, diff: Math.min(3, item.lv || 2), q: item.q,
      target: item.a, unit: item.u || '', exp: `Valor exacto: ${item.a} ${item.u || ''}.`, isApprox: true,
    }));
  }
  if (format === 'melody') {
    return shuffle(V6_MELODY, rng).slice(0, Math.min(count, V6_MELODY.length)).map((item, i) => ({
      id: `mel_${i}`, cat: 'Cine y Música', diff: Math.min(3, item.lv || 1), q: 'Escucha la melodía y elige su nombre:',
      opts: item.opts, ans: item.ans, notes: item.n, exp: `Melodía: ${item.a}.`, isMelody: true,
    }));
  }
  return pickQuestions({
    count, cat: isDaily ? '' : cat, minDiff: bounds.minDiff, maxDiff: bounds.maxDiff,
    progressive: bounds.progressive, rng, recentIds: isOnline || isDaily ? null : state.recentQuestionIds,
  });
}

// --- INICIO DE PARTIDA ---
async function startMode(modeId, opts = {}) {
  audio.unlock(); audio.play('click'); clearTimers(); reqWakeLock();

  const isOnline = Boolean(opts.onlineConfig);
  const def = isOnline
    ? { id: 'online', icon: '🌐', name: `Sala ${opts.onlineConfig.code}`, group: 'Online', type: 'trivia', questions: opts.onlineConfig.rounds, time: 15, arena: 'synthwave' }
    : MODE_MAP[modeId] || MODES[0];

  const is2p = Boolean(def.twoPlayer);
  state.player1 = ($('inpP1').value || state.player1 || 'Cassiel').trim().slice(0, 18);
  state.player2 = ($('inpP2').value || state.player2 || 'Luisa').trim().slice(0, 18);
  state.player1Chibi = $('selChibi1').value || state.equipped.chibi;
  state.player2Chibi = $('selChibi2').value || 'kaito';
  saveState(state);

  const cat = isOnline ? opts.onlineConfig.cat : opts.cat ?? selectedCat;
  const diffKey = isOnline ? opts.onlineConfig.diff : opts.diff || $('selDiff').value || 'progresiva';
  const format = isOnline || def.daily || def.type === 'basta' || def.type === 'ahorcado' || def.type === 'simon' ? 'classic' : opts.format || selectedFormat;
  const bounds = diffBounds(diffKey);
  const rng = isOnline ? createSeededRng(opts.onlineConfig.seed) : def.daily ? createSeededRng(hashDateSeed(todayISO())) : Math.random;
  const totalQ = isOnline ? opts.onlineConfig.rounds : Number(opts.rounds || (def.twoPlayer || def.type === 'trivia' ? $('selRounds').value : def.questions) || def.questions || 10);

  const boss = bossById(state.selectedBoss);
  const isDual = Boolean(def.twoPlayer || def.vsCpu || def.bossHp || def.raceGoal);
  const p1Chibi = state.player1Chibi;
  const oppChibi = def.bossHp ? 'jefe' : def.vsCpu ? 'rex' : is2p ? state.player2Chibi : 'kaito';

  match = {
    modeId: def.id, def, isOnline, onlineConfig: opts.onlineConfig || null, rivalResult: opts.rivalResult || null,
    rng, cat, diffKey, format,
    names: [state.player1, is2p ? state.player2 : def.bossHp ? boss.name : 'CPU Neón'],
    chibis: [p1Chibi, oppChibi],
    scores: [0, 0],
    pStats: [makePlayerStats(), makePlayerStats()],
    usedByPlayer: [{ f: false, p: false, s: false }, { f: false, p: false, s: false }],
    turn: 0, i: 0, lives: def.lives || 3, bossHp: def.bossHp ? boss.hp : 0, bossMaxHp: def.bossHp ? boss.hp : 0,
    racePos: [0, 0], feverMeter: 0, feverActive: false,
    paused: false, locked: false, left: selectedTime, maxTime: selectedTime, qStartAt: 0,
    cur: null, order: [0, 1, 2, 3], ruMod: null, questions: [],
    suddenDeathRounds: 0, inSuddenDeath: false, currentBet: null,
    buzzLocked: false, stealAttempt: false, bombTime: 14, blitzLeft: 60, potatoTime: 11,
    cupStage: 0, hang: null, simon: null, isDual,
  };

  if (opts.resumeData) {
    Object.assign(match, {
      i: opts.resumeData.i || 0, scores: opts.resumeData.scores || [0, 0],
      turn: opts.resumeData.turn || 0, lives: opts.resumeData.lives ?? match.lives,
      bossHp: opts.resumeData.bossHp ?? match.bossHp, questions: opts.resumeData.questions || [],
    });
  } else if (def.type === 'trivia' || def.type === 'ruleta' || def.type === 'auction' || def.type === 'buzzer' || def.type === 'cup') {
    const qFmt = def.school ? 'classic' : format;
    match.questions = buildQuestionsForFormat(qFmt, totalQ, cat, def.minDiff ? { minDiff: def.minDiff, maxDiff: 3, progressive: false } : bounds, rng, isOnline, def.daily);
    if (!isOnline && !def.daily && qFmt === 'classic') recordRecentQuestions(state, match.questions.map((q) => q.id));
    if (def.type === 'cup') {
      match.hang = { words: shuffle(HANGMAN_WORDS, rng).slice(0, 1), idx: 0, guessed: new Set(), misses: 0, maxMisses: 6 };
      match.simon = { round: 1, maxRound: 3, seq: [], input: [], showing: false };
    }
  } else if (def.type === 'basta') {
    match.questions = shuffle(BASTA_ITEMS, rng).slice(0, def.questions || 10).map((b, idx) => ({
      id: `b_${idx}`, cat: b.cat, diff: 1, q: b.prompt, opts: b.opts, ans: b.ans, exp: b.exp, letter: b.letter,
    }));
  } else if (def.type === 'ahorcado') {
    match.hang = { words: shuffle(HANGMAN_WORDS, rng).slice(0, def.rounds || 4), idx: 0, guessed: new Set(), misses: 0, maxMisses: 6 };
  } else if (def.type === 'simon') {
    match.simon = { round: 1, maxRound: def.maxRound || 8, seq: [], input: [], showing: false };
  }

  audio.startMusic(def.bossHp || def.hotPotato || def.bomb ? 'tension' : 'game');
  showGameScreen();

  const arenaId = def.arena || state.equipped.arena;
  $('stageArenaTag').textContent = arenaById(arenaId).name;
  const st = await ensurePlayStage();
  if (st) {
    st.setArena(arenaId);
    st.setCharacters(p1Chibi, oppChibi, isDual, state.equipped.accessory || 'none', 'none');
    st.setFever(false);
    st.highlightActiveTurn('left');
    st.trigger('idle', 'both');
    st.resize();
  }

  updateHud();
  if (def.handoff) promptHandoff();
  else renderCurrentStep();
}

function promptHandoff() {
  if (!match) return;
  clearTimers();
  $('handoffTitle').textContent = `Pasa el dispositivo a ${match.names[match.turn]}`;
  $('handoffSub').textContent = `Ronda ${match.i + 1} de ${match.questions.length} — sin ver la respuesta.`;
  $('handoffOverlay').classList.remove('hidden');
  audio.play('turnSwitch');
}

function currentOwner() { return match && match.def.twoPlayer ? match.turn : 0; }

function updateLifelineButtons() {
  if (!match) return;
  const show = (match.def.type === 'trivia' || match.def.type === 'basta' || match.def.type === 'ruleta' || match.def.type === 'auction') && (!match.cur || (!match.cur.isVf && !match.cur.isApprox));
  $('lifelinesBar').classList.toggle('hidden', !show);
  const used = match.usedByPlayer[currentOwner()];
  $('btnFifty').disabled = !show || used.f;
  $('btnPlus').disabled = !show || used.p;
  $('btnSkip').disabled = !show || used.s;
}

function updateHud() {
  if (!match) return;
  const d = match.def;
  const p0 = match.pStats[0];
  const p1 = match.pStats[1];
  const prog = d.blitz ? `${Math.ceil(match.blitzLeft)}s` : d.type === 'ahorcado' || (d.type === 'cup' && match.cupStage === 1) ? `${match.hang.idx + 1}/${match.hang.words.length}` : d.type === 'simon' || (d.type === 'cup' && match.cupStage === 2) ? `${match.simon.round}/${match.simon.maxRound}` : `${Math.min(match.i + 1, match.questions.length)}/${match.questions.length}`;
  $('stageModePill').textContent = `${d.icon} ${d.name} • ${prog}`;

  // Tira de estado contextual (Jefe / Carrera / Papa / Turno 2P)
  const strip = $('modeStrip');
  const showStrip = Boolean(d.bossHp || d.raceGoal || d.hotPotato || d.twoPlayer);
  strip.classList.toggle('hidden', !showStrip);
  $('bossHpWrap').classList.toggle('hidden', !d.bossHp);
  $('raceTrackWrap').classList.toggle('hidden', !d.raceGoal);
  if (d.bossHp) {
    const b = bossById(state.selectedBoss);
    $('modeStripLabel').textContent = `${b.icon} ${b.name}`;
    $('bossHpFill').style.width = `${Math.max(0, (match.bossHp / Math.max(1, match.bossMaxHp)) * 100)}%`;
    $('bossHpText').textContent = `${match.bossHp}/${match.bossMaxHp} HP`;
    $('modeStripRight').textContent = '❤️'.repeat(Math.max(0, match.lives));
  } else if (d.raceGoal) {
    $('modeStripLabel').textContent = '🏁 Meta 10';
    $('raceBarA').style.width = `${(match.racePos[0] / d.raceGoal) * 100}%`;
    $('raceBarB').style.width = `${(match.racePos[1] / d.raceGoal) * 100}%`;
    $('modeStripRight').textContent = `${match.racePos[0]}-${match.racePos[1]}`;
  } else if (d.hotPotato) {
    $('modeStripLabel').textContent = `💣 Papa Caliente • ${match.names[match.turn]}`;
    $('modeStripRight').textContent = `${Math.max(5, Math.round(match.potatoTime))}s`;
  } else if (d.twoPlayer) {
    $('modeStripLabel').textContent = match.stealAttempt
      ? `🏴‍☠️ ROBO DE ${match.names[match.turn]}`
      : match.inSuddenDeath
        ? `⚡ MUERTE SÚBITA • ${match.names[match.turn]}`
        : d.coop
          ? `🤝 Equipo • ${match.scores[0] + match.scores[1]}/${d.coopGoal}`
          : `🎯 Turno de ${match.names[match.turn]}`;
    $('modeStripRight').textContent = d.coop ? '❤️'.repeat(Math.max(0, match.lives)) : `P${match.turn + 1}`;
  }

  // Docked score strip (2 tarjetas exactas v6)
  $('hudName0').textContent = match.names[0];
  $('hudScore0').textContent = String(match.scores[0]);
  $('hudMeta0').textContent = `🔥 ${p0.streak} · ✅ ${p0.correct}`;
  $('hudCard0').classList.toggle('active-p1', !d.twoPlayer || match.turn === 0);
  $('hudCard0').classList.toggle('active-p2', false);

  if (d.twoPlayer || d.vsCpu) {
    $('hudName1').textContent = match.names[1];
    $('hudScore1').textContent = String(match.scores[1]);
    $('hudMeta1').textContent = `🔥 ${p1.streak} · ✅ ${p1.correct}`;
    $('hudCard1').classList.toggle('active-p2', d.twoPlayer && match.turn === 1);
  } else {
    $('hudName1').textContent = d.school ? 'Grado' : 'Progreso';
    $('hudScore1').textContent = d.school ? SCHOOL_GRADES[Math.min(4, Math.floor((match.i / Math.max(1, match.questions.length)) * 5))] : prog;
    $('hudMeta1').textContent = d.lives ? '❤️'.repeat(Math.max(0, match.lives)) : `⏱️ ${Math.ceil(match.left)}s`;
    $('hudCard1').classList.remove('active-p2');
  }

  if (playStage) playStage.highlightActiveTurn(d.twoPlayer && match.turn === 1 ? 'right' : 'left');
}

function hideSubPanels() {
  ['optsGrid', 'ruletaPanel', 'hangPanel', 'simonPanel', 'auctionPanel', 'buzzerPanel', 'approxPanel', 'melodyBar'].forEach((id) => $(id).classList.add('hidden'));
}

function maybeStartSuddenDeath() {
  const d = match.def;
  if (!d.twoPlayer || d.coop || match.scores[0] !== match.scores[1] || match.suddenDeathRounds >= 3) return false;
  match.suddenDeathRounds += 1; match.inSuddenDeath = true;
  const usedIds = new Set(match.questions.map((q) => q.id));
  match.questions.push(...pickQuestions({ count: 2, cat: match.cat, minDiff: 2, maxDiff: 3, progressive: false, rng: match.rng, recentIds: Array.from(usedIds) }));
  match.turn = 0; audio.setTheme('tension'); audio.play('suddenDeath');
  return true;
}

function renderCurrentStep() {
  clearTimers(); if (!match) return;
  const d = match.def;

  if (d.type === 'cup') {
    if (match.cupStage === 0 && match.i >= match.questions.length) match.cupStage = 1;
    if (match.cupStage === 1) { if (match.hang.idx >= match.hang.words.length) match.cupStage = 2; else return renderHangman(); }
    if (match.cupStage === 2) return renderSimonStart();
  }
  if (d.type === 'ahorcado') return renderHangman();
  if (d.type === 'simon') return renderSimonStart();
  if (d.blitz && match.blitzLeft <= 0) return finishMatch();

  if (match.i >= match.questions.length) {
    if (maybeStartSuddenDeath()) {
      $('msgBar').textContent = '⚡ ¡EMPATE! Arranca la Muerte Súbita.';
      if (d.handoff) return promptHandoff();
    } else return finishMatch();
  }
  if ((d.lives || d.bossHp) && match.lives <= 0) return finishMatch();
  if (d.bossHp && match.bossHp <= 0) return finishMatch();
  if (d.coop && match.scores[0] + match.scores[1] >= d.coopGoal) return finishMatch();
  if (d.raceGoal && (match.racePos[0] >= d.raceGoal || match.racePos[1] >= d.raceGoal)) return finishMatch();

  saveInProgress();

  if (d.type === 'auction' && !match.currentBet) {
    hideSubPanels(); $('auctionPanel').classList.remove('hidden');
    $('qCat').textContent = `💰 Apuesta / Subasta`;
    $('qBadge').textContent = `Ronda ${match.i + 1}/${match.questions.length}`;
    $('qText').textContent = `Categoría próxima: ${match.questions[match.i].cat}`;
    $('stageTimerFill').style.width = '100%';
    updateHud(); return;
  }

  if (d.type === 'ruleta' && !match.ruMod) {
    hideSubPanels(); $('ruletaPanel').classList.remove('hidden');
    $('qCat').textContent = '🎲 Ruleta Cultural';
    $('qBadge').textContent = `Ronda ${match.i + 1}/${match.questions.length}`;
    $('qText').textContent = 'Gira la ruleta para revelar el modificador.';
    $('ruletaWheel').textContent = '🎡 ¿Qué te tocará?';
    $('stageTimerFill').style.width = '100%';
    updateHud(); return;
  }

  const q = match.questions[match.i];
  match.cur = q; match.locked = false;

  if (d.type === 'buzzer' && !match.buzzLocked) {
    hideSubPanels(); $('buzzerPanel').classList.remove('hidden');
    $('qCat').textContent = `🔔 ${q.cat}`;
    $('qBadge').textContent = `Ronda ${match.i + 1}/${match.questions.length}`;
    $('qText').textContent = q.q;
    $('btnBuzz1').textContent = `🔔 ${match.names[0]} (A)`;
    $('btnBuzz2').textContent = `🔔 ${match.names[1]} (L)`;
    $('stageCallout').textContent = '¡Pulsen el timbre!';
    $('stageTimerFill').style.width = '100%';
    updateHud(); return;
  }

  let tMax = match.stealAttempt ? 7 : match.inSuddenDeath ? 10 : d.blitz ? match.blitzLeft : d.bomb ? match.bombTime : d.hotPotato ? Math.max(5, match.potatoTime) : d.time || selectedTime;
  if (match.ruMod && match.ruMod.bonusTime) tMax += match.ruMod.bonusTime;
  match.maxTime = Math.max(3, tMax); match.left = match.maxTime; match.qStartAt = performance.now();

  if (playStage && q.cat) {
    const aId = d.bossHp || match.inSuddenDeath ? 'fortaleza' : d.raceGoal ? 'estadio' : catArena(q.cat);
    playStage.setArena(aId); $('stageArenaTag').textContent = arenaById(aId).name;
  }

  hideSubPanels();
  $('qCat').textContent = q.cat;
  $('qBadge').textContent = q.diff === 3 ? 'Difícil' : q.diff === 2 ? 'Media' : 'Fácil';
  $('qText').textContent = q.q;
  $('msgBar').textContent = '';
  $('stageCallout').textContent = match.stealAttempt ? `🏴‍☠️ ¡Robo de ${match.names[match.turn]}!` : TAUNTS[match.i % TAUNTS.length];
  audio.speakText(q.q, state.ttsEnabled);

  if (q.isApprox) {
    $('approxPanel').classList.remove('hidden');
    $('inpApprox').value = '';
    setTimeout(() => $('inpApprox').focus(), 60);
  } else {
    if (q.isMelody) { $('melodyBar').classList.remove('hidden'); audio.playMelodySeq(q.notes); }
    const opts = q.opts || [];
    match.order = q.isVf ? [0, 1] : shuffle(opts.map((_, idx) => idx), match.rng);
    $('optsGrid').classList.remove('hidden');
    const box = $('optsGrid'); box.innerHTML = '';
    match.order.forEach((origIdx, idx) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'opt-btn';
      b.innerHTML = `<span class="key">${idx + 1}</span><span></span>`;
      b.lastChild.textContent = opts[origIdx];
      b.onclick = () => answerTrivia(b, origIdx);
      box.appendChild(b);
    });
  }

  updateLifelineButtons(); updateHud();
  $('stageTimerFill').classList.remove('warn'); $('stageTimerFill').style.width = '100%';
  tickTimer = setInterval(tick, 100);
}

function tick() {
  if (!match || match.paused || match.locked) return;
  if (match.def.blitz) {
    match.blitzLeft = Math.max(0, match.blitzLeft - 0.1); match.left = match.blitzLeft;
    $('stageTimerFill').style.width = `${(match.blitzLeft / 60) * 100}%`;
    $('stageTimerFill').classList.toggle('warn', match.blitzLeft < 12);
    updateHud(); if (match.blitzLeft <= 0) finishMatch(); return;
  }
  match.left = Math.max(0, match.left - 0.1);
  const pct = (match.left / Math.max(1, match.maxTime)) * 100;
  $('stageTimerFill').style.width = `${pct}%`;
  $('stageTimerFill').classList.toggle('warn', pct < 30);
  if (match.left <= 3 && Math.abs((match.left * 10) % 10) < 0.2 && match.left > 0.1) audio.play('tick');
  if (match.left <= 0) { if (match.cur && match.cur.isApprox) submitApprox(true); else answerTrivia(null, -1); }
}

function submitApprox(timedOut = false) {
  if (!match || match.locked || match.paused) return;
  match.locked = true; clearTimers();
  const q = match.cur; const val = timedOut ? NaN : Number($('inpApprox').value);
  const errRatio = Number.isFinite(val) ? Math.abs(val - q.target) / Math.max(1, Math.abs(q.target)) : 1;
  const ok = errRatio <= 0.2; const ps = match.pStats[0]; ps.answers += 1;
  if (ok) {
    const pts = Math.round(180 * (1 - errRatio * 2) + 40);
    match.scores[0] += pts; ps.correct += 1; ps.streak += 1; ps.maxStreak = Math.max(ps.maxStreak, ps.streak);
    audio.play('correct'); if (playStage) playStage.trigger('correct', 'left');
    $('msgBar').textContent = `✅ +${pts} pts · ${q.exp}`;
  } else {
    ps.wrong += 1; ps.streak = 0; audio.play('wrong'); screenShake();
    if (playStage) playStage.trigger('wrong', 'left');
    $('msgBar').textContent = `❌ ${q.exp}`;
  }
  match.i += 1; updateHud(); nextTimeout = setTimeout(renderCurrentStep, 1400);
}

function answerTrivia(btn, origIdx) {
  if (!match || match.locked || match.paused) return;
  match.locked = true; clearTimers();
  const q = match.cur; const d = match.def; const ok = origIdx === q.ans;
  const elapsed = Math.max(200, Math.round(performance.now() - (match.qStartAt || performance.now())));

  Array.from($('optsGrid').children).forEach((el, k) => {
    el.disabled = true;
    if (match.order[k] === q.ans) el.classList.add('ok');
    else if (el === btn) el.classList.add('bad');
    else el.classList.add('dim');
  });

  const actor = d.twoPlayer ? match.turn : 0; const ps = match.pStats[actor];
  ps.answers += 1; ps.totalTimeMs += Math.min(elapsed, match.maxTime * 1000);
  const fast = match.left >= match.maxTime * 0.55;

  if (ok) {
    ps.correct += 1; ps.streak += 1; ps.maxStreak = Math.max(ps.maxStreak, ps.streak);
    if (q.cat) ps.catHits[q.cat] = (ps.catHits[q.cat] || 0) + 1;
    let mult = d.multiplier || 1;
    if (match.ruMod) mult *= match.ruMod.mult;
    if (d.type === 'auction' && match.currentBet === 'double') mult *= 2;
    if (d.fever) {
      match.feverMeter = Math.min(100, match.feverMeter + (fast ? 45 : 30));
      if (match.feverMeter >= 100 && !match.feverActive) { match.feverActive = true; audio.play('fever'); if (playStage) playStage.setFever(true); }
      if (match.feverActive) mult *= 2;
    } else if (ps.streak >= 3) mult *= 1.5;
    const betBonus = d.type === 'auction' && typeof match.currentBet === 'number' ? match.currentBet : 0;
    const pts = Math.round((100 + match.left * 9 + Math.min(60, ps.streak * 6) + betBonus) * mult);
    match.scores[actor] += pts;
    if (d.bossHp) { match.bossHp = Math.max(0, match.bossHp - (ps.streak >= 3 ? 2 : 1)); audio.play('bossHit'); if (playStage) { playStage.trigger('correct', 'left'); playStage.trigger('wrong', 'right'); } }
    else { audio.play(ps.streak >= 3 ? 'streak' : 'correct'); if (playStage) playStage.trigger(match.feverActive ? 'celebration' : 'correct', actor === 0 ? 'left' : 'right'); }
    if (d.bomb) match.bombTime = Math.max(6, match.bombTime - 1);
    if (d.raceGoal) match.racePos[0] = Math.min(d.raceGoal, match.racePos[0] + (fast ? 2 : 1));
    if (d.hotPotato) match.potatoTime = Math.max(5, match.potatoTime - 0.7);
    $('msgBar').textContent = `✅ +${pts} pts · ${q.exp}`;
    $('stageCallout').textContent = ps.streak >= 3 ? `🔥 ¡Racha ×${ps.streak}!` : '¡Correcto!';
  } else {
    ps.wrong += 1;
    const shielded = match.ruMod && match.ruMod.shield;
    if (!shielded) {
      ps.streak = 0;
      if (d.type === 'auction' && typeof match.currentBet === 'number') match.scores[actor] = Math.max(0, match.scores[actor] - match.currentBet);
      if (d.fever) { match.feverActive = false; match.feverMeter = 0; if (playStage) playStage.setFever(false); }
      if (d.lives || d.bossHp) match.lives = Math.max(0, match.lives - 1);
    }
    audio.play('wrong'); screenShake();
    if (playStage) playStage.trigger('wrong', actor === 0 ? 'left' : 'right');
    if (d.steal && !match.stealAttempt) {
      match.stealAttempt = true; match.turn = 1 - match.turn;
      $('msgBar').textContent = `🏴‍☠️ ¡Fallo! Turno de robo para ${match.names[match.turn]} (7s).`;
      updateHud(); nextTimeout = setTimeout(renderCurrentStep, 900); return;
    }
    $('msgBar').textContent = `${origIdx < 0 ? '⏰ ¡Tiempo!' : '❌'} Era: ${q.opts[q.ans]}. ${q.exp}`;
    $('stageCallout').textContent = '¡Sigue intentando!';
  }

  if (d.vsCpu) {
    if (match.rng() < (d.cpuAccuracy || 0.62)) {
      match.scores[1] += Math.round(90 + match.rng() * 85); match.pStats[1].correct += 1;
      if (d.raceGoal) match.racePos[1] = Math.min(d.raceGoal, match.racePos[1] + 1);
    } else match.pStats[1].wrong += 1;
  }

  match.stealAttempt = false; match.buzzLocked = false; match.currentBet = null; match.ruMod = null;
  match.i += 1; if (d.twoPlayer && d.type !== 'buzzer') match.turn = 1 - match.turn;
  updateHud();
  nextTimeout = setTimeout(() => {
    if (d.handoff && match.i < match.questions.length && !((d.lives || d.coop) && match.lives <= 0)) promptHandoff();
    else renderCurrentStep();
  }, d.blitz ? 600 : 1250);
}

function spinRuleta() {
  if (!match || match.def.type !== 'ruleta') return;
  audio.unlock(); const btn = $('btnSpinRuleta'); btn.disabled = true; let ticks = 0;
  const iv = setInterval(() => {
    $('ruletaWheel').textContent = `🎲 ${RU_MODS[ticks % RU_MODS.length].label}`; audio.play('spin', ticks);
    if (++ticks >= 10) {
      clearInterval(iv); match.ruMod = RU_MODS[Math.floor(match.rng() * RU_MODS.length)];
      $('ruletaWheel').textContent = `✨ ${match.ruMod.label}`; btn.disabled = false;
      nextTimeout = setTimeout(renderCurrentStep, 500);
    }
  }, 80);
}

function renderHangman() {
  const h = match.hang;
  if (h.idx >= h.words.length) { if (match.def.type === 'cup') { match.cupStage = 2; return renderSimonStart(); } return finishMatch(); }
  const item = h.words[h.idx]; hideSubPanels(); $('hangPanel').classList.remove('hidden');
  $('qCat').textContent = `🪢 Ahorcado · ${item.cat}`; $('qBadge').textContent = '❤️'.repeat(Math.max(0, h.maxMisses - h.misses));
  $('qText').textContent = 'Adivina la palabra letra por letra'; $('hangClue').textContent = `Pista: ${item.clue}`;
  $('stageTimerFill').style.width = `${((h.maxMisses - h.misses) / h.maxMisses) * 100}%`;
  const wb = $('hangWord'); wb.innerHTML = '';
  for (const ch of item.word) { const s = document.createElement('span'); s.className = 'hang-slot'; s.textContent = h.guessed.has(ch) ? ch : '_'; wb.appendChild(s); }
  const kb = $('hangKb'); kb.innerHTML = '';
  'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('').forEach((l) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'kb-key'; b.textContent = l;
    if (h.guessed.has(l)) { b.disabled = true; b.classList.add(item.word.includes(l) ? 'hit' : 'miss'); }
    b.onclick = () => guessLetter(l); kb.appendChild(b);
  });
  updateHud();
}

function guessLetter(l) {
  if (!match || (match.def.type !== 'ahorcado' && !(match.def.type === 'cup' && match.cupStage === 1)) || match.paused) return;
  const h = match.hang; const item = h.words[h.idx]; if (!item || h.guessed.has(l)) return;
  audio.unlock(); h.guessed.add(l); const ps = match.pStats[0];
  if (item.word.includes(l)) {
    audio.play('correct'); if (playStage) playStage.trigger('correct', 'left');
    if (item.word.split('').every((ch) => h.guessed.has(ch))) {
      match.scores[0] += 220 + (h.maxMisses - h.misses) * 35; ps.correct += 1; ps.streak += 1; ps.maxStreak = Math.max(ps.maxStreak, ps.streak);
      $('msgBar').textContent = `✅ ¡${item.display}!`; h.idx += 1; h.guessed = new Set(); h.misses = 0;
    }
  } else {
    h.misses += 1; audio.play('wrong'); screenShake();
    if (h.misses >= h.maxMisses) { ps.wrong += 1; ps.streak = 0; $('msgBar').textContent = `❌ Era: ${item.display}`; h.idx += 1; h.guessed = new Set(); h.misses = 0; }
  }
  renderHangman();
}

function renderSimonStart() {
  const s = match.simon; if (s.round > s.maxRound) return finishMatch();
  hideSubPanels(); $('simonPanel').classList.remove('hidden');
  $('qCat').textContent = '🎵 Simón Neón'; $('qBadge').textContent = `Ronda ${s.round}/${s.maxRound}`;
  $('qText').textContent = 'Observa la secuencia y repítela'; $('msgBar').textContent = 'Memoriza...'; updateHud();
  if (s.seq.length < s.round) s.seq.push(Math.floor(match.rng() * 4));
  s.input = []; s.showing = true;
  Array.from($('simonGrid').children).forEach((b) => { b.disabled = true; });
  s.seq.forEach((pad, idx) => simonTimers.push(setTimeout(() => flashSimon(pad), 420 + idx * 520)));
  simonTimers.push(setTimeout(() => { s.showing = false; Array.from($('simonGrid').children).forEach((b) => { b.disabled = false; }); $('msgBar').textContent = '¡Tu turno!'; }, 480 + s.seq.length * 520));
}
function flashSimon(pad) { const el = $('simonGrid').querySelector(`[data-pad="${pad}"]`); if (!el) return; el.classList.add('lit'); audio.play('simon', pad); setTimeout(() => el.classList.remove('lit'), 280); }
function pressSimon(pad) {
  if (!match || (match.def.type !== 'simon' && !(match.def.type === 'cup' && match.cupStage === 2)) || match.simon.showing || match.paused) return;
  audio.unlock(); flashSimon(pad); const s = match.simon; const ps = match.pStats[0]; s.input.push(pad);
  if (pad !== s.seq[s.input.length - 1]) { ps.wrong += 1; ps.streak = 0; audio.play('wrong'); screenShake(); nextTimeout = setTimeout(finishMatch, 800); return; }
  if (s.input.length === s.seq.length) { match.scores[0] += 120 + s.round * 45; ps.correct += 1; ps.streak += 1; ps.maxStreak = Math.max(ps.maxStreak, ps.streak); audio.play('correct'); s.round += 1; Array.from($('simonGrid').children).forEach((b) => { b.disabled = true; }); nextTimeout = setTimeout(renderSimonStart, 720); }
}

// --- RESULTADOS ---
function finishMatch() {
  clearTimers(); clearSavedMatch(); audio.stopSpeak(); if (!match) return;
  const d = match.def; const p0 = match.pStats[0];
  const total = p0.correct + p0.wrong; const acc = total ? Math.round((p0.correct / total) * 100) : 0;
  let won = match.scores[0] >= 300 || acc >= 60; let bossDefeated = false;
  let title = '🎉 ¡Partida terminada!'; let sub = `${d.icon} ${d.name}`; lastOnlineResultUrl = '';
  const cw = $('resCompareWrap'); cw.innerHTML = ''; cw.classList.add('hidden');
  $('btnCopyResultUrl').classList.add('hidden');

  if (match.isOnline) {
    const myRes = { name: match.names[0], chibi: match.chibis[0], score: match.scores[0], correct: p0.correct, wrong: p0.wrong, maxStreak: p0.maxStreak, avgTimeMs: p0.answers ? Math.round(p0.totalTimeMs / p0.answers) : 0, bestCat: bestCategory(p0.catHits) };
    lastOnlineResultUrl = buildInviteUrl(match.onlineConfig, myRes);
    $('btnCopyResultUrl').classList.remove('hidden');
    if (match.rivalResult) {
      const rv = match.rivalResult; won = myRes.score >= rv.score;
      title = myRes.score === rv.score ? '🤝 ¡Empate!' : won ? `👑 ¡Ganaste a ${rv.name}!` : `🥈 ¡Ganó ${rv.name}!`;
      sub = `Sala ${match.onlineConfig.code} · Mismas ${match.onlineConfig.rounds} preguntas`;
      cw.classList.remove('hidden');
      cw.innerHTML = renderCompareCol(myRes, won) + renderCompareCol(rv, rv.score >= myRes.score);
    } else { title = '📤 ¡Resultado listo para enviar!'; sub = `Sala ${match.onlineConfig.code}`; }
    recordOnlineHistory(state, { code: match.onlineConfig.code, score: myRes.score, rival: match.rivalResult ? `${match.rivalResult.name}: ${match.rivalResult.score}` : 'Esperando rival', date: todayISO() });
  } else if (d.coop) {
    const ts = match.scores[0] + match.scores[1]; won = ts >= d.coopGoal;
    title = won ? '🏆 ¡Meta cooperativa lograda!' : '🤝 ¡Buen intento en equipo!';
    cw.classList.remove('hidden'); cw.innerHTML = renderLocalCol(0, false) + renderLocalCol(1, false);
  } else if (d.twoPlayer) {
    won = match.scores[0] >= match.scores[1];
    title = match.scores[0] === match.scores[1] ? '🤝 ¡Empate!' : `🏆 ¡Gana ${match.scores[0] > match.scores[1] ? match.names[0] : match.names[1]}!`;
    cw.classList.remove('hidden');
    cw.innerHTML = renderLocalCol(0, match.scores[0] >= match.scores[1]) + renderLocalCol(1, match.scores[1] >= match.scores[0]);
  } else if (d.bossHp) { bossDefeated = match.bossHp <= 0; won = bossDefeated; title = won ? `👑 ¡${bossById(state.selectedBoss).name} vencido!` : '💀 El Jefe resistió'; }

  audio.setTheme('victory'); audio.play(won ? 'victory' : 'defeat'); if (won) launchConfetti();
  const rw = recordMatchResult(state, { mode: d.id, score: match.scores[0], correct: p0.correct, wrong: p0.wrong, maxStreak: p0.maxStreak, won, bossDefeated, catHits: p0.catHits });
  $('resTitle').textContent = title; $('resSub').textContent = sub;
  $('resScore').textContent = String(d.coop ? match.scores[0] + match.scores[1] : match.scores[0]);
  $('resAcc').textContent = `${acc}%`; $('resReward').textContent = `+${rw.xpGain} XP · +${rw.starsGain} ⭐`;
  const ul = $('resUnlocks'); ul.innerHTML = '';
  if (rw.leveledUp) ul.innerHTML += `<span class="badge lv3">⬆️ Nivel ${state.level}</span>`;
  rw.newTrophies.forEach((t) => { ul.innerHTML += `<span class="badge lv3">${t.icon} ${t.name}</span>`; });
  rw.newAch.slice(0, 6).forEach((a) => { ul.innerHTML += `<span class="badge lv2">🏅 ${a.name}</span>`; });
  showResultsScreen();
}

function renderLocalCol(idx, win) {
  const ps = match.pStats[idx]; const tot = ps.correct + ps.wrong; const acc = tot ? Math.round((ps.correct / tot) * 100) : 0;
  return `<div class="compare-col${win ? ' winner' : ''}"><h3>${win ? '👑 ' : ''}${match.names[idx]}</h3><dl><dt>Puntos</dt><dd>${match.scores[idx]}</dd><dt>Aciertos</dt><dd>${ps.correct}/${tot} (${acc}%)</dd><dt>Mejor racha</dt><dd>${ps.maxStreak} 🔥</dd><dt>Tiempo medio</dt><dd>${avgTimeSec(ps)}</dd><dt>Mejor categoría</dt><dd>${bestCategory(ps.catHits)}</dd></dl></div>`;
}
function renderCompareCol(r, win) {
  const tot = r.correct + r.wrong; const acc = tot ? Math.round((r.correct / tot) * 100) : 0;
  return `<div class="compare-col${win ? ' winner' : ''}"><h3>${win ? '👑 ' : ''}${r.name}</h3><dl><dt>Puntos</dt><dd>${r.score}</dd><dt>Aciertos</dt><dd>${r.correct}/${tot} (${acc}%)</dd><dt>Mejor racha</dt><dd>${r.maxStreak} 🔥</dd><dt>Tiempo medio</dt><dd>${r.avgTimeMs ? `${(r.avgTimeMs / 1000).toFixed(1)}s` : '—'}</dd><dt>Mejor categoría</dt><dd>${r.bestCat || '—'}</dd></dl></div>`;
}

// --- COLECCIÓN, RÉCORDS Y ONLINE ---
function renderCollection() {
  $('starsBadge').textContent = `⭐ ${state.stars}`;
  document.querySelectorAll('#colTabs [data-coltab]').forEach((b) => b.classList.toggle('sel-acad', b.dataset.coltab === activeColTab));
  const body = $('colBody'); body.innerHTML = '<div class="cos-grid"></div>'; const grid = body.firstChild;

  const addItem = (name, desc, owned, eq, cost, swatch, onPick) => {
    const el = document.createElement('div'); el.className = `cos-card${eq ? ' equipped' : ''}`;
    el.innerHTML = `${swatch ? `<div class="swatch" style="background:${swatch}"></div>` : ''}<b>${name}</b>${desc ? `<span class="muted" style="font-size:11px">${desc}</span>` : ''}<button class="btn btn-sm ${eq ? 'btn-ok' : owned ? 'btn-p1' : 'btn-warn'}" type="button">${eq ? '✅ Activo' : owned ? 'Equipar' : `${cost} ⭐`}</button>`;
    el.querySelector('button').onclick = onPick; grid.appendChild(el);
  };

  if (activeColTab === 'chibis') CHIBIS.forEach((c) => addItem(c.name, c.desc, state.unlocked.chibis.includes(c.id), state.equipped.chibi === c.id, c.cost, `linear-gradient(90deg,${c.color},${c.accent})`, () => {
    if (state.unlocked.chibis.includes(c.id)) { state.equipped.chibi = c.id; state.player1Chibi = c.id; }
    else if (state.stars >= c.cost) { state.stars -= c.cost; state.unlocked.chibis.push(c.id); state.equipped.chibi = c.id; state.player1Chibi = c.id; audio.play('fever'); }
    else return showToast(`Necesitas ${c.cost} estrellas.`);
    saveState(state); populatePlayerPickers(); renderCollection(); ensurePreviewStage();
  }));
  else if (activeColTab === 'accessories') ACCESSORIES.forEach((a) => addItem(`${a.icon} ${a.name}`, '', state.unlocked.accessories.includes(a.id), (state.equipped.accessory || 'none') === a.id, a.cost, '', () => {
    if (state.unlocked.accessories.includes(a.id)) state.equipped.accessory = a.id;
    else if (state.stars >= a.cost) { state.stars -= a.cost; state.unlocked.accessories.push(a.id); state.equipped.accessory = a.id; audio.play('fever'); }
    else return showToast(`Necesitas ${a.cost} estrellas.`);
    saveState(state); renderCollection(); ensurePreviewStage();
  }));
  else if (activeColTab === 'arenas') ARENAS.forEach((a) => {
    const c1 = `#${a.accent.toString(16).padStart(6, '0')}`; const c2 = `#${a.accent2.toString(16).padStart(6, '0')}`;
    addItem(a.name, '', state.unlocked.arenas.includes(a.id), state.equipped.arena === a.id, a.cost, `linear-gradient(90deg,${c1},${c2})`, () => {
      if (state.unlocked.arenas.includes(a.id)) state.equipped.arena = a.id;
      else if (state.stars >= a.cost) { state.stars -= a.cost; state.unlocked.arenas.push(a.id); state.equipped.arena = a.id; audio.play('fever'); }
      else return showToast(`Necesitas ${a.cost} estrellas.`);
      saveState(state); renderCollection(); ensurePreviewStage();
    });
  });
  else FRAMES.forEach((f) => addItem(`🎨 ${f.name}`, '', state.unlocked.frames.includes(f.id), state.equipped.frame === f.id, f.cost, '', () => {
    if (state.unlocked.frames.includes(f.id)) state.equipped.frame = f.id;
    else if (state.stars >= f.cost) { state.stars -= f.cost; state.unlocked.frames.push(f.id); state.equipped.frame = f.id; audio.play('fever'); }
    else return showToast(`Necesitas ${f.cost} estrellas.`);
    saveState(state); applyFrame(); renderCollection();
  }));
}

function renderRecords() {
  const s = state.stats; const tot = s.correct + s.wrong; const acc = tot ? Math.round((s.correct / tot) * 100) : 0;
  $('profileBody').innerHTML = `<div class="results-stats"><div class="res-box"><span>Partidas</span><b>${s.games}</b></div><div class="res-box"><span>Récord</span><b>${s.bestScore}</b></div><div class="res-box"><span>Precisión</span><b>${acc}%</b></div></div>`;
  const mb = $('missionsBox'); mb.innerHTML = '';
  state.missions.items.forEach((m) => {
    const done = m.progress >= m.target;
    const r = document.createElement('div'); r.className = 'mission-row';
    r.innerHTML = `<div style="flex:1"><b>${m.title}</b> (${m.progress}/${m.target})<div class="mission-bar"><i style="width:${Math.min(100, (m.progress / m.target) * 100)}%"></i></div></div><button class="btn btn-sm ${done && !m.claimed ? 'btn-ok' : ''}" ${!done || m.claimed ? 'disabled' : ''} type="button">${m.claimed ? '✅' : `+${m.reward} ⭐`}</button>`;
    r.querySelector('button').onclick = () => { if (done && !m.claimed) { m.claimed = true; state.stars += m.reward; audio.play('fever'); saveState(state); renderRecords(); } };
    mb.appendChild(r);
  });
  $('trophyCount').textContent = `${state.trophies.length}/${TROPHIES.length}`;
  $('trophiesGrid').innerHTML = TROPHIES.map((t) => `<div class="cos-card${state.trophies.includes(t.id) ? ' equipped' : ''}"><b>${state.trophies.includes(t.id) ? t.icon : '🔒'} ${t.name}</b><span class="muted" style="font-size:11px">${t.desc}</span></div>`).join('');
  $('achCount').textContent = `${state.achievements.length}/${ACHIEVEMENTS.length}`;
  $('achGrid').innerHTML = ACHIEVEMENTS.map((a) => `<span class="chip${state.achievements.includes(a.id) ? ' sel-fun' : ''}">${state.achievements.includes(a.id) ? '🏅' : '🔒'} ${a.name}</span>`).join('');
  $('bankSummary').textContent = `${QUESTIONS.length} preguntas MC + ${V6_VF.length} V/F + ${V6_EMOJIS.length} Emojis + ${V6_APPROX.length} Aproximación + ${V6_MELODY.length} Melodías + ${BASTA_ITEMS.length} Basta = ${QUESTIONS.length + V6_VF.length + V6_EMOJIS.length + V6_APPROX.length + V6_MELODY.length + BASTA_ITEMS.length} reactivos · ${HANGMAN_WORDS.length} Ahorcado · ${HOT_POTATO_PROMPTS.length} Papa Caliente.`;
}

function renderOnlineLobby() {
  const card = $('onlineLobbyCard'); if (!onlineSession) { card.classList.add('hidden'); return; }
  const c = onlineSession.config; card.classList.remove('hidden');
  $('lobbyCodeBadge').textContent = c.code; $('lobbyTitle').textContent = `Sala de ${c.hostName}`;
  $('lobbyMeta').textContent = `${c.rounds} rondas · Categoría: ${c.cat || 'Todas'} · Dificultad: ${c.diff}`;
  const rv = $('lobbyRivalBox');
  if (onlineSession.rivalResult) { rv.classList.remove('hidden'); rv.textContent = `🏆 Puntaje a vencer de ${onlineSession.rivalResult.name}: ${onlineSession.rivalResult.score} pts`; }
  else rv.classList.add('hidden');
}

function renderOnlineHistory() {
  const list = $('onlineHistoryList');
  list.innerHTML = state.onlineHistory?.length
    ? state.onlineHistory.map((h) => `<div class="history-item"><b>${h.code}</b><span>${h.score} pts vs ${h.rival}</span><span class="muted">${h.date}</span></div>`).join('')
    : '<p class="muted">Aún no has jugado duelos por código.</p>';
}

function copyText(text, btn, okLabel) {
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => { const p = btn.textContent; btn.textContent = okLabel; setTimeout(() => (btn.textContent = p), 1800); }).catch(() => showToast(text));
  else showToast(text);
}

// --- EVENTOS ---
function wireEvents() {
  document.querySelectorAll('.seg-tabs .tab-btn').forEach((b) => { b.onclick = () => { audio.unlock(); audio.play('click'); setTab(b.dataset.tab); }; });
  $('btnStartGame').onclick = () => startMode(selectedModeId);
  $('btnRandomPair').onclick = () => {
    const ids = CHIBIS.filter((c) => state.unlocked.chibis.includes(c.id)).map((c) => c.id);
    if (ids.length >= 2) {
      const sh = shuffle(ids); $('selChibi1').value = sh[0]; $('selChibi2').value = sh[1];
      state.player1Chibi = sh[0]; state.player2Chibi = sh[1]; saveState(state); ensureMenuStage();
    }
  };
  ['selChibi1', 'selChibi2'].forEach((id) => { $(id).onchange = () => { state.player1Chibi = $('selChibi1').value; state.player2Chibi = $('selChibi2').value; saveState(state); ensureMenuStage(); }; });

  document.querySelectorAll('#bossSelectRow [data-boss]').forEach((b) => {
    b.onclick = () => { state.selectedBoss = b.dataset.boss; saveState(state); document.querySelectorAll('#bossSelectRow [data-boss]').forEach((x) => x.classList.toggle('sel-acad', x === b)); };
  });
  $('btnCatAll').onclick = () => { selectedCat = ''; renderFormatAndCatChips(); };
  document.querySelectorAll('#timeChips [data-t]').forEach((b) => {
    b.onclick = () => { selectedTime = Number(b.dataset.t); document.querySelectorAll('#timeChips [data-t]').forEach((x) => x.classList.toggle('sel-acad', x === b)); };
  });
  $('chkTtsMenu').onchange = () => { state.ttsEnabled = $('chkTtsMenu').checked; applyAudioUI(); saveState(state); };

  const toggleAudioPop = () => $('audioPopover').classList.toggle('hidden');
  $('btnAudioPopTop').onclick = toggleAudioPop; $('btnAudioPopGame').onclick = toggleAudioPop; $('btnCloseAudioPop').onclick = () => $('audioPopover').classList.add('hidden');
  const toggleMute = () => { audio.unlock(); state.audio.muted = !state.audio.muted; applyAudioUI(); saveState(state); };
  $('btnMusicTop').onclick = toggleMute; $('btnMusicGame').onclick = toggleMute; $('btnToggleMute').onclick = toggleMute;
  const toggleTts = () => { state.ttsEnabled = !state.ttsEnabled; if (!state.ttsEnabled) audio.stopSpeak(); applyAudioUI(); saveState(state); };
  $('btnTtsTop').onclick = toggleTts; $('btnTtsGame').onclick = toggleTts;
  $('musicVolSlider').oninput = () => { audio.unlock(); state.audio.musicVol = Number($('musicVolSlider').value) / 100; applyAudioUI(); saveState(state); };
  $('sfxVolSlider').oninput = () => { audio.unlock(); state.audio.sfxVol = Number($('sfxVolSlider').value) / 100; applyAudioUI(); saveState(state); };
  document.querySelectorAll('#styleRow [data-style]').forEach((b) => { b.onclick = () => { audio.unlock(); state.musicStyle = b.dataset.style; audio.setStyle(state.musicStyle); applyAudioUI(); saveState(state); audio.play('click'); }; });
  $('btnToggleGfx').onclick = () => { state.graphicsMode = state.graphicsMode === '2d' ? '3d' : '2d'; saveState(state); applyAudioUI(); recreateStages(); };

  $('btnResumeGame').onclick = () => { if (state.savedMatch) startMode(state.savedMatch.modeId, { resumeData: state.savedMatch, cat: state.savedMatch.cat, diff: state.savedMatch.diffKey, format: state.savedMatch.format }); };
  $('btnDiscardGame').onclick = clearSavedMatch;

  $('btnPrevWin').onclick = () => { if (previewStage) previewStage.trigger('victory', 'left'); audio.unlock(); audio.play('correct'); };
  $('btnPrevFail').onclick = () => { if (previewStage) previewStage.trigger('wrong', 'left'); audio.unlock(); audio.play('wrong'); };
  $('colTabs').onclick = (e) => { const b = e.target.closest('[data-coltab]'); if (b) { activeColTab = b.dataset.coltab; renderCollection(); } };

  $('btnCreateRoom').onclick = () => {
    audio.unlock(); audio.play('click');
    onlineSession = { config: { code: generateRoomId(), rounds: Number($('selOnRounds').value) || 10, cat: $('selOnCat').value || '', diff: $('selOnDiff').value || 'progresiva', seed: Math.floor(Math.random() * 0xffffffff), hostName: ($('inpP1').value || state.player1 || 'Cassiel').trim().slice(0, 18), hostChibi: state.player1Chibi || 'nova' }, rivalResult: null };
    $('onlineJoinErr').classList.add('hidden'); renderOnlineLobby();
  };
  $('btnJoinRoom').onclick = () => { try { onlineSession = parseRoomInput($('inpJoinCode').value); $('onlineJoinErr').classList.add('hidden'); renderOnlineLobby(); } catch (err) { $('onlineJoinErr').textContent = `❌ ${err.message}`; $('onlineJoinErr').classList.remove('hidden'); } };
  $('btnCopyRoomLink').onclick = () => { if (onlineSession) copyText(buildInviteUrl(onlineSession.config, onlineSession.rivalResult), $('btnCopyRoomLink'), '✅ ¡Copiado!'); };
  $('btnStartOnline').onclick = () => { if (onlineSession) startMode('online', { onlineConfig: onlineSession.config, rivalResult: onlineSession.rivalResult }); };
  $('btnClearOnline').onclick = () => { onlineSession = null; renderOnlineLobby(); };
  $('btnCopyResultUrl').onclick = () => { if (lastOnlineResultUrl) copyText(lastOnlineResultUrl, $('btnCopyResultUrl'), '✅ ¡Enlace copiado!'); };

  $('btnHandoffReady').onclick = () => { $('handoffOverlay').classList.add('hidden'); renderCurrentStep(); };
  $('btnPlayMelody').onclick = () => { if (match?.cur?.notes) audio.playMelodySeq(match.cur.notes); };
  $('btnApproxSubmit').onclick = () => submitApprox(false);
  document.querySelectorAll('[data-bet]').forEach((b) => { b.onclick = () => { if (match?.def.type === 'auction') { const v = b.getAttribute('data-bet'); match.currentBet = v === 'double' ? 'double' : Number(v); audio.play('click'); renderCurrentStep(); } }; });
  const buzz = (side) => { if (match?.def.type === 'buzzer' && !match.buzzLocked) { match.buzzLocked = true; match.turn = side; audio.play('buzz'); renderCurrentStep(); } };
  $('btnBuzz1').onclick = () => buzz(0); $('btnBuzz2').onclick = () => buzz(1);
  document.querySelectorAll('.taunt-btn').forEach((b) => { b.onclick = () => { audio.unlock(); audio.play('taunt'); $('stageCallout').textContent = b.getAttribute('data-taunt'); }; });

  $('btnExitGame').onclick = () => { if (match && !match.isOnline && match.i < match.questions.length) saveInProgress(); clearTimers(); match = null; $('pauseModal').classList.add('hidden'); $('handoffOverlay').classList.add('hidden'); setTab('play'); };
  $('btnPauseGame').onclick = () => { if (!match) return; match.paused = !match.paused; $('pauseModal').classList.toggle('hidden', !match.paused); };
  $('btnResume').onclick = () => { if (!match) return; match.paused = false; $('pauseModal').classList.add('hidden'); };
  $('btnPauseQuit').onclick = () => $('btnExitGame').click();
  $('btnReplay').onclick = () => { if (!match) return setTab('play'); if (match.isOnline) startMode('online', { onlineConfig: match.onlineConfig, rivalResult: match.rivalResult }); else startMode(match.modeId, { cat: match.cat, diff: match.diffKey, format: match.format }); };
  $('btnResMenu').onclick = () => setTab('play');
  $('btnShare').onclick = () => { if (lastOnlineResultUrl) copyText(lastOnlineResultUrl, $('btnShare'), '✅ ¡Copiado!'); else copyText(`Duelo Cultura v8.2: ${match ? match.scores[0] : 0} pts ${location.href}`, $('btnShare'), '✅ ¡Copiado!'); };

  $('btnFifty').onclick = () => {
    if (!match || match.locked) return; const u = match.usedByPlayer[currentOwner()]; if (u.f) return; u.f = true; updateLifelineButtons();
    shuffle(match.order.map((o, idx) => ({ o, idx })).filter((x) => x.o !== match.cur.ans)).slice(0, 2).forEach((w) => { const btn = $('optsGrid').children[w.idx]; if (btn) { btn.classList.add('dim'); btn.disabled = true; } });
  };
  $('btnPlus').onclick = () => { if (!match) return; const u = match.usedByPlayer[currentOwner()]; if (u.p) return; u.p = true; match.left += 5; updateLifelineButtons(); audio.play('fever'); };
  $('btnSkip').onclick = () => { if (!match || match.locked) return; const u = match.usedByPlayer[currentOwner()]; if (u.s) return; u.s = true; match.locked = true; clearTimers(); updateLifelineButtons(); $('msgBar').textContent = `⏭️ Era: ${match.cur.opts[match.cur.ans]}`; match.i += 1; if (match.def.twoPlayer) match.turn = 1 - match.turn; nextTimeout = setTimeout(() => (match.def.handoff ? promptHandoff() : renderCurrentStep()), 800); };

  $('btnSpinRuleta').onclick = spinRuleta;
  $('simonGrid').onclick = (e) => { const p = e.target.closest('[data-pad]'); if (p && !p.disabled) pressSimon(Number(p.dataset.pad)); };
  $('btnExportJson').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportBackup(state)], { type: 'application/json' })); a.download = `duelo-cultura-v8.2-${todayISO()}.json`; a.click(); $('profileMsg').textContent = '✅ Respaldo exportado.'; };
  $('inpImportJson').onchange = (e) => { const f = e.target.files[0]; if (!f) return; f.text().then((t) => { try { state = importBackup(t); applyFrame(); applyAudioUI(); populatePlayerPickers(); renderRecords(); $('profileMsg').textContent = '✅ Respaldo importado.'; } catch (err) { $('profileMsg').textContent = `❌ ${err.message}`; } }); };

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') { if (e.key === 'Enter' && e.target.id === 'inpApprox') submitApprox(false); return; }
    if (!$('viewGame').classList.contains('hidden') && match) {
      if (!$('handoffOverlay').classList.contains('hidden')) { if (e.key === 'Enter' || e.key === ' ') $('btnHandoffReady').click(); return; }
      if (e.key.toLowerCase() === 'p') return $('btnPauseGame').click();
      if (match.paused) return;
      if (match.def.type === 'buzzer' && !match.buzzLocked) { if (e.key.toLowerCase() === 'a') return buzz(0); if (e.key.toLowerCase() === 'l') return buzz(1); }
      if ((match.def.type === 'ahorcado' || (match.def.type === 'cup' && match.cupStage === 1)) && /^[a-zñ]$/i.test(e.key)) return guessLetter(e.key.toUpperCase());
      if ((match.def.type === 'simon' || (match.def.type === 'cup' && match.cupStage === 2)) && ['1', '2', '3', '4'].includes(e.key)) return pressSimon(Number(e.key) - 1);
      if (['1', '2', '3', '4'].includes(e.key) && !match.locked) { const b = $('optsGrid').children[Number(e.key) - 1]; if (b && !b.disabled) b.click(); return; }
      if (e.key.toLowerCase() === 'f') $('btnFifty').click();
      if (e.key.toLowerCase() === 't') $('btnPlus').click();
      if (e.key.toLowerCase() === 's') $('btnSkip').click();
    }
  });
}

function init() {
  applyFrame();
  applyAudioUI();
  populatePlayerPickers();
  renderModeGrids();
  renderFormatAndCatChips();
  renderResumeBanner();
  wireEvents();
  ensureMenuStage();
  probeRealtimeApi().then((info) => {
    if (info.realtimeAvailable) $('onlineStatusBanner').innerHTML = '✅ <b>Salas en tiempo real activas (KV):</b> crea salas en vivo o usa códigos deterministas.';
  });
  const invited = parseInviteFromSearch(location.search);
  if (invited) { onlineSession = invited; setTab('online'); renderOnlineLobby(); }
}

init();
