// Definición de los 26 modos reales y jugables de Duelo Cultura v8.1 (Edición Reconciliada)
// - Conserva los 17 modos de v7 + Pasar y Jugar 2P + Cooperativo 2P (v8)
// - Restaura los 7 modos faltantes del v6 original: cup, school, auction, buzzer, steal, blitz, bomb

export const MODES = [
  { id: 'clasico', icon: '🎯', name: 'Clásico', group: 'Trivia', desc: '10 preguntas con dificultad progresiva y 15s por turno.', type: 'trivia', questions: 10, time: 15, arena: 'coliseo' },
  { id: 'school', icon: '🎓', name: 'Escala Escolar', group: 'Trivia', desc: 'v6: Primaria → Secundaria → Prepa → Universidad → Posgrado.', type: 'trivia', questions: 10, time: 15, school: true, arena: 'observatorio' },
  { id: 'diario', icon: '📅', name: 'Reto Diario', group: 'Reto', desc: 'Mismas 10 preguntas por fecha para todos. Mantén tu racha.', type: 'trivia', questions: 10, time: 15, daily: true, arena: 'azteca' },
  { id: 'blitz', icon: '⏱️', name: 'Ráfaga 60s', group: 'Arcade', desc: 'v6: Sprint global de 60 segundos acumulados. ¡Responde sin parar!', type: 'trivia', questions: 40, time: 60, blitz: true, arena: 'synthwave' },
  { id: 'relampago', icon: '⚡', name: 'Relámpago', group: 'Arcade', desc: '12 preguntas a toda velocidad: 7s y bono x1.5.', type: 'trivia', questions: 12, time: 7, multiplier: 1.5, arena: 'synthwave' },
  { id: 'bomb', icon: '💣', name: 'Bomba Reloj', group: 'Arcade', desc: 'v6: El reloj se reduce con cada acierto (14s → 6s).', type: 'trivia', questions: 16, time: 14, bomb: true, lives: 2, arena: 'fortaleza' },
  { id: 'racha', icon: '♾️', name: 'Racha Infinita', group: 'Arcade', desc: 'Sigue hasta fallar. Tu multiplicador sube cada acierto.', type: 'trivia', questions: 120, time: 14, lives: 1, endless: true, arena: 'observatorio' },
  { id: 'supervivencia', icon: '❤️', name: 'Supervivencia', group: 'Arcade', desc: '3 vidas y dificultad creciente hasta caer.', type: 'trivia', questions: 30, time: 14, lives: 3, arena: 'azteca' },
  { id: 'extrema', icon: '🌋', name: 'Supervivencia Extrema', group: 'Reto', desc: '1 vida, 8s, preguntas medias/difíciles y puntos x2.5.', type: 'trivia', questions: 20, time: 8, lives: 1, minDiff: 2, multiplier: 2.5, arena: 'fortaleza' },
  { id: 'fiebre', icon: '🔥', name: 'Fever x2', group: 'Arcade', desc: 'Carga la barra Fever con aciertos rápidos para activar x2.', type: 'trivia', questions: 12, time: 12, fever: true, arena: 'synthwave' },
  { id: 'duelo', icon: '⚔️', name: 'Duelo 2 Jugadores', group: 'Versus', desc: 'P1 vs P2 por turnos en el mismo dispositivo con desempate.', type: 'trivia', questions: 10, time: 14, twoPlayer: true, arena: 'coliseo' },
  { id: 'pasar_jugar', icon: '📱', name: 'Pasar y Jugar 2P', group: 'Versus', desc: 'Pantalla privada entre turnos para que el rival no vea nada.', type: 'trivia', questions: 10, time: 14, twoPlayer: true, handoff: true, arena: 'observatorio' },
  { id: 'buzzer', icon: '🔔', name: 'Duelo de Timbre 2P', group: 'Versus', desc: 'v6: Dos timbres frente a frente (teclas A / L). Quien pulse responde en 5s.', type: 'buzzer', questions: 8, time: 5, twoPlayer: true, arena: 'estadio' },
  { id: 'steal', icon: '🏴‍☠️', name: 'Robo / Doble 2P', group: 'Versus', desc: 'v6: Si fallas, tu rival tiene 7s para robar la misma pregunta.', type: 'trivia', questions: 10, time: 13, twoPlayer: true, steal: true, arena: 'coliseo' },
  { id: 'auction', icon: '💰', name: 'Apuesta / Subasta', group: 'Reto', desc: 'v6: Apuesta 10/30/60 pts o pasa por el doble antes de ver la pregunta.', type: 'auction', questions: 8, time: 14, arena: 'azteca' },
  { id: 'coop_2p', icon: '🤝', name: 'Cooperativo 2P', group: 'Versus', desc: 'P1 y P2 suman juntos hacia la meta con 4 vidas compartidas.', type: 'trivia', questions: 12, time: 14, twoPlayer: true, coop: true, lives: 4, coopGoal: 1200, arena: 'estadio' },
  { id: 'vs_cpu', icon: '🤖', name: 'Duelo vs CPU', group: 'Versus', desc: '10 rondas frente al chibi rival IA en tiempo real.', type: 'trivia', questions: 10, time: 14, vsCpu: true, cpuAccuracy: 0.68, arena: 'observatorio' },
  { id: 'jefe', icon: '👹', name: 'Jefe Final', group: 'Reto', desc: 'v6: Elige Dragón, Robot o Pulpo. Racha x3 hace golpe crítico.', type: 'trivia', questions: 20, time: 13, bossHp: 8, lives: 4, arena: 'fortaleza' },
  { id: 'torneo', icon: '🏆', name: 'Torneo Copa', group: 'Versus', desc: '3 fases eliminatorias: Cuartos, Semifinal y Final vs CPU.', type: 'trivia', questions: 12, time: 13, vsCpu: true, tournament: true, cpuAccuracy: 0.62, arena: 'estadio' },
  { id: 'carrera', icon: '🏎️', name: 'Carrera Turbo', group: 'Versus', desc: 'Pista de 10 casillas vs rival. Acierto rápido avanza +2.', type: 'trivia', questions: 20, time: 11, vsCpu: true, raceGoal: 10, cpuAccuracy: 0.6, arena: 'estadio' },
  { id: 'papa', icon: '🥔', name: 'Papa Caliente', group: 'Versus', desc: 'Reloj bomba que se acorta cada turno entre P1 y P2.', type: 'trivia', questions: 14, time: 11, twoPlayer: true, hotPotato: true, arena: 'azteca' },
  { id: 'cup', icon: '🏅', name: 'Copa Arcade Mix', group: 'Minijuegos', desc: 'v6: Mejor de 3 juegos seguidos: Trivia + Ahorcado + Simón.', type: 'cup', questions: 4, time: 12, arena: 'estadio' },
  { id: 'ruleta', icon: '🎲', name: 'Ruleta Cultural', group: 'Minijuegos', desc: 'Gira la ruleta antes de cada pregunta para bono x2, escudo o +5s.', type: 'ruleta', questions: 8, time: 14, arena: 'synthwave' },
  { id: 'ahorcado', icon: '🪢', name: 'Ahorcado Cultural', group: 'Minijuegos', desc: 'v6+v8: +120 palabras culturales letra por letra con pista y 6 vidas.', type: 'ahorcado', rounds: 4, arena: 'azteca' },
  { id: 'simon', icon: '🎵', name: 'Simón Neón', group: 'Minijuegos', desc: 'Repite secuencias luminosas con WebAudio.', type: 'simon', maxRound: 8, arena: 'synthwave' },
  { id: 'basta', icon: '🔤', name: 'Basta Precisión', group: 'Minijuegos', desc: '10 rondas relámpago por letra inicial con bono de precisión.', type: 'basta', questions: 10, time: 9, arena: 'coliseo' },
];

export const MODE_MAP = Object.fromEntries(MODES.map((m) => [m.id, m]));
export const MODE_GROUPS = ['Todos', 'Trivia', 'Arcade', 'Versus', 'Reto', 'Minijuegos'];

export const FORMATS = [
  { id: 'classic', label: '🎯 Clásico (4 opciones)' },
  { id: 'vf', label: '✅ Verdadero / Falso (v6)' },
  { id: 'emojis', label: '😎 Emojis (v6)' },
  { id: 'approx', label: '🔢 Aproximación (v6)' },
  { id: 'melody', label: '🎵 Melodías (v6)' },
];
