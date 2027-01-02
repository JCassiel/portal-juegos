// Chispazo v11.4.0 — Nombres explícitos en Pasa y juega, menús simplificados y animaciones
// (Online 2–8 o Pasa y juega). 26 modos sin duplicados.

import { audio } from './audio.js?v=10.0';
import { CozyStage, getCharacterQuip, renderCharacterSVG } from './characters.js?v=11.4.0';
import { FORMATS, getModePlayConfig, MODE_GROUPS, MODE_MAP, MODES, resolveMode } from './modes.js?v=11.4.0';
import {
  apiGetRoom,
  apiProbeRooms,
  apiRoomAction,
  buildInviteUrl,
  buildLiveRoomUrl,
  clearLiveSession,
  generateRoomId,
  loadLiveSession,
  normalizeLiveCode,
  parseInviteFromSearch,
  parseLiveRoomFromSearch,
  parseRoomInput,
  saveLiveSession,
} from './online.js?v=11.4.0';
import {
  createHostVoice,
  getRivalryBanter,
  renderResultCardCanvas,
  SPECIAL_ROUNDS,
} from './personality.js?v=11.4.0';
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
} from './questions.js?v=11.4.0';
import {
  ACCESSORIES,
  ACHIEVEMENTS,
  ARENAS,
  BOSSES,
  CELEBRATIONS,
  CHIBIS,
  exportBackup,
  FRAMES,
  getInitialTableNames,
  getRankTitle,
  importBackup,
  loadState,
  normalizePlayerNames,
  persistTableNames,
  recordMatchResult,
  recordOnlineHistory,
  recordRecentQuestions,
  saveState,
  todayISO,
  TROPHIES,
  xpForNextLevel,
} from './storage.js?v=11.4.0';

const $ = (id) => document.getElementById(id);

function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

let state = loadState();
let selectedModeId = 'clasico';
let formSheetModeId = 'clasico';
let formSelectedPlayForm = 'solo';
let formSuggestedPlayForm = 'solo';
let pendingOnlineLaunch = null;
let selectedFormat = 'classic';
let selectedCat = '';
let selectedTime = 15;
let activeColTab = 'chibis';
let activeModeGroup = 'Todos';
let activeAchFilter = 'all';
let match = null;
let onlineSession = null;
let lastOnlineResultUrl = '';
let liveRoom = null;
let liveToken = '';
let livePollTimer = null;
let livePollBusy = false;
let liveClockOffset = 0;
let liveModeAvailable = null;
let liveRenderedKey = '';
let liveResultRecordedMatch = 0;
let liveRevealTimer = null;
let liveCountdownTimer = null;
let liveAnswerPending = false;
let liveLastUpdatedAt = 0;
let liveUnchangedPolls = 0;
let lastResultCardData = null;
const hostVoice = createHostVoice();
let lastLocalStarter = 1;
let tickTimer = null;
let nextTimeout = null;
let pendingNextFn = null;
let simonTimers = [];
let toastTimer = null;
let wakeLock = null;
let lastFocusEl = null;
let lastTimerSec = -1;
let resizeFitTimer = null;

let menuStage = null;
let previewStage = null;
let playStage = null;
let resStage = null;

// 6 tarjetas equilibradas en inicio (2×3 móvil, 3×2 escritorio, cero huérfanas)
const FEATURED_MODES = ['clasico', 'relampago', 'escalera', 'maraton_cat', 'jefe', 'diario'];
const SCHOOL_GRADES = ['Primaria', 'Secundaria', 'Prepa', 'Universidad', 'Posgrado'];
const LADDER_STEPS = [1, 1.5, 2, 2.5, 3, 4, 5];
const TAUNTS = ['¡Buen ritmo!', '¡Qué buena pregunta!', '¡El tiempo suma bono!', '¡A encender chispas!'];
const RU_MODS = [
  { label: 'Bono ×2', mult: 2, bonusTime: 0, shield: false },
  { label: 'Escudo activo', mult: 1, bonusTime: 0, shield: true },
  { label: '+5s extra', mult: 1, bonusTime: 5, shield: false },
  { label: 'Difícil ×2.5', mult: 2.5, bonusTime: 0, shield: false },
];

function announceSR(msg) {
  const el = $('srStatus');
  if (!el) return;
  el.textContent = '';
  requestAnimationFrame(() => { el.textContent = msg; });
}

function updateTimerUI(left, maxTime) {
  const safeMax = Math.max(1, Number(maxTime) || 1);
  const safeLeft = Math.max(0, Number(left) || 0);
  const pct = Math.max(0, Math.min(100, (safeLeft / safeMax) * 100));
  const warn = pct < 30;
  const sec = Math.ceil(safeLeft);
  const fill = $('stageTimerFill');
  if (fill) {
    fill.style.width = `${pct}%`;
    fill.classList.toggle('warn', warn);
  }
  const readout = $('timerReadout');
  if (readout) {
    readout.textContent = `${sec}s`;
    readout.classList.toggle('warn', warn);
  }
  const strip = $('timerStrip');
  if (strip) {
    strip.setAttribute('aria-valuenow', String(Math.round(pct)));
    strip.classList.toggle('is-urgent', warn && sec > 0 && !match?.locked);
  }
  if (match && !match.def.twoPlayer && !match.def.vsCpu && !match.def.lives && sec !== lastTimerSec) {
    lastTimerSec = sec;
    const hm = $('hudMeta1');
    if (hm) hm.textContent = `⏱️ ${sec}s`;
  }
}

function fitQuestionLayout() {
  if (!document.body.classList.contains('in-game')) return;
  const view = $('viewGame');
  const card = $('heroQCard');
  if (!view || !card || view.classList.contains('hidden')) return;
  view.classList.remove('density-compact', 'density-tight', 'density-ultra', 'density-list');
  const overflows = () => card.scrollHeight > card.clientHeight + 1 || document.documentElement.scrollHeight > window.innerHeight + 1;
  if (!overflows()) return;
  view.classList.add('density-compact');
  if (!overflows()) return;
  view.classList.add('density-tight');
  if (!overflows()) return;
  view.classList.add('density-ultra');
  if (overflows()) view.classList.add('density-list');
}

function showToast(msg) {
  const el = $('errorToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
}

function showScorePopup(text, kind = 'ok') {
  const layer = $('scorePopupLayer');
  if (!layer) return;
  const el = document.createElement('div');
  el.className = `score-popup ${kind}`;
  el.textContent = text;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function screenShake() {
  if (prefersReducedMotion()) return;
  document.body.classList.remove('screen-shake');
  void document.body.offsetWidth;
  document.body.classList.add('screen-shake');
  setTimeout(() => document.body.classList.remove('screen-shake'), 360);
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
  pendingNextFn = null;
  $('btnNextQuick')?.classList.add('hidden');
  simonTimers.forEach((t) => clearTimeout(t));
  simonTimers = [];
}

function scheduleNext(fn, delayMs = 2200, showButton = true) {
  if (nextTimeout) clearTimeout(nextTimeout);
  pendingNextFn = fn;
  if (showButton) $('btnNextQuick')?.classList.remove('hidden');
  nextTimeout = setTimeout(() => {
    const run = pendingNextFn;
    pendingNextFn = null;
    nextTimeout = null;
    $('btnNextQuick')?.classList.add('hidden');
    if (run) run();
  }, delayMs);
}

function arenaById(id) { return ARENAS.find((a) => a.id === id) || ARENAS[0]; }
function chibiById(id) { return CHIBIS.find((c) => c.id === id) || CHIBIS[0]; }
function bossById(id) { return BOSSES.find((b) => b.id === id) || BOSSES[0]; }
function catArena(catName) {
  if (catName === 'México') return 'mercado';
  if (catName === 'Gastronomía y Cultura Pop') return 'sobremesa';
  const c = CATEGORIES.find((x) => x.id === catName);
  return c ? c.arena : state.equipped.arena;
}
function resolveMatchArena(def, fallbackCatArena = null) {
  if (def.bossHp) return 'fortaleza';
  if (def.raceGoal) return 'estadio';
  if (state.equipped.arena && state.equipped.arena !== 'coliseo') return state.equipped.arena;
  return fallbackCatArena || def.arena || state.equipped.arena || 'coliseo';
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

function drawStar(ctx, r) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawHeart(ctx, s) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(s * 0.55, -s * 0.25, s * 0.9, s * 0.35, 0, s);
  ctx.bezierCurveTo(-s * 0.9, s * 0.35, -s * 0.55, -s * 0.25, 0, s * 0.35);
  ctx.fill();
}

function launchConfetti(styleOverride = null) {
  if (prefersReducedMotion()) return;
  const canvas = $('confettiCanvas'); if (!canvas) return;
  const ctx = canvas.getContext('2d'); if (!ctx) return;
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const style = styleOverride || state.equipped.celebration || 'confeti';
  const paletteMap = {
    confeti: ['#D86840', '#E3A336', '#4A8571', '#F4A261', '#C74B4B', '#8AB17D'],
    chispas: ['#F7C948', '#E3A336', '#D86840', '#FFF0B8', '#FF9F43'],
    flores: ['#F29124', '#F7B23B', '#E86A24', '#FFD966', '#4A8571'],
    estrellas: ['#F7C948', '#FFF3B0', '#E3A336', '#7D6FA3', '#46B3AD'],
    corazones: ['#E86F51', '#E88DA1', '#F29F7D', '#D86840', '#F4C05E'],
  };
  const colors = paletteMap[style] || paletteMap.confeti;
  const count = style === 'chispas' ? 85 : 75;
  const parts = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width, y: -20 - Math.random() * 160,
    vx: (Math.random() - 0.5) * 4.2, vy: 2.3 + Math.random() * 4.3,
    s: 6 + Math.random() * 7, c: colors[Math.floor(Math.random() * colors.length)],
    r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.2,
  }));
  let frames = 0;
  const step = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts.forEach((p) => {
      p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      if (style === 'estrellas') drawStar(ctx, p.s * 0.9);
      else if (style === 'corazones') drawHeart(ctx, p.s * 1.1);
      else if (style === 'chispas') { ctx.rotate(Math.PI / 4); ctx.fillRect(-p.s * 0.45, -p.s * 0.45, p.s * 0.9, p.s * 0.9); }
      else if (style === 'flores') { ctx.beginPath(); ctx.ellipse(0, 0, p.s * 0.8, p.s * 0.42, 0, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
      ctx.restore();
    });
    if (++frames < 120) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  requestAnimationFrame(step);
}

// --- ESCENARIOS COZY ---
function syncMenuStage(triggerEnter = false) {
  const wrap = $('menuStageWrap');
  if (!wrap) return;
  if (!menuStage) menuStage = new CozyStage(wrap);
  const def = MODE_MAP[selectedModeId] || MODES[0];
  const isDual = Boolean(def.twoPlayer || def.vsCpu || def.bossHp || def.raceGoal);
  const oppId = def.bossHp ? (state.selectedBoss || 'dragon') : def.vsCpu ? 'rex' : state.player2Chibi || 'kaito';
  menuStage.setArena(resolveMatchArena(def));
  menuStage.setCharacters(state.player1Chibi || 'nova', oppId, isDual, state.equipped.accessory || 'none', 'none');
  if (triggerEnter) menuStage.trigger('enter', 'both');
  syncHeroPlayerPill();
}

function syncPreviewStage(triggerAnim = null) {
  const wrap = $('previewStageWrap');
  if (!wrap) return;
  if (!previewStage) {
    const tag = $('previewCharName');
    const mount = document.createElement('div');
    mount.style.width = '100%';
    mount.style.height = '100%';
    wrap.insertBefore(mount, tag || null);
    previewStage = new CozyStage(mount);
  }
  const ch = chibiById(state.equipped.chibi);
  if ($('previewCharName')) $('previewCharName').textContent = ch.name;
  previewStage.setArena(state.equipped.arena);
  previewStage.setCharacters(ch.id, 'kaito', false, state.equipped.accessory || 'none', 'none');
  if (triggerAnim) previewStage.trigger(triggerAnim, 'left');
}

function ensurePlayStage() {
  const mount = $('playStageMount');
  if (!mount) return null;
  if (!playStage) playStage = new CozyStage(mount);
  return playStage;
}

function syncHeroPlayerPill() {
  const p1 = chibiById(state.player1Chibi || state.equipped.chibi);
  const def = MODE_MAP[selectedModeId] || MODES[0];
  const av = $('heroCharAvatar');
  if (av) av.innerHTML = renderCharacterSVG(p1.id, { accessory: state.equipped.accessory || 'none' });
  if ($('heroCharLabel')) {
    $('heroCharLabel').textContent = def.table ? 'Mesa de amigos' : def.twoPlayer
      ? `${state.player1 || 'Jugador 1'} vs ${state.player2 || 'Jugador 2'}`
      : `${state.player1 || 'Jugador 1'} · ${p1.name}`;
  }
  if ($('heroCharSub')) {
    $('heroCharSub').textContent = `Nivel ${state.level} · ${getRankTitle(state.level)}`;
  }
  if ($('heroXpFill')) {
    const pct = Math.min(100, Math.round((state.xp / Math.max(1, xpForNextLevel(state.level))) * 100));
    $('heroXpFill').style.width = `${pct}%`;
  }
  if ($('homeStarsPill')) $('homeStarsPill').textContent = `⭐ ${state.stars}`;
  if ($('starsBadge')) $('starsBadge').textContent = `⭐ ${state.stars}`;
  syncMissionIndicators();
}

function syncMissionIndicators() {
  const items = state.missions?.items || [];
  const claimable = items.filter((m) => m.progress >= m.target && !m.claimed).length;
  const doneCount = items.filter((m) => m.progress >= m.target).length;
  const dot = $('menuMissionDot');
  if (dot) dot.classList.toggle('hidden', claimable === 0);
  const pill = $('homeMissionBtn');
  if (pill) {
    if (claimable > 0) {
      pill.textContent = `🎁 ${claimable} ${claimable === 1 ? 'misión lista' : 'misiones listas'}`;
      pill.classList.remove('hidden');
    } else if (items.length) {
      pill.textContent = `🎯 Misiones ${doneCount}/${items.length}`;
      pill.classList.remove('hidden');
    } else {
      pill.classList.add('hidden');
    }
  }
}

const tableRounds = 3;
function configureTable(names = []) {
  const fields = $('tableNames');
  if (!fields) return;
  const size = Number($('tableSize')?.value) || names.length || 2;
  const defaults = getInitialTableNames(state, size);
  for (let i = 0; i < 8; i++) {
    const input = fields.children[i] || document.createElement('input');
    input.className = 'input';
    input.maxLength = 18;
    input.placeholder = 'Jugador ' + (i + 1);
    input.setAttribute('aria-label', input.placeholder);
    if (!input.parentNode) {
      input.value = defaults[i] || '';
      fields.append(input);
    }
    if (names[i]) input.value = names[i];
    input.hidden = i >= size;
  }
}

function getEffectiveHomePlayForm(mode) {
  const cfg = getModePlayConfig(mode);
  const pref = state.preferredPlayForm || 'solo';
  if (cfg[pref]?.enabled) return pref;
  if (cfg.solo.enabled) return 'solo';
  if (cfg.coop.enabled) return 'coop';
  return 'competitive';
}

function syncHomePlayFormBar() {
  const def = MODE_MAP[selectedModeId] || MODES[0];
  const cfg = getModePlayConfig(def);
  const activeForm = getEffectiveHomePlayForm(def);
  document.querySelectorAll('#homePlayFormBar [data-homeform]').forEach((btn) => {
    const f = btn.dataset.homeform;
    const enabled = Boolean(cfg[f]?.enabled);
    btn.disabled = !enabled;
    btn.classList.toggle('active', enabled && f === activeForm);
    btn.title = enabled ? '' : (cfg[f]?.reason || 'No disponible en este modo');
  });
  const ctaLabel = $('btnStartGameLabel');
  if (ctaLabel) {
    if (activeForm === 'solo') {
      ctaLabel.textContent = `Jugar ${def.name} · Solo`;
    } else if (activeForm === 'coop') {
      ctaLabel.textContent = `${def.name} · Cooperativo`;
    } else {
      ctaLabel.textContent = `${def.name} · Con más gente`;
    }
  }
}

function pulseStartCta() {
  const btn = $('btnStartGame');
  if (!btn || prefersReducedMotion()) return;
  btn.classList.remove('nudge');
  void btn.offsetWidth;
  btn.classList.add('nudge');
}

function renderFormPlayerNames(seats, fixed2p = false, keepCurrent = true) {
  const box = $('formPlayerNames');
  const errEl = $('formNamesErr');
  const sizeRow = $('formTableSizeRow');
  const hintEl = $('formNamesHint');
  if (sizeRow) sizeRow.classList.toggle('hidden', fixed2p);
  if (hintEl) {
    hintEl.textContent = fixed2p
      ? 'Escribe y confirma los 2 nombres antes de empezar'
      : `Escribe y confirma el nombre de cada jugador (${seats})`;
  }
  if (errEl) {
    errEl.classList.add('hidden');
    errEl.textContent = '';
  }
  if (!box) return;
  const existing = keepCurrent ? Array.from(box.querySelectorAll('input')).map((inp) => inp.value) : [];
  const saved = getInitialTableNames(state, seats);
  box.innerHTML = '';
  for (let i = 0; i < seats; i++) {
    const wrap = document.createElement('label');
    wrap.className = 'form-player-field';
    const sp = document.createElement('span');
    sp.textContent = `Jugador ${i + 1}`;
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'input';
    inp.maxLength = 18;
    inp.autocomplete = 'off';
    inp.placeholder = i === 0 ? 'Ej. Ana' : i === 1 ? 'Ej. Beto' : `Nombre jugador ${i + 1}`;
    inp.setAttribute('aria-label', `Nombre del Jugador ${i + 1}`);
    inp.value = existing[i] !== undefined ? existing[i] : (saved[i] || '');
    inp.addEventListener('input', () => {
      inp.classList.remove('input-invalid');
      if (errEl && !errEl.classList.contains('hidden')) {
        errEl.classList.add('hidden');
        errEl.textContent = '';
      }
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const inputs = Array.from(box.querySelectorAll('input'));
        if (i < inputs.length - 1) inputs[i + 1].focus();
        else $('btnFormStartLocal')?.click();
      }
    });
    wrap.append(sp, inp);
    box.appendChild(wrap);
  }
}

function updateStartSummary() {
  const def = MODE_MAP[selectedModeId] || MODES[0];
  const rounds = $('selRounds')?.value || def.questions || 10;
  const catText = def.mastery ? (selectedCat || 'Categoría aleatoria') : (selectedCat || 'Todas las categorías');
  const fmt = FORMATS.find((f) => f.id === selectedFormat);
  const fmtPart = selectedFormat !== 'classic' && (def.type === 'trivia' || def.type === 'ruleta' || def.type === 'auction')
    ? ` · ${fmt ? fmt.label.replace(/^[^\s]+\s/, '') : selectedFormat}`
    : '';
  const summary = def.type === 'ahorcado'
    ? `${def.name} · ${def.rounds || 4} palabras`
    : def.type === 'simon'
      ? `${def.name} · Secuencias musicales`
      : def.blitz
        ? `${def.name} · 60 segundos · ${catText}`
        : def.ladder
          ? `${def.name} · ${def.questions} rondas · Hasta ×5`
          : `${def.name} · ${rounds} rondas${fmtPart} · ${catText}`;
  if ($('startSummary')) $('startSummary').textContent = summary;
  if ($('bossOptsBox')) $('bossOptsBox').classList.toggle('hidden', !def.bossHp);
  syncHomePlayFormBar();
}

// --- BOTTOM SHEETS ---
function openSheet(id) {
  ['charSheet', 'modesSheet', 'onlineSheet', 'menuSheet', 'playFormSheet'].forEach((sid) => {
    const el = $(sid);
    if (el && sid !== id) el.classList.add('hidden');
  });
  const target = $(id);
  if (!target) return;
  lastFocusEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  target.classList.remove('hidden');
  document.body.classList.add('sheet-open');
  const body = target.querySelector('.sheet-body');
  if (body) body.scrollTop = 0;
  if (id === 'charSheet') { renderCollection(); syncPreviewStage('enter'); }
  if (id === 'modesSheet') { renderModeGroups(); renderAllModes(); }
  if (id === 'onlineSheet') {
    if (!pendingOnlineLaunch && $('selOnRounds') && $('selRounds')) {
      const rVal = $('selRounds').value;
      if (Array.from($('selOnRounds').options).some((o) => o.value === rVal)) $('selOnRounds').value = rVal;
    }
    syncOnlineIdentityUI(); renderOnlineModeBanner(); renderOnlineHistory(); renderOnlineLobby();
    if (liveModeAvailable === null && !liveRoom) probeLiveRoomsLazy();
  }
  if (id === 'menuSheet') { renderSettingsCosmetics(); renderRecords(); }
  if (id === 'playFormSheet') { renderPlayFormSheet(); }
  const focusTarget = target.querySelector('button, input, select, [tabindex]:not([tabindex="-1"])');
  if (focusTarget) requestAnimationFrame(() => focusTarget.focus({ preventScroll: true }));
}

function closeSheet(id) {
  const target = id ? $(id) : null;
  if (target) target.classList.add('hidden');
  else ['charSheet', 'modesSheet', 'onlineSheet', 'menuSheet', 'playFormSheet'].forEach((sid) => $(sid)?.classList.add('hidden'));
  const anyOpen = ['charSheet', 'modesSheet', 'onlineSheet', 'menuSheet', 'playFormSheet'].some((sid) => $(sid) && !$(sid).classList.contains('hidden'));
  if (!anyOpen) {
    document.body.classList.remove('sheet-open');
    if (lastFocusEl && document.contains(lastFocusEl)) {
      lastFocusEl.focus({ preventScroll: true });
    }
    lastFocusEl = null;
  }
}

// --- VISTAS PRINCIPALES ---
function showHomeView() {
  document.body.classList.remove('in-game');
  $('viewPlay').classList.remove('hidden');
  $('viewGame').classList.add('hidden');
  $('viewGame').classList.remove('online-live-game');
  $('resultsScreen').classList.add('hidden');
  $('onlineRevealOverlay')?.classList.add('hidden');
  $('resOnlineWait')?.classList.add('hidden');
  $('resCoopSummary')?.classList.add('hidden');
  if ($('btnReplay')) $('btnReplay').classList.remove('hidden');
  relWakeLock();
  audio.stopSpeak();
  audio.setTheme('menu');
  renderResumeBanner();
  renderFeaturedModes();
  syncMenuStage(true);
  updateStartSummary();
}

