// Duelo Cultura v7 — Orquestador principal de los 17 modos jugables, 3D, audio y progresión.

import { audio } from './audio.js';
import { MODE_GROUPS, MODE_MAP, MODES } from './modes.js';
import {
  BASTA_ITEMS,
  CATEGORIES,
  createSeededRng,
  HANGMAN_WORDS,
  hashDateSeed,
  pickQuestions,
  shuffle,
} from './questions.js';
import { Stage3D } from './scene3d.js';
import {
  ACHIEVEMENTS,
  ARENAS,
  CHIBIS,
  exportBackup,
  FRAMES,
  importBackup,
  loadState,
  recordMatchResult,
  saveState,
  todayISO,
  TROPHIES,
  xpForNextLevel,
} from './storage.js';

const $ = (id) => document.getElementById(id);

let state = loadState();
let activeGroup = 'Todos';
let activeColTab = 'chibis';
let match = null;
let tickTimer = null;
let nextTimeout = null;
let menuStage = null;
let playStage = null;
let simonTimers = [];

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

function clearTimers() {
  if (tickTimer) {
    clearInterval(tickTimer);
    tickTimer = null;
  }
  if (nextTimeout) {
    clearTimeout(nextTimeout);
    nextTimeout = null;
  }
  simonTimers.forEach((t) => clearTimeout(t));
  simonTimers = [];
}

function arenaById(id) {
  return ARENAS.find((a) => a.id === id) || ARENAS[0];
}

function chibiById(id) {
  return CHIBIS.find((c) => c.id === id) || CHIBIS[0];
}

function catArena(catName) {
  const c = CATEGORIES.find((x) => x.id === catName);
  return c ? c.arena : state.equipped.arena;
}

function applyFrame() {
  document.body.dataset.frame = state.equipped.frame || 'neon';
}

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
  $('profileStrip').innerHTML = `
    <span class="stat-chip">⭐ ${state.stars} estrellas</span>
    <span class="stat-chip">🏅 Nivel ${state.level} (${state.xp}/${nextXp} XP)</span>
    <span class="stat-chip">🏆 Récord ${state.stats.bestScore}</span>
    <span class="stat-chip">📅 Diario: ${dailyDone ? '✅ Hecho' : 'Pendiente'}</span>
    <span class="stat-chip">🎮 ${Object.keys(state.stats.modes).length}/17 modos</span>
  `;
  const chibi = chibiById(state.equipped.chibi);
  const arena = arenaById(state.equipped.arena);
  $('menuStageLabel').textContent = `${chibi.name} · ${arena.name}`;
  if (menuStage) {
    menuStage.setArena(arena.id);
    menuStage.setCharacters(chibi.id, 'kaito', false);
  }
}

