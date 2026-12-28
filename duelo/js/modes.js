// Catálogo unificado de modos de Chispazo v11.3.0 (26 modos sin duplicados por número de jugadores).
// Cada modo define explícitamente sus formas de juego: Solo / Cooperativo / Con más gente.

export const LEGACY_MODE_ALIASES = {
  pasar_jugar: 'clasico',
  coop_2p: 'clasico',
  duelo: 'clasico',
  duelo_relampago: 'relampago',
};

export const MODES = [
  { id: 'clasico', icon: '⚡', name: 'Clásico', group: 'Trivia', desc: '10 preguntas progresivas para encender la mesa.', type: 'trivia', questions: 10, time: 15, arena: 'coliseo' },
  { id: 'school', icon: '🎓', name: 'Escala Escolar', group: 'Trivia', desc: 'Sube de Primaria hasta Posgrado pregunta a pregunta.', type: 'trivia', questions: 10, time: 15, school: true, arena: 'observatorio' },
  { id: 'maraton_cat', icon: '🎯', name: 'Maestría Temática', group: 'Trivia', desc: '12 preguntas de una categoría; +150 XP si logras 80%+.', type: 'trivia', questions: 12, time: 13, mastery: true, arena: 'cafe_lluvia' },
  { id: 'diario', icon: '📅', name: 'Reto Diario', group: 'Reto', desc: 'Las mismas 10 preguntas hoy para todos los amigos.', type: 'trivia', questions: 10, time: 15, daily: true, arena: 'azteca' },
  { id: 'escalera', icon: '🪜', name: 'Escalera de Riesgo', group: 'Reto', desc: 'Sube hasta ×5 o asegura tu bolsa antes de fallar.', type: 'trivia', questions: 10, time: 14, ladder: true, arena: 'jardin_noche' },
  { id: 'blitz', icon: '⏱️', name: 'Ráfaga 60s', group: 'Arcade', desc: 'Responde todo lo que puedas antes de que acabe el minuto.', type: 'trivia', questions: 40, time: 60, blitz: true, arena: 'synthwave' },
  { id: 'relampago', icon: '⚡', name: 'Relámpago', group: 'Arcade', desc: '12 preguntas ágiles con 7s y bono ×1.5.', type: 'trivia', questions: 12, time: 7, multiplier: 1.5, arena: 'synthwave' },
  { id: 'bomb', icon: '⏳', name: 'Reloj de Arena', group: 'Arcade', desc: 'El tiempo se acorta con cada acierto (14s → 6s).', type: 'trivia', questions: 16, time: 14, bomb: true, lives: 2, arena: 'fortaleza' },
  { id: 'racha', icon: '♾️', name: 'Racha Infinita', group: 'Arcade', desc: 'Sigue sumando hasta fallar con multiplicador creciente.', type: 'trivia', questions: 120, time: 14, lives: 1, endless: true, arena: 'observatorio' },
  { id: 'supervivencia', icon: '❤️', name: 'Supervivencia', group: 'Arcade', desc: 'Tres vidas y dificultad en aumento hasta caer.', type: 'trivia', questions: 30, time: 14, lives: 3, arena: 'azteca' },
  { id: 'extrema', icon: '🌶️', name: 'Nivel Picante', group: 'Reto', desc: '1 vida, 8s, preguntas retadoras y puntos ×2.5.', type: 'trivia', questions: 20, time: 8, lives: 1, minDiff: 2, multiplier: 2.5, arena: 'fortaleza' },
  { id: 'fiebre', icon: '✨', name: 'Buena Racha ×2', group: 'Arcade', desc: 'Llena la barra con aciertos rápidos para duplicar puntos.', type: 'trivia', questions: 12, time: 12, fever: true, arena: 'synthwave' },
  { id: 'contraataque', icon: '🛡️', name: 'Duelo Táctico', group: 'Versus', desc: 'Poderes propios: Escudo, Doble ×2 y +5s por jugador.', type: 'trivia', questions: 10, time: 14, twoPlayer: true, tactical: true, arena: 'fortaleza' },
  { id: 'buzzer', icon: '🔔', name: 'Duelo de Timbre', group: 'Versus', desc: 'Dos timbres cara a cara (A / L). Quien pulse responde.', type: 'buzzer', questions: 8, time: 5, twoPlayer: true, arena: 'estadio' },
  { id: 'steal', icon: '🦊', name: 'Robo de Turno', group: 'Versus', desc: 'Si fallas, tu rival tiene 7s para robar el punto.', type: 'trivia', questions: 10, time: 13, twoPlayer: true, steal: true, arena: 'coliseo' },
  { id: 'auction', icon: '🪙', name: 'Apuesta en Mesa', group: 'Reto', desc: 'Apuesta 10, 30 o 60 puntos antes de leer la pregunta.', type: 'auction', questions: 8, time: 14, arena: 'azteca' },
  { id: 'vs_cpu', icon: '🎲', name: 'Contra la Casa', group: 'Versus', desc: '10 rondas frente a un rival amistoso de la casa.', type: 'trivia', questions: 10, time: 14, vsCpu: true, cpuAccuracy: 0.68, arena: 'observatorio' },
  { id: 'jefe', icon: '🐉', name: 'Jefe de la Mesa', group: 'Reto', desc: 'Vence al jefe elegido; racha ×3 da golpe crítico.', type: 'trivia', questions: 20, time: 13, bossHp: 8, lives: 4, arena: 'fortaleza' },
  { id: 'torneo', icon: '🏆', name: 'Copa de Amigos', group: 'Versus', desc: 'Eliminatoria rápida contra tres rivales de la casa.', type: 'trivia', questions: 12, time: 13, vsCpu: true, tournament: true, cpuAccuracy: 0.62, arena: 'estadio' },
  { id: 'carrera', icon: '🏁', name: 'Carrera al Jardín', group: 'Versus', desc: 'Pista de 10 pasos. Acierto rápido avanza doble.', type: 'trivia', questions: 20, time: 11, vsCpu: true, raceGoal: 10, cpuAccuracy: 0.6, arena: 'estadio' },
  { id: 'papa', icon: '🥔', name: 'Papa Caliente', group: 'Versus', desc: 'El reloj baja cada turno antes de que explote.', type: 'trivia', questions: 14, time: 11, twoPlayer: true, hotPotato: true, arena: 'azteca' },
  { id: 'cup', icon: '🎪', name: 'Trío de Juegos', group: 'Minijuegos', desc: 'Trivia, Ahorcado y Simón Musical en una misma ronda.', type: 'cup', questions: 4, time: 12, arena: 'estadio' },
  { id: 'ruleta', icon: '🎡', name: 'Ruleta de Mesa', group: 'Minijuegos', desc: 'Gira antes de responder por bono ×2, escudo o +5s.', type: 'ruleta', questions: 8, time: 14, arena: 'synthwave' },
  { id: 'ahorcado', icon: '✏️', name: 'Ahorcado', group: 'Minijuegos', desc: '140 palabras culturales con pista y 6 intentos.', type: 'ahorcado', rounds: 4, arena: 'azteca' },
  { id: 'simon', icon: '🎵', name: 'Simón Musical', group: 'Minijuegos', desc: 'Repite melodías cortas en los 4 cojines de colores.', type: 'simon', maxRound: 8, arena: 'synthwave' },
  { id: 'basta', icon: '🔤', name: 'Basta Rápido', group: 'Minijuegos', desc: '10 rondas por letra inicial con bono de velocidad.', type: 'basta', questions: 10, time: 9, arena: 'coliseo' },
];

