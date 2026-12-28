// Definición de los 30 modos jugables de Chispazo v10.0 (conserva todos los IDs y mecánicas)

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
  { id: 'duelo', icon: '🤝', name: 'Duelo 2P', group: 'Versus', desc: 'Dos personas por turnos en el mismo dispositivo.', type: 'trivia', questions: 10, time: 14, twoPlayer: true, arena: 'coliseo' },
  { id: 'contraataque', icon: '🛡️', name: 'Duelo Táctico 2P', group: 'Versus', desc: '2P con poderes: Escudo, Doble ×2 y +5s por jugador.', type: 'trivia', questions: 10, time: 14, twoPlayer: true, tactical: true, arena: 'fortaleza' },
  { id: 'duelo_relampago', icon: '⚡', name: 'Duelo Relámpago 2P', group: 'Versus', desc: '8s por turno con robo de punto y ritmo frenético.', type: 'trivia', questions: 10, time: 8, twoPlayer: true, steal: true, multiplier: 1.5, arena: 'synthwave' },
  { id: 'pasar_jugar', icon: '📱', name: 'Mesa de amigos', table: true, group: 'Versus', desc: 'De 2 a 8 · Pasa y juega en un dispositivo.', type: 'trivia', questions: 10, time: 14, twoPlayer: true, handoff: true, arena: 'observatorio' },
  { id: 'buzzer', icon: '🔔', name: 'Duelo de Timbre', group: 'Versus', desc: 'Dos timbres cara a cara (A / L). Quien pulse responde.', type: 'buzzer', questions: 8, time: 5, twoPlayer: true, arena: 'estadio' },
  { id: 'steal', icon: '🦊', name: 'Robo de Turno', group: 'Versus', desc: 'Si fallas, tu rival tiene 7s para robar el punto.', type: 'trivia', questions: 10, time: 13, twoPlayer: true, steal: true, arena: 'coliseo' },
  { id: 'auction', icon: '🪙', name: 'Apuesta en Mesa', group: 'Reto', desc: 'Apuesta 10, 30 o 60 puntos antes de leer la pregunta.', type: 'auction', questions: 8, time: 14, arena: 'azteca' },
  { id: 'coop_2p', icon: '🧡', name: 'En Equipo 2P', group: 'Versus', desc: 'Sumen puntos juntos con 4 vidas compartidas.', type: 'trivia', questions: 12, time: 14, twoPlayer: true, coop: true, lives: 4, coopGoal: 1200, arena: 'estadio' },
  { id: 'vs_cpu', icon: '🎲', name: 'Contra la Casa', group: 'Versus', desc: '10 rondas frente a un rival amistoso de la casa.', type: 'trivia', questions: 10, time: 14, vsCpu: true, cpuAccuracy: 0.68, arena: 'observatorio' },
  { id: 'jefe', icon: '🐉', name: 'Jefe de la Mesa', group: 'Reto', desc: 'Vence al jefe elegido; racha ×3 da golpe crítico.', type: 'trivia', questions: 20, time: 13, bossHp: 8, lives: 4, arena: 'fortaleza' },
  { id: 'torneo', icon: '🏆', name: 'Copa de Amigos', group: 'Versus', desc: 'Eliminatoria rápida contra tres rivales de la casa.', type: 'trivia', questions: 12, time: 13, vsCpu: true, tournament: true, cpuAccuracy: 0.62, arena: 'estadio' },
  { id: 'carrera', icon: '🏁', name: 'Carrera al Jardín', group: 'Versus', desc: 'Pista de 10 pasos. Acierto rápido avanza doble.', type: 'trivia', questions: 20, time: 11, vsCpu: true, raceGoal: 10, cpuAccuracy: 0.6, arena: 'estadio' },
  { id: 'papa', icon: '🥔', name: 'Papa Caliente', group: 'Versus', desc: 'El reloj baja cada turno entre los dos jugadores.', type: 'trivia', questions: 14, time: 11, twoPlayer: true, hotPotato: true, arena: 'azteca' },
  { id: 'cup', icon: '🎪', name: 'Trío de Juegos', group: 'Minijuegos', desc: 'Trivia, Ahorcado y Simón Musical en una misma ronda.', type: 'cup', questions: 4, time: 12, arena: 'estadio' },
  { id: 'ruleta', icon: '🎡', name: 'Ruleta de Mesa', group: 'Minijuegos', desc: 'Gira antes de responder por bono ×2, escudo o +5s.', type: 'ruleta', questions: 8, time: 14, arena: 'synthwave' },
  { id: 'ahorcado', icon: '✏️', name: 'Ahorcado', group: 'Minijuegos', desc: '140 palabras culturales con pista y 6 intentos.', type: 'ahorcado', rounds: 4, arena: 'azteca' },
  { id: 'simon', icon: '🎵', name: 'Simón Musical', group: 'Minijuegos', desc: 'Repite melodías cortas en los 4 cojines de colores.', type: 'simon', maxRound: 8, arena: 'synthwave' },
  { id: 'basta', icon: '🔤', name: 'Basta Rápido', group: 'Minijuegos', desc: '10 rondas por letra inicial con bono de velocidad.', type: 'basta', questions: 10, time: 9, arena: 'coliseo' },
];

export const MODE_MAP = Object.fromEntries(MODES.map((m) => [m.id, m]));
export const MODE_GROUPS = ['Todos', 'Trivia', 'Versus', 'Arcade', 'Reto', 'Minijuegos'];

export const FORMATS = [
  { id: 'classic', label: '☕ Clásico (4 opciones)' },
  { id: 'mix', label: '✨ Mix Chispazo (variado)' },
  { id: 'vf', label: '✅ Verdadero / Falso' },
  { id: 'emojis', label: '😎 Emojis' },
  { id: 'approx', label: '🔢 Aproximación' },
  { id: 'melody', label: '🎵 Melodías' },
];