function populateSetupSelectors() {
  $('inpP1').value = state.player1 || 'Cassiel';
  $('inpP2').value = state.player2 || 'Luisa';

  const catSel = $('selCat');
  catSel.innerHTML = '<option value="">🎲 Todas las categorías</option>';
  CATEGORIES.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.label;
    catSel.appendChild(opt);
  });

  const arenaSel = $('selArena');
  arenaSel.innerHTML = '<option value="auto">🔄 Automática por modo/cat</option>';
  ARENAS.filter((a) => state.unlocked.arenas.includes(a.id)).forEach((a) => {
    const opt = document.createElement('option');
    opt.value = a.id;
    opt.textContent = a.name;
    arenaSel.appendChild(opt);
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

function showScreen(name) {
  $('menuScreen').classList.toggle('hidden', name !== 'menu');
  $('playScreen').classList.toggle('hidden', name !== 'play');
  $('resultsScreen').classList.toggle('hidden', name !== 'results');
  $('btnPause').classList.toggle('hidden', name !== 'play');
  $('btnQuit').classList.toggle('hidden', name !== 'play');
  $('topBadge').textContent = name === 'play' && match ? `${match.def.icon} ${match.def.name}` : 'v7 · 17 modos';

  if (name === 'play' && playStage) {
    setTimeout(() => playStage.resize(), 40);
  }
  if (name === 'menu' && menuStage) {
    setTimeout(() => menuStage.resize(), 40);
  }
}

function ensureStages() {
  if (!menuStage && $('menuStage3d')) {
    menuStage = new Stage3D($('menuStage3d'));
  }
  if (!playStage && $('stage3d')) {
    playStage = new Stage3D($('stage3d'));
  }
}

function startMode(modeId) {
  audio.unlock();
  audio.play('click');
  audio.startMusic();
  clearTimers();

  const def = MODE_MAP[modeId] || MODES[0];
  state.player1 = ($('inpP1').value || 'Cassiel').trim().slice(0, 18);
  state.player2 = ($('inpP2').value || 'Luisa').trim().slice(0, 18);
  saveState(state);

  const selectedCat = $('selCat').value || '';
  const selectedArena = $('selArena').value || 'auto';
  const rng = def.daily ? createSeededRng(hashDateSeed(todayISO())) : Math.random;

  const isDual = Boolean(def.twoPlayer || def.vsCpu || def.bossHp || def.raceGoal);
  const opponentChibi = def.bossHp ? 'jefe' : def.vsCpu ? 'rex' : 'kaito';

  match = {
    modeId: def.id,
    def,
    rng,
    cat: selectedCat,
    arenaPref: selectedArena,
    names: [state.player1, def.twoPlayer ? state.player2 : def.bossHp ? 'Jefe Neón' : 'CPU Neón'],
    scores: [0, 0],
    turn: 0,
    i: 0,
    streak: 0,
    maxStreak: 0,
    correct: 0,
    wrong: 0,
    catHits: {},
    lives: def.lives || 3,
    bossHp: def.bossHp || 0,
    racePos: [0, 0],
    feverMeter: 0,
    feverActive: false,
    used: { f: false, p: false, s: false },
    paused: false,
    locked: false,
    left: 15,
    maxTime: 15,
    cur: null,
    order: [0, 1, 2, 3],
    ruMod: null,
    questions: [],
    hang: null,
    simon: null,
    isDual,
    opponentChibi,
    potatoTime: def.time || 11,
  };

  if (def.type === 'trivia' || def.type === 'ruleta') {
    match.questions = pickQuestions({
      count: def.questions || 10,
      cat: def.daily ? '' : selectedCat,
      minDiff: def.minDiff || 1,
      progressive: !def.endless,
      rng,
    });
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
    const words = shuffle(HANGMAN_WORDS, rng).slice(0, def.rounds || 4);
    match.hang = { words, idx: 0, guessed: new Set(), misses: 0, maxMisses: 6 };
  } else if (def.type === 'simon') {
    match.simon = { round: 1, maxRound: def.maxRound || 8, seq: [], input: [], showing: false };
  }

  ensureStages();
  showScreen('play');

  const arenaId = selectedArena !== 'auto' ? selectedArena : def.arena || state.equipped.arena;
  if (playStage) {
    playStage.setArena(arenaId);
    playStage.setCharacters(state.equipped.chibi, opponentChibi, isDual);
    playStage.setFever(false);
    playStage.trigger('idle', 'both');
    $('stageArenaTag').textContent = arenaById(arenaId).name;
  }

  $('raceTrack').classList.toggle('hidden', !def.raceGoal);
  $('raceNameA').textContent = match.names[0];
  $('raceNameB').textContent = match.names[1];
  updateLifelineButtons();
  updateHud();
  renderCurrentStep();
}

function updateLifelineButtons() {
  if (!match) return;
  const isTrivia = match.def.type === 'trivia' || match.def.type === 'basta' || match.def.type === 'ruleta';
  $('lifelinesBar').classList.toggle('hidden', !isTrivia);
  $('btnFifty').disabled = !isTrivia || match.used.f;
  $('btnPlus').disabled = !isTrivia || match.used.p;
  $('btnSkip').disabled = !isTrivia || match.used.s;
}

function updateHud() {
  if (!match) return;
  const d = match.def;
  $('hudTurnLab').textContent = match.isDual ? 'Turno' : 'Jugador';
  $('hudTurn').textContent = d.twoPlayer ? match.names[match.turn] : match.names[0];
  $('hudScore').textContent = match.isDual && !d.bossHp ? `${match.scores[0]} — ${match.scores[1]}` : String(match.scores[0]);
  $('hudStreak').textContent = `${match.streak} 🔥${match.feverActive ? ' x2' : ''}`;

  if (d.bossHp) {
    $('hudExtraLab').textContent = 'Jefe / Vidas';
    $('hudExtra').textContent = `👹${match.bossHp} · ❤️${Math.max(0, match.lives)}`;
  } else if (d.lives && d.type === 'trivia') {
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

function renderCurrentStep() {
  clearTimers();
  if (!match) return;
  const d = match.def;

  if (d.type === 'ahorcado') return renderHangman();
  if (d.type === 'simon') return renderSimonStart();

  // Condiciones de fin
  if (match.i >= match.questions.length) return finishMatch();
  if ((d.lives || d.bossHp) && match.lives <= 0) return finishMatch();
  if (d.bossHp && match.bossHp <= 0) return finishMatch();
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

  // Pregunta activa (trivia, basta o ruleta ya girada)
  const q = match.questions[match.i];
  match.cur = q;
  match.locked = false;
  match.order = shuffle([0, 1, 2, 3], match.rng);

  let tMax = d.time || 15;
  if (d.hotPotato) tMax = Math.max(5, match.potatoTime);
  if (match.ruMod && match.ruMod.bonusTime) tMax += match.ruMod.bonusTime;
  match.maxTime = tMax;
  match.left = tMax;

  if (match.arenaPref === 'auto' && playStage && q.cat) {
    const aId = d.bossHp ? 'fortaleza' : d.raceGoal ? 'estadio' : catArena(q.cat);
    playStage.setArena(aId);
    $('stageArenaTag').textContent = arenaById(aId).name;
  }

  hideSubPanels();
  $('optsGrid').classList.remove('hidden');
  const diffLabel = q.diff === 3 ? 'Difícil' : q.diff === 2 ? 'Media' : 'Fácil';
  $('qCat').textContent = `${q.cat}${match.ruMod ? ` · ${match.ruMod.label}` : ''}${match.feverActive ? ' · 🔥 FEVER' : ''}`;
  $('qBadge').textContent = d.letter ? `Letra ${q.letter}` : diffLabel;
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
  if (match.left <= 0) {
    answerTrivia(null, -1);
  }
}

function answerTrivia(btn, origIdx) {
  if (!match || match.locked || match.paused) return;
  match.locked = true;
  clearTimers();

  const q = match.cur;
  const d = match.def;
  const ok = origIdx === q.ans;
  const buttons = Array.from($('optsGrid').children);
  buttons.forEach((el, k) => {
    el.disabled = true;
    if (match.order[k] === q.ans) el.classList.add('ok');
    else if (el === btn) el.classList.add('bad');
    else el.classList.add('dim');
  });

  const actor = d.twoPlayer ? match.turn : 0;
  const fast = match.left >= match.maxTime * 0.55;
  let note = '';

  if (ok) {
    match.correct += 1;
    match.streak += 1;
    match.maxStreak = Math.max(match.maxStreak, match.streak);
    if (q.cat) match.catHits[q.cat] = (match.catHits[q.cat] || 0) + 1;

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
    } else if (match.streak >= 3) {
      mult *= 1.5;
    }

    const pts = Math.round((100 + match.left * 9 + Math.min(60, match.streak * 6)) * mult);
    match.scores[actor] += pts;

    if (d.bossHp) {
      const dmg = match.streak >= 3 ? 2 : 1;
      match.bossHp = Math.max(0, match.bossHp - dmg);
      note = dmg === 2 ? ' · 💥 ¡Golpe crítico x2!' : ' · ⚔️ -1 HP al Jefe';
      audio.play('bossHit');
      if (playStage) {
        playStage.trigger('correct', 'left');
        playStage.trigger('wrong', 'right');
      }
    } else {
      audio.play('correct');
      if (playStage) playStage.trigger(match.feverActive ? 'celebration' : 'correct', actor === 0 ? 'left' : 'right');
    }

    if (d.raceGoal) {
      const step = fast ? 2 : 1;
      match.racePos[0] = Math.min(d.raceGoal, match.racePos[0] + step);
      note = ` · 🏎️ Avanzas +${step}`;
    }

    if (d.hotPotato) match.potatoTime = Math.max(5, match.potatoTime - 0.7);

    $('msgBar').textContent = `✅ +${pts} pts${note} · ${q.exp}`;
    $('stageCallout').textContent = match.streak >= 3 ? `🔥 ¡Racha x${match.streak}!` : '¡Correcto!';
    if (navigator.vibrate) navigator.vibrate(35);
  } else {
    match.wrong += 1;
    const shielded = match.ruMod && match.ruMod.shield;
    if (!shielded) {
      match.streak = 0;
      if (d.fever) {
        match.feverActive = false;
        match.feverMeter = 0;
        if (playStage) playStage.setFever(false);
      }
      if (d.lives || d.bossHp) match.lives = Math.max(0, match.lives - 1);
    }
    audio.play('wrong');
    if (playStage) playStage.trigger('wrong', actor === 0 ? 'left' : 'right');
    $('msgBar').textContent = `${origIdx < 0 ? '⏰ ¡Tiempo!' : '❌'} Era: ${q.opts[q.ans]}.${shielded ? ' 🛡️ Escudo protegió tu racha.' : ''} ${q.exp}`;
    $('stageCallout').textContent = origIdx < 0 ? '⏰ ¡Se acabó el tiempo!' : '¡Sigue intentando!';
    if (navigator.vibrate) navigator.vibrate([50, 35, 50]);
  }

  // Turno simulado de CPU en modos vs CPU / torneo / carrera
  if (d.vsCpu) {
    const cpuOk = match.rng() < (d.cpuAccuracy || 0.62);
    if (cpuOk) {
      const cpuPts = Math.round(90 + match.rng() * 85);
      match.scores[1] += cpuPts;
      if (d.raceGoal) match.racePos[1] = Math.min(d.raceGoal, match.racePos[1] + 1);
    }
  }

  match.ruMod = null;
  match.i += 1;
  if (d.twoPlayer) match.turn = 1 - match.turn;
  updateHud();
  nextTimeout = setTimeout(renderCurrentStep, 1950);
}

// --- MODO RULETA ---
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
      const chosen = RU_MODS[Math.floor(match.rng() * RU_MODS.length)];
      match.ruMod = chosen;
      $('ruletaWheel').textContent = `✨ ${chosen.label}`;
      btn.disabled = false;
      nextTimeout = setTimeout(renderCurrentStep, 600);
    }
  }, 85);
}