function showGameScreen() {
  closeSheet();
  document.body.classList.add('in-game');
  $('viewPlay').classList.add('hidden');
  $('resultsScreen').classList.add('hidden');
  $('onlineRevealOverlay')?.classList.add('hidden');
  $('viewGame').classList.remove('hidden');
}

function showResultsScreen() {
  closeSheet();
  document.body.classList.remove('in-game');
  $('viewPlay').classList.add('hidden');
  $('viewGame').classList.add('hidden');
  $('onlineRevealOverlay')?.classList.add('hidden');
  $('resultsScreen').classList.remove('hidden');
}

// --- RENDER MENÚ Y AJUSTES ---
function applyFrame() {
  const frame = state.equipped.frame || 'neon';
  document.body.dataset.frame = frame;
  const isDark = frame === 'fogata';
  if (!isDark) state.lastLightFrame = frame;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', isDark ? '#1F1814' : '#D86840');
  const toggle = $('btnThemeToggle');
  if (toggle) {
    toggle.textContent = isDark ? '☀️' : '🌙';
    toggle.title = isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro (Fogata)';
    toggle.setAttribute('aria-label', toggle.title);
  }
}

function applyAudioUI() {
  audio.configure({
    muted: Boolean(state.audio.muted),
    musicVol: Number(state.audio.musicVol ?? 0.25),
    sfxVol: Number(state.audio.sfxVol ?? 0.55),
    style: state.musicStyle || 'funk',
  });
  const mOn = !state.audio.muted;
  if ($('btnMusicTop')) { $('btnMusicTop').textContent = mOn ? '🔊' : '🔇'; $('btnMusicTop').classList.toggle('on', mOn); }
  if ($('btnMusicGame')) { $('btnMusicGame').textContent = mOn ? '🔊' : '🔇'; $('btnMusicGame').classList.toggle('on', mOn); }
  if ($('btnToggleMute')) $('btnToggleMute').textContent = mOn ? 'ON' : 'OFF';
  if ($('btnTtsGame')) $('btnTtsGame').classList.toggle('on', state.ttsEnabled);
  if ($('chkTtsMenu')) $('chkTtsMenu').checked = Boolean(state.ttsEnabled);
  if ($('chkHapticsMenu')) $('chkHapticsMenu').checked = state.hapticsEnabled !== false;
  if ($('musicVolSlider')) $('musicVolSlider').value = String(Math.round((state.audio.musicVol ?? 0.25) * 100));
  if ($('sfxVolSlider')) $('sfxVolSlider').value = String(Math.round((state.audio.sfxVol ?? 0.55) * 100));
  if ($('musicVolLabel')) $('musicVolLabel').textContent = `${$('musicVolSlider').value}%`;
  if ($('sfxVolLabel')) $('sfxVolLabel').textContent = `${$('sfxVolSlider').value}%`;
  document.querySelectorAll('#styleRow [data-style]').forEach((b) => {
    b.classList.toggle('active', b.dataset.style === state.musicStyle);
  });
}

function populatePlayerPickers() {
  if ($('inpP1')) $('inpP1').value = state.player1 || 'Cassiel';
  if ($('inpP2')) $('inpP2').value = state.player2 || 'Luisa';
  const unlocked = CHIBIS.filter((c) => state.unlocked.chibis.includes(c.id));
  ['selChibi1', 'selChibi2'].forEach((id, i) => {
    const sel = $(id); if (!sel) return;
    sel.innerHTML = '';
    unlocked.forEach((c) => {
      const o = document.createElement('option'); o.value = c.id; o.textContent = c.name; sel.appendChild(o);
    });
    sel.value = i === 0 ? state.player1Chibi || 'nova' : state.player2Chibi || 'kaito';
  });
  const onChibi = $('selOnlineChibi');
  if (onChibi) {
    onChibi.innerHTML = '';
    CHIBIS.forEach((c) => {
      const o = document.createElement('option'); o.value = c.id; o.textContent = c.name; onChibi.appendChild(o);
    });
    onChibi.value = state.player1Chibi || state.equipped.chibi || 'nova';
  }
  if ($('inpOnlineName') && !$('inpOnlineName').value) {
    $('inpOnlineName').value = state.player1 || 'Cassiel';
  }
  const onCat = $('selOnCat');
  if (onCat) {
    onCat.innerHTML = '<option value="">🎲 Todas las categorías</option>';
    CATEGORIES.forEach((c) => {
      const o = document.createElement('option'); o.value = c.id; o.textContent = c.label; onCat.appendChild(o);
    });
  }
}

function dailyBadgeText() {
  const doneToday = state.daily.history.includes(todayISO());
  if (doneToday) return '✅ Hoy listo';
  if (state.daily.streak > 0) return `🔥 ${state.daily.streak}d`;
  return '¡Hoy!';
}

function renderModeCardEl(m, onClick) {
  const el = document.createElement('button');
  el.type = 'button';
  const isSel = selectedModeId === m.id;
  el.className = `mode-card${isSel ? ' active' : ''}`;
  el.dataset.modeId = m.id;
  el.setAttribute('aria-label', `${m.name}: ${m.desc}`);
  let badge = isSel ? '<span class="mode-check">✓</span>' : '';
  if (m.daily && !isSel) badge = `<span class="mode-pill-tag">${dailyBadgeText()}</span>`;
  el.innerHTML = `<div class="mode-card-top"><h4><span class="mode-icon-badge" aria-hidden="true">${m.icon}</span><span>${escHtml(m.name)}</span></h4>${badge}</div><p>${escHtml(m.desc)}</p>`;
  el.onclick = onClick;
  return el;
}

function renderFeaturedModes() {
  const grid = $('featuredModesGrid');
  if (!grid) return;
  grid.innerHTML = '';
  FEATURED_MODES.forEach((mid) => {
    const m = MODE_MAP[mid];
    if (!m) return;
    grid.appendChild(renderModeCardEl(m, () => {
      audio.unlock(); audio.play('click'); audio.haptic(10, state.hapticsEnabled);
      selectedModeId = m.id;
      renderFeaturedModes();
      syncMenuStage(false);
      updateStartSummary();
      menuStage?.trigger('select', 'left');
      pulseStartCta();
    }));
  });
}

function renderModeGroups() {
  const box = $('modeGroupChips');
  if (!box) return;
  box.innerHTML = '';
  MODE_GROUPS.forEach((g) => {
    const label = g === 'Versus' ? 'Reto / Casa' : g;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `chip${activeModeGroup === g ? ' active' : ''}`;
    b.textContent = label;
    b.onclick = () => { activeModeGroup = g; renderModeGroups(); renderAllModes(); };
    box.appendChild(b);
  });
}

function renderAllModes() {
  const grid = $('allModesGrid');
  if (!grid) return;
  grid.innerHTML = '';
  if ($('modeCountLabel')) $('modeCountLabel').textContent = String(MODES.length);
  const list = activeModeGroup === 'Todos' ? MODES : MODES.filter((m) => m.group === activeModeGroup);
  list.forEach((m) => {
    grid.appendChild(renderModeCardEl(m, () => {
      audio.unlock(); audio.play('click'); audio.haptic(10, state.hapticsEnabled);
      selectedModeId = m.id;
      renderFeaturedModes();
      syncMenuStage(false);
      updateStartSummary();
      const form = getEffectiveHomePlayForm(m);
      closeSheet('modesSheet');
      if (form === 'solo') startMode(m.id, { playForm: 'solo' });
      else openPlayFormSheet(m.id);
    }));
  });
}

function openPlayFormSheet(modeId) {
  const mode = resolveMode(modeId);
  formSheetModeId = mode.id;
  const cfg = getModePlayConfig(mode);
  const pref = state.preferredPlayForm || 'solo';
  if (cfg[pref]?.enabled) formSelectedPlayForm = pref;
  else if (cfg.solo.enabled) formSelectedPlayForm = 'solo';
  else if (cfg.coop.enabled) formSelectedPlayForm = 'coop';
  else formSelectedPlayForm = 'competitive';
  formSuggestedPlayForm = formSelectedPlayForm;
  $('formTableSetup')?.classList.add('hidden');
  openSheet('playFormSheet');
}

function renderPlayFormSheet() {
  const mode = resolveMode(formSheetModeId);
  const cfg = getModePlayConfig(mode);
  if ($('playFormTitle')) $('playFormTitle').textContent = `${mode.icon} ${mode.name}`;
  if ($('playFormDesc')) $('playFormDesc').textContent = mode.desc;

  const baseDesc = {
    solo: 'A tu ritmo contra el reloj y tu récord.',
    coop: 'Equipo contra la meta; ganan o pierden juntos.',
    competitive: 'Competitivo 2 a 8 · podio y revancha.',
  };

  document.querySelectorAll('#playFormList [data-playform]').forEach((btn) => {
    const f = btn.dataset.playform;
    const fc = cfg[f];
    btn.disabled = !fc.enabled;
    btn.classList.toggle('selected', f === formSelectedPlayForm && fc.enabled);
    const reasonEl = btn.querySelector(`[data-reason="${f}"]`);
    if (reasonEl) reasonEl.textContent = fc.enabled ? baseDesc[f] : (fc.reason || 'No disponible para este modo.');
    const suggEl = btn.querySelector(`[data-sugg="${f}"]`);
    if (suggEl) suggEl.classList.toggle('hidden', !(fc.enabled && f === formSuggestedPlayForm));
  });

  const goalBox = $('playFormGoalBox');
  if (goalBox) {
    if (formSelectedPlayForm === 'coop' && cfg.coop.enabled) {
      goalBox.textContent = `🎯 Meta del equipo: ${cfg.coop.goalLabel}`;
      goalBox.classList.remove('hidden');
    } else {
      goalBox.classList.add('hidden');
    }
  }

  const soloBtn = $('btnFormGoSolo');
  const multiRow = $('playFormMultiRow');
  const onBtn = $('btnFormGoOnline');
  const locBtn = $('btnFormGoLocal');
  const curCfg = cfg[formSelectedPlayForm];
  if (formSelectedPlayForm === 'solo') {
    soloBtn?.classList.remove('hidden');
    multiRow?.classList.add('hidden');
    $('formTableSetup')?.classList.add('hidden');
  } else {
    soloBtn?.classList.add('hidden');
    multiRow?.classList.remove('hidden');
    if (onBtn) {
      onBtn.disabled = !curCfg.supportsOnline;
      onBtn.textContent = curCfg.supportsOnline ? '🌐 Online (2–8)' : 'Online no aplica';
    }
    if (locBtn) {
      locBtn.disabled = !curCfg.supportsLocal;
      locBtn.textContent = curCfg.localFixed2p ? '📱 En este cel (2P)' : '📱 Pasa y juega';
    }
  }
}

function renderOnlineModeBanner() {
  const b = $('onlineModeBanner');
  if (!b) return;
  const p = pendingOnlineLaunch;
  if (!p) {
    b.classList.add('hidden');
    return;
  }
  const m = resolveMode(p.modeId);
  const fLabel = p.playForm === 'coop' ? '🧡 Cooperativo' : '🏆 Competitivo';
  const gText = p.playForm === 'coop' && p.coopGoalLabel ? ` · Meta: ${p.coopGoalLabel}` : '';
  b.textContent = `${m.icon} ${m.name} · ${fLabel}${gText}`;
  b.classList.remove('hidden');
}

function renderCoopSummary(el, team, players = []) {
  if (!el || !team) return;
  el.classList.remove('hidden');
  el.classList.toggle('won', Boolean(team.won));
  const unit = team.goalType === 'hits' ? 'aciertos' : 'pts';
  const title = team.won ? '🎉 ¡Meta lograda en equipo!' : '🧡 ¡Gran esfuerzo en equipo!';
  const contribs = players.length
    ? `<div class="coop-contrib-list">${players.map((p) => `<div class="coop-contrib-chip"><span>${escHtml(p.name)}</span><b>${team.goalType === 'hits' ? `${p.correct || 0} ✅` : `${p.score || 0} pts`}</b></div>`).join('')}</div>`
    : '';
  el.innerHTML = `
    <strong>${title}</strong>
    <div class="coop-meta-line">${team.current} / ${team.goal} ${unit} · 🔥 Racha equipo: ${team.streak || 0} (máx ${team.maxStreak || 0})</div>
    <div class="coop-bar"><i style="width:${team.progressPct || 0}%"></i></div>
    ${contribs}
  `;
}

function renderFormatAndCatChips() {
  const fc = $('formatChips');
  if (fc) {
    fc.innerHTML = '';
    FORMATS.forEach((f) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `chip${selectedFormat === f.id ? ' active' : ''}`;
      b.textContent = f.label;
      b.onclick = () => { audio.unlock(); audio.play('click'); selectedFormat = f.id; renderFormatAndCatChips(); updateStartSummary(); };
      fc.appendChild(b);
    });
  }
  const cc = $('catChips');
  if (cc) {
    cc.innerHTML = '';
    CATEGORIES.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `chip${selectedCat === c.id ? ' active' : ''}`;
      b.textContent = c.label;
      b.onclick = () => { audio.unlock(); audio.play('click'); selectedCat = selectedCat === c.id ? '' : c.id; renderFormatAndCatChips(); updateStartSummary(); };
      cc.appendChild(b);
    });
  }
  const total = QUESTIONS.length + V6_VF.length + V6_EMOJIS.length + V6_APPROX.length + V6_MELODY.length + BASTA_ITEMS.length;
  if ($('bankTotalLabel')) {
    $('bankTotalLabel').textContent = `${total.toLocaleString('es-MX')} reactivos verificados en ${CATEGORIES.length} categorías`;
  }
}

function renderSettingsCosmetics() {
  const fg = $('framesGrid');
  if (fg) {
    fg.innerHTML = '';
    FRAMES.forEach((f) => {
      const owned = state.unlocked.frames.includes(f.id);
      const eq = state.equipped.frame === f.id;
      const canBuy = !owned && !f.milestone && state.stars >= f.cost;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `chip${eq ? ' active' : owned ? '' : canBuy ? ' can-buy' : ' locked'}`;
      b.textContent = eq
        ? `✓ ${f.name}`
        : owned
          ? f.name
          : f.milestone
            ? `🔒 ${f.name}`
            : canBuy
              ? `✨ ${f.name} · ${f.cost}⭐`
              : `🔒 ${f.name} · ${f.cost}⭐`;
      b.onclick = () => {
        if (owned) state.equipped.frame = f.id;
        else if (f.milestone) return showToast(f.milestone);
        else if (state.stars >= f.cost) { state.stars -= f.cost; state.unlocked.frames.push(f.id); state.equipped.frame = f.id; audio.play('unlock'); audio.haptic([15, 25, 15], state.hapticsEnabled); showToast(`✨ Tema ${f.name} desbloqueado`); }
        else return showToast(`Necesitas ${f.cost} estrellas.`);
        saveState(state); applyFrame(); renderSettingsCosmetics(); syncHeroPlayerPill();
      };
      fg.appendChild(b);
    });
  }
  const ag = $('arenasGrid');
  if (ag) {
    ag.innerHTML = '';
    ARENAS.forEach((a) => {
      const owned = state.unlocked.arenas.includes(a.id);
      const eq = state.equipped.arena === a.id;
      const canBuy = !owned && state.stars >= a.cost;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `chip${eq ? ' active' : owned ? '' : canBuy ? ' can-buy' : ' locked'}`;
      b.textContent = eq
        ? `✓ ${a.name}`
        : owned
          ? a.name
          : canBuy
            ? `✨ ${a.name} · ${a.cost}⭐`
            : `🔒 ${a.name} · ${a.cost}⭐`;
      b.onclick = () => {
        if (owned) state.equipped.arena = a.id;
        else if (state.stars >= a.cost) { state.stars -= a.cost; state.unlocked.arenas.push(a.id); state.equipped.arena = a.id; audio.play('unlock'); audio.haptic([15, 25, 15], state.hapticsEnabled); showToast(`🌄 Escenario ${a.name} desbloqueado`); }
        else return showToast(`Necesitas ${a.cost} estrellas.`);
        saveState(state); renderSettingsCosmetics(); syncMenuStage(false); syncHeroPlayerPill();
      };
      ag.appendChild(b);
    });
  }
}

function renderResumeBanner() {
  const b = $('resumeBanner');
  if (!b) return;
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
    format: match.format, ladderBag: match.ladderBag || 0, ladderStep: match.ladderStep || 0,
    questions: match.questions.slice(0, 30),
    roundTime: match.roundTime, names: match.names, pStats: match.pStats, usedByPlayer: match.usedByPlayer,
  };
  saveState(state);
}
function clearSavedMatch() { state.savedMatch = null; saveState(state); renderResumeBanner(); }

// --- CONSTRUCCIÓN DE PREGUNTAS CON PREVENCIÓN DE REPETICIONES ---
function pickFreshSpecial(arr, prefix, count, rng, isSeeded) {
  const recentSet = !isSeeded ? new Set(state.recentQuestionIds || []) : new Set();
  const tagged = arr.map((item, idx) => ({ item, id: `${prefix}_${idx}` }));
  const fresh = shuffle(tagged.filter(x => !recentSet.has(x.id)), rng);
  const byId = new Map(tagged.map(x => [x.id, x]));
  for (const id of recentSet) {
    if (fresh.length >= count) break;
    if (byId.has(id)) fresh.push(byId.get(id));
  }
  return fresh.slice(0, count);
}

function buildQuestionsForFormat(format, count, cat, bounds, rng, isOnline, isDaily) {
  const isSeeded = Boolean(isOnline || isDaily);
  if (format === 'vf') {
    return pickFreshSpecial(V6_VF, 'vf', count, rng, isSeeded).map(({ item, id }) => ({
      id, cat: item.cat, diff: Math.min(3, item.lv || 1), q: item.q,
      opts: ['✅ Verdadero', '❌ Falso'], ans: item.a ? 0 : 1, exp: item.exp, isVf: true,
    }));
  }
  if (format === 'emojis') {
    return pickFreshSpecial(V6_EMOJIS, 'em', count, rng, isSeeded).map(({ item, id }) => ({
      id, cat: item.cat, diff: Math.min(3, item.lv || 1), q: `Adivina por emojis: ${item.e}`,
      opts: item.opts, ans: item.ans, exp: `Era: ${item.a}.`, isEmoji: true,
    }));
  }
  if (format === 'approx') {
    return pickFreshSpecial(V6_APPROX, 'ap', count, rng, isSeeded).map(({ item, id }) => ({
      id, cat: item.cat, diff: Math.min(3, item.lv || 2), q: item.q,
      target: item.a, unit: item.u || '', exp: `Valor exacto: ${item.a} ${item.u || ''}.`, isApprox: true,
    }));
  }
  if (format === 'melody') {
    return pickFreshSpecial(V6_MELODY, 'mel', count, rng, isSeeded).map(({ item, id }) => ({
      id, cat: 'Cine y Música', diff: Math.min(3, item.lv || 1), q: 'Escucha la melodía y elige su nombre:',
      opts: item.opts, ans: item.ans, notes: item.n, exp: `Melodía: ${item.a}.`, isMelody: true,
    }));
  }
  if (format === 'mix') {
    const mcCount = Math.max(3, Math.ceil(count * 0.5));
    const mc = pickQuestions({
      count: mcCount, cat: isDaily ? '' : cat, minDiff: bounds.minDiff, maxDiff: bounds.maxDiff,
      progressive: bounds.progressive, rng, legacyRoom: Boolean(isOnline && match && !match.onlineConfig?.edition), recentIds: isSeeded ? null : state.recentQuestionIds,
    });
    const vf = pickFreshSpecial(V6_VF, 'vf', Math.max(1, Math.floor(count * 0.2)), rng, isSeeded).map(({ item, id }) => ({
      id, cat: item.cat, diff: Math.min(3, item.lv || 1), q: item.q,
      opts: ['✅ Verdadero', '❌ Falso'], ans: item.a ? 0 : 1, exp: item.exp, isVf: true,
    }));
    const em = pickFreshSpecial(V6_EMOJIS, 'em', Math.max(1, Math.floor(count * 0.2)), rng, isSeeded).map(({ item, id }) => ({
      id, cat: item.cat, diff: Math.min(3, item.lv || 1), q: `Adivina por emojis: ${item.e}`,
      opts: item.opts, ans: item.ans, exp: `Era: ${item.a}.`, isEmoji: true,
    }));
    const ap = pickFreshSpecial(V6_APPROX, 'ap', 1, rng, isSeeded).map(({ item, id }) => ({
      id, cat: item.cat, diff: Math.min(3, item.lv || 2), q: item.q,
      target: item.a, unit: item.u || '', exp: `Valor exacto: ${item.a} ${item.u || ''}.`, isApprox: true,
    }));
    return shuffle([...mc, ...vf, ...em, ...ap], rng).slice(0, count);
  }
  return pickQuestions({
    count, cat: isDaily ? '' : cat, minDiff: bounds.minDiff, maxDiff: bounds.maxDiff,
    progressive: bounds.progressive, rng, legacyRoom: Boolean(isOnline && match && !match.onlineConfig?.edition), recentIds: isSeeded ? null : state.recentQuestionIds,
  });
}

