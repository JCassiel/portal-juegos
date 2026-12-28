// Personalidad de estudio para Chispazo v11.2.0:
// - Anfitrión «Don Chispa» con banco amplio de frases cortas con humor sin repetir en la partida.
// - Rivalidades cómicas entre parejas de personajes.
// - Metadatos de rondas especiales sincronizadas.
// - Generador de tarjeta postal de resultados en <canvas> (PNG compartible).

export const SPECIAL_ROUNDS = {
  lightning2x: {
    id: 'lightning2x',
    icon: '⚡',
    label: 'Relámpago ×2',
    shortDesc: 'Menos tiempo, ¡doble puntaje!',
    color: '#D86840',
  },
  steal: {
    id: 'steal',
    icon: '🦊',
    label: 'Roba puntos',
    shortDesc: 'Si aciertas y no vas 1°, robas 35 pts al líder',
    color: '#B85A3A',
  },
  vs_leader: {
    id: 'vs_leader',
    icon: '👑',
    label: 'Todos contra el líder',
    shortDesc: '+60 pts si tumbas al líder · +40 si defiende',
    color: '#9B6A18',
  },
  last_picks: {
    id: 'last_picks',
    icon: '🎯',
    label: 'El último elige',
    shortDesc: 'Quien va último escoge la categoría',
    color: '#356451',
  },
};

export const HOST_LINES = {
  intro: [
    '¡Bienvenidos a la sobremesa! Que no se enfríe el café ni las neuronas.',
    '¡Aquí manda el que piensa rápido y se ríe fuerte!',
    'Prepárense: hoy sí se demuestra quién sí ponía atención en clase.',
    '¡Mesa puesta, chispas listas! A ver quién se lleva la corona.',
    'Sin googlear por debajo de la mesa, que Don Chispa todo lo ve.',
    '¡Que arranque el show! Esto se va a poner sabroso.',
  ],
  correct: [
    '¡Eso mero! Puntito pa’ la casa.',
    '¡Cerebro en su punto, ni crudo ni quemado!',
    '¡Qué fineza! Hasta yo me la estaba pensando.',
    '¡Puro dato de sobremesa fina!',
    '¡Aplauso con una mano porque con la otra traigo el taco!',
    '¡Le diste al clavo con martillo de oro!',
    '¡Así sí dan ganas de conducir este programa!',
    '¡Toma nota, que esa estuvo elegante!',
    '¡Golazo de media cancha mental!',
    '¡Ni mi abuelita con enciclopedia lo decía mejor!',
    '¡Qué buen ojo! Ahí hay lectura.',
    '¡Exactito como el cambio de las tortillas!',
  ],
  fast: [
    '¡Ni dejaste respirar el reloj!',
    '¡Más rápido que el chisme en el grupo de familia!',
    '¡Rayo McQueen de la trivia!',
    '¡Dedos con turbo! Eso valió bono extra.',
    '¿Traes café cargado o qué? ¡Qué velocidad!',
    '¡Aprietaste antes de que yo terminara de parpadear!',
    '¡Reflejos de gato en cocina!',
    '¡Volaste, chispita!',
  ],
  streak: [
    '¡Agárrenlo que lleva racha caliente!',
    '¡Ya traes lumbre en la mente, multiplicador encendido!',
    '¡Imparable! Alguien tráigale agua antes de que queme la mesa.',
    '¡Tres al hilo y subiendo! Esto ya parece final de campeonato.',
    '¡Que nadie lo desconcentre, está en modo sabio!',
    '¡Puro fuego bueno! El marcador está sudando.',
    '¡Racha sabrosa! Así se gana la revancha.',
    '¡Va en tren bala sin frenos!',
  ],
  wrong: [
    '¡Uy! Se fue por la tangente… y hasta la otra cuadra.',
    '¡Casi! Nomás faltó la respuesta correcta.',
    'Tranquilo, hasta los grandes dudan en la sobremesa.',
    'Esa se nos resbaló como queso de quesadilla.',
    '¡Ánimo! La siguiente es la buena, lo siento en el bigote.',
    '¡Ups! Ese dato salió con mucho picante.',
    'No pasa nada, todos venimos a aprender… y a reír.',
    '¡Por un pelito de rana calva!',
    'Guardamos esa en la carpeta de «cosas que ya nunca olvido».',
    '¡Respiro hondo y a remontar!',
    'Uy, ahí el reloj y la duda hicieron equipo.',
    '¿Seguro no le atinaste al botón de al lado? ¡No te creo!',
  ],
  comeback: [
    '¡Ojo al retrovisor, que viene remontada épica!',
    '¡Del fondo de la tabla directo a meter presión!',
    '¡El que iba calladito acaba de despertar!',
    '¡Cambio de guion! Nadie tiene nada seguro todavía.',
    '¡Qué voltereta digna de telenovela de las 9!',
    '¡Se puso buenísimo esto! Subió la marea.',
  ],
  special_lightning2x: [
    '¡Ronda Relámpago ×2! Menos segundos y doble premio.',
    '¡Aceleren! Esta vale el doble y corre más rápido.',
    '¡Se apagan las luces tranquilas: entra Relámpago ×2!',
  ],
  special_steal: [
    '¡Ronda Roba puntos! El líder que cuide su cartera.',
    '¡Alerta de travesura! Acertar aquí le muerde puntos al primero.',
    '¡Todos con ojo puesto en la corona: se vale robar!',
  ],
  special_vs_leader: [
    '¡Todos contra el líder! ¿Se defiende o cae la corona?',
    '¡Hora del duelo de mesa! Tumben al puntero por puntos extra.',
    '¡El líder contra el mundo entero! Que suenen los tambores.',
  ],
  special_last_picks: [
    '¡El último lugar tiene el control! Escoge la siguiente categoría.',
    '¡Justicia poética! Quien va atrás decide de qué jugamos.',
    '¡Poder de remontada! El último elige el tema.',
  ],
  podium: [
    '¡Qué partidazo! Apaguen los reflectores y sirvan el postre.',
    '¡Hubo risa, drama y revancha pendiente! Gracias por jugar.',
    '¡Así se enciende una mesa! ¿Otra vuelta o qué?',
    '¡Aplausos para toda la mesa! El trofeo brilla bonito.',
    '¡Final de fotografía! Ya guarden la captura pa’ presumir.',
  ],
};