// --- MODO AHORCADO ---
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

  if (item.word.includes(letter)) {
    audio.play('correct');
    if (playStage) playStage.trigger('correct', 'left');
    const solved = item.word.split('').every((ch) => h.guessed.has(ch));
    if (solved) {
      const pts = 220 + (h.maxMisses - h.misses) * 35;
      match.scores[0] += pts;
      match.correct += 1;
      match.streak += 1;
      match.maxStreak = Math.max(match.maxStreak, match.streak);
      $('msgBar').textContent = `✅ ¡${item.display}! +${pts} pts`;
      h.idx += 1;
      h.guessed = new Set();
      h.misses = 0;
      renderHangman();
      nextTimeout = setTimeout(() => {}, 10);
      return;
    }
  } else {
    h.misses += 1;
    audio.play('wrong');
    if (playStage) playStage.trigger('wrong', 'left');
    if (h.misses >= h.maxMisses) {
      match.wrong += 1;
      match.streak = 0;
      $('msgBar').textContent = `❌ Era: ${item.display}`;
      h.idx += 1;
      h.guessed = new Set();
      h.misses = 0;
    }
  }
  renderHangman();
}

// --- MODO SIMÓN NEÓN ---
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

  if (s.seq.length < s.round) {
    s.seq.push(Math.floor(match.rng() * 4));
  }
  s.input = [];
  s.showing = true;
  setSimonPadsDisabled(true);

  s.seq.forEach((pad, idx) => {
    const t1 = setTimeout(() => flashSimonPad(pad), 420 + idx * 540);
    simonTimers.push(t1);
  });
  const tEnd = setTimeout(() => {
    s.showing = false;
    setSimonPadsDisabled(false);
    $('msgBar').textContent = '¡Tu turno! Pulsa los pads en orden.';
  }, 480 + s.seq.length * 540);
  simonTimers.push(tEnd);
}