// --- INICIO DE PARTIDA ---
function startMode(modeId, opts = {}) {
  audio.unlock(); audio.play('click'); audio.haptic(10, state.hapticsEnabled); clearTimers(); reqWakeLock();

  const isOnline = Boolean(opts.onlineConfig);
  const baseDef = isOnline
    ? { id: 'online', icon: '🌐', name: `Sala ${opts.onlineConfig.code}`, group: 'Online', type: 'trivia', questions: opts.onlineConfig.rounds, time: 15, arena: 'synthwave' }
    : resolveMode(modeId);
  const localSeats = Number(opts.tableSeats) || 0;
  const isTablePlay = !isOnline && (Boolean(baseDef.table) || localSeats >= 2);
  const isLocalCoop = !isOnline && opts.playForm === 'coop';
  const coopCfg = getModePlayConfig(baseDef).coop;
  const def = isTablePlay
    ? {
        ...baseDef,
        table: true,
        twoPlayer: true,
        handoff: true,
        coop: isLocalCoop,
        coopGoal: isLocalCoop ? (coopCfg?.goal || 1000) : 0,
        coopGoalType: isLocalCoop ? (coopCfg?.goalType || 'points') : 'points',
      }
    : baseDef;

  hostVoice.reset();
  const is2p = Boolean(def.twoPlayer);
  const explicitNames = Array.isArray(opts.playerNames)
    ? opts.playerNames.map((n) => String(n ?? '').trim().slice(0, 18)).filter(Boolean)
    : [];
  if (explicitNames.length >= 2) {
    persistTableNames(state, explicitNames);
  } else {
    state.player1 = ($('inpP1')?.value || state.player1 || 'Cassiel').trim().slice(0, 18);
    state.player2 = ($('inpP2')?.value || state.player2 || 'Luisa').trim().slice(0, 18);
  }
  state.player1Chibi = $('selChibi1')?.value || state.equipped.chibi;
  state.player2Chibi = $('selChibi2')?.value || 'kaito';
  saveState(state);

  let cat = isOnline ? opts.onlineConfig.cat : opts.cat ?? selectedCat;
  if (def.mastery && !cat) {
    cat = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)].id;
  }
  const diffKey = isOnline ? opts.onlineConfig.diff : opts.diff || $('selDiff')?.value || 'progresiva';
  const format = isOnline
    ? (opts.onlineConfig.format || 'classic')
    : (def.table || def.daily || def.type === 'basta' || def.type === 'ahorcado' || def.type === 'simon' ? 'classic' : opts.format || selectedFormat);
  const bounds = diffBounds(diffKey);
  const rng = isOnline ? createSeededRng(opts.onlineConfig.seed) : def.daily ? createSeededRng(hashDateSeed(todayISO())) : Math.random;
  const seats = def.table
    ? (opts.resumeData?.scores.length || explicitNames.length || localSeats || Number($('formTableSize')?.value) || 2)
    : 2;
  const totalQ = def.table ? seats * tableRounds : isOnline
    ? opts.onlineConfig.rounds
    : Number(opts.rounds || (def.mastery || def.ladder ? def.questions : (def.twoPlayer || def.type === 'trivia' ? $('selRounds')?.value : def.questions)) || def.questions || 10);

  const boss = bossById(state.selectedBoss);
  const isDual = Boolean(def.twoPlayer || def.vsCpu || def.bossHp || def.raceGoal);
  const p1Chibi = state.player1Chibi;
  const oppChibi = def.bossHp ? (state.selectedBoss || 'dragon') : def.vsCpu ? 'rex' : is2p ? state.player2Chibi : 'kaito';

  let initialTurn = 0;
  if (is2p && opts.swapStarter) {
    lastLocalStarter = (lastLocalStarter + 1) % seats;
    initialTurn = lastLocalStarter;
  } else if (is2p) {
    lastLocalStarter = 0;
  }

  match = {
    modeId: def.id, def, isOnline, isLocalCoop, playForm: opts.playForm || (isTablePlay ? 'competitive' : 'solo'),
    onlineConfig: opts.onlineConfig || null, rivalResult: opts.rivalResult || null,
    rng, cat, diffKey, format,
    roundTime: opts.resumeData?.roundTime || (def.time || selectedTime),
    seed: isOnline ? opts.onlineConfig.seed : Math.floor(Math.random() * 0xffffffff),
    names: [state.player1, is2p ? state.player2 : def.bossHp ? boss.name : 'La Casa'],
    chibis: [p1Chibi, oppChibi],
    scores: [0, 0],
    pStats: [makePlayerStats(), makePlayerStats()],
    usedByPlayer: [{ f: false, p: false, s: false }, { f: false, p: false, s: false }],
    tacticsUsed: [{ shield: false, double: false, time: false }, { shield: false, double: false, time: false }],
    activeTactic: { shield: false, double: false },
    ladderBag: 0,
    ladderStep: 0,
    turn: initialTurn, i: 0, lives: def.lives || 3, bossHp: def.bossHp ? boss.hp : 0, bossMaxHp: def.bossHp ? boss.hp : 0,
    racePos: [0, 0], feverMeter: 0, feverActive: false,
    paused: false, locked: false, left: selectedTime, maxTime: selectedTime, qStartAt: 0,
    cur: null, order: [0, 1, 2, 3], ruMod: null, questions: [],
    suddenDeathRounds: 0, inSuddenDeath: false, currentBet: null,
    buzzLocked: false, stealAttempt: false, bombTime: 14, blitzLeft: 60, potatoTime: 11,
    cupStage: 0, hang: null, simon: null, isDual,
    coopStreak: 0, coopMaxStreak: 0, displayedRound: 1,
  };

  if (def.table) {
    if (explicitNames.length >= 2) {
      match.names = explicitNames.slice(0, seats);
    } else if (Array.isArray(opts.resumeData?.names) && opts.resumeData.names.length >= 2) {
      match.names = opts.resumeData.names.slice(0, seats);
    } else {
      match.names = getInitialTableNames(state, seats).map((n, i) => n || `Jugador ${i + 1}`);
    }
    for (let i = 2; i < seats; i++) {
      match.scores.push(0);
      match.pStats.push(makePlayerStats());
      match.usedByPlayer.push({ f: false, p: false, s: false });
      match.chibis.push(CHIBIS[i % CHIBIS.length].id);
    }
  }
  $('viewGame').inert = false;
  $('viewGame').classList.toggle('table-game', !!def.table);
  $('tableScores').classList.toggle('hidden', !def.table);
  if (opts.resumeData) {
    match.pStats = opts.resumeData.pStats || match.pStats;
    match.usedByPlayer = opts.resumeData.usedByPlayer || match.usedByPlayer;
    Object.assign(match, {
      i: opts.resumeData.i || 0, scores: opts.resumeData.scores || [0, 0],
      turn: opts.resumeData.turn || 0, lives: opts.resumeData.lives ?? match.lives,
      bossHp: opts.resumeData.bossHp ?? match.bossHp, questions: opts.resumeData.questions || [],
      ladderBag: opts.resumeData.ladderBag || 0, ladderStep: opts.resumeData.ladderStep || 0,
    });
  } else if (def.type === 'trivia' || def.type === 'ruleta' || def.type === 'auction' || def.type === 'buzzer' || def.type === 'cup') {
    const qFmt = def.school || def.mastery || def.ladder ? 'classic' : format;
    match.questions = buildQuestionsForFormat(qFmt, totalQ, cat, def.minDiff ? { minDiff: def.minDiff, maxDiff: 3, progressive: false } : bounds, rng, isOnline, def.daily);
    if (!match.questions.length) {
      match.questions = pickQuestions({ count: totalQ, cat: '', minDiff: 1, maxDiff: 3, progressive: true, rng: match.rng });
    }
    if (!match.questions.length) {
      showToast('No se pudieron cargar preguntas. Intenta de nuevo.');
      match = null;
      showHomeView();
      return;
    }
    if (!isOnline && !def.daily) {
      recordRecentQuestions(state, match.questions.map((q) => q.id));
    }
    if (def.type === 'cup') {
      match.hang = { words: shuffle(HANGMAN_WORDS, rng).slice(0, 1), idx: 0, guessed: new Set(), misses: 0, maxMisses: 6 };
      match.simon = { round: 1, maxRound: 3, seq: [], input: [], showing: false };
    }
  } else if (def.type === 'basta') {
    match.questions = pickFreshSpecial(BASTA_ITEMS, 'ba', def.questions || 10, rng, false).map(({ item, id }) => ({
      id, cat: item.cat, diff: 1, q: item.prompt, opts: item.opts, ans: item.ans, exp: item.exp, letter: item.letter,
    }));
    recordRecentQuestions(state, match.questions.map((q) => q.id));
  } else if (def.type === 'ahorcado') {
    match.hang = { words: shuffle(HANGMAN_WORDS, rng).slice(0, def.rounds || 4), idx: 0, guessed: new Set(), misses: 0, maxMisses: 6 };
  } else if (def.type === 'simon') {
    match.simon = { round: 1, maxRound: def.maxRound || 8, seq: [], input: [], showing: false };
  }

  audio.startMusic(def.bossHp || def.hotPotato || def.bomb || def.ladder ? 'tension' : 'game');
  showGameScreen();

  const arenaId = resolveMatchArena(def);
  $('stageArenaTag').textContent = arenaById(arenaId).name;
  const st = ensurePlayStage();
  if (st) {
    st.setArena(arenaId);
    st.setCharacters(p1Chibi, oppChibi, isDual, state.equipped.accessory || 'none', 'none');
    st.setFever(false);
    st.highlightActiveTurn(match.turn === 1 ? 'right' : 'left');
    st.trigger('enter', 'both');
  }

  updateHud();
  if (def.handoff) promptHandoff();
  else renderCurrentStep();
}

function promptHandoff() {
  if (!match) return;
  clearTimers();
  if (match.i >= match.questions.length) return finishMatch();
  const ha = $('handoffAvatar');
  if (ha) {
    const ch = match.chibis[match.turn] || 'nova';
    ha.innerHTML = renderCharacterSVG(ch, { accessory: match.turn === 0 ? (state.equipped.accessory || 'none') : 'none' });
  }
  $('handoffTitle').textContent = `Turno de ${match.names[match.turn]}`;
  $('handoffSub').textContent = match.def.table
    ? `Pasa el dispositivo · Vuelta ${1 + Math.floor(match.i / match.names.length)} de ${Math.ceil(match.questions.length / match.names.length)} · ${match.scores[match.turn]} pts`
    : `Ronda ${match.i + 1} de ${match.questions.length} — sin ver la respuesta.`;
  match.locked = true;
  $('viewGame').inert = true;
  $('handoffOverlay').classList.remove('hidden');
  $('btnHandoffReady').focus({ preventScroll: true });
  audio.play('turnSwitch');
}

function currentOwner() { return match && match.def.twoPlayer ? match.turn : 0; }

function updateLifelineButtons() {
  if (!match) return;
  const d = match.def;
  const isTac = Boolean(d.tactical);
  const showTrivia = (d.type === 'trivia' || d.type === 'basta' || d.type === 'ruleta' || d.type === 'auction') && (!match.cur || (!match.cur.isVf && !match.cur.isApprox));
  $('lifelinesBar').classList.toggle('hidden', !showTrivia || isTac);
  $('tacticalBar').classList.toggle('hidden', !showTrivia || !isTac);

  if (isTac) {
    const tu = match.tacticsUsed[currentOwner()];
    $('btnTacShield').disabled = !showTrivia || tu.shield || match.locked;
    $('btnTacDouble').disabled = !showTrivia || tu.double || match.locked;
    $('btnTacTime').disabled = !showTrivia || tu.time || match.locked;
    $('btnTacShield').classList.toggle('active-tac', Boolean(match.activeTactic.shield));
    $('btnTacDouble').classList.toggle('active-tac', Boolean(match.activeTactic.double));
  } else {
    const used = match.usedByPlayer[currentOwner()];
    $('btnFifty').disabled = !showTrivia || used.f || match.locked;
    $('btnPlus').disabled = !showTrivia || used.p || match.locked;
    $('btnSkip').disabled = !showTrivia || used.s || match.locked;
  }
}

function updateHud() {
  if (!match) return;
  const d = match.def;
  const p0 = match.pStats[0];
  const p1 = match.pStats[1];
  const shownRound = match.locked && match.cur && match.displayedRound
    ? Math.min(match.displayedRound, match.questions.length)
    : Math.min(match.i + 1, match.questions.length);
  const prog = d.blitz ? `${Math.ceil(match.blitzLeft)}s` : d.type === 'ahorcado' || (d.type === 'cup' && match.cupStage === 1) ? `${match.hang.idx + 1}/${match.hang.words.length}` : d.type === 'simon' || (d.type === 'cup' && match.cupStage === 2) ? `${match.simon.round}/${match.simon.maxRound}` : `${shownRound}/${match.questions.length}`;
  $('stageModePill').textContent = `${d.icon} ${d.name}${d.coop ? ' · Coop' : ''} • ${prog}`;

  const strip = $('modeStrip');
  const showStrip = Boolean(d.bossHp || d.raceGoal || d.hotPotato || d.twoPlayer || d.ladder || d.mastery);
  strip.classList.toggle('hidden', !showStrip);
  $('bossHpWrap').classList.toggle('hidden', !d.bossHp);
  $('raceTrackWrap').classList.toggle('hidden', !d.raceGoal);
  const bankBtn = $('btnBankEscalera');
  if (bankBtn) {
    const showBank = Boolean(d.ladder && match.ladderBag > 0 && !match.locked);
    bankBtn.classList.toggle('hidden', !showBank);
    if (showBank) bankBtn.textContent = `💰 Asegurar +${match.ladderBag}`;
  }

  if (d.bossHp) {
    const b = bossById(state.selectedBoss);
    $('modeStripLabel').textContent = `${b.icon} ${b.name}`;
    $('bossHpFill').style.width = `${Math.max(0, (match.bossHp / Math.max(1, match.bossMaxHp)) * 100)}%`;
    $('bossHpText').textContent = `${match.bossHp}/${match.bossMaxHp}`;
    $('modeStripRight').textContent = '❤️'.repeat(Math.max(0, match.lives));
  } else if (d.ladder) {
    const mult = LADDER_STEPS[Math.min(match.ladderStep, LADDER_STEPS.length - 1)];
    $('modeStripLabel').textContent = `🪜 ×${mult} · Bolsa: ${match.ladderBag}`;
    $('modeStripRight').textContent = match.ladderBag > 0 ? '' : '¡Acierta para subir!';
  } else if (d.mastery) {
    $('modeStripLabel').textContent = `🎯 ${match.cat}`;
    $('modeStripRight').textContent = 'Meta 80%+';
  } else if (d.raceGoal) {
    $('modeStripLabel').textContent = '🏁 Meta 10';
    $('raceBarA').style.width = `${(match.racePos[0] / d.raceGoal) * 100}%`;
    $('raceBarB').style.width = `${(match.racePos[1] / d.raceGoal) * 100}%`;
    $('modeStripRight').textContent = `${match.racePos[0]}-${match.racePos[1]}`;
  } else if (d.hotPotato) {
    $('modeStripLabel').textContent = `🥔 Turno de ${match.names[match.turn]}`;
    $('modeStripRight').textContent = `${Math.max(5, Math.round(match.potatoTime))}s`;
  } else if (d.twoPlayer) {
    const teamSum = match.scores.reduce((a, b) => a + b, 0);
    $('modeStripLabel').textContent = match.stealAttempt
      ? `🦊 Robo de ${match.names[match.turn]}`
      : match.inSuddenDeath
        ? `⚡ Desempate • ${match.names[match.turn]}`
        : d.coop
          ? `🧡 Equipo • ${teamSum}/${d.coopGoal}`
          : `Turno de ${match.names[match.turn]}`;
    $('modeStripRight').textContent = d.coop ? '❤️'.repeat(Math.max(0, match.lives)) : `J${match.turn + 1}`;
  }

  if (d.table) {
    $('tableScores').replaceChildren(...match.scores.map((score, i) => {
      const badge = document.createElement('span');
      const rawName = String(match.names[i] || `J${i + 1}`).trim();
      const mDef = rawName.match(/^Jugador\s+(\d+)$/i);
      const shortName = mDef ? `J${mDef[1]}` : rawName.split(/\s+/)[0].slice(0, 9);
      badge.textContent = `${shortName} · ${score}`;
      badge.title = `${match.names[i]}: ${score} pts`;
      badge.classList.toggle('current', i === match.turn);
      return badge;
    }));
  } else if (match.isLiveOnline && liveRoom?.players) {
    $('tableScores').replaceChildren(...liveRoom.players.map((p) => {
      const badge = document.createElement('span');
      const shortName = p.name.length > 7 ? `${p.name.slice(0, 6)}…` : p.name;
      badge.textContent = `${shortName} ${p.score}${p.answeredCurrent ? ' ✓' : ''}`;
      if (p.isSelf) badge.classList.add('current');
      else if (p.left) badge.classList.add('score-pill-left');
      else if (p.answeredCurrent) badge.classList.add('score-pill-done');
      return badge;
    }));
  }
  $('hudName0').textContent = match.names[0];
  $('hudScore0').textContent = String(match.scores[0]);
  $('hudMeta0').textContent = `🔥 ${p0.streak} · ✅ ${p0.correct}`;
  $('hudCard0').classList.toggle('active-p1', !d.twoPlayer || match.turn === 0);
  $('hudCard0').classList.toggle('on-fire', p0.streak >= 3);

  if (d.twoPlayer || d.vsCpu) {
    $('hudName1').textContent = match.names[1];
    $('hudScore1').textContent = String(match.scores[1]);
    $('hudMeta1').textContent = `🔥 ${p1.streak} · ✅ ${p1.correct}`;
    $('hudCard1').classList.toggle('active-p2', d.twoPlayer && match.turn === 1);
    $('hudCard1').classList.toggle('on-fire', p1.streak >= 3);
  } else {
    $('hudName1').textContent = d.school ? 'Grado' : 'Progreso';
    $('hudScore1').textContent = d.school ? SCHOOL_GRADES[Math.min(4, Math.floor((match.i / Math.max(1, match.questions.length)) * 5))] : prog;
    $('hudMeta1').textContent = d.lives ? '❤️'.repeat(Math.max(0, match.lives)) : `⏱️ ${Math.ceil(match.left)}s`;
    $('hudCard1').classList.remove('active-p2', 'on-fire');
  }
  const activeStreak = d.twoPlayer ? (match.pStats[match.turn]?.streak || 0) : p0.streak;
  $('stage3dWrap')?.classList.toggle('streak-glow', activeStreak >= 3);

  if (playStage) playStage.highlightActiveTurn(d.twoPlayer && !d.table && match.turn === 1 ? 'right' : 'left');
}

function hideSubPanels() {
  ['optsGrid', 'ruletaPanel', 'hangPanel', 'simonPanel', 'auctionPanel', 'buzzerPanel', 'approxPanel', 'melodyBar'].forEach((id) => $(id).classList.add('hidden'));
}

function maybeStartSuddenDeath() {
  const d = match.def;
  if (d.table || !d.twoPlayer || d.coop || match.scores[0] !== match.scores[1] || match.suddenDeathRounds >= 3) return false;
  match.suddenDeathRounds += 1; match.inSuddenDeath = true;
  const usedIds = new Set(match.questions.map((q) => q.id));
  match.questions.push(...pickQuestions({ count: 2, cat: match.cat, minDiff: 2, maxDiff: 3, progressive: false, rng: match.rng, recentIds: Array.from(usedIds) }));
  match.turn = 0; audio.setTheme('tension'); audio.play('suddenDeath');
  return true;
}

function bankEscaleraPoints() {
  if (!match || !match.def.ladder || match.ladderBag <= 0 || match.locked) return;
  const banked = match.ladderBag;
  match.scores[0] += banked;
  match.ladderBag = 0;
  match.ladderStep = 0;
  state.stats.bankCount = (state.stats.bankCount || 0) + 1;
  saveState(state);
  audio.play('bank');
  audio.haptic([15, 30, 15], state.hapticsEnabled);
  showScorePopup(`💰 +${banked} asegurados`, 'gold');
  playStage?.trigger('celebration', 'left');
  playStage?.say(`¡+${banked} a salvo!`, 'left', 1400);
  $('msgBar').textContent = `💰 Aseguraste ${banked} pts. La escalera vuelve a ×1.`;
  updateHud();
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
      $('msgBar').textContent = '⚡ ¡Empate! Vamos al desempate.';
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
    $('qCat').textContent = '🪙 Apuesta en Mesa';
    $('qBadge').textContent = `Ronda ${match.i + 1}/${match.questions.length}`;
    $('qBadge').className = 'badge badge-diff d2';
    $('qText').textContent = `Próxima categoría: ${match.questions[match.i].cat}`;
    $('stageTimerFill').style.width = '100%';
    updateHud(); return;
  }

  if (d.type === 'ruleta' && !match.ruMod) {
    hideSubPanels(); $('ruletaPanel').classList.remove('hidden');
    $('qCat').textContent = '🎡 Ruleta de Mesa';
    $('qBadge').textContent = `Ronda ${match.i + 1}/${match.questions.length}`;
    $('qBadge').className = 'badge badge-diff d2';
    $('qText').textContent = 'Gira la ruleta para ver tu sorpresa.';
    $('ruletaWheel').textContent = '🎲 ¿Qué te tocará?';
    $('stageTimerFill').style.width = '100%';
    updateHud(); return;
  }

  const q = match.questions[match.i];
  match.cur = q; match.locked = false;
  match.displayedRound = match.i + 1;
  match.activeTactic = { shield: false, double: false };
  if (document.activeElement instanceof HTMLElement && $('viewGame')?.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  const qc = $('heroQCard');
  if (qc && !prefersReducedMotion()) {
    qc.classList.remove('q-card-enter', 'card-ok', 'card-bad', 'card-skip');
    void qc.offsetWidth;
    qc.classList.add('q-card-enter');
  }

  if (d.type === 'buzzer' && !match.buzzLocked) {
    hideSubPanels(); $('buzzerPanel').classList.remove('hidden');
    $('qCat').textContent = `🔔 ${q.cat}`;
    $('qBadge').textContent = `Ronda ${match.i + 1}/${match.questions.length}`;
    $('qBadge').className = `badge badge-diff d${q.diff || 1}`;
    $('qText').textContent = q.q;
    $('btnBuzz1').textContent = `🔔 ${match.names[0]} (A)`;
    $('btnBuzz2').textContent = `🔔 ${match.names[1]} (L)`;
    $('stageCallout').textContent = '¡Pulsen el timbre!';
    $('stageTimerFill').style.width = '100%';
    updateHud(); return;
  }

  const roundTime = d.table || d.id === 'clasico' || d.id === 'duelo' ? match.roundTime : d.time;
  let tMax = match.stealAttempt ? 7 : match.inSuddenDeath ? 10 : d.blitz ? match.blitzLeft : d.bomb ? match.bombTime : d.hotPotato ? Math.max(5, match.potatoTime) : roundTime || selectedTime;
  if (match.ruMod && match.ruMod.bonusTime) tMax += match.ruMod.bonusTime;
  match.maxTime = Math.max(3, tMax); match.left = match.maxTime; match.qStartAt = performance.now();

  if (playStage && q.cat) {
    if (d.table) playStage.setCharacters(match.chibis[match.turn], null, false, match.turn === 0 ? state.equipped.accessory : 'none');
    const aId = match.inSuddenDeath ? 'fortaleza' : resolveMatchArena(d, catArena(q.cat));
    playStage.setArena(aId); $('stageArenaTag').textContent = arenaById(aId).name;
    playStage.setMood('idle', d.twoPlayer && !d.table && match.turn === 1 ? 'right' : 'left');
  }

  hideSubPanels();
  $('qCat').textContent = q.cat;
  $('qBadge').textContent = q.diff === 3 ? 'Difícil' : q.diff === 2 ? 'Media' : 'Fácil';
  $('qBadge').className = `badge badge-diff d${q.diff || 1}`;
  $('qText').textContent = q.q;
  $('msgBar').textContent = '';
  $('stageCallout').textContent = match.stealAttempt ? `🦊 ¡Robo de ${match.names[match.turn]}!` : TAUNTS[match.i % TAUNTS.length];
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
      b.innerHTML = `<span class="key">${idx + 1}</span><span class="opt-text"></span><span class="opt-state" aria-hidden="true"></span>`;
      b.querySelector('.opt-text').textContent = opts[origIdx];
      b.onclick = () => answerTrivia(b, origIdx);
      box.appendChild(b);
    });
  }

  lastTimerSec = -1;
  updateLifelineButtons(); updateHud();
  updateTimerUI(match.left, match.maxTime);
  announceSR(`Pregunta ${match.i + 1}: ${q.q}`);
  fitQuestionLayout();
  requestAnimationFrame(fitQuestionLayout);
  tickTimer = setInterval(tick, 100);
}