export function createHostVoice() {
  const used = new Map();
  return {
    reset() {
      used.clear();
    },
    say(kind = 'correct') {
      const pool = HOST_LINES[kind] || HOST_LINES.correct;
      if (!pool.length) return '';
      let set = used.get(kind);
      if (!set) {
        set = new Set();
        used.set(kind, set);
      }
      if (set.size >= pool.length) set.clear();
      const candidates = [];
      for (let i = 0; i < pool.length; i++) {
        if (!set.has(i)) candidates.push(i);
      }
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      set.add(pick);
      return pool[pick];
    },
  };
}

export const CHAR_RIVALRIES = {
  'michi|lomito': 'Clásico de sofá: Michi vs Lomito por la última croqueta.',
  'elote|taco': 'Duelo callejero: ¿Taco de esquina o Elote con extra chile?',
  'concha|taco': 'Desayuno contra cena: Concha recién salida vs Taco con copia.',
  'capibara|colibri': 'Cero estrés contra mil revoluciones: Capibara vs Colibrí.',
  'luchador|rex': '¡Función estelar en la mesa! Luchador contra Rex.',
  'ajolote|maya': 'Guardianes ancestrales frente a frente: Ajolote vs Maya.',
  'nova|kaito': 'La dupla fundadora se mide sin piedad: Nora vs Kaito.',
  'calaverita|luna': 'Noche de fiesta y misterio: Calaverita contra Luna.',
  'elote|concha': 'Antojo salado contra antojo dulce: ¡que decida la trivia!',
  'jefe|luchador': 'Experiencia pura contra pura garra en el cuadrilátero.',
};