function setSimonPadsDisabled(dis) {
  Array.from($('simonGrid').children).forEach((b) => {
    b.disabled = dis;
  });
}

function flashSimonPad(pad) {
  const el = $('simonGrid').querySelector(`[data-pad="${pad}"]`);
  if (!el) return;
  el.classList.add('lit');
  audio.play('simon', pad);
  setTimeout(() => el.classList.remove('lit'), 300);
}

function pressSimonPad(pad) {
  if (!match || match.def.type !== 'simon' || match.simon.showing || match.paused) return;
  audio.unlock();
  flashSimonPad(pad);
  const s = match.simon;
  const expected = s.seq[s.input.length];
  s.input.push(pad);

  if (pad !== expected) {
    match.wrong += 1;
    match.streak = 0;
    audio.play('wrong');
    if (playStage) playStage.trigger('wrong', 'left');
    $('msgBar').textContent = `❌ Fallaste en la ronda ${s.round}.`;
    nextTimeout = setTimeout(finishMatch, 900);
    return;
  }

  if (s.input.length === s.seq.length) {
    const pts = 120 + s.round * 45;
    match.scores[0] += pts;
    match.correct += 1;
    match.streak += 1;
    match.maxStreak = Math.max(match.maxStreak, match.streak);
    audio.play('correct');
    if (playStage) playStage.trigger('correct', 'left');
    $('msgBar').textContent = `✅ ¡Ronda ${s.round} superada! +${pts} pts`;
    s.round += 1;
    setSimonPadsDisabled(true);
    nextTimeout = setTimeout(renderSimonStart, 850);
  }
}