function tick() {
  if (!match || match.paused) return;
  if (match.isLiveOnline) {
    if (!liveRoom || liveRoom.status !== 'playing') return;
    const extra = liveRoom.me && liveRoom.me.extraTimeQ === liveRoom.qIndex ? 5000 : 0;
    const deadlineMs = (liveRoom.qStartedAt || Date.now()) + (liveRoom.qDurationMs || match.maxTime * 1000) + extra;
    const nowServer = Date.now() + liveClockOffset;
    match.left = Math.max(0, (deadlineMs - nowServer) / 1000);
    updateTimerUI(match.left, match.maxTime);
    if (match.left <= 3 && Math.abs((match.left * 10) % 10) < 0.2 && match.left > 0.1 && !match.locked) audio.play('tick');
    if (match.left <= 0 && !match.locked && !liveAnswerPending) {
      match.locked = true;
      Array.from($('optsGrid').children).forEach((el) => { el.disabled = true; });
      $('msgBar').textContent = '⏰ ¡Tiempo agotado! Esperando marcador...';
      updateLifelineButtons();
      pollLiveRoomNow();
    }
    return;
  }
  if (match.locked) return;
  if (match.def.blitz) {
    match.blitzLeft = Math.max(0, match.blitzLeft - 0.1); match.left = match.blitzLeft;
    updateTimerUI(match.blitzLeft, 60);
    updateHud(); if (match.blitzLeft <= 0) finishMatch(); return;
  }
  match.left = Math.max(0, match.left - 0.1);
  updateTimerUI(match.left, match.maxTime);
  if (match.left <= 4 && match.left > 0.2) {
    playStage?.setMood('thinking', match.def.twoPlayer && !match.def.table && match.turn === 1 ? 'right' : 'left');
  }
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
    audio.play('correct'); audio.haptic(15, state.hapticsEnabled);
    playStage?.trigger('correct', 'left');
    showScorePopup(`+${pts}`, 'ok');
    $('msgBar').textContent = `✅ +${pts} pts · ${q.exp}`;
  } else {
    ps.wrong += 1; ps.streak = 0; audio.play('wrong'); audio.haptic([35, 30, 35], state.hapticsEnabled); screenShake();
    playStage?.trigger('wrong', 'left');
    showScorePopup('¡Casi!', 'bad');
    $('msgBar').textContent = `❌ ${q.exp}`;
  }
  match.i += 1; updateHud(); scheduleNext(renderCurrentStep, 2200, true);
}

function answerTrivia(btn, origIdx) {
  if (!match || match.locked || match.paused) return;
  if (match.isLiveOnline) {
    submitLiveAnswer(btn, origIdx);
    return;
  }
  match.locked = true; clearTimers();
  const q = match.cur; const d = match.def; const ok = origIdx === q.ans;
  const elapsed = Math.max(200, Math.round(performance.now() - (match.qStartAt || performance.now())));

  Array.from($('optsGrid').children).forEach((el, k) => {
    el.disabled = true;
    const st = el.querySelector('.opt-state');
    if (match.order[k] === q.ans) {
      el.classList.add('ok');
      if (st) st.textContent = '✓';
    } else if (el === btn) {
      el.classList.add('bad');
      if (st) st.textContent = '✕';
    } else {
      el.classList.add('dim');
    }
  });

  const actor = d.twoPlayer ? match.turn : 0; const ps = match.pStats[actor];
  const side = d.table || actor === 0 ? 'left' : 'right';
  ps.answers += 1; ps.totalTimeMs += Math.min(elapsed, match.maxTime * 1000);
  const fast = match.left >= match.maxTime * 0.55;

  if (!prefersReducedMotion()) {
    const qc = $('heroQCard');
    if (qc) {
      qc.classList.remove('q-card-enter', 'card-ok', 'card-bad', 'card-skip');
      void qc.offsetWidth;
      qc.classList.add(ok ? 'card-ok' : 'card-bad');
    }
  }
  if (ok) {
    ps.correct += 1; ps.streak += 1; ps.maxStreak = Math.max(ps.maxStreak, ps.streak);
    if (d.coop) {
      match.coopStreak = (match.coopStreak || 0) + 1;
      match.coopMaxStreak = Math.max(match.coopMaxStreak || 0, match.coopStreak);
    }
    if (q.cat) ps.catHits[q.cat] = (ps.catHits[q.cat] || 0) + 1;
    let mult = d.multiplier || 1;
    if (d.ladder) mult *= LADDER_STEPS[Math.min(match.ladderStep, LADDER_STEPS.length - 1)];
    if (match.ruMod) mult *= match.ruMod.mult;
    if (match.activeTactic.double) mult *= 2;
    if (d.type === 'auction' && match.currentBet === 'double') mult *= 2;
    if (d.fever) {
      match.feverMeter = Math.min(100, match.feverMeter + (fast ? 45 : 30));
      if (match.feverMeter >= 100 && !match.feverActive) { match.feverActive = true; audio.play('fever'); playStage?.setFever(true); }
      if (match.feverActive) mult *= 2;
    } else if (ps.streak >= 3 && !d.ladder) mult *= 1.5;

    const betBonus = d.type === 'auction' && typeof match.currentBet === 'number' ? match.currentBet : 0;
    const pts = Math.round((100 + match.left * 9 + Math.min(60, ps.streak * 6) + betBonus) * mult);

    if (d.ladder) {
      match.ladderBag += pts;
      match.ladderStep = Math.min(LADDER_STEPS.length - 1, match.ladderStep + 1);
      showScorePopup(`🪜 +${pts} en bolsa`, 'gold');
    } else {
      match.scores[actor] += pts;
      showScorePopup(mult > 1.4 ? `+${pts} · ×${mult.toFixed(1)}` : `+${pts}`, ps.streak >= 3 ? 'gold' : 'ok');
    }

    if (d.bossHp) {
      match.bossHp = Math.max(0, match.bossHp - (ps.streak >= 3 ? 2 : 1));
      audio.play('bossHit'); playStage?.trigger('streak', 'left'); playStage?.trigger('wrong', 'right');
    } else {
      audio.play(ps.streak >= 3 ? 'streak' : 'correct');
      audio.haptic(ps.streak >= 3 ? [15, 25, 15] : 12, state.hapticsEnabled);
      playStage?.trigger(match.feverActive || ps.streak >= 3 ? 'streak' : 'correct', side);
      if (ps.streak >= 3 || fast) playStage?.say(getCharacterQuip(match.chibis[actor], ps.streak >= 3 ? 'streak' : 'correct'), side, 1300);
    }
    if (d.bomb) match.bombTime = Math.max(6, match.bombTime - 1);
    if (d.raceGoal) match.racePos[0] = Math.min(d.raceGoal, match.racePos[0] + (fast ? 2 : 1));
    if (d.hotPotato) match.potatoTime = Math.max(5, match.potatoTime - 0.7);
    $('msgBar').textContent = d.ladder ? `✅ +${pts} a la bolsa · ${q.exp}` : `✅ +${pts} pts · ${q.exp}`;
    $('stageCallout').textContent = ps.streak >= 3 ? `🔥 ¡Racha ×${ps.streak}!` : '¡Muy bien!';
  } else {
    ps.wrong += 1;
    const shielded = Boolean((match.ruMod && match.ruMod.shield) || match.activeTactic.shield);
    if (shielded) {
      audio.play('shield');
      showScorePopup('🛡️ ¡Escudado!', 'gold');
      playStage?.say('¡Escudo activado!', side, 1200);
    } else {
      ps.streak = 0;
      if (d.coop) match.coopStreak = 0;
      if (d.ladder && match.ladderBag > 0) {
        showScorePopup(`💥 -${match.ladderBag} bolsa`, 'bad');
        match.ladderBag = 0;
        match.ladderStep = 0;
      } else {
        showScorePopup(origIdx < 0 ? '⏰ ¡Tiempo!' : '¡Ups!', 'bad');
      }
      if (d.type === 'auction' && typeof match.currentBet === 'number') match.scores[actor] = Math.max(0, match.scores[actor] - match.currentBet);
      if (d.fever) { match.feverActive = false; match.feverMeter = 0; playStage?.setFever(false); }
      if (d.lives || d.bossHp) match.lives = Math.max(0, match.lives - 1);
      audio.play('wrong');
      audio.haptic([35, 25, 35], state.hapticsEnabled);
      screenShake();
      playStage?.trigger('wrong', side);
      playStage?.say(getCharacterQuip(match.chibis[actor], 'wrong'), side, 1200);
    }
    if (d.steal && !match.stealAttempt) {
      match.stealAttempt = true; match.turn = 1 - match.turn;
      $('msgBar').textContent = `🦊 ¡Turno de robo para ${match.names[match.turn]} (7s)!`;
      updateHud(); scheduleNext(renderCurrentStep, 1000, false); return;
    }
    $('msgBar').textContent = `${origIdx < 0 ? '⏰ ¡Tiempo!' : '❌'} Era: ${q.opts[q.ans]}. ${q.exp}`;
    $('stageCallout').textContent = shielded ? '🛡️ ¡Racha protegida!' : '¡La próxima cae!';
  }

  if (d.vsCpu) {
    if (match.rng() < (d.cpuAccuracy || 0.62)) {
      match.scores[1] += Math.round(90 + match.rng() * 85); match.pStats[1].correct += 1;
      if (d.raceGoal) match.racePos[1] = Math.min(d.raceGoal, match.racePos[1] + 1);
    } else match.pStats[1].wrong += 1;
  }

  match.stealAttempt = false; match.buzzLocked = false; match.currentBet = null; match.ruMod = null;
  match.activeTactic = { shield: false, double: false };
  announceSR($('msgBar').textContent || (ok ? 'Respuesta correcta' : 'Respuesta incorrecta'));
  match.i += 1; if (d.twoPlayer && d.type !== 'buzzer') match.turn = (match.turn + 1) % match.names.length;
  updateHud();
  updateLifelineButtons();
  const nextFn = () => {
    if (d.handoff && match.i < match.questions.length && !((d.lives || d.coop) && match.lives <= 0)) promptHandoff();
    else renderCurrentStep();
  };
  scheduleNext(nextFn, d.blitz ? 650 : 2300, !d.blitz);
}

function spinRuleta() {
  if (!match || match.def.type !== 'ruleta') return;
  audio.unlock(); const btn = $('btnSpinRuleta'); btn.disabled = true; let ticks = 0;
  const iv = setInterval(() => {
    $('ruletaWheel').textContent = `🎲 ${RU_MODS[ticks % RU_MODS.length].label}`; audio.play('spin', ticks);
    if (++ticks >= 10) {
      clearInterval(iv); match.ruMod = RU_MODS[Math.floor(match.rng() * RU_MODS.length)];
      $('ruletaWheel').textContent = `✨ ${match.ruMod.label}`; btn.disabled = false;
      scheduleNext(renderCurrentStep, 550, false);
    }
  }, 80);
}

function renderHangman() {
  const h = match.hang;
  if (h.idx >= h.words.length) { if (match.def.type === 'cup') { match.cupStage = 2; return renderSimonStart(); } return finishMatch(); }
  const item = h.words[h.idx]; hideSubPanels(); $('hangPanel').classList.remove('hidden');
  $('qCat').textContent = `✏️ Ahorcado · ${item.cat}`; $('qBadge').textContent = '❤️'.repeat(Math.max(0, h.maxMisses - h.misses));
  $('qBadge').className = 'badge badge-diff d1';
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
    audio.play('correct'); playStage?.trigger('correct', 'left');
    if (item.word.split('').every((ch) => h.guessed.has(ch))) {
      const pts = 220 + (h.maxMisses - h.misses) * 35;
      match.scores[0] += pts; ps.correct += 1; ps.streak += 1; ps.maxStreak = Math.max(ps.maxStreak, ps.streak);
      showScorePopup(`+${pts}`, 'gold');
      $('msgBar').textContent = `✅ ¡${item.display}!`; h.idx += 1; h.guessed = new Set(); h.misses = 0;
    }
  } else {
    h.misses += 1; audio.play('wrong'); audio.haptic(25, state.hapticsEnabled); screenShake(); playStage?.trigger('wrong', 'left');
    if (h.misses >= h.maxMisses) { ps.wrong += 1; ps.streak = 0; $('msgBar').textContent = `❌ Era: ${item.display}`; h.idx += 1; h.guessed = new Set(); h.misses = 0; }
  }
  renderHangman();
}

function renderSimonStart() {
  const s = match.simon; if (s.round > s.maxRound) return finishMatch();
  hideSubPanels(); $('simonPanel').classList.remove('hidden');
  $('qCat').textContent = '🎵 Simón Musical'; $('qBadge').textContent = `Ronda ${s.round}/${s.maxRound}`;
  $('qBadge').className = 'badge badge-diff d2';
  $('qText').textContent = 'Observa la secuencia y repítela'; $('msgBar').textContent = 'Escucha...'; updateHud();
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
  if (s.input.length === s.seq.length) { const pts = 120 + s.round * 45; match.scores[0] += pts; ps.correct += 1; ps.streak += 1; ps.maxStreak = Math.max(ps.maxStreak, ps.streak); audio.play('correct'); showScorePopup(`+${pts}`, 'ok'); s.round += 1; Array.from($('simonGrid').children).forEach((b) => { b.disabled = true; }); nextTimeout = setTimeout(renderSimonStart, 720); }
}

// --- RESULTADOS / PODIO ---
function finishMatch() {
  clearTimers(); clearSavedMatch(); audio.stopSpeak(); if (!match) return;
  const d = match.def; const p0 = match.pStats[0];
  // Si en Escalera de Riesgo quedó bolsa sin asegurar al terminar todas las rondas, se suma automáticamente como premio final
  if (d.ladder && match.ladderBag > 0) {
    match.scores[0] += match.ladderBag;
    match.ladderBag = 0;
  }
  const total = p0.correct + p0.wrong; const acc = total ? Math.round((p0.correct / total) * 100) : 0;
  const perfectRound = total >= 6 && p0.wrong === 0;
  const masteryBonus = d.mastery && acc >= 80 ? 150 : 0;
  let won = match.scores[0] >= 300 || acc >= 60; let bossDefeated = false;
  let title = '🎉 ¡Qué chispazo!'; let sub = `${d.icon} ${d.name}`; lastOnlineResultUrl = '';
  const cw = $('resCompareWrap'); cw.innerHTML = ''; cw.classList.add('hidden');
  $('resPodium')?.classList.add('hidden');
  if ($('resPodium')) $('resPodium').innerHTML = '';
  $('resHighlights')?.classList.add('hidden');
  if ($('resHighlights')) $('resHighlights').innerHTML = '';
  $('resHostLine')?.classList.add('hidden');
  $('resCoopSummary')?.classList.add('hidden');
  $('btnCopyResultUrl').classList.add('hidden');
  $('btnChallengeFriend').classList.toggle('hidden', !!d.table);

  if (match.isOnline) {
    const myRes = { name: match.names[0], chibi: match.chibis[0], score: match.scores[0], correct: p0.correct, wrong: p0.wrong, maxStreak: p0.maxStreak, avgTimeMs: p0.answers ? Math.round(p0.totalTimeMs / p0.answers) : 0, bestCat: bestCategory(p0.catHits) };
    lastOnlineResultUrl = buildInviteUrl(match.onlineConfig, myRes);
    $('btnCopyResultUrl').classList.remove('hidden');
    if (match.rivalResult) {
      const rv = match.rivalResult; won = myRes.score >= rv.score;
      title = myRes.score === rv.score ? '🤝 ¡Empate en la mesa!' : won ? `👑 ¡Ganaste a ${rv.name}!` : `🥈 ¡Ganó ${rv.name}!`;
      sub = `Sala ${match.onlineConfig.code} · Mismas ${match.onlineConfig.rounds} preguntas`;
      cw.classList.remove('hidden');
      cw.innerHTML = renderCompareCol(myRes, won) + renderCompareCol(rv, rv.score >= myRes.score);
    } else { title = '📤 ¡Resultado listo para enviar!'; sub = `Sala ${match.onlineConfig.code}`; }
    recordOnlineHistory(state, { code: match.onlineConfig.code, score: myRes.score, rival: match.rivalResult ? `${match.rivalResult.name}: ${match.rivalResult.score}` : 'Esperando rival', date: todayISO() });
  } else if (d.coop) {
    const teamScore = match.scores.reduce((a, b) => a + b, 0);
    const teamHits = match.pStats.reduce((a, ps) => a + (ps.correct || 0), 0);
    const goalType = d.coopGoalType === 'hits' ? 'hits' : 'points';
    const goal = d.coopGoal || 1000;
    const current = goalType === 'hits' ? teamHits : teamScore;
    won = current >= goal;
    title = won ? '🎉 ¡Meta en equipo lograda!' : '🧡 ¡Gran trabajo juntos!';
    sub = `${d.icon} ${d.name} · Cooperativo`;
    state.stats.coopGames = (state.stats.coopGames || 0) + 1;
    if (won) state.stats.coopWins = (state.stats.coopWins || 0) + 1;
    const coopPlayers = match.names.map((name, i) => ({ name, score: match.scores[i], correct: match.pStats[i].correct }));
    renderCoopSummary($('resCoopSummary'), {
      won, goal, goalType, current,
      streak: match.coopStreak || 0,
      maxStreak: Math.max(match.coopMaxStreak || 0, ...match.pStats.map((ps) => ps.maxStreak || 0)),
      progressPct: Math.min(100, Math.round((current / Math.max(1, goal)) * 100)),
    }, coopPlayers);
    cw.classList.add('hidden');
  } else if (d.table) {
    $('resCoopSummary')?.classList.add('hidden');
    const best = Math.max(...match.scores);
    const ranking = match.names.map((_, i) => i).sort((a, b) => match.scores[b] - match.scores[a]);
    const winners = ranking.filter(i => match.scores[i] === best);
    won = winners.length === 1 && winners[0] === 0;
    title = (winners.length === 1 ? '🏆 Gana ' : '🤝 Empate · ') + winners.map(i => match.names[i]).join(' y ');
    sub = `Mejor puntuación · XP para ${match.names[0]}`;
    cw.classList.remove('hidden');
    cw.innerHTML = ranking.map(i => renderLocalCol(i, match.scores[i] === best)).join('');
    const tablePlayers = ranking.map((i) => ({
      name: match.names[i],
      chibi: match.chibis[i],
      score: match.scores[i],
      correct: match.pStats[i].correct,
      maxStreak: match.pStats[i].maxStreak,
      avgTimeMs: match.pStats[i].answers ? Math.round(match.pStats[i].totalTimeMs / match.pStats[i].answers) : 0,
    }));
    renderPodiumAndHighlights({
      ranking: tablePlayers,
      highlights: buildHighlightsFromPlayers(tablePlayers),
      title, subtitle: sub, hostLine: hostVoice.say('podium'),
    });
  } else if (d.twoPlayer) {
    won = match.scores[0] >= match.scores[1];
    title = match.scores[0] === match.scores[1] ? '🤝 ¡Empate en la mesa!' : `🏆 ¡Gana ${match.scores[0] > match.scores[1] ? match.names[0] : match.names[1]}!`;
    cw.classList.remove('hidden');
    cw.innerHTML = renderLocalCol(0, match.scores[0] >= match.scores[1]) + renderLocalCol(1, match.scores[1] >= match.scores[0]);
  } else if (d.bossHp) { bossDefeated = match.bossHp <= 0; won = bossDefeated; title = won ? `👑 ¡${bossById(state.selectedBoss).name} vencido!` : '⚡ ¡Buen intento frente al jefe!'; }
  else if (d.mastery) { sub = `${d.icon} ${d.name} · ${match.cat}`; if (masteryBonus) title = '🎯 ¡Maestría lograda!'; }

  audio.setTheme('victory');
  const rw = recordMatchResult(state, { mode: d.id, score: match.scores[0], correct: p0.correct, wrong: p0.wrong, maxStreak: p0.maxStreak, won, bossDefeated, perfectRound, bonusReward: masteryBonus, catHits: p0.catHits });
  audio.play(rw.leveledUp ? 'levelUp' : won ? 'victory' : 'defeat');
  if (won) launchConfetti();

  $('resTitle').textContent = title; $('resSub').textContent = sub;
  const leader = d.table ? match.scores.indexOf(Math.max(...match.scores)) : 0;
  const stats = match.pStats[leader];
  const leaderAcc = Math.round(100 * stats.correct / (stats.answers || 1));
  const coopTotalScore = match.scores.reduce((a, b) => a + b, 0);
  $('resScore').textContent = String(d.coop ? coopTotalScore : match.scores[leader]);
  $('resAcc').textContent = `${d.table ? leaderAcc : acc}%`; $('resReward').textContent = `+${rw.xpGain} XP · +${rw.starsGain}⭐`;
  const ul = $('resUnlocks'); ul.innerHTML = '';
  if (rw.leveledUp) ul.innerHTML += `<span class="badge badge-honey">⬆️ Nivel ${state.level} · ${escHtml(getRankTitle(state.level))}</span>`;
  if (masteryBonus) ul.innerHTML += `<span class="badge badge-honey">🎯 Bono maestría +150 XP</span>`;
  if (perfectRound) ul.innerHTML += `<span class="badge badge-honey">💎 ¡Ronda perfecta!</span>`;
  rw.newTrophies.forEach((t) => { ul.innerHTML += `<span class="badge badge-honey">${t.icon} ${escHtml(t.name)}</span>`; });
  rw.newAch.slice(0, 6).forEach((a) => { ul.innerHTML += `<span class="badge badge-cat">🏅 ${escHtml(a.name)}</span>`; });

  const rsWrap = $('resStageWrap');
  if (rsWrap) {
    if (!resStage) resStage = new CozyStage(rsWrap);
    resStage.setArena(resolveMatchArena(d));
    const leftId = d.table ? match.chibis[leader] : d.twoPlayer && match.scores[1] > match.scores[0] ? match.chibis[1] : match.chibis[0];
    resStage.setCharacters(leftId, match.chibis[1], match.isDual && !d.table, state.equipped.accessory || 'none', 'none');
    resStage.trigger(d.table || won ? 'victory' : 'defeat', 'left');
    resStage.say(getCharacterQuip(leftId, d.table || won ? 'victory' : 'wrong'), 'left', 2200);
    if (match.isDual && !d.table) resStage.trigger(d.twoPlayer && match.scores[1] >= match.scores[0] ? 'victory' : 'defeat', 'right');
  }
  showResultsScreen();
}