export const MODE_MAP = Object.fromEntries(MODES.map((m) => [m.id, m]));
export const MODE_GROUPS = ['Todos', 'Trivia', 'Versus', 'Arcade', 'Reto', 'Minijuegos'];

export function resolveMode(id) {
  const mapped = LEGACY_MODE_ALIASES[id] || id;
  return MODE_MAP[mapped] || MODES[0];
}

const COOP_GOALS = {
  clasico:       { goal: 1000, goalType: 'points', goalLabel: '1,000 pts en equipo' },
  school:        { goal: 7,    goalType: 'hits',   goalLabel: '7 aciertos en equipo' },
  maraton_cat:   { goal: 10,   goalType: 'hits',   goalLabel: '10 aciertos en equipo (80%+)' },
  diario:        { goal: 1000, goalType: 'points', goalLabel: '1,000 pts en equipo' },
  escalera:      { goal: 1400, goalType: 'points', goalLabel: '1,400 pts en equipo' },
  relampago:     { goal: 1500, goalType: 'points', goalLabel: '1,500 pts en equipo' },
  fiebre:        { goal: 1400, goalType: 'points', goalLabel: '1,400 pts en equipo' },
  bomb:          { goal: 10,   goalType: 'hits',   goalLabel: '10 aciertos sin explotar' },
  supervivencia: { goal: 12,   goalType: 'hits',   goalLabel: '12 aciertos en equipo' },
  extrema:       { goal: 1600, goalType: 'points', goalLabel: '1,600 pts en equipo' },
  racha:         { goal: 10,   goalType: 'hits',   goalLabel: '10 aciertos en equipo' },
  blitz:         { goal: 12,   goalType: 'hits',   goalLabel: '12 aciertos en 60s' },
  jefe:          { goal: 10,   goalType: 'hits',   goalLabel: '10 golpes para vencer al Jefe' },
  torneo:        { goal: 1200, goalType: 'points', goalLabel: '1,200 pts para ganar la copa' },
  carrera:       { goal: 10,   goalType: 'hits',   goalLabel: '10 pasos hasta el Jardín' },
  auction:       { goal: 900,  goalType: 'points', goalLabel: '900 pts en equipo' },
  ruleta:        { goal: 1000, goalType: 'points', goalLabel: '1,000 pts en equipo' },
  basta:         { goal: 8,    goalType: 'hits',   goalLabel: '8 aciertos de Basta en equipo' },
  vs_cpu:        { goal: 1100, goalType: 'points', goalLabel: '1,100 pts contra La Casa' },
  papa:          { goal: 10,   goalType: 'hits',   goalLabel: '10 aciertos antes de que explote' },
};