// --- FIN DE PARTIDA ---
function finishMatch() {
  clearTimers();
  if (!match) return;
  const d = match.def;
  const total = match.correct + match.wrong;
  const acc = total > 0 ? Math.round((match.correct / total) * 100) : 0;
  let won = match.scores[0] >= 300 || acc >= 60;
  let bossDefeated = false;
  let title = '🎉 ¡Partida completada!';

  if (d.bossHp) {
    bossDefeated = match.bossHp <= 0;
    won = bossDefeated;
    title = won ? '👑 ¡Jefe Neón derrotado!' : '💀 El Jefe resistió';
  } else if (d.twoPlayer || d.vsCpu) {
    won = match.scores[0] >= match.scores[1];
    title =
      match.scores[0] === match.scores[1]
        ? '🤝 ¡Empate épico!'
        : `🏆 ¡Gana ${match.scores[0] > match.scores[1] ? match.names[0] : match.names[1]}!`;
  } else if (d.raceGoal) {
    won = match.racePos[0] >= d.raceGoal || match.racePos[0] >= match.racePos[1];
    title = won ? '🏁 ¡Cruzaste primero la meta!' : '🥈 ¡Buena carrera!';
  } else if (won) {
    title = acc >= 85 ? '👑 ¡Leyenda de Cultura!' : '🏆 ¡Gran partida!';
  }

  audio.play(won ? 'victory' : 'defeat');
  if (playStage) {
    playStage.trigger(won ? 'victory' : 'defeat', 'left');
  }

  const reward = recordMatchResult(state, {
    mode: d.id,
    score: match.scores[0],
    correct: match.correct,
    wrong: match.wrong,
    maxStreak: match.maxStreak,
    won,
    bossDefeated,
    catHits: match.catHits,
  });

  $('resTitle').textContent = title;
  $('resSub').textContent = `${d.icon} ${d.name} · ${match.correct} aciertos, ${match.wrong} fallos · Racha máx. ${match.maxStreak}`;
  $('resScore').textContent = String(match.scores[0]);
  $('resAcc').textContent = `${acc}%`;
  $('resReward').textContent = `+${reward.xpGain} XP · +${reward.starsGain} ⭐`;

  const unlocks = $('resUnlocks');
  unlocks.innerHTML = '';
  if (reward.leveledUp) {
    unlocks.innerHTML += `<span class="tag ok">⬆️ ¡Subiste a Nivel ${state.level}!</span>`;
  }
  reward.newTrophies.forEach((t) => {
    unlocks.innerHTML += `<span class="tag ok">${t.icon} Trofeo: ${t.name}</span>`;
  });
  reward.newAch.slice(0, 6).forEach((a) => {
    unlocks.innerHTML += `<span class="tag ok">🏅 Logro: ${a.name}</span>`;
  });

  renderProfileStrip();
  renderModesGrid();
  showScreen('results');
}