function renderLocalCol(idx, win) {
  const ps = match.pStats[idx]; const tot = ps.correct + ps.wrong; const acc = tot ? Math.round((ps.correct / tot) * 100) : 0;
  return `<div class="compare-col${win ? ' winner' : ''}"><h3>${win ? '👑 ' : ''}${escHtml(match.names[idx])}</h3><dl><dt>Puntos</dt><dd>${match.scores[idx]}</dd><dt>Aciertos</dt><dd>${ps.correct}/${tot} (${acc}%)</dd><dt>Mejor racha</dt><dd>${ps.maxStreak} 🔥</dd><dt>Tiempo medio</dt><dd>${avgTimeSec(ps)}</dd><dt>Mejor categoría</dt><dd>${escHtml(bestCategory(ps.catHits))}</dd></dl></div>`;
}
function renderCompareCol(r, win) {
  const tot = r.correct + r.wrong; const acc = tot ? Math.round((r.correct / tot) * 100) : 0;
  return `<div class="compare-col${win ? ' winner' : ''}"><h3>${win ? '👑 ' : ''}${escHtml(r.name)}</h3><dl><dt>Puntos</dt><dd>${r.score}</dd><dt>Aciertos</dt><dd>${r.correct}/${tot} (${acc}%)</dd><dt>Mejor racha</dt><dd>${r.maxStreak} 🔥</dd><dt>Tiempo medio</dt><dd>${r.avgTimeMs ? `${(r.avgTimeMs / 1000).toFixed(1)}s` : '—'}</dd><dt>Mejor categoría</dt><dd>${escHtml(r.bestCat || '—')}</dd></dl></div>`;
}

// --- COLECCIÓN, RÉCORDS Y ONLINE ---
function renderCollection() {
  syncHeroPlayerPill();
  document.querySelectorAll('#colTabs [data-coltab]').forEach((b) => b.classList.toggle('active', b.dataset.coltab === activeColTab));
  const body = $('colBody'); if (!body) return;
  body.innerHTML = '<div class="cos-grid"></div>';
  const grid = body.firstChild;

  if (activeColTab === 'chibis') {
    CHIBIS.forEach((c) => {
      const owned = state.unlocked.chibis.includes(c.id);
      const eq = state.equipped.chibi === c.id;
      const el = document.createElement('div');
      el.className = `cos-card${eq ? ' equipped' : ''}`;
      el.innerHTML = `<div class="cos-avatar">${renderCharacterSVG(c.id)}</div><b>${escHtml(c.name)}</b><span class="muted">${escHtml(c.desc)}</span><button class="btn btn-sm ${eq ? 'btn-ok' : owned ? 'btn-soft' : 'btn-honey'}" type="button">${eq ? '✓ Activo' : owned ? 'Elegir' : `${c.cost}⭐`}</button>`;
      el.querySelector('button').onclick = () => {
        if (owned) { state.equipped.chibi = c.id; state.player1Chibi = c.id; }
        else if (state.stars >= c.cost) { state.stars -= c.cost; state.unlocked.chibis.push(c.id); state.equipped.chibi = c.id; state.player1Chibi = c.id; audio.play('unlock'); showToast(`🎉 ¡${c.name} se unió a tu mesa!`); }
        else return showToast(`Necesitas ${c.cost} estrellas.`);
        saveState(state); populatePlayerPickers(); renderCollection(); syncPreviewStage('select'); previewStage?.say(getCharacterQuip(c.id, 'greet'), 'left', 1400); syncMenuStage(false);
      };
      grid.appendChild(el);
    });
  } else if (activeColTab === 'accessories') {
    ACCESSORIES.forEach((a) => {
      const owned = state.unlocked.accessories.includes(a.id);
      const eq = (state.equipped.accessory || 'none') === a.id;
      const el = document.createElement('div');
      el.className = `cos-card${eq ? ' equipped' : ''}`;
      el.innerHTML = `<div style="font-size:32px;line-height:1.2">${a.icon}</div><b>${escHtml(a.name)}</b><button class="btn btn-sm ${eq ? 'btn-ok' : owned ? 'btn-soft' : 'btn-honey'}" type="button">${eq ? '✓ Activo' : owned ? 'Poner' : `${a.cost}⭐`}</button>`;
      el.querySelector('button').onclick = () => {
        if (owned) state.equipped.accessory = a.id;
        else if (state.stars >= a.cost) { state.stars -= a.cost; state.unlocked.accessories.push(a.id); state.equipped.accessory = a.id; audio.play('unlock'); showToast(`✨ ${a.name} desbloqueado`); }
        else return showToast(`Necesitas ${a.cost} estrellas.`);
        saveState(state); renderCollection(); syncPreviewStage('select'); syncMenuStage(false);
      };
      grid.appendChild(el);
    });
  } else {
    CELEBRATIONS.forEach((c) => {
      const owned = state.unlocked.celebrations.includes(c.id);
      const eq = (state.equipped.celebration || 'confeti') === c.id;
      const el = document.createElement('div');
      el.className = `cos-card${eq ? ' equipped' : ''}`;
      el.innerHTML = `<div style="font-size:32px;line-height:1.2">${c.icon}</div><b>${escHtml(c.name)}</b><span class="muted">${escHtml(c.desc)}</span><button class="btn btn-sm ${eq ? 'btn-ok' : owned ? 'btn-soft' : 'btn-honey'}" type="button">${eq ? '✓ Activo' : owned ? 'Equipar' : `${c.cost}⭐`}</button>`;
      el.querySelector('button').onclick = () => {
        if (owned) state.equipped.celebration = c.id;
        else if (state.stars >= c.cost) { state.stars -= c.cost; state.unlocked.celebrations.push(c.id); state.equipped.celebration = c.id; audio.play('unlock'); showToast(`✨ ${c.name} desbloqueado`); }
        else return showToast(`Necesitas ${c.cost} estrellas.`);
        saveState(state); renderCollection(); launchConfetti(c.id);
      };
      grid.appendChild(el);
    });
  }
}

function renderRecords() {
  const s = state.stats; const tot = s.correct + s.wrong; const acc = tot ? Math.round((s.correct / tot) * 100) : 0;
  const needXp = xpForNextLevel(state.level);
  const pct = Math.min(100, Math.round((state.xp / Math.max(1, needXp)) * 100));
  if ($('profileBody')) {
    $('profileBody').innerHTML = `
      <div class="rank-card">
        <div class="row-between">
          <strong>Nivel ${state.level} · ${escHtml(getRankTitle(state.level))}</strong>
          <span class="muted">${state.xp}/${needXp} XP</span>
        </div>
        <div class="mission-bar"><i style="width:${pct}%"></i></div>
      </div>
      <div class="results-stats" style="margin-top:8px">
        <div class="res-box"><span>Partidas</span><b>${s.games}</b></div>
        <div class="res-box"><span>Récord</span><b>${s.bestScore}</b></div>
        <div class="res-box"><span>Precisión</span><b>${acc}%</b></div>
      </div>`;
  }
  const mb = $('missionsBox');
  if (mb) {
    mb.innerHTML = '';
    state.missions.items.forEach((m) => {
      const done = m.progress >= m.target;
      const r = document.createElement('div'); r.className = 'mission-row';
      r.innerHTML = `<div style="flex:1"><b>${escHtml(m.title)}</b> (${m.progress}/${m.target})<div class="mission-bar"><i style="width:${Math.min(100, (m.progress / m.target) * 100)}%"></i></div></div><button class="btn btn-sm ${done && !m.claimed ? 'btn-ok' : 'btn-soft'}" ${!done || m.claimed ? 'disabled' : ''} type="button">${m.claimed ? '✓' : `+${m.reward}⭐`}</button>`;
      r.querySelector('button').onclick = () => { if (done && !m.claimed) { m.claimed = true; state.stars += m.reward; audio.play('bank'); audio.haptic([15, 25, 15], state.hapticsEnabled); saveState(state); renderRecords(); syncHeroPlayerPill(); launchConfetti(); showToast(`🎁 ¡Recompensa cobrada! +${m.reward}⭐`); } };
      mb.appendChild(r);
    });
  }
  const cm = $('catMasteryGrid');
  if (cm) {
    cm.innerHTML = CATEGORIES.map((c) => {
      const hits = s.categories[c.id] || 0;
      const width = Math.min(100, Math.round((hits / 25) * 100));
      return `<div class="mastery-row"><span>${c.label}</span><b>${hits}</b><div class="mission-bar"><i style="width:${width}%;background:${c.color}"></i></div></div>`;
    }).join('');
  }
  if ($('trophyCount')) $('trophyCount').textContent = `${state.trophies.length}/${TROPHIES.length}`;
  if ($('trophiesGrid')) $('trophiesGrid').innerHTML = TROPHIES.map((t) => `<div class="cos-card${state.trophies.includes(t.id) ? ' equipped' : ''}"><b>${state.trophies.includes(t.id) ? t.icon : '🔒'} ${escHtml(t.name)}</b><span class="muted">${escHtml(t.desc)}</span></div>`).join('');
  if ($('achCount')) $('achCount').textContent = `${state.achievements.length}/${ACHIEVEMENTS.length}`;
  document.querySelectorAll('#achFilterRow [data-achfilter]').forEach((b) => b.classList.toggle('active', b.dataset.achfilter === activeAchFilter));
  if ($('achGrid')) {
    const filtered = ACHIEVEMENTS.filter((a) => {
      const has = state.achievements.includes(a.id);
      if (activeAchFilter === 'done') return has;
      if (activeAchFilter === 'todo') return !has;
      return true;
    });
    $('achGrid').innerHTML = filtered.length
      ? filtered.map((a) => `<span class="chip${state.achievements.includes(a.id) ? ' active' : ''}" title="${escHtml(a.desc)}">${state.achievements.includes(a.id) ? '🏅' : '🔒'} ${escHtml(a.name)}</span>`).join('')
      : '<p class="muted">No hay logros en esta vista todavía.</p>';
  }
  if ($('bankSummary')) $('bankSummary').textContent = `${QUESTIONS.length} opción múltiple (${CATEGORIES.length} categorías) + ${V6_VF.length} V/F + ${V6_EMOJIS.length} Emojis + ${V6_APPROX.length} Aproximación + ${V6_MELODY.length} Melodías + ${BASTA_ITEMS.length} Basta · ${HANGMAN_WORDS.length} palabras de Ahorcado · ${HOT_POTATO_PROMPTS.length} de Papa Caliente.`;
}

// --- SALA CON AMIGOS EN VIVO (2 A 8 JUGADORES) ---
function syncOnlineIdentityUI() {
  if ($('inpOnlineName') && !$('inpOnlineName').value.trim()) {
    $('inpOnlineName').value = state.player1 || 'Cassiel';
  }
  if ($('selOnlineChibi') && !$('selOnlineChibi').value) {
    $('selOnlineChibi').value = state.player1Chibi || state.equipped.chibi || 'nova';
  }
}

function getOnlineProfile() {
  const name = ($('inpOnlineName')?.value || $('inpP1')?.value || state.player1 || 'Jugador').trim().slice(0, 18) || 'Jugador';
  const chibi = $('selOnlineChibi')?.value || state.player1Chibi || state.equipped.chibi || 'nova';
  return { name, chibi };
}

function setOnlineBanner(html) {
  const el = $('onlineStatusBanner');
  if (el) el.innerHTML = html;
}

function showOnlineJoinErr(msg) {
  const err = $('onlineJoinErr');
  if (!err) return;
  if (!msg) {
    err.classList.add('hidden');
    err.textContent = '';
    return;
  }
  err.textContent = `❌ ${msg}`;
  err.classList.remove('hidden');
}

function stopLivePolling() {
  if (livePollTimer) { clearTimeout(livePollTimer); clearInterval(livePollTimer); livePollTimer = null; }
  if (liveRevealTimer) { clearInterval(liveRevealTimer); liveRevealTimer = null; }
  if (liveCountdownTimer) { clearInterval(liveCountdownTimer); liveCountdownTimer = null; }
  livePollBusy = false;
}

function getSmartPollDelay(status) {
  if (status === 'countdown' || status === 'playing' || status === 'reveal') return 900;
  // Backoff progresivo en lobby/final cuando no hay cambios para cuidar KV gratuito
  if (liveUnchangedPolls >= 8) return 5000;
  if (liveUnchangedPolls >= 4) return 3500;
  return status === 'finished' ? 2500 : 2000;
}

function scheduleNextLivePoll(status) {
  if (livePollTimer) { clearTimeout(livePollTimer); livePollTimer = null; }
  if (!liveRoom || !liveToken) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const delay = getSmartPollDelay(status || liveRoom.status);
  livePollTimer = setTimeout(() => {
    if (liveRoom && liveToken && !document.hidden) pollLiveRoomNow();
  }, delay);
}

function startLivePolling() {
  scheduleNextLivePoll(liveRoom?.status || 'lobby');
}

async function probeLiveRoomsLazy() {
  try {
    const res = await apiProbeRooms();
    liveModeAvailable = Boolean(res && res.realtimeAvailable);
    if (liveModeAvailable) {
      setOnlineBanner('🌐 <b>Salas en vivo (2 a 8)</b> · Crea un código corto y juega sincronizado con tus amigos.');
    } else {
      setOnlineBanner('🔗 <b>Salas por código y enlace</b> · El servidor en tiempo real aún no está activado; usa el enlace para jugar las mismas preguntas.');
    }
  } catch {
    liveModeAvailable = false;
    setOnlineBanner('🔗 <b>Salas por código y enlace</b> · Sin conexión al servidor en tiempo real; usa el enlace para jugar las mismas preguntas.');
  }
}

function applyServerClock(serverNow) {
  if (Number.isFinite(Number(serverNow))) {
    liveClockOffset = Number(serverNow) - Date.now();
  }
}

function updateLivePollCadence(status) {
  scheduleNextLivePoll(status);
}

async function pollLiveRoomNow() {
  if (!liveRoom || !liveToken || livePollBusy) return;
  livePollBusy = true;
  try {
    const res = await apiGetRoom(liveRoom.code, liveToken);
    if (!res || !res.ok) {
      if (res?.status === 404) {
        showToast('La sala expiró o ya no existe.');
        leaveLiveRoomLocal(false);
        showHomeView();
      }
      return;
    }
    if (res.serverNow) applyServerClock(res.serverNow);
    if (res.room) {
      const upd = Number(res.room.updatedAt || 0);
      if (upd && upd === liveLastUpdatedAt) liveUnchangedPolls += 1;
      else { liveLastUpdatedAt = upd; liveUnchangedPolls = 0; }
      handleLiveRoomUpdate(res.room);
    }
  } catch {
    // fallo transitorio de red; reintenta con backoff
    liveUnchangedPolls = Math.min(10, liveUnchangedPolls + 1);
  } finally {
    livePollBusy = false;
    if (liveRoom && liveToken) scheduleNextLivePoll(liveRoom.status);
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (livePollTimer) { clearTimeout(livePollTimer); livePollTimer = null; }
    } else if (liveRoom && liveToken) {
      liveUnchangedPolls = 0;
      pollLiveRoomNow();
    }
  });
}

function leaveLiveRoomLocal(sendLeave = true) {
  if (sendLeave && liveRoom && liveToken) {
    apiRoomAction({ action: 'leave', code: liveRoom.code, token: liveToken }, { keepalive: true }).catch(() => {});
  }
  stopLivePolling();
  clearTimers();
  liveRoom = null;
  liveToken = '';
  liveRenderedKey = '';
  liveAnswerPending = false;
  if (match && match.isLiveOnline) match = null;
  clearLiveSession();
  $('onlineRevealOverlay')?.classList.add('hidden');
  $('countdownOverlay')?.classList.add('hidden');
  $('viewGame')?.classList.remove('online-live-game');
  $('resOnlineWait')?.classList.add('hidden');
  $('resPodium')?.classList.add('hidden');
  $('resHighlights')?.classList.add('hidden');
  $('resHostLine')?.classList.add('hidden');
  if ($('btnReplay')) $('btnReplay').classList.remove('hidden');
  if ($('onlineEntryGrid')) $('onlineEntryGrid').classList.remove('hidden');
  try {
    const u = new URL(location.href);
    if (u.searchParams.has('room')) {
      u.searchParams.delete('room');
      history.replaceState({}, '', u.pathname + (u.search || ''));
    }
  } catch {
    // ignorar
  }
}

function renderLiveCountdown(room) {
  const ov = $('countdownOverlay');
  const numEl = $('countdownNum');
  const labelEl = $('countdownLabel');
  const lineEl = $('countdownHostLine');
  if (!ov || !numEl) return;
  if (labelEl) labelEl.textContent = `Sala ${room.code} · ${room.activeCount || room.players.length} jugadores`;
  if (lineEl && !lineEl.dataset.matchKey) {
    lineEl.textContent = `«${hostVoice.say('intro')}»`;
    lineEl.dataset.matchKey = `${room.code}:${room.matchNum}`;
  }
  let lastShown = -1;
  const paint = () => {
    if (!liveRoom || liveRoom.status !== 'countdown') {
      ov.classList.add('hidden');
      if (liveCountdownTimer) { clearInterval(liveCountdownTimer); liveCountdownTimer = null; }
      return;
    }
    const remMs = (liveRoom.countdownUntil || 0) - (Date.now() + liveClockOffset);
    const val = remMs <= 0 ? 0 : Math.min(3, Math.ceil(remMs / 1000));
    if (val !== lastShown) {
      lastShown = val;
      numEl.textContent = val > 0 ? String(val) : '¡YA!';
      numEl.style.animation = 'none';
      void numEl.offsetWidth;
      numEl.style.animation = '';
      audio.play(val > 0 ? 'countdown' : 'go');
    }
    if (remMs <= 0) {
      ov.classList.add('hidden');
      if (liveCountdownTimer) { clearInterval(liveCountdownTimer); liveCountdownTimer = null; }
      pollLiveRoomNow();
    }
  };
  ov.classList.remove('hidden');
  paint();
  if (liveCountdownTimer) clearInterval(liveCountdownTimer);
  liveCountdownTimer = setInterval(paint, 120);
}

function handleLiveRoomUpdate(room) {
  const prevStatus = liveRoom?.status;
  const prevMatchNum = liveRoom?.matchNum || 1;
  liveRoom = room;
  liveModeAvailable = true;

  if (prevMatchNum !== room.matchNum) {
    hostVoice.reset();
    if ($('countdownHostLine')) delete $('countdownHostLine').dataset.matchKey;
  }

  if (prevStatus !== room.status || prevMatchNum !== room.matchNum) {
    updateLivePollCadence(room.status);
  }

  if (room.status === 'lobby') {
    $('countdownOverlay')?.classList.add('hidden');
    if (!$('onlineSheet').classList.contains('hidden')) {
      renderOnlineLobby();
    } else if (!match || match.isLiveOnline) {
      openSheet('onlineSheet');
      renderOnlineLobby();
    }
    return;
  }

  if (room.status === 'countdown') {
    closeSheet();
    $('onlineRevealOverlay')?.classList.add('hidden');
    renderLiveCountdown(room);
    return;
  }

  if (room.status === 'playing' || room.status === 'reveal') {
    $('countdownOverlay')?.classList.add('hidden');
    if (liveCountdownTimer) { clearInterval(liveCountdownTimer); liveCountdownTimer = null; }
    const needNewMatch =
      !match ||
      !match.isLiveOnline ||
      match.liveMatchNum !== room.matchNum ||
      match.onlineConfig?.code !== room.code;
    if (needNewMatch) {
      enterLiveOnlineMatch(room);
    }
    if (room.status === 'playing') {
      $('onlineRevealOverlay')?.classList.add('hidden');
      if (liveRevealTimer) { clearInterval(liveRevealTimer); liveRevealTimer = null; }
      renderLiveQuestionIfNeeded(room);
      updateHud();
    } else {
      renderLiveReveal(room);
      updateHud();
    }
    return;
  }

  if (room.status === 'finished') {
    $('countdownOverlay')?.classList.add('hidden');
    $('onlineRevealOverlay')?.classList.add('hidden');
    if (liveRevealTimer) { clearInterval(liveRevealTimer); liveRevealTimer = null; }
    renderLiveFinished(room);
  }
}

function enterLiveOnlineMatch(room) {
  audio.unlock();
  clearTimers();
  reqWakeLock();
  const c = room.config;
  const isCoop = c.playForm === 'coop';
  const def = {
    id: c.modeId || 'online',
    icon: c.modeIcon || (isCoop ? '🧡' : '🌐'),
    name: `${c.modeName || 'Clásico'}${isCoop ? ' Coop' : ''}`,
    group: 'Online',
    type: 'trivia',
    questions: c.rounds,
    time: c.timeSec || 15,
    arena: 'synthwave',
    coop: isCoop,
    coopGoal: c.coopGoal || 1000,
    coopGoalType: c.coopGoalType || 'points',
  };
  const rng = createSeededRng(c.seed);
  const bounds = diffBounds(c.diff || 'progresiva');
  let qs = buildQuestionsForFormat(c.format || 'classic', c.rounds, c.cat || '', bounds, rng, true, false);
  if (!qs.length) {
    qs = pickQuestions({ count: c.rounds, cat: '', minDiff: 1, maxDiff: 3, progressive: true, rng: createSeededRng(c.seed) });
  }
  const me = room.me || getOnlineProfile();
  const other = room.players.find((p) => !p.isSelf && !p.left) || null;
  match = {
    modeId: 'online',
    def,
    isOnline: true,
    isLiveOnline: true,
    liveMatchNum: room.matchNum || 1,
    onlineConfig: {
      edition: 11, code: room.code, rounds: c.rounds, cat: c.cat || '',
      diff: c.diff || 'progresiva', format: c.format || 'classic', seed: c.seed,
      timeSec: c.timeSec || 15, hostName: room.players.find((p) => p.isHost)?.name || me.name,
      hostChibi: room.players.find((p) => p.isHost)?.chibi || me.chibi,
    },
    rivalResult: null,
    rng: createSeededRng(c.seed),
    cat: c.cat || '',
    diffKey: c.diff || 'progresiva',
    format: c.format || 'classic',
    roundTime: c.timeSec || 15,
    seed: c.seed,
    names: [me.name, other ? other.name : 'Sala'],
    chibis: [me.chibi, other ? other.chibi : 'kaito'],
    scores: [me.score || 0, 0],
    pStats: [makePlayerStats(), makePlayerStats()],
    usedByPlayer: [{ f: Boolean(me.lifelines?.f), p: Boolean(me.lifelines?.p), s: Boolean(me.lifelines?.s) }, { f: false, p: false, s: false }],
    tacticsUsed: [{ shield: false, double: false, time: false }, { shield: false, double: false, time: false }],
    activeTactic: { shield: false, double: false },
    ladderBag: 0, ladderStep: 0,
    turn: 0, i: room.qIndex || 0, lives: 3, bossHp: 0, bossMaxHp: 0,
    racePos: [0, 0], feverMeter: 0, feverActive: false,
    paused: false, locked: false, left: c.timeSec || 15, maxTime: c.timeSec || 15, qStartAt: 0,
    cur: null, order: [0, 1, 2, 3], ruMod: null, questions: qs,
    suddenDeathRounds: 0, inSuddenDeath: false, currentBet: null,
    buzzLocked: false, stealAttempt: false, bombTime: 14, blitzLeft: 60, potatoTime: 11,
    cupStage: 0, hang: null, simon: null, isDual: false,
  };
  liveRenderedKey = '';
  liveAnswerPending = false;
  $('viewGame').inert = false;
  $('viewGame').classList.remove('table-game');
  $('viewGame').classList.add('online-live-game');
  $('tableScores').classList.remove('hidden');
  audio.startMusic('game');
  showGameScreen();

  const st = ensurePlayStage();
  if (st) {
    st.setArena(resolveMatchArena(def));
    st.setCharacters(me.chibi || 'nova', other?.chibi || 'kaito', false, state.equipped.accessory || 'none', 'none');
    st.setFever(false);
    st.highlightActiveTurn('left');
    st.trigger('enter', 'left');
  }
}