export function getModePlayConfig(modeOrId) {
  const m = typeof modeOrId === 'string' ? resolveMode(modeOrId) : (modeOrId || MODES[0]);
  const id = m.id;

  if (id === 'cup' || id === 'ahorcado' || id === 'simon') {
    return {
      solo: { enabled: true },
      coop: { enabled: false, reason: 'Minijuego interactivo diseñado para un jugador.' },
      competitive: { enabled: false, reason: 'Minijuego interactivo diseñado para un jugador.' },
    };
  }

  if (id === 'buzzer') {
    return {
      solo: { enabled: false, reason: 'Duelo reflejo cara a cara con dos timbres en el mismo dispositivo.' },
      coop: { enabled: false, reason: 'Duelo reflejo cara a cara con dos timbres en el mismo dispositivo.' },
      competitive: { enabled: true, supportsOnline: false, supportsLocal: true, localFixed2p: true },
    };
  }

  if (id === 'contraataque') {
    return {
      solo: { enabled: false, reason: 'Los poderes tácticos (Escudo/Doble) son para duelo competitivo entre rivales.' },
      coop: { enabled: false, reason: 'Los poderes tácticos (Escudo/Doble) son para duelo competitivo entre rivales.' },
      competitive: { enabled: true, supportsOnline: true, supportsLocal: true, localFixed2p: true },
    };
  }

  if (id === 'steal') {
    return {
      solo: { enabled: false, reason: 'El robo de turno requiere rivales a quienes quitarles el punto.' },
      coop: { enabled: false, reason: 'El robo de turno requiere rivales a quienes quitarles el punto.' },
      competitive: { enabled: true, supportsOnline: true, supportsLocal: true, localFixed2p: true },
    };
  }

  if (id === 'papa') {
    const cg = COOP_GOALS.papa;
    return {
      solo: { enabled: false, reason: 'La Papa Caliente requiere al menos 2 personas para pasarse el turno.' },
      coop: { enabled: true, ...cg, supportsOnline: true, supportsLocal: true },
      competitive: { enabled: true, supportsOnline: true, supportsLocal: true },
    };
  }

  if (id === 'vs_cpu') {
    const cg = COOP_GOALS.vs_cpu;
    return {
      solo: { enabled: true },
      coop: { enabled: true, ...cg, supportsOnline: true, supportsLocal: true },
      competitive: { enabled: false, reason: 'Reto diseñado contra La Casa; juégalo Solo o en Cooperativo contra ella.' },
    };
  }

  const cg = COOP_GOALS[id] || { goal: 1000, goalType: 'points', goalLabel: '1,000 pts en equipo' };
  return {
    solo: { enabled: true },
    coop: { enabled: true, ...cg, supportsOnline: true, supportsLocal: true },
    competitive: { enabled: true, supportsOnline: true, supportsLocal: true },
  };
}

export const FORMATS = [
  { id: 'classic', label: '☕ Clásico (4 opciones)' },
  { id: 'mix', label: '✨ Mix Chispazo (variado)' },
  { id: 'vf', label: '✅ Verdadero / Falso' },
  { id: 'emojis', label: '😎 Emojis' },
  { id: 'approx', label: '🔢 Aproximación' },
  { id: 'melody', label: '🎵 Melodías' },
];