export function getRivalryBanter(chibiA, nameA, chibiB, nameB) {
  if (!chibiA || !chibiB || chibiA === chibiB) return '';
  const k1 = `${chibiA}|${chibiB}`;
  const k2 = `${chibiB}|${chibiA}`;
  const msg = CHAR_RIVALRIES[k1] || CHAR_RIVALRIES[k2];
  if (!msg) return '';
  return `🎭 ${msg} (${nameA} vs ${nameB})`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderResultCardCanvas({
  title = '¡Qué chispazo!',
  subtitle = 'Chispazo · Duelo de trivia',
  hostLine = '',
  ranking = [],
  highlights = [],
}) {
  const W = 900;
  const H = 1120;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Fondo cálido crema -> durazno suave
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#FBF3E4');
  bg.addColorStop(0.55, '#F5E4CB');
  bg.addColorStop(1, '#EED3B4');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Confeti decorativo sutil
  const confColors = ['#D86840', '#E3A336', '#4A8571', '#C74B4B', '#F4D58D'];
  for (let i = 0; i < 36; i++) {
    ctx.save();
    ctx.fillStyle = confColors[i % confColors.length];
    ctx.globalAlpha = 0.25 + (i % 3) * 0.1;
    const cx = ((i * 197) % (W - 60)) + 30;
    const cy = ((i * 113) % (H - 120)) + 20;
    ctx.translate(cx, cy);
    ctx.rotate((i * 0.7) % Math.PI);
    ctx.fillRect(-7, -4, 14, 8);
    ctx.restore();
  }

  // Tarjeta interior
  ctx.save();
  roundRect(ctx, 44, 44, W - 88, H - 88, 36);
  ctx.fillStyle = 'rgba(255, 252, 245, 0.94)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(177, 126, 82, 0.28)';
  ctx.stroke();
  ctx.restore();

  // Encabezado marca
  ctx.fillStyle = '#D86840';
  ctx.font = '700 32px Fredoka, Nunito, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦ CHISPAZO ✦', W / 2, 114);

  ctx.fillStyle = '#2E2018';
  ctx.font = '700 44px Fredoka, Nunito, system-ui, sans-serif';
  ctx.fillText(String(title).slice(0, 28), W / 2, 178);

  ctx.fillStyle = '#70533C';
  ctx.font = '700 24px Nunito, system-ui, sans-serif';
  ctx.fillText(String(subtitle).slice(0, 52), W / 2, 220);

  // Podio visual Top 3
  const top = ranking.slice(0, 3);
  const slots = [
    { item: top[1], rank: '2°', x: 205, h: 170, color: '#CBD5D1', medal: '🥈' },
    { item: top[0], rank: '1°', x: 450, h: 235, color: '#F0C76A', medal: '👑' },
    { item: top[2], rank: '3°', x: 695, h: 135, color: '#E0AE8A', medal: '🥉' },
  ];
  const baseY = 535;
  slots.forEach((s) => {
    if (!s.item) return;
    roundRect(ctx, s.x - 102, baseY - s.h, 204, s.h, 22);
    ctx.fillStyle = s.color;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(46, 32, 24, 0.14)';
    ctx.stroke();

    ctx.fillStyle = '#2E2018';
    ctx.font = '700 42px system-ui, sans-serif';
    ctx.fillText(s.medal, s.x, baseY - s.h - 54);
    ctx.font = '700 26px Fredoka, Nunito, system-ui, sans-serif';
    ctx.fillText(String(s.item.name || '').slice(0, 12), s.x, baseY - s.h - 14);
    ctx.font = '800 32px Nunito, system-ui, sans-serif';
    ctx.fillText(`${s.item.score || 0}`, s.x, baseY - s.h + 52);
    ctx.fillStyle = 'rgba(46,32,24,0.68)';
    ctx.font = '700 20px Nunito, system-ui, sans-serif';
    ctx.fillText('pts', s.x, baseY - s.h + 80);
  });

  // Lista extra si hay 4..8 jugadores
  let y = 582;
  if (ranking.length > 3) {
    ranking.slice(3, 8).forEach((p, idx) => {
      roundRect(ctx, 110, y, W - 220, 48, 14);
      ctx.fillStyle = '#F7EFE2';
      ctx.fill();
      ctx.fillStyle = '#2E2018';
      ctx.textAlign = 'left';
      ctx.font = '700 22px Nunito, system-ui, sans-serif';
      ctx.fillText(`${idx + 4}°  ${String(p.name || '').slice(0, 18)}`, 134, y + 32);
      ctx.textAlign = 'right';
      ctx.fillText(`${p.score || 0} pts`, W - 134, y + 32);
      y += 56;
    });
  } else {
    y = 600;
  }

  // Estadísticas destacadas
  if (highlights.length) {
    y = Math.max(y + 12, 690);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8F6242';
    ctx.font = '800 18px Nunito, system-ui, sans-serif';
    ctx.fillText('DESTACADOS DE LA MESA', W / 2, y);
    y += 18;
    const cols = 2;
    const cw = 330;
    const ch = 76;
    const gap = 18;
    const startX = (W - (cols * cw + gap)) / 2;
    highlights.slice(0, 4).forEach((h, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const bx = startX + col * (cw + gap);
      const by = y + row * (ch + 14);
      roundRect(ctx, bx, by, cw, ch, 18);
      ctx.fillStyle = '#FFF5E4';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(216, 104, 64, 0.28)';
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#7A583E';
      ctx.font = '700 17px Nunito, system-ui, sans-serif';
      ctx.fillText(`${h.icon} ${h.label}`, bx + 18, by + 29);
      ctx.fillStyle = '#2E2018';
      ctx.font = '800 22px Fredoka, Nunito, system-ui, sans-serif';
      ctx.fillText(String(h.value || '').slice(0, 22), bx + 18, by + 58);
    });
  }

  // Frase Don Chispa + pie
  ctx.textAlign = 'center';
  if (hostLine) {
    ctx.fillStyle = '#6E4C34';
    ctx.font = 'italic 700 21px Nunito, system-ui, sans-serif';
    ctx.fillText(`«${String(hostLine).slice(0, 58)}»`, W / 2, 992);
  }
  ctx.fillStyle = '#D86840';
  ctx.font = '800 24px Fredoka, Nunito, system-ui, sans-serif';
  ctx.fillText('duelo.cassielrom.com', W / 2, 1042);

  return canvas;
}