function pickLiveQuestionForRound(room, qIdx) {
  const customCat = room.specialCatByQ?.[qIdx];
  const adaptDiff = room.qDiffByQ?.[qIdx];
  if (customCat || adaptDiff) {
    const roundRng = createSeededRng(((room.config.seed >>> 0) ^ ((qIdx + 7) * 2654435761)) >>> 0);
    const diffNum = adaptDiff ? Math.max(1, Math.min(3, Number(adaptDiff))) : null;
    const pool = pickQuestions({
      count: 1,
      cat: customCat || room.config.cat || '',
      minDiff: diffNum || diffBounds(room.config.diff || 'progresiva').minDiff,
      maxDiff: diffNum || diffBounds(room.config.diff || 'progresiva').maxDiff,
      progressive: false,
      rng: roundRng,
    });
    if (pool && pool[0]) return pool[0];
  }
  return match.questions[Math.min(qIdx, Math.max(0, match.questions.length - 1))];
}

function renderLiveQuestionIfNeeded(room) {
  if (!match || !match.isLiveOnline) return;
  const key = `${room.matchNum}:${room.qIndex}`;
  if (liveRenderedKey === key) {
    if (room.me?.lifelines) {
      match.usedByPlayer[0] = {
        f: Boolean(room.me.lifelines.f),
        p: Boolean(room.me.lifelines.p),
        s: Boolean(room.me.lifelines.s),
      };
      updateLifelineButtons();
    }
    if (room.me?.answeredCurrent && !match.locked) {
      applyLiveSelfAnsweredUI(room.me.currentAnswer);
    }
    return;
  }

  clearTimers();
  liveRenderedKey = key;
  liveAnswerPending = false;
  const qIdx = Math.min(room.qIndex || 0, Math.max(0, match.questions.length - 1));
  const q = pickLiveQuestionForRound(room, qIdx);
  if (!q) return;
  match.questions[qIdx] = q;
  match.i = qIdx;
  match.cur = q;
  match.locked = false;
  match.qStartAt = performance.now();
  const sp = room.specialRound ? SPECIAL_ROUNDS[room.specialRound] : null;
  if (sp) {
    audio.play('special');
    state.stats.specialRounds = (state.stats.specialRounds || 0) + 1;
    saveState(state);
  }
  if (room.me?.lifelines) {
    match.usedByPlayer[0] = {
      f: Boolean(room.me.lifelines.f),
      p: Boolean(room.me.lifelines.p),
      s: Boolean(room.me.lifelines.s),
    };
  }
  const extra = room.me && room.me.extraTimeQ === qIdx ? 5000 : 0;
  match.maxTime = Math.max(3, ((room.qDurationMs || 15000) + extra) / 1000);
  const deadlineMs = (room.qStartedAt || Date.now()) + (room.qDurationMs || 15000) + extra;
  match.left = Math.max(0, (deadlineMs - (Date.now() + liveClockOffset)) / 1000);

  if (playStage && q.cat) {
    const aId = resolveMatchArena(match.def, catArena(q.cat));
    playStage.setArena(aId);
    $('stageArenaTag').textContent = arenaById(aId).name;
    playStage.setMood('idle', 'left');
  }

  hideSubPanels();
  $('qCat').textContent = sp ? `${sp.icon} ${sp.label} · ${q.cat}` : q.cat;
  $('qBadge').textContent = q.diff === 3 ? 'Difícil' : q.diff === 2 ? 'Media' : 'Fácil';
  $('qBadge').className = `badge badge-diff d${q.diff || 1}`;
  $('qText').textContent = q.q;
  if (room.team) {
    const unit = room.team.goalType === 'hits' ? 'aciertos' : 'pts';
    $('msgBar').textContent = sp ? `${sp.icon} ${sp.shortDesc}` : `🧡 Meta equipo: ${room.team.current}/${room.team.goal} ${unit}`;
    $('stageCallout').textContent = `🧡 ${room.team.current}/${room.team.goal} · 🔥${room.team.streak || 0}`;
  } else {
    $('msgBar').textContent = sp ? `${sp.icon} ${sp.shortDesc}` : '';
    $('stageCallout').textContent = sp ? `${sp.icon} ${sp.label}` : `${room.activeCount || room.players.length} en sala`;
  }
  audio.speakText(q.q, state.ttsEnabled);

  if (q.isApprox) {
    $('approxPanel').classList.remove('hidden');
    $('inpApprox').value = '';
    setTimeout(() => $('inpApprox').focus(), 60);
  } else {
    if (q.isMelody) { $('melodyBar').classList.remove('hidden'); audio.playMelodySeq(q.notes); }
    const opts = q.opts || [];
    const orderRng = createSeededRng(((room.config.seed >>> 0) ^ ((qIdx + 1) * 2654435761)) >>> 0);
    match.order = q.isVf ? [0, 1] : shuffle(opts.map((_, idx) => idx), orderRng);
    $('optsGrid').classList.remove('hidden');
    const box = $('optsGrid');
    box.innerHTML = '';
    match.order.forEach((origIdx, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt-btn';
      b.innerHTML = `<span class="key">${idx + 1}</span><span class="opt-text"></span><span class="opt-state" aria-hidden="true"></span>`;
      b.querySelector('.opt-text').textContent = opts[origIdx];
      b.onclick = () => answerTrivia(b, origIdx);
      box.appendChild(b);
    });
  }

  if (room.me?.answeredCurrent) {
    applyLiveSelfAnsweredUI(room.me.currentAnswer);
  }

  lastTimerSec = -1;
  updateLifelineButtons();
  updateHud();
  updateTimerUI(match.left, match.maxTime);
  announceSR(`Pregunta ${qIdx + 1}: ${q.q}`);
  fitQuestionLayout();
  requestAnimationFrame(fitQuestionLayout);
  tickTimer = setInterval(tick, 100);
}

function applyLiveSelfAnsweredUI(ansObj) {
  if (!match || !match.cur) return;
  match.locked = true;
  const q = match.cur;
  const choice = ansObj ? ansObj.choice : -1;
  Array.from($('optsGrid').children).forEach((el, k) => {
    el.disabled = true;
    const origIdx = match.order[k];
    const st = el.querySelector('.opt-state');
    if (origIdx === q.ans) {
      el.classList.add('ok');
      if (st) st.textContent = '✓';
    } else if (origIdx === choice && choice >= 0) {
      el.classList.add('bad');
      if (st) st.textContent = '✕';
    } else {
      el.classList.add('dim');
    }
  });
  if (ansObj?.skipped) {
    $('msgBar').textContent = '⏭️ Pregunta saltada · Esperando a los demás...';
  } else if (ansObj?.correct) {
    $('msgBar').textContent = `✅ +${ansObj.points || 0} pts · Esperando a los demás...`;
  } else {
    $('msgBar').textContent = `❌ Era: ${q.opts?.[q.ans] || '—'} · Esperando a los demás...`;
  }
  updateLifelineButtons();
}

async function submitLiveAnswer(btn, origIdx, skipped = false) {
  if (!match || !match.isLiveOnline || !liveRoom || !liveToken || match.locked || liveAnswerPending) return;
  match.locked = true;
  liveAnswerPending = true;
  const q = match.cur;
  const qIndex = liveRoom.qIndex;
  const ok = !skipped && origIdx === q.ans;
  const elapsedMs = Math.max(150, Math.round(performance.now() - (match.qStartAt || performance.now())));

  Array.from($('optsGrid').children).forEach((el, k) => {
    el.disabled = true;
    const st = el.querySelector('.opt-state');
    if (match.order[k] === q.ans) {
      el.classList.add('ok');
      if (st) st.textContent = '✓';
    } else if (el === btn) {
      el.classList.add('bad');
      if (st) st.textContent = '✕';
    } else {
      el.classList.add('dim');
    }
  });

  if (skipped) {
    audio.play('click');
    $('msgBar').textContent = `⏭️ Saltada · Era: ${q.opts?.[q.ans] || '—'}`;
  } else if (ok) {
    if (q.cat && match.pStats?.[0]?.catHits) {
      match.pStats[0].catHits[q.cat] = (match.pStats[0].catHits[q.cat] || 0) + 1;
    }
    audio.play('correct');
    audio.playCharVoice(match.chibis?.[0] || 'nova', 'correct');
    audio.haptic(12, state.hapticsEnabled);
    playStage?.trigger('correct', 'left');
    const fast = elapsedMs <= 4500;
    const line = hostVoice.say(fast ? 'fast' : 'correct');
    $('msgBar').textContent = `✅ ${line}`;
  } else {
    audio.play('wrong');
    audio.playCharVoice(match.chibis?.[0] || 'nova', 'wrong');
    audio.haptic([30, 20, 30], state.hapticsEnabled);
    screenShake();
    playStage?.trigger('wrong', 'left');
    $('msgBar').textContent = `❌ Era: ${q.opts?.[q.ans] || '—'}. ${hostVoice.say('wrong')}`;
  }
  updateLifelineButtons();

  try {
    const res = await apiRoomAction({
      action: 'answer',
      code: liveRoom.code,
      token: liveToken,
      qIndex,
      choice: skipped ? -1 : origIdx,
      correct: ok,
      timeMs: elapsedMs,
      skipped,
    });
    if (res.serverNow) applyServerClock(res.serverNow);
    if (res.ok && res.room) {
      const meAns = res.room.me?.currentAnswer;
      if (meAns && !skipped && ok && meAns.points) {
        showScorePopup(`+${meAns.points}`, meAns.points >= 200 ? 'gold' : 'ok');
      }
      if (meAns) applyLiveSelfAnsweredUI(meAns);
      handleLiveRoomUpdate(res.room);
    } else if (res.error) {
      showToast(res.error);
    }
  } catch {
    showToast('Sin conexión al enviar respuesta. Reintentando...');
  } finally {
    liveAnswerPending = false;
  }
}

function renderPodiumAndHighlights({ ranking, highlights, title, subtitle, hostLine }) {
  const podiumEl = $('resPodium');
  if (podiumEl) {
    if (ranking.length >= 2) {
      const slots = [
        ranking[1] ? { ...ranking[1], rank: 2, medal: '🥈' } : null,
        ranking[0] ? { ...ranking[0], rank: 1, medal: '👑' } : null,
        ranking[2] ? { ...ranking[2], rank: 3, medal: '🥉' } : null,
      ].filter(Boolean);
      podiumEl.classList.remove('hidden');
      podiumEl.classList.toggle('is-2p', ranking.length === 2);
      podiumEl.innerHTML = slots.map((p) => `
        <div class="podium-col rank-${p.rank}">
          <span class="podium-medal" aria-hidden="true">${p.medal}</span>
          <div class="podium-avatar">${renderCharacterSVG(p.chibi || 'nova')}</div>
          <span class="podium-name">${escHtml(p.name)}</span>
          <div class="podium-block">${p.score}<small>pts</small></div>
        </div>`).join('');
    } else {
      podiumEl.classList.add('hidden');
      podiumEl.classList.remove('is-2p');
      podiumEl.innerHTML = '';
    }
  }
  const hlEl = $('resHighlights');
  if (hlEl) {
    if (highlights && highlights.length) {
      hlEl.classList.remove('hidden');
      hlEl.innerHTML = highlights.slice(0, 4).map((h) => `
        <div class="highlight-chip">
          <small>${h.icon} ${escHtml(h.label)}</small>
          <b>${escHtml(h.value)}</b>
        </div>`).join('');
    } else {
      hlEl.classList.add('hidden');
      hlEl.innerHTML = '';
    }
  }
  const hlLine = $('resHostLine');
  if (hlLine) {
    hlLine.textContent = hostLine ? `«${hostLine}»` : '';
    hlLine.classList.toggle('hidden', !hostLine);
  }
  lastResultCardData = { title, subtitle, hostLine, ranking, highlights: highlights || [] };
}

function buildHighlightsFromPlayers(players) {
  const out = [];
  if (!players.length) return out;
  const bestStreak = [...players].sort((a, b) => (b.maxStreak || 0) - (a.maxStreak || 0))[0];
  if (bestStreak && bestStreak.maxStreak > 0) {
    out.push({ icon: '🔥', label: 'Mejor racha', value: `${bestStreak.name} (${bestStreak.maxStreak})` });
  }
  const fastestPool = players.filter((p) => (p.correct || 0) > 0 && (p.bestTimeMs || p.avgTimeMs) > 0);
  if (fastestPool.length) {
    const fastest = fastestPool.sort((a, b) => (a.bestTimeMs || a.avgTimeMs) - (b.bestTimeMs || b.avgTimeMs))[0];
    const ms = fastest.bestTimeMs || fastest.avgTimeMs;
    out.push({ icon: '⚡', label: 'Más rápido', value: `${fastest.name} (${(ms / 1000).toFixed(1)}s)` });
  }
  const bestAcc = [...players].sort((a, b) => (b.correct || 0) - (a.correct || 0))[0];
  if (bestAcc && bestAcc.correct > 0) {
    out.push({ icon: '🎯', label: 'Más aciertos', value: `${bestAcc.name} (${bestAcc.correct})` });
  }
  const comeback = [...players].sort((a, b) => (b.comebackGain || 0) - (a.comebackGain || 0))[0];
  if (comeback && comeback.comebackGain > 0) {
    out.push({ icon: '🚀', label: 'Gran remontada', value: `${comeback.name} (+${comeback.comebackGain})` });
  }
  return out;
}

function renderLiveReveal(room) {
  if (!match || !match.isLiveOnline) return;
  const ov = $('onlineRevealOverlay');
  if (!ov) return;
  clearTimers();
  const qIdx = room.qIndex || 0;
  const q = match.questions[qIdx];
  const ansLabel = q?.opts ? q.opts[q.ans] : '—';
  const isLast = qIdx + 1 >= room.config.rounds;
  $('onlineRevealTitle').textContent = `Ronda ${qIdx + 1}/${room.config.rounds} · Marcador`;
  $('onlineRevealAnswer').textContent = `Respuesta correcta: ${ansLabel}`;

  const hLine = $('onlineRevealHostLine');
  if (hLine) {
    const lineKey = `${room.matchNum}:${qIdx}`;
    if (hLine.dataset.key !== lineKey) {
      hLine.dataset.key = lineKey;
      const anyComeback = room.players.some((p) => (p.comebackGain || 0) > 0);
      const nextSp = room.nextSpecialRound ? SPECIAL_ROUNDS[room.nextSpecialRound] : null;
      const kind = nextSp ? `special_${nextSp.id}` : anyComeback ? 'comeback' : 'correct';
      hLine.textContent = `«${hostVoice.say(kind)}»`;
    }
    hLine.classList.remove('hidden');
  }

  const coopBar = $('coopRevealBar');
  if (coopBar) {
    if (room.team) renderCoopSummary(coopBar, room.team, []);
    else coopBar.classList.add('hidden');
  }

  const spBox = $('onlineRevealSpecial');
  if (spBox) {
    const nextSp = room.nextSpecialRound ? SPECIAL_ROUNDS[room.nextSpecialRound] : null;
    if (nextSp) {
      const chosenCat = room.specialCatByQ?.[qIdx + 1];
      spBox.textContent = `${nextSp.icon} Siguiente: ${nextSp.label}${chosenCat ? ` (${chosenCat})` : ` — ${nextSp.shortDesc}`}`;
      spBox.classList.remove('hidden');
    } else {
      spBox.classList.add('hidden');
    }
  }

  const pickBox = $('lastPickBox');
  const pickChips = $('lastPickChips');
  if (pickBox && pickChips) {
    const isPickRound = room.nextSpecialRound === 'last_picks' && !room.specialCatByQ?.[qIdx + 1];
    const canPick = isPickRound && (!room.lastPlacePickerId || room.lastPlacePickerId === room.meId || room.isHost);
    if (canPick && Array.isArray(room.pickerCats) && room.pickerCats.length) {
      pickBox.classList.remove('hidden');
      pickChips.innerHTML = '';
      room.pickerCats.forEach((catName) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chip';
        btn.textContent = catName;
        btn.onclick = async () => {
          btn.disabled = true;
          const res = await apiRoomAction({ action: 'pickCategory', code: room.code, token: liveToken, cat: catName });
          if (res.ok && res.room) handleLiveRoomUpdate(res.room);
        };
        pickChips.appendChild(btn);
      });
    } else {
      pickBox.classList.add('hidden');
    }
  }

  const list = $('onlineRevealList');
  if (list) {
    list.innerHTML = room.players.map((p, idx) => {
      const la = p.lastAnswer;
      let deltaHtml = '<span class="wait">Sin resp.</span>';
      if (la?.skipped) deltaHtml = '<span class="wait">Saltó</span>';
      else if (la?.correct) deltaHtml = `<span>+${la.points}</span>`;
      else if (la) deltaHtml = '<span class="miss">+0</span>';
      const rank = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : String(idx + 1);
      return `<div class="reveal-row${idx === 0 ? ' is-leader' : ''}${p.isSelf ? ' is-self' : ''}${p.left ? ' is-left' : ''}">
        <span class="reveal-rank">${rank}</span>
        <span class="lobby-avatar">${renderCharacterSVG(p.chibi || 'nova')}</span>
        <div class="reveal-info">
          <strong>${escHtml(p.name)}${p.isSelf ? ' (tú)' : ''}${p.left ? ' · salió' : ''}</strong>
          <small>✅ ${p.correct} · 🔥 ${p.streak}${la?.specialBonus ? ` · +${la.specialBonus} bono` : ''}</small>
        </div>
        <div class="reveal-score"><b>${p.score}</b>${deltaHtml}</div>
      </div>`;
    }).join('');
  }

  const advBtn = $('btnOnlineAdvance');
  if (advBtn) {
    advBtn.classList.toggle('hidden', !room.isHost);
    advBtn.textContent = isLast ? 'Ver ganador 🏆' : 'Siguiente pregunta →';
  }

  const updateCountdown = () => {
    if (!liveRoom || liveRoom.status !== 'reveal') return;
    const rem = Math.max(0, Math.ceil(((liveRoom.revealUntil || 0) - (Date.now() + liveClockOffset)) / 1000));
    $('onlineRevealCountdown').textContent = isLast
      ? `Mostrando resultados en ${rem}s...`
      : `Siguiente pregunta en ${rem}s...`;
  };
  updateCountdown();
  if (liveRevealTimer) clearInterval(liveRevealTimer);
  liveRevealTimer = setInterval(updateCountdown, 300);
  ov.classList.remove('hidden');
}

function renderLiveFinished(room) {
  clearTimers();
  const players = room.players || [];
  const isCoop = Boolean(room.team);
  const bestScore = players.length ? Math.max(...players.map((p) => p.score || 0)) : 0;
  const winners = players.filter((p) => (p.score || 0) === bestScore && !p.left);
  const me = players.find((p) => p.isSelf) || players[0];
  const won = isCoop ? Boolean(room.team.won) : Boolean(me && winners.some((w) => w.id === me.id));
  const title = isCoop
    ? (room.team.won ? '🎉 ¡Ganaron en equipo!' : '🧡 ¡Casi lo logran juntos!')
    : winners.length > 1
      ? `🤝 Empate · ${winners.map((w) => w.name).join(' y ')}`
      : winners.length === 1
        ? `🏆 ¡Gana ${winners[0].name}!`
        : '🏁 Partida terminada';
  const sub = `${room.config.modeIcon || '⚡'} ${room.config.modeName || 'Clásico'} · Sala ${room.code} · ${room.config.rounds} rondas`;

  $('btnChallengeFriend')?.classList.add('hidden');
  $('btnCopyResultUrl')?.classList.add('hidden');
  const cw = $('resCompareWrap');
  if (isCoop) {
    cw.classList.add('hidden');
    cw.innerHTML = '';
    $('resPodium')?.classList.add('hidden');
    renderCoopSummary($('resCoopSummary'), room.team, players);
  } else {
    $('resCoopSummary')?.classList.add('hidden');
    cw.classList.remove('hidden');
    cw.innerHTML = players.map((p) => {
      const tot = (p.correct || 0) + (p.wrong || 0);
      const acc = tot ? Math.round(((p.correct || 0) / tot) * 100) : 0;
      const isWin = (p.score || 0) === bestScore && !p.left;
      return `<div class="compare-col${isWin ? ' winner' : ''}"><h3>${isWin ? '👑 ' : ''}${escHtml(p.name)}${p.isSelf ? ' (tú)' : ''}</h3><dl><dt>Puntos</dt><dd>${p.score}</dd><dt>Aciertos</dt><dd>${p.correct}/${tot} (${acc}%)</dd><dt>Mejor racha</dt><dd>${p.maxStreak} 🔥</dd><dt>Tiempo medio</dt><dd>${p.avgTimeMs ? `${(p.avgTimeMs / 1000).toFixed(1)}s` : '—'}</dd></dl></div>`;
    }).join('');
  }

  let rw = { xpGain: 0, starsGain: 0, leveledUp: false, newTrophies: [], newAch: [] };
  if (liveResultRecordedMatch !== room.matchNum && me) {
    liveResultRecordedMatch = room.matchNum;
    if (isCoop) {
      state.stats.coopGames = (state.stats.coopGames || 0) + 1;
      if (won) state.stats.coopWins = (state.stats.coopWins || 0) + 1;
    } else if (won) {
      state.stats.onlineWins = (state.stats.onlineWins || 0) + 1;
    }
    rw = recordMatchResult(state, {
      mode: room.config.modeId || 'online', score: me.score || 0, correct: me.correct || 0, wrong: me.wrong || 0,
      maxStreak: me.maxStreak || 0, won, bossDefeated: false,
      perfectRound: (me.correct || 0) >= 6 && (me.wrong || 0) === 0, bonusReward: 0,
      catHits: match?.pStats?.[0]?.catHits || {},
    });
    const rivalBest = players.find((p) => !p.isSelf);
    recordOnlineHistory(state, {
      code: room.code, score: isCoop ? room.team.score : (me.score || 0),
      rival: isCoop ? `Coop ${room.team.current}/${room.team.goal}` : (rivalBest ? `${rivalBest.name}: ${rivalBest.score}` : 'Sala'),
      date: todayISO(),
    });
    audio.setTheme('victory');
    audio.play(rw.leveledUp ? 'levelUp' : won ? 'victory' : 'defeat');
    if (won || !isCoop) launchConfetti();
  }

  const meTot = (me?.correct || 0) + (me?.wrong || 0);
  const meAcc = meTot ? Math.round(((me.correct || 0) / meTot) * 100) : 0;
  const hostLine = hostVoice.say('podium');
  $('resTitle').textContent = title;
  $('resSub').textContent = sub;
  $('resScore').textContent = String(isCoop ? room.team.score : (me?.score || 0));
  $('resAcc').textContent = `${meAcc}%`;
  $('resReward').textContent = rw.xpGain ? `+${rw.xpGain} XP · +${rw.starsGain}⭐` : '¡Partida lista!';

  const highlights = buildHighlightsFromPlayers(players);
  if (isCoop) {
    renderPodiumAndHighlights({ ranking: [], highlights, title, subtitle: sub, hostLine });
  } else {
    renderPodiumAndHighlights({ ranking: players, highlights, title, subtitle: sub, hostLine });
  }

  const replayBtn = $('btnReplay');
  const waitHint = $('resOnlineWait');
  if (replayBtn) {
    replayBtn.classList.toggle('hidden', !room.isHost);
    replayBtn.textContent = '🔁 Revancha en esta sala';
  }
  if (waitHint) {
    waitHint.classList.toggle('hidden', Boolean(room.isHost));
  }

  const rsWrap = $('resStageWrap');
  if (rsWrap && winners[0]) {
    if (!resStage) resStage = new CozyStage(rsWrap);
    resStage.setArena('synthwave');
    resStage.setCharacters(winners[0].chibi || 'nova', players[1]?.chibi || 'kaito', false, state.equipped.accessory || 'none', 'none');
    resStage.trigger('victory', 'left');
    resStage.say(getCharacterQuip(winners[0].chibi || 'nova', 'victory'), 'left', 2200);
  }
  showResultsScreen();
}