// --- MODALES ---
function openModal(id) {
  audio.unlock();
  audio.play('click');
  $(id).classList.remove('hidden');
}

function closeModal(id) {
  $(id).classList.add('hidden');
}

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
        if (owned) {
          state.equipped.chibi = c.id;
        } else if (state.stars >= c.cost) {
          state.stars -= c.cost;
          state.unlocked.chibis.push(c.id);
          state.equipped.chibi = c.id;
          audio.play('fever');
        } else return;
        saveState(state);
        renderProfileStrip();
        renderCollection();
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
        if (owned) {
          state.equipped.arena = a.id;
        } else if (state.stars >= a.cost) {
          state.stars -= a.cost;
          state.unlocked.arenas.push(a.id);
          state.equipped.arena = a.id;
          audio.play('fever');
        } else return;
        saveState(state);
        populateSetupSelectors();
        renderProfileStrip();
        renderCollection();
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
      el.innerHTML = `
        <b>🎨 ${f.name}</b>
        <button class="btn small ${eq ? 'ghost' : owned ? '' : 'alt'}" type="button">${eq ? '✅ Activo' : owned ? 'Aplicar' : `Desbloquear (${f.cost} ⭐)`}</button>
      `;
      el.querySelector('button').onclick = () => {
        if (owned) {
          state.equipped.frame = f.id;
        } else if (state.stars >= f.cost) {
          state.stars -= f.cost;
          state.unlocked.frames.push(f.id);
          state.equipped.frame = f.id;
          audio.play('fever');
        } else return;
        saveState(state);
        applyFrame();
        renderCollection();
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
        <div style="flex:1">
          <b>${m.title}</b> (${m.progress}/${m.target})
          <div class="mission-bar"><i style="width:${Math.min(100, (m.progress / m.target) * 100)}%"></i></div>
        </div>
        <button class="btn small ${m.claimed ? 'ghost' : done ? '' : 'ghost'}" ${!done || m.claimed ? 'disabled' : ''} type="button">
          ${m.claimed ? '✅ Reclamada' : `+${m.reward} ⭐`}
        </button>
      `;
      row.querySelector('button').onclick = () => {
        if (done && !m.claimed) {
          m.claimed = true;
          state.stars += m.reward;
          audio.play('fever');
          saveState(state);
          renderProfileStrip();
          renderCollection();
        }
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
    body.innerHTML = `<p style="margin:0 0 8px;color:#cbd5e1">Desbloqueados: <b>${state.achievements.length}/${ACHIEVEMENTS.length}</b></p><div class="unlock-list" style="justify-content:flex-start"></div>`;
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
    <p style="margin:10px 0 0;font-size:0.86rem;color:#cbd5e1">
      Nivel <b>${state.level}</b> · Estrellas: <b>${state.stars}</b> · Modos probados: <b>${Object.keys(s.modes).length}/17</b> · Trofeos: <b>${state.trophies.length}/${TROPHIES.length}</b>
    </p>
  `;
}