function renderOnlineLobby() {
  const card = $('onlineLobbyCard'); if (!card) return;
  const entry = $('onlineEntryGrid');
  const playersList = $('lobbyPlayersList');
  const waitHint = $('lobbyWaitHint');
  const startBtn = $('btnStartOnline');
  const codeBtn = $('btnCopyRoomCode');
  const waBtn = $('btnShareWhatsApp');
  const rivalBanner = $('lobbyRivalryBanner');
  const rv = $('lobbyRivalBox');

  if (liveRoom) {
    card.classList.remove('hidden');
    if (entry) entry.classList.add('hidden');
    const c = liveRoom.config;
    $('lobbyCodeBadge').textContent = liveRoom.code;
    $('lobbyTitle').textContent = `Sala en vivo · ${liveRoom.activeCount}/${liveRoom.maxPlayers} jugadores`;
    const fmt = FORMATS.find((f) => f.id === (c.format || 'classic'));
    $('lobbyMeta').textContent = `${c.rounds} rondas · ${c.timeSec || 15}s · ${fmt ? fmt.label.replace(/^[^\s]+\s/, '') : 'Clásico'} · ${c.cat || 'Todas'} · ${c.diff}`;
    if (codeBtn) codeBtn.classList.remove('hidden');
    if (waBtn) waBtn.classList.remove('hidden');
    if (rv) rv.classList.add('hidden');
    if (rivalBanner) {
      let banter = '';
      for (let i = 0; i < liveRoom.players.length && !banter; i++) {
        for (let j = i + 1; j < liveRoom.players.length && !banter; j++) {
          const a = liveRoom.players[i];
          const b = liveRoom.players[j];
          banter = getRivalryBanter(a.chibi, a.name, b.chibi, b.name);
        }
      }
      rivalBanner.textContent = banter;
      rivalBanner.classList.toggle('hidden', !banter);
    }
    if (playersList) {
      playersList.classList.remove('hidden');
      playersList.innerHTML = liveRoom.players.map((p) => {
        const tag = p.isHost ? '👑 Anfitrión' : p.isSelf ? 'Tú' : p.left ? 'Salió' : 'Listo';
        return `<div class="lobby-player-chip${p.isSelf ? ' is-self' : ''}${p.left ? ' is-left' : ''}">
          <span class="lobby-avatar">${renderCharacterSVG(p.chibi || 'nova')}</span>
          <div class="lobby-player-meta"><strong>${escHtml(p.name)}</strong><small>${tag}</small></div>
        </div>`;
      }).join('');
    }
    if (startBtn) {
      const canStart = liveRoom.isHost && liveRoom.activeCount >= 2;
      startBtn.classList.toggle('hidden', !liveRoom.isHost);
      startBtn.disabled = !canStart;
      startBtn.textContent = liveRoom.activeCount >= 2
        ? `¡Empezar partida (${liveRoom.activeCount})!`
        : 'Esperando al menos 2...';
    }
    if (waitHint) {
      waitHint.classList.toggle('hidden', liveRoom.isHost);
      waitHint.textContent = '⏳ Esperando a que el anfitrión inicie la partida...';
    }
    return;
  }

  if (entry) entry.classList.remove('hidden');
  if (playersList) { playersList.classList.add('hidden'); playersList.innerHTML = ''; }
  if (waitHint) waitHint.classList.add('hidden');
  if (codeBtn) codeBtn.classList.add('hidden');
  if (waBtn) waBtn.classList.add('hidden');
  if (rivalBanner) rivalBanner.classList.add('hidden');
  if (startBtn) {
    startBtn.classList.remove('hidden');
    startBtn.disabled = false;
    startBtn.textContent = '¡Jugar este duelo!';
  }

  if (!onlineSession) { card.classList.add('hidden'); return; }
  const c = onlineSession.config; card.classList.remove('hidden');
  $('lobbyCodeBadge').textContent = c.code;
  $('lobbyTitle').textContent = `Sala de ${c.hostName}`;
  const fmt = FORMATS.find((f) => f.id === (c.format || 'classic'));
  $('lobbyMeta').textContent = `${c.rounds} rondas · ${fmt ? fmt.label.replace(/^[^\s]+\s/, '') : 'Clásico'} · Categoría: ${c.cat || 'Todas'} · Dificultad: ${c.diff}`;
  if (onlineSession.rivalResult) { rv.classList.remove('hidden'); rv.textContent = `🏆 Puntaje a vencer de ${onlineSession.rivalResult.name}: ${onlineSession.rivalResult.score} pts`; }
  else rv.classList.add('hidden');
}

function renderOnlineHistory() {
  const list = $('onlineHistoryList'); if (!list) return;
  list.innerHTML = state.onlineHistory?.length
    ? state.onlineHistory.map((h) => `<div class="history-item"><b>${escHtml(h.code)}</b><span>${Number(h.score) || 0} pts vs ${escHtml(h.rival)}</span><span class="muted">${escHtml(h.date)}</span></div>`).join('')
    : '<p class="muted">Aún no has jugado salas con código. ¡Crea la primera y reta a un amigo!</p>';
}

function shareOrCopy(text, title, btn, okLabel) {
  if (navigator.share) {
    navigator.share({ title, text }).catch(() => copyText(text, btn, okLabel));
    return;
  }
  copyText(text, btn, okLabel);
}

function copyText(text, btn, okLabel) {
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => { const p = btn.textContent; btn.textContent = okLabel; setTimeout(() => (btn.textContent = p), 1800); }).catch(() => showToast(text));
  else showToast(text);
}