// --- EVENTOS ---
function wireEvents() {
  $('btnQuickPlay').onclick = () => startMode('clasico');
  $('btnDailyPlay').onclick = () => startMode('diario');
  $('btnOpenAudio').onclick = () => openModal('audioModal');

  $('btnMute').onclick = () => {
    audio.unlock();
    state.audio.muted = !state.audio.muted;
    applyAudioConfig();
    saveState(state);
  };

  $('btnCollection').onclick = () => {
    renderCollection();
    openModal('collectionModal');
  };
  $('btnProfile').onclick = () => {
    renderProfile();
    openModal('profileModal');
  };

  document.querySelectorAll('[data-close]').forEach((b) => {
    b.onclick = () => closeModal(b.dataset.close);
  });

  $('colTabs').onclick = (e) => {
    const btn = e.target.closest('[data-coltab]');
    if (!btn) return;
    activeColTab = btn.dataset.coltab;
    renderCollection();
  };

  $('btnPause').onclick = togglePause;
  $('btnResume').onclick = togglePause;
  $('btnQuit').onclick = exitToMenu;
  $('btnPauseQuit').onclick = () => {
    closeModal('pauseModal');
    exitToMenu();
  };

  $('btnReplay').onclick = () => {
    if (match) startMode(match.modeId);
    else showScreen('menu');
  };
  $('btnResMenu').onclick = exitToMenu;

  $('btnShare').onclick = () => {
    const txt = match
      ? `Duelo Cultura v7 (${match.def.name}): ${match.scores[0]} pts · ${match.correct} aciertos`
      : 'Duelo Cultura v7 — 17 modos y chibis 3D';
    if (navigator.share) {
      navigator.share({ title: 'Duelo Cultura v7', text: txt, url: location.href }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(`${txt} ${location.href}`).then(() => {
        $('btnShare').textContent = '✅ ¡Copiado!';
        setTimeout(() => ($('btnShare').textContent = '📤 Compartir'), 1800);
      });
    }
  };

  $('btnFifty').onclick = () => {
    if (!match || match.locked || match.used.f) return;
    match.used.f = true;
    updateLifelineButtons();
    const wrongs = shuffle(
      match.order.map((o, idx) => ({ o, idx })).filter((x) => x.o !== match.cur.ans)
    ).slice(0, 2);
    wrongs.forEach((w) => {
      const btn = $('optsGrid').children[w.idx];
      if (btn) {
        btn.classList.add('dim');
        btn.disabled = true;
      }
    });
    audio.play('click');
  };

  $('btnPlus').onclick = () => {
    if (!match || match.used.p) return;
    match.used.p = true;
    match.left += 5;
    updateLifelineButtons();
    audio.play('fever');
    $('msgBar').textContent = '⏳ +5 segundos agregados.';
  };

  $('btnSkip').onclick = () => {
    if (!match || match.locked || match.used.s) return;
    match.used.s = true;
    match.locked = true;
    clearTimers();
    updateLifelineButtons();
    $('msgBar').textContent = `⏭️ Saltada · Era: ${match.cur.opts[match.cur.ans]}`;
    match.i += 1;
    if (match.def.twoPlayer) match.turn = 1 - match.turn;
    nextTimeout = setTimeout(renderCurrentStep, 900);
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
  $('btnAudioTest').onclick = () => {
    audio.unlock();
    audio.play('fever');
  };

  $('btnExportJson').onclick = () => {
    const blob = new Blob([exportBackup(state)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `duelo-cultura-v7-${todayISO()}.json`;
    a.click();
    $('profileMsg').textContent = '✅ Respaldo exportado.';
  };

  $('inpImportJson').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    file.text().then((txt) => {
      try {
        state = importBackup(txt);
        applyFrame();
        applyAudioConfig();
        populateSetupSelectors();
        renderProfileStrip();
        renderProfile();
        $('profileMsg').textContent = '✅ Respaldo importado con éxito.';
      } catch (err) {
        $('profileMsg').textContent = `❌ ${err.message}`;
      }
    });
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      ['collectionModal', 'profileModal', 'audioModal', 'pauseModal'].forEach(closeModal);
      if (match && match.paused) togglePause();
      return;
    }
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

    if (!$('playScreen').classList.contains('hidden') && match) {
      if (e.key.toLowerCase() === 'p') {
        togglePause();
        return;
      }
      if (match.paused) return;

      if (match.def.type === 'ahorcado' && /^[a-zñ]$/i.test(e.key)) {
        guessLetter(e.key.toUpperCase());
        return;
      }
      if (match.def.type === 'simon' && ['1', '2', '3', '4'].includes(e.key)) {
        pressSimonPad(Number(e.key) - 1);
        return;
      }
      if (['1', '2', '3', '4'].includes(e.key) && !match.locked) {
        const b = $('optsGrid').children[Number(e.key) - 1];
        if (b && !b.disabled) b.click();
        return;
      }
      if (e.key.toLowerCase() === 'f') $('btnFifty').click();
      if (e.key.toLowerCase() === 't') $('btnPlus').click();
      if (e.key.toLowerCase() === 's') $('btnSkip').click();
    } else if (!$('menuScreen').classList.contains('hidden') && e.key === 'Enter') {
      startMode('clasico');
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
  showScreen('menu');
  renderProfileStrip();
  renderModesGrid();
}

// --- INICIALIZACIÓN ---
function init() {
  applyFrame();
  applyAudioConfig();
  populateSetupSelectors();
  renderGroupTabs();
  renderModesGrid();
  ensureStages();
  renderProfileStrip();
  wireEvents();
}

init();