// --- EVENTOS ---
function wireEvents() {
  $('homePlayFormBar')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-homeform]');
    if (!btn || btn.disabled) return;
    const f = btn.dataset.homeform;
    audio.unlock(); audio.play('click'); audio.haptic(8, state.hapticsEnabled);
    state.preferredPlayForm = f;
    saveState(state);
    syncHomePlayFormBar();
    pulseStartCta();
  });
  $('btnStartGame').onclick = () => {
    audio.unlock(); audio.play('click');
    const mode = resolveMode(selectedModeId);
    const activeForm = getEffectiveHomePlayForm(mode);
    if (activeForm === 'solo') {
      startMode(mode.id, { playForm: 'solo' });
    } else {
      openPlayFormSheet(mode.id);
    }
  };
  $('btnQuickJoinCode')?.addEventListener('click', () => {
    audio.unlock(); audio.play('click');
    pendingOnlineLaunch = null;
    openSheet('onlineSheet');
    requestAnimationFrame(() => $('inpJoinCode')?.focus());
  });
  $('playFormList')?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-playform]');
    if (!card || card.disabled) return;
    const f = card.dataset.playform;
    audio.unlock(); audio.play('click');
    formSelectedPlayForm = f;
    state.preferredPlayForm = f;
    saveState(state);
    $('formTableSetup')?.classList.add('hidden');
    syncHomePlayFormBar();
    renderPlayFormSheet();
  });
  $('btnFormGoSolo')?.addEventListener('click', () => {
    state.preferredPlayForm = 'solo';
    saveState(state);
    closeSheet('playFormSheet');
    startMode(formSheetModeId, { playForm: 'solo' });
  });
  $('btnFormGoOnline')?.addEventListener('click', () => {
    const mode = resolveMode(formSheetModeId);
    const cfg = getModePlayConfig(mode);
    const f = formSelectedPlayForm === 'coop' ? 'coop' : 'competitive';
    state.preferredPlayForm = f;
    saveState(state);
    pendingOnlineLaunch = {
      modeId: mode.id,
      modeName: mode.name,
      modeIcon: mode.icon,
      playForm: f,
      rounds: Math.max(4, Math.min(20, Number(mode.questions) || 10)),
      timeSec: Math.max(6, Math.min(30, Number(mode.time) || 15)),
      cat: mode.mastery ? (selectedCat || '') : '',
      diff: mode.minDiff ? 'dificil' : 'progresiva',
      minDiff: mode.minDiff || 1,
      multiplier: mode.multiplier || 1,
      coopGoal: f === 'coop' ? (cfg.coop?.goal || 1000) : 1000,
      coopGoalType: f === 'coop' ? (cfg.coop?.goalType || 'points') : 'points',
      coopGoalLabel: f === 'coop' ? (cfg.coop?.goalLabel || '') : '',
    };
    if ($('selOnRounds')) {
      const rVal = String(pendingOnlineLaunch.rounds);
      if (!Array.from($('selOnRounds').options).some((o) => o.value === rVal)) {
        const opt = document.createElement('option');
        opt.value = rVal; opt.textContent = `${rVal} rondas`;
        $('selOnRounds').appendChild(opt);
      }
      $('selOnRounds').value = rVal;
    }
    if ($('selOnTime')) {
      const tVal = String(pendingOnlineLaunch.timeSec);
      if (!Array.from($('selOnTime').options).some((o) => o.value === tVal)) {
        const opt = document.createElement('option');
        opt.value = tVal; opt.textContent = `⏱️ ${tVal}s por pregunta`;
        $('selOnTime').appendChild(opt);
      }
      $('selOnTime').value = tVal;
    }
    if ($('selOnDiff')) $('selOnDiff').value = pendingOnlineLaunch.diff;
    closeSheet('playFormSheet');
    openSheet('onlineSheet');
  });
  $('formTableSize')?.addEventListener('change', () => {
    const seats = Number($('formTableSize')?.value) || 2;
    renderFormPlayerNames(seats, false, true);
  });
  $('btnFormGoLocal')?.addEventListener('click', () => {
    const mode = resolveMode(formSheetModeId);
    const cfg = getModePlayConfig(mode);
    const f = formSelectedPlayForm === 'coop' ? 'coop' : 'competitive';
    state.preferredPlayForm = f;
    saveState(state);
    const fixed2p = Boolean(cfg[f]?.localFixed2p);
    const seats = fixed2p ? 2 : (Number($('formTableSize')?.value) || 4);
    const panel = $('formTableSetup');
    if (panel) panel.classList.remove('hidden');
    renderFormPlayerNames(seats, fixed2p, false);
    const inputs = Array.from($('formPlayerNames')?.querySelectorAll('input') || []);
    const firstEmpty = inputs.find((inp) => !inp.value.trim()) || inputs[0];
    if (firstEmpty) {
      requestAnimationFrame(() => {
        firstEmpty.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstEmpty.focus();
      });
    }
  });
  $('btnFormStartLocal')?.addEventListener('click', () => {
    const mode = resolveMode(formSheetModeId);
    const cfg = getModePlayConfig(mode);
    const f = formSelectedPlayForm === 'coop' ? 'coop' : 'competitive';
    const fixed2p = Boolean(cfg[f]?.localFixed2p);
    const seats = fixed2p ? 2 : (Number($('formTableSize')?.value) || 2);
    const inputs = Array.from($('formPlayerNames')?.querySelectorAll('input') || []);
    const rawNames = inputs.map((inp) => inp.value);
    const res = normalizePlayerNames(rawNames, seats);
    if (!res.ok) {
      const errEl = $('formNamesErr');
      if (errEl) {
        errEl.textContent = `Escribe el nombre del Jugador ${res.missingIndex + 1} para empezar.`;
        errEl.classList.remove('hidden');
      }
      const badInput = inputs[res.missingIndex];
      if (badInput) {
        badInput.classList.remove('input-invalid');
        void badInput.offsetWidth;
        badInput.classList.add('input-invalid');
        badInput.focus();
      }
      audio.play('wrong');
      return;
    }
    persistTableNames(state, res.names);
    state.preferredPlayForm = f;
    saveState(state);
    if ($('inpP1')) $('inpP1').value = res.names[0];
    if ($('inpP2') && res.names[1]) $('inpP2').value = res.names[1];
    syncHeroPlayerPill();
    closeSheet('playFormSheet');
    startMode(formSheetModeId, {
      playForm: f,
      tableSeats: fixed2p ? 0 : seats,
      playerNames: res.names,
    });
  });
  $('btnOpenCharSheet').onclick = () => { audio.unlock(); audio.play('click'); openSheet('charSheet'); };
  $('btnOpenMenuSheet').onclick = () => { audio.unlock(); audio.play('click'); openSheet('menuSheet'); };
  $('btnThemeToggle')?.addEventListener('click', () => {
    audio.unlock(); audio.play('click'); audio.haptic(8, state.hapticsEnabled);
    const isDark = (state.equipped.frame || 'neon') === 'fogata';
    if (!state.unlocked.frames.includes('fogata')) state.unlocked.frames.push('fogata');
    if (isDark) {
      state.equipped.frame = state.lastLightFrame && state.lastLightFrame !== 'fogata' ? state.lastLightFrame : 'neon';
    } else {
      state.lastLightFrame = state.equipped.frame || 'neon';
      state.equipped.frame = 'fogata';
    }
    saveState(state);
    applyFrame();
    renderSettingsCosmetics();
    showToast(isDark ? '☀️ Tema claro activado' : '🌙 Tema oscuro Noche de Fogata');
  });
  $('homeMissionBtn')?.addEventListener('click', () => {
    audio.unlock(); audio.play('click');
    openSheet('menuSheet');
    const tabBtn = document.querySelector('#menuTabs [data-menutab="progress"]');
    tabBtn?.click();
  });
  $('btnAllModes').onclick = () => { audio.unlock(); audio.play('click'); openSheet('modesSheet'); };
  $('btnBankEscalera')?.addEventListener('click', bankEscaleraPoints);

  $('btnNextQuick')?.addEventListener('click', () => {
    if (!pendingNextFn) return;
    if (nextTimeout) clearTimeout(nextTimeout);
    const fn = pendingNextFn;
    pendingNextFn = null;
    nextTimeout = null;
    $('btnNextQuick').classList.add('hidden');
    fn();
  });

  // Interacción táctil en la escena principal
  const pokeHero = () => {
    audio.unlock(); audio.play('taunt'); audio.haptic(8, state.hapticsEnabled);
    menuStage?.trigger('select', 'left');
    menuStage?.say(getCharacterQuip(state.player1Chibi || 'nova', 'greet'), 'left', 1600);
  };
  $('menuStageWrap')?.addEventListener('click', pokeHero);
  $('menuStageWrap')?.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pokeHero(); } });

  document.querySelectorAll('[data-close-sheet]').forEach((b) => {
    b.onclick = () => closeSheet(b.dataset.closeSheet);
  });
  ['charSheet', 'modesSheet', 'onlineSheet', 'menuSheet'].forEach((sid) => {
    const el = $(sid);
    if (el) el.addEventListener('click', (e) => { if (e.target === el) closeSheet(sid); });
  });

  document.querySelectorAll('#menuTabs [data-menutab]').forEach((b) => {
    b.onclick = () => {
      const t = b.dataset.menutab;
      document.querySelectorAll('#menuTabs [data-menutab]').forEach((x) => x.classList.toggle('active', x === b));
      $('menuTabSettings').classList.toggle('hidden', t !== 'settings');
      $('menuTabProgress').classList.toggle('hidden', t !== 'progress');
      $('menuTabHelp').classList.toggle('hidden', t !== 'help');
      const body = $('menuSheetBody'); if (body) body.scrollTop = 0;
      if (t === 'progress') renderRecords();
    };
  });

  $('achFilterRow')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-achfilter]');
    if (!b) return;
    activeAchFilter = b.dataset.achfilter;
    renderRecords();
  });

  $('btnRandomPair').onclick = () => {
    const ids = CHIBIS.filter((c) => state.unlocked.chibis.includes(c.id)).map((c) => c.id);
    if (ids.length >= 2) {
      const sh = shuffle(ids);
      $('selChibi1').value = sh[0]; $('selChibi2').value = sh[1];
      state.player1Chibi = sh[0]; state.player2Chibi = sh[1]; state.equipped.chibi = sh[0];
      saveState(state); syncPreviewStage('select'); syncMenuStage(false); renderCollection();
    }
  };
  ['inpP1', 'inpP2'].forEach((id) => {
    $(id)?.addEventListener('input', () => {
      state.player1 = ($('inpP1').value || 'Cassiel').trim().slice(0, 18);
      state.player2 = ($('inpP2').value || 'Luisa').trim().slice(0, 18);
      saveState(state); syncHeroPlayerPill();
    });
  });
  ['selChibi1', 'selChibi2'].forEach((id) => {
    $(id)?.addEventListener('change', () => {
      state.player1Chibi = $('selChibi1').value; state.player2Chibi = $('selChibi2').value;
      state.equipped.chibi = state.player1Chibi;
      saveState(state); syncPreviewStage('select'); syncMenuStage(false); renderCollection();
    });
  });

  document.querySelectorAll('#bossSelectRow [data-boss]').forEach((b) => {
    b.onclick = () => {
      state.selectedBoss = b.dataset.boss; saveState(state);
      document.querySelectorAll('#bossSelectRow [data-boss]').forEach((x) => x.classList.toggle('active', x === b));
      syncMenuStage(false);
    };
  });
  $('selRounds')?.addEventListener('change', updateStartSummary);
  $('btnCatAll')?.addEventListener('click', () => { selectedCat = ''; renderFormatAndCatChips(); updateStartSummary(); });
  document.querySelectorAll('#timeChips [data-t]').forEach((b) => {
    b.onclick = () => { selectedTime = Number(b.dataset.t); document.querySelectorAll('#timeChips [data-t]').forEach((x) => x.classList.toggle('active', x === b)); };
  });
  $('chkTtsMenu')?.addEventListener('change', () => { state.ttsEnabled = $('chkTtsMenu').checked; applyAudioUI(); saveState(state); });
  $('chkHapticsMenu')?.addEventListener('change', () => { state.hapticsEnabled = $('chkHapticsMenu').checked; saveState(state); if (state.hapticsEnabled) audio.haptic(15, true); });

  const toggleMute = () => { audio.unlock(); state.audio.muted = !state.audio.muted; applyAudioUI(); saveState(state); };
  $('btnMusicTop').onclick = toggleMute; $('btnMusicGame').onclick = toggleMute; $('btnToggleMute').onclick = toggleMute;
  const toggleTts = () => { state.ttsEnabled = !state.ttsEnabled; if (!state.ttsEnabled) audio.stopSpeak(); applyAudioUI(); saveState(state); };
  $('btnTtsGame').onclick = toggleTts;
  $('musicVolSlider').oninput = () => { audio.unlock(); state.audio.musicVol = Number($('musicVolSlider').value) / 100; applyAudioUI(); saveState(state); };
  $('sfxVolSlider').oninput = () => { audio.unlock(); state.audio.sfxVol = Number($('sfxVolSlider').value) / 100; applyAudioUI(); saveState(state); };
  document.querySelectorAll('#styleRow [data-style]').forEach((b) => {
    b.onclick = () => { audio.unlock(); state.musicStyle = b.dataset.style; audio.setStyle(state.musicStyle); applyAudioUI(); saveState(state); audio.play('click'); };
  });

  $('btnResumeGame').onclick = () => { if (state.savedMatch) startMode(state.savedMatch.modeId, { resumeData: state.savedMatch, cat: state.savedMatch.cat, diff: state.savedMatch.diffKey, format: state.savedMatch.format }); };
  $('btnDiscardGame').onclick = clearSavedMatch;

  $('btnPrevWin').onclick = () => { previewStage?.trigger('victory', 'left'); previewStage?.say(getCharacterQuip(state.equipped.chibi, 'victory'), 'left', 1400); audio.unlock(); audio.play('correct'); };
  $('btnPrevFail').onclick = () => { previewStage?.trigger('wrong', 'left'); previewStage?.say(getCharacterQuip(state.equipped.chibi, 'wrong'), 'left', 1400); audio.unlock(); audio.play('wrong'); };
  $('colTabs').onclick = (e) => { const b = e.target.closest('[data-coltab]'); if (b) { activeColTab = b.dataset.coltab; renderCollection(); } };

  const syncLiveProfileIfLobby = async () => {
    if (!liveRoom || !liveToken || liveRoom.status !== 'lobby') return;
    const prof = getOnlineProfile();
    try {
      const res = await apiRoomAction({ action: 'updateProfile', code: liveRoom.code, token: liveToken, ...prof });
      if (res.ok && res.room) handleLiveRoomUpdate(res.room);
    } catch { /* ignorar */ }
  };
  $('inpOnlineName')?.addEventListener('change', syncLiveProfileIfLobby);
  $('selOnlineChibi')?.addEventListener('change', syncLiveProfileIfLobby);

  $('btnCreateRoom').onclick = async () => {
    audio.unlock(); audio.play('click');
    showOnlineJoinErr('');
    const prof = getOnlineProfile();
    const launch = pendingOnlineLaunch || {};
    const rounds = Number($('selOnRounds').value) || launch.rounds || 10;
    const timeSec = Number($('selOnTime')?.value) || launch.timeSec || 15;
    const format = $('selOnFormat')?.value || 'classic';
    const cat = $('selOnCat').value || launch.cat || '';
    const diff = $('selOnDiff').value || launch.diff || 'progresiva';
    const seed = Math.floor(Math.random() * 0xffffffff);
    const btn = $('btnCreateRoom');
    btn.disabled = true;
    try {
      const res = await apiRoomAction({
        action: 'create', rounds, timeSec, format, cat, diff, seed,
        name: prof.name, chibi: prof.chibi,
        modeId: launch.modeId || 'clasico',
        modeName: launch.modeName || 'Clásico',
        modeIcon: launch.modeIcon || '⚡',
        playForm: launch.playForm || 'competitive',
        coopGoal: launch.coopGoal || 1000,
        coopGoalType: launch.coopGoalType || 'points',
        multiplier: launch.multiplier || 1,
        minDiff: launch.minDiff || 1,
      });
      if (res.realtimeAvailable && res.ok && res.room) {
        if (res.serverNow) applyServerClock(res.serverNow);
        liveModeAvailable = true;
        liveToken = res.token;
        liveRoom = res.room;
        liveResultRecordedMatch = 0;
        onlineSession = null;
        saveLiveSession({ code: res.code, token: res.token, playerId: res.playerId });
        setOnlineBanner('🌐 <b>Salas en vivo (2 a 8)</b> · Comparte el código corto o el enlace para que todos entren.');
        renderOnlineLobby();
        updateLivePollCadence(res.room.status);
        return;
      }
      liveModeAvailable = false;
      setOnlineBanner('🔗 <b>Salas por código y enlace</b> · El servidor en tiempo real aún no está activado; usa el enlace para jugar las mismas preguntas.');
    } catch {
      liveModeAvailable = false;
      setOnlineBanner('🔗 <b>Salas por código y enlace</b> · Sin conexión al servidor en tiempo real; usa el enlace.');
    } finally {
      btn.disabled = false;
    }

    onlineSession = {
      config: {
        edition: 11, code: generateRoomId(), rounds, format, cat, diff, seed,
        hostName: prof.name, hostChibi: prof.chibi,
      },
      rivalResult: null,
    };
    renderOnlineLobby();
  };

  $('btnJoinRoom').onclick = async () => {
    audio.unlock(); audio.play('click');
    showOnlineJoinErr('');
    const raw = ($('inpJoinCode')?.value || '').trim();
    if (!raw) { showOnlineJoinErr('Escribe el código CHP-XXXXX o pega el enlace de sala.'); return; }
    const liveCode = normalizeLiveCode(raw);
    if (liveCode) {
      const prof = getOnlineProfile();
      const saved = loadLiveSession();
      const reuseToken = saved && saved.code === liveCode ? saved.token : '';
      const btn = $('btnJoinRoom');
      btn.disabled = true;
      try {
        const res = await apiRoomAction({
          action: 'join', code: liveCode, token: reuseToken,
          name: prof.name, chibi: prof.chibi,
        });
        if (res.realtimeAvailable === false) {
          showOnlineJoinErr('El servidor de salas en vivo aún no está activado. Pide el enlace completo ?sala=.');
          return;
        }
        if (!res.ok) {
          showOnlineJoinErr(res.error || 'No se pudo unir a la sala.');
          return;
        }
        if (res.serverNow) applyServerClock(res.serverNow);
        liveModeAvailable = true;
        liveToken = res.token;
        liveRoom = res.room;
        onlineSession = null;
        saveLiveSession({ code: res.code, token: res.token, playerId: res.playerId });
        renderOnlineLobby();
        handleLiveRoomUpdate(res.room);
        updateLivePollCadence(res.room.status);
      } catch {
        showOnlineJoinErr('Sin conexión con el servidor de salas.');
      } finally {
        btn.disabled = false;
      }
      return;
    }
    try { onlineSession = parseRoomInput(raw); showOnlineJoinErr(''); renderOnlineLobby(); }
    catch (err) { showOnlineJoinErr(err.message); }
  };

  $('btnShareWhatsApp')?.addEventListener('click', () => {
    if (!liveRoom) return;
    const url = buildLiveRoomUrl(liveRoom.code);
    const text = `¡Únete a mi sala en Chispazo! Código: ${liveRoom.code}\n${url}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  });
  $('btnShareImage')?.addEventListener('click', async () => {
    if (!lastResultCardData) return;
    const canvas = renderResultCardCanvas(lastResultCardData);
    try {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('No se pudo crear la imagen.');
      const file = new File([blob], 'chispazo-resultado.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ title: 'Resultado Chispazo', files: [file] });
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'chispazo-resultado.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      showToast('🖼️ Imagen guardada para compartir');
    } catch {
      showToast('No se pudo compartir la imagen en este navegador.');
    }
  });
  $('btnCopyRoomCode')?.addEventListener('click', () => {
    if (!liveRoom) return;
    shareOrCopy(liveRoom.code, `Código de sala Chispazo: ${liveRoom.code}`, $('btnCopyRoomCode'), '✅ Copiado');
  });
  $('btnCopyRoomLink').onclick = () => {
    if (liveRoom) {
      const url = buildLiveRoomUrl(liveRoom.code);
      shareOrCopy(url, `Chispazo · Sala ${liveRoom.code}`, $('btnCopyRoomLink'), '✅ ¡Copiado!');
      return;
    }
    if (!onlineSession) return;
    const url = buildInviteUrl(onlineSession.config, onlineSession.rivalResult);
    shareOrCopy(url, `Chispazo · Sala ${onlineSession.config.code}`, $('btnCopyRoomLink'), '✅ ¡Copiado!');
  };
  $('btnStartOnline').onclick = async () => {
    if (liveRoom && liveToken) {
      const btn = $('btnStartOnline');
      btn.disabled = true;
      try {
        const res = await apiRoomAction({ action: 'start', code: liveRoom.code, token: liveToken });
        if (res.serverNow) applyServerClock(res.serverNow);
        if (res.ok && res.room) handleLiveRoomUpdate(res.room);
        else showToast(res.error || 'No se pudo iniciar la sala.');
      } catch {
        showToast('Sin conexión al iniciar la sala.');
      } finally {
        btn.disabled = false;
      }
      return;
    }
    if (onlineSession) startMode('online', { onlineConfig: onlineSession.config, rivalResult: onlineSession.rivalResult });
  };
  $('btnClearOnline').onclick = () => {
    if (liveRoom) {
      leaveLiveRoomLocal(true);
      renderOnlineLobby();
      return;
    }
    onlineSession = null;
    renderOnlineLobby();
  };
  $('btnOnlineAdvance')?.addEventListener('click', async () => {
    if (!liveRoom || !liveToken || !liveRoom.isHost) return;
    try {
      const res = await apiRoomAction({ action: 'advance', code: liveRoom.code, token: liveToken });
      if (res.serverNow) applyServerClock(res.serverNow);
      if (res.ok && res.room) handleLiveRoomUpdate(res.room);
    } catch {
      showToast('Sin conexión al avanzar.');
    }
  });
  $('btnCopyResultUrl').onclick = () => { if (lastOnlineResultUrl) shareOrCopy(lastOnlineResultUrl, 'Mi resultado en Chispazo', $('btnCopyResultUrl'), '✅ ¡Copiado!'); };

  $('btnChallengeFriend')?.addEventListener('click', () => {
    if (!match) return;
    const p0 = match.pStats[0];
    const cfg = match.onlineConfig || {
      edition: 11, code: generateRoomId(),
      rounds: Math.min(20, Math.max(4, match.questions.length || 10)),
      format: ['classic', 'mix', 'vf', 'emojis'].includes(match.format) ? match.format : 'classic',
      cat: match.cat || '',
      diff: match.diffKey || 'progresiva',
      seed: match.seed || Math.floor(Math.random() * 0xffffffff),
      hostName: match.names[0],
      hostChibi: match.chibis[0],
    };
    const myRes = { name: match.names[0], chibi: match.chibis[0], score: match.scores[0], correct: p0.correct, wrong: p0.wrong, maxStreak: p0.maxStreak, avgTimeMs: p0.answers ? Math.round(p0.totalTimeMs / p0.answers) : 0, bestCat: bestCategory(p0.catHits) };
    const url = buildInviteUrl(cfg, myRes);
    lastOnlineResultUrl = url;
    shareOrCopy(`¿Superas mis ${myRes.score} pts en Chispazo? ${url}`, 'Reto Chispazo', $('btnChallengeFriend'), '✅ ¡Reto copiado!');
  });

  $('btnHandoffReady').onclick = () => { $('viewGame').inert = false; $('handoffOverlay').classList.add('hidden'); renderCurrentStep(); };
  $('btnPlayMelody').onclick = () => { if (match?.cur?.notes) audio.playMelodySeq(match.cur.notes); };
  $('btnApproxSubmit').onclick = () => submitApprox(false);
  document.querySelectorAll('[data-bet]').forEach((b) => { b.onclick = () => { if (match?.def.type === 'auction') { const v = b.getAttribute('data-bet'); match.currentBet = v === 'double' ? 'double' : Number(v); audio.play('click'); renderCurrentStep(); } }; });
  const buzz = (side) => { if (match?.def.type === 'buzzer' && !match.buzzLocked) { match.buzzLocked = true; match.turn = side; audio.play('buzz'); renderCurrentStep(); } };
  $('btnBuzz1').onclick = () => buzz(0); $('btnBuzz2').onclick = () => buzz(1);
  document.querySelectorAll('.taunt-btn').forEach((b) => {
    b.onclick = () => {
      const msg = b.getAttribute('data-taunt');
      const side = b.getAttribute('data-side') || 'left';
      audio.unlock(); audio.play('taunt'); audio.haptic(8, state.hapticsEnabled);
      $('stageCallout').textContent = msg;
      playStage?.trigger('select', side);
      playStage?.say(msg, side, 1200);
    };
  });

  $('btnExitGame').onclick = () => {
    if (match && match.isLiveOnline) { leaveLiveRoomLocal(true); $('pauseModal').classList.add('hidden'); $('handoffOverlay').classList.add('hidden'); showHomeView(); return; }
    if (match && !match.isOnline && match.i < match.questions.length) saveInProgress();
    clearTimers(); match = null; $('pauseModal').classList.add('hidden'); $('handoffOverlay').classList.add('hidden'); showHomeView();
  };
  $('btnPauseGame').onclick = () => { if (!match || match.isLiveOnline) return; match.paused = !match.paused; $('pauseModal').classList.toggle('hidden', !match.paused); };
  $('btnResume').onclick = () => { if (!match) return; match.paused = false; $('pauseModal').classList.add('hidden'); };
  $('btnPauseQuit').onclick = () => $('btnExitGame').click();
  $('btnReplay').onclick = async () => {
    if (!match) return showHomeView();
    if (match.isLiveOnline && liveRoom && liveToken) {
      if (!liveRoom.isHost) return;
      const btn = $('btnReplay');
      btn.disabled = true;
      try {
        const res = await apiRoomAction({ action: 'rematch', code: liveRoom.code, token: liveToken });
        if (res.serverNow) applyServerClock(res.serverNow);
        if (res.ok && res.room) handleLiveRoomUpdate(res.room);
        else showToast(res.error || 'No se pudo iniciar la revancha.');
      } catch {
        showToast('Sin conexión al iniciar revancha.');
      } finally {
        btn.disabled = false;
      }
      return;
    }
    if (match.isOnline) startMode('online', { onlineConfig: match.onlineConfig, rivalResult: match.rivalResult });
    else startMode(match.modeId, {
      cat: match.def.mastery ? match.cat : match.cat,
      diff: match.diffKey,
      format: match.format,
      playForm: match.playForm,
      tableSeats: match.def.table ? match.names.length : 0,
      playerNames: match.def.twoPlayer ? [...match.names] : undefined,
      swapStarter: Boolean(match.def.twoPlayer),
    });
  };
  $('btnResMenu').onclick = () => {
    if (liveRoom) leaveLiveRoomLocal(true);
    showHomeView();
  };
  $('btnShare').onclick = () => {
    if (liveRoom) shareOrCopy(buildLiveRoomUrl(liveRoom.code), `Chispazo · Sala ${liveRoom.code}`, $('btnShare'), '✅ ¡Copiado!');
    else if (lastOnlineResultUrl) shareOrCopy(lastOnlineResultUrl, 'Chispazo', $('btnShare'), '✅ ¡Copiado!');
    else if (match?.def.table) shareOrCopy(`Chispazo · ${$('resTitle').textContent} · ${Math.max(...match.scores)} pts`, 'Chispazo', $('btnShare'), '✅ ¡Copiado!');
    else shareOrCopy(`Chispazo: ${match ? match.scores[0] : 0} pts en ${location.href}`, 'Chispazo', $('btnShare'), '✅ ¡Copiado!');
  };

  // Comodines clásicos
  $('btnFifty').onclick = () => {
    if (!match || match.locked) return; const u = match.usedByPlayer[currentOwner()]; if (u.f) return; u.f = true; updateLifelineButtons();
    audio.play('click');
    shuffle(match.order.map((o, idx) => ({ o, idx })).filter((x) => x.o !== match.cur.ans)).slice(0, 2).forEach((w) => {
      const btn = $('optsGrid').children[w.idx];
      if (btn) { btn.classList.add('dim', 'cut-out'); btn.disabled = true; }
    });
    if (match.isLiveOnline && liveRoom && liveToken) {
      apiRoomAction({ action: 'lifeline', code: liveRoom.code, token: liveToken, type: 'f' }).catch(() => {});
    }
  };
  $('btnPlus').onclick = () => {
    if (!match || match.locked) return;
    const u = match.usedByPlayer[currentOwner()]; if (u.p) return;
    u.p = true;
    match.left += 5;
    if (match.left > match.maxTime) match.maxTime = match.left;
    updateTimerUI(match.left, match.maxTime);
    const ts = $('timerStrip');
    if (ts && !prefersReducedMotion()) {
      ts.classList.remove('timer-boost');
      void ts.offsetWidth;
      ts.classList.add('timer-boost');
      setTimeout(() => ts.classList.remove('timer-boost'), 600);
    }
    updateLifelineButtons(); audio.play('fever'); showScorePopup('⏳ +5s', 'ok');
    if (match.isLiveOnline && liveRoom && liveToken) {
      if (liveRoom.me) liveRoom.me.extraTimeQ = liveRoom.qIndex;
      apiRoomAction({ action: 'lifeline', code: liveRoom.code, token: liveToken, type: 'p' })
        .then((res) => { if (res.ok && res.room) liveRoom = res.room; })
        .catch(() => {});
    }
  };
  $('btnSkip').onclick = () => {
    if (!match || match.locked) return;
    const u = match.usedByPlayer[currentOwner()]; if (u.s) return;
    u.s = true;
    if (match.isLiveOnline) {
      submitLiveAnswer(null, -1, true);
      return;
    }
    match.locked = true; clearTimers(); updateLifelineButtons();
    const qc = $('heroQCard');
    if (qc && !prefersReducedMotion()) {
      qc.classList.remove('q-card-enter', 'card-ok', 'card-bad', 'card-skip');
      void qc.offsetWidth;
      qc.classList.add('card-skip');
    }
    const ansLabel = match.cur?.opts?.[match.cur.ans] || '—';
    $('msgBar').textContent = `⏭️ Era: ${ansLabel}`;
    announceSR($('msgBar').textContent);
    match.i += 1; if (match.def.twoPlayer) match.turn = (match.turn + 1) % match.names.length;
    updateHud();
    scheduleNext(() => (match.def.handoff ? promptHandoff() : renderCurrentStep()), 900, false);
  };

  // Poderes de Duelo Táctico 2P
  const markTactic = () => { state.stats.tacticsUsed = (state.stats.tacticsUsed || 0) + 1; saveState(state); };
  $('btnTacShield')?.addEventListener('click', () => {
    if (!match || match.locked) return; const tu = match.tacticsUsed[currentOwner()]; if (tu.shield) return;
    tu.shield = true; match.activeTactic.shield = true; markTactic(); updateLifelineButtons();
    audio.play('shield'); showScorePopup('🛡️ Escudo activo', 'gold');
  });
  $('btnTacDouble')?.addEventListener('click', () => {
    if (!match || match.locked) return; const tu = match.tacticsUsed[currentOwner()]; if (tu.double) return;
    tu.double = true; match.activeTactic.double = true; markTactic(); updateLifelineButtons();
    audio.play('fever'); showScorePopup('✨ Doble ×2', 'gold');
  });
  $('btnTacTime')?.addEventListener('click', () => {
    if (!match || match.locked) return; const tu = match.tacticsUsed[currentOwner()]; if (tu.time) return;
    tu.time = true;
    match.left += 5;
    if (match.left > match.maxTime) match.maxTime = match.left;
    updateTimerUI(match.left, match.maxTime);
    markTactic(); updateLifelineButtons();
    audio.play('fever'); showScorePopup('❄️ +5s', 'ok');
  });

  $('btnSpinRuleta').onclick = spinRuleta;
  $('simonGrid').onclick = (e) => { const p = e.target.closest('[data-pad]'); if (p && !p.disabled) pressSimon(Number(p.dataset.pad)); };
  $('btnExportJson').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportBackup(state)], { type: 'application/json' })); a.download = `chispazo-${todayISO()}.json`; a.click(); $('profileMsg').textContent = '✅ Respaldo descargado.'; };
  $('inpImportJson').onchange = (e) => { const f = e.target.files[0]; if (!f) return; f.text().then((t) => { try { state = importBackup(t); applyFrame(); applyAudioUI(); populatePlayerPickers(); renderRecords(); syncHeroPlayerPill(); syncMenuStage(false); $('profileMsg').textContent = '✅ Respaldo cargado.'; } catch (err) { $('profileMsg').textContent = `❌ ${err.message}`; } }); };

  window.addEventListener('resize', () => {
    clearTimeout(resizeFitTimer);
    resizeFitTimer = setTimeout(fitQuestionLayout, 80);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (match && $('pauseModal') && !$('pauseModal').classList.contains('hidden')) {
        match.paused = false;
        $('pauseModal').classList.add('hidden');
        return;
      }
      closeSheet();
      return;
    }
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') { if (e.key === 'Enter' && e.target.id === 'inpApprox') submitApprox(false); return; }
    if (!$('viewGame').classList.contains('hidden') && match) {
      if (!$('handoffOverlay').classList.contains('hidden')) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.id !== 'btnHandoffReady') {
          e.preventDefault();
          $('btnHandoffReady').click();
        }
        return;
      }
      if (pendingNextFn && (e.key === 'Enter' || e.key === ' ')) {
        if (e.target.id !== 'btnNextQuick') {
          e.preventDefault();
          $('btnNextQuick')?.click();
        }
        return;
      }
      if (e.key.toLowerCase() === 'p') return $('btnPauseGame').click();
      if (match.paused) return;
      if (match.def.type === 'buzzer' && !match.buzzLocked) { if (e.key.toLowerCase() === 'a') return buzz(0); if (e.key.toLowerCase() === 'l') return buzz(1); }
      if ((match.def.type === 'ahorcado' || (match.def.type === 'cup' && match.cupStage === 1)) && /^[a-zñ]$/i.test(e.key)) return guessLetter(e.key.toUpperCase());
      if ((match.def.type === 'simon' || (match.def.type === 'cup' && match.cupStage === 2)) && ['1', '2', '3', '4'].includes(e.key)) return pressSimon(Number(e.key) - 1);
      if (['1', '2', '3', '4'].includes(e.key) && !match.locked) { const b = $('optsGrid').children[Number(e.key) - 1]; if (b && !b.disabled) b.click(); return; }
      if (e.key.toLowerCase() === 'f') (match.def.tactical ? $('btnTacShield') : $('btnFifty'))?.click();
      if (e.key.toLowerCase() === 't') (match.def.tactical ? $('btnTacTime') : $('btnPlus'))?.click();
      if (e.key.toLowerCase() === 's') (match.def.tactical ? $('btnTacDouble') : $('btnSkip'))?.click();
    }
  });
}

function init() {
  applyFrame();
  applyAudioUI();
  populatePlayerPickers();
  renderFeaturedModes();
  renderFormatAndCatChips();
  renderResumeBanner();
  wireEvents();
  syncMenuStage(true);
  updateStartSummary();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('/duelo/sw.js', { scope: '/duelo/' }).catch(() => {});
  }
  const params = new URLSearchParams(location.search);
  const roomCode = parseLiveRoomFromSearch(location.search);
  const savedLive = loadLiveSession();
  if (roomCode) {
    openSheet('onlineSheet');
    if ($('inpJoinCode')) $('inpJoinCode').value = roomCode;
    if (savedLive && savedLive.code === roomCode) {
      reconnectSavedLiveRoom(savedLive);
    }
    return;
  }
  const invited = parseInviteFromSearch(location.search);
  if (invited) {
    onlineSession = invited;
    openSheet('onlineSheet');
  } else if (params.has('sala')) {
    openSheet('onlineSheet');
    showOnlineJoinErr('El enlace de sala no es válido o está incompleto.');
  } else if (savedLive) {
    reconnectSavedLiveRoom(savedLive);
  }
}

async function reconnectSavedLiveRoom(saved) {
  try {
    const res = await apiGetRoom(saved.code, saved.token);
    if (!res || !res.ok || !res.room || !res.room.me) {
      clearLiveSession();
      return;
    }
    if (res.serverNow) applyServerClock(res.serverNow);
    liveModeAvailable = true;
    liveToken = saved.token;
    liveRoom = res.room;
    if (res.room.me.left) {
      const rejoin = await apiRoomAction({ action: 'join', code: saved.code, token: saved.token });
      if (rejoin.ok && rejoin.room) {
        if (rejoin.serverNow) applyServerClock(rejoin.serverNow);
        liveRoom = rejoin.room;
      }
    }
    handleLiveRoomUpdate(liveRoom);
    updateLivePollCadence(liveRoom.status);
  } catch {
    // ignorar error de red al reconectar
  }
}

init();
