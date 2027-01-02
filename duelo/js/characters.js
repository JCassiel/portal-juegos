// Sistema de personajes ilustrados coherentes y escenario animado cálido para Chispazo v10.0.
// - 16 personajes únicos + 3 jefes + 11 accesorios en estilo chibi ilustrado (SVG inline, 0 HTTP 404).
// - Personalidad y globos de diálogo (CHAR_QUIPS) + expresiones thinking / streak.
// - 8 arenas vivas con decoración ambiental temática.

import { ARENAS, BOSSES, CHIBIS } from './storage.js?v=11.3.1';

const CHAR_PALETTES = {
  nova:       { body: '#D86840', shade: '#B14E2C', belly: '#F9E6CD', ear: '#E8956F', cheek: '#F09B8A' },
  kaito:      { body: '#4A8571', shade: '#336252', belly: '#EAF3EC', ear: '#E3A336', cheek: '#E8A592' },
  capibara:   { body: '#B57B4C', shade: '#8A5934', belly: '#DFBD95', ear: '#96613A', cheek: '#E49F8A' },
  luchador:   { body: '#C74B4B', shade: '#963131', belly: '#F6E7D1', ear: '#E3A336', cheek: '#F2A38C' },
  michi:      { body: '#D98E73', shade: '#B36B52', belly: '#FFF2E3', ear: '#F0C0AC', cheek: '#E8928C' },
  lomito:     { body: '#D99B3D', shade: '#AD7524', belly: '#FFF5DA', ear: '#9E6224', cheek: '#E99D86' },
  ajolote:    { body: '#E88DA1', shade: '#C06177', belly: '#FFF0F3', ear: '#D95D7E', cheek: '#F4A2B5' },
  elote:      { body: '#E3B63D', shade: '#BA8F22', belly: '#F8E39A', ear: '#558B4F', cheek: '#E8967B' },
  concha:     { body: '#D98A4E', shade: '#AC6530', belly: '#FFF3DF', ear: '#F7E5C8', cheek: '#E59584' },
  maya:       { body: '#448957', shade: '#2F653E', belly: '#E7F3E9', ear: '#E3A336', cheek: '#E99D8B' },
  taco:       { body: '#DFAB4C', shade: '#AE7A21', belly: '#FFF0C2', ear: '#5A934E', cheek: '#E68E73' },
  calaverita: { body: '#F4EDE2', shade: '#D6C8B8', belly: '#FFFDF8', ear: '#D86840', cheek: '#E68A8E' },
  colibri:    { body: '#2F8A8C', shade: '#1D5E61', belly: '#DFF5F4', ear: '#E3A336', cheek: '#EA998E' },
  rex:        { body: '#C96A5B', shade: '#9B483B', belly: '#F8E1CE', ear: '#E3A336', cheek: '#EC9E8F' },
  luna:       { body: '#7D6FA3', shade: '#5A4D7E', belly: '#ECE7F6', ear: '#F4D58D', cheek: '#DF9BB0' },
  jefe:       { body: '#B57B2E', shade: '#87571B', belly: '#F5E2BC', ear: '#C74B4B', cheek: '#E39A80' },
  // Jefes de la mesa
  dragon:     { body: '#B8473D', shade: '#872D25', belly: '#F1C27D', ear: '#E3A336', cheek: '#E88F7A' },
  robot:      { body: '#5D8A82', shade: '#3F635C', belly: '#E3EEEA', ear: '#E3A336', cheek: '#E69F8A' },
  octopus:    { body: '#7C5D8A', shade: '#563E62', belly: '#E9DDF0', ear: '#D86840', cheek: '#E497A6' },
};

export const CHAR_QUIPS = {
  nova:       { greet: '¡A encender chispas!', correct: '¡Qué chispazo!', streak: '¡Voy imparable!', wrong: '¡Casi cae!', victory: '¡Brillamos hoy!' },
  kaito:      { greet: '¡Buena mesa hoy!', correct: '¡Así se juega!', streak: '¡Mente serena!', wrong: '¡Siguiente ronda!', victory: '¡Gran partida!' },
  capibara:   { greet: 'Tranqui y al tiro', correct: 'Chill pero exacto', streak: 'Modo zen ×3', wrong: 'Sin estrés', victory: 'Qué agusticidad' },
  luchador:   { greet: '¡Al cuadrilátero!', correct: '¡Llave maestra!', streak: '¡Tercera caída!', wrong: '¡Me sacudí!', victory: '¡Campeón!' },
  michi:      { greet: 'Miau, listo', correct: '¡Purr-fecto!', streak: '¡Siete vidas!', wrong: 'Ups, un rasguño', victory: '¡Miau-ravilloso!' },
  lomito:     { greet: '¡Guau, vamos!', correct: '¡Buen chico!', streak: '¡Cola a mil!', wrong: '¡Traigo la otra!', victory: '¡Premio doble!' },
  ajolote:    { greet: '¡Hola desde el lago!', correct: '¡Regenero puntos!', streak: '¡Branquias ON!', wrong: '¡Me escondo tantito!', victory: '¡Viva Xochimilco!' },
  elote:      { greet: '¿Con del que pica?', correct: '¡Bien preparado!', streak: '¡Con extra queso!', wrong: 'Faltó limoncito', victory: '¡Delicioso triunfo!' },
  concha:     { greet: 'Recién horneada', correct: '¡Suavecito!', streak: '¡Con chocolate!', wrong: 'Se enfrió tantito', victory: '¡A chopear!' },
  maya:       { greet: '¡A explorar!', correct: '¡Dato histórico!', streak: '¡Ruta perfecta!', wrong: 'Otro sendero', victory: '¡Misión cumplida!' },
  taco:       { greet: '¡Con copia y salsa!', correct: '¡Sabrosísimo!', streak: '¡Doble tortilla!', wrong: 'Picó poquito', victory: '¡Fiesta en la mesa!' },
  calaverita: { greet: '¡Dulce o trivia!', correct: '¡De azúcar!', streak: '¡Puro color!', wrong: '¡Ay, mis huesitos!', victory: '¡Celebramos!' },
  colibri:    { greet: '¡Rápido como luz!', correct: '¡Al vuelo!', streak: '¡Aleteo turbo!', wrong: '¡Cambio de flor!', victory: '¡Vuelo dorado!' },
  rex:        { greet: '¡A rugir!', correct: '¡Garra certera!', streak: '¡Fuego total!', wrong: '¡Sigo en pie!', victory: '¡Rey de la mesa!' },
  luna:       { greet: 'Noche de datos', correct: '¡Brilla exacto!', streak: '¡Constelación!', wrong: 'Fase menguante', victory: '¡Eclipse ganador!' },
  jefe:       { greet: 'Aprende joven', correct: '¡Magistral!', streak: '¡Sabiduría pura!', wrong: 'Buen recordatorio', victory: '¡Lección completa!' },
  dragon:     { greet: '¡Inténtalo!', correct: '¡Auch!', streak: '¡Eso ardió!', wrong: '¡Jaja, resisto!', victory: '¡Buen duelo!' },
  robot:      { greet: 'Iniciando...', correct: '¡Cortocircuito!', streak: '¡Sobrecarga!', wrong: 'Cálculo exacto', victory: 'Sistema ok' },
  octopus:    { greet: '8 brazos listos', correct: '¡Me atrapaste!', streak: '¡Tinta por doquier!', wrong: '¡Qué astuto!', victory: '¡Buen reto!' },
};

export function getCharacterQuip(id, kind = 'greet') {
  const q = CHAR_QUIPS[id] || CHAR_QUIPS.nova;
  return q[kind] || q.greet;
}

const ARENA_THEMES = {
  coliseo:      { label: 'Patio Chispazo', sky: 'linear-gradient(180deg, #FBF0DC 0%, #F2DCC0 64%, #E6C8A4 100%)', table: '#C89268', tableTop: '#DEAB82', deco: 'patio' },
  observatorio: { label: 'Mirador de Estrellas', sky: 'linear-gradient(180deg, #DCE7EC 0%, #E6EFEA 60%, #D9E2DC 100%)', table: '#7C8E92', tableTop: '#96A9AD', deco: 'mirador' },
  azteca:       { label: 'Plaza del Sol', sky: 'linear-gradient(180deg, #FCEAC5 0%, #F3D49B 64%, #E3BA78 100%)', table: '#B87846', tableTop: '#D3925E', deco: 'plaza' },
  cafe_lluvia:  { label: 'Café de Lluvia', sky: 'linear-gradient(180deg, #DDD9D0 0%, #E7E1D7 62%, #D4C8BA 100%)', table: '#8F6346', tableTop: '#AC7C5B', deco: 'cafe' },
  synthwave:    { label: 'Terraza al Atardecer', sky: 'linear-gradient(180deg, #F9E0D4 0%, #F2C4AE 62%, #E2A38C 100%)', table: '#9E624E', tableTop: '#BA7962', deco: 'terraza' },
  estadio:      { label: 'Kiosco de Feria', sky: 'linear-gradient(180deg, #E2F0E2 0%, #CDE4CE 64%, #B5D2B7 100%)', table: '#7E8E64', tableTop: '#99AA7D', deco: 'kiosco' },
  mercado:      { label: 'Mercado de Colores', sky: 'linear-gradient(180deg, #FFF1D6 0%, #F8DFBE 64%, #EBC79C 100%)', table: '#B87042', tableTop: '#D18A5A', deco: 'mercado' },
  sobremesa:    { label: 'Sobremesa de Café', sky: 'linear-gradient(180deg, #F5E8DC 0%, #E8D5C4 62%, #D7BCA7 100%)', table: '#8A5B40', tableTop: '#A87456', deco: 'sobremesa' },
  jardin_noche: { label: 'Jardín Nocturno', sky: 'linear-gradient(180deg, #212438 0%, #323752 60%, #44425E 100%)', table: '#5B4136', tableTop: '#765647', deco: 'noche' },
  fortaleza:    { label: 'Torre de Cantera', sky: 'linear-gradient(180deg, #EFE3DD 0%, #DFC8BD 64%, #C9ABA0 100%)', table: '#8F6A5D', tableTop: '#AD8577', deco: 'torre' },
};

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function getDef(id) {
  return CHIBIS.find((c) => c.id === id) || BOSSES.find((b) => b.id === id) || null;
}

function renderArenaDeco(deco) {
  switch (deco) {
    case 'patio':
    case 'kiosco':
      return `<svg class="cs-banner" viewBox="0 0 360 44" preserveAspectRatio="none">
        <path d="M0 6 Q90 22 180 8 T360 6" fill="none" stroke="rgba(112,74,46,0.28)" stroke-width="1.6"/>
        <polygon points="28,11 46,13 36,29" fill="#D86840" opacity="0.72"/>
        <polygon points="68,14 86,15 76,32" fill="#E3A336" opacity="0.75"/>
        <polygon points="108,14 126,13 117,30" fill="#4A8571" opacity="0.72"/>
        <polygon points="232,12 250,14 240,30" fill="#E3A336" opacity="0.75"/>
        <polygon points="274,13 292,12 282,29" fill="#D86840" opacity="0.72"/>
        <polygon points="314,10 332,9 322,26" fill="#4A8571" opacity="0.72"/>
      </svg>`;
    case 'plaza':
      return `<div class="cs-sun" aria-hidden="true"></div>`;
    case 'noche':
    case 'mirador':
      return `<span class="cs-star s1"></span><span class="cs-star s2"></span><span class="cs-star s3"></span><span class="cs-star s4"></span><span class="cs-star s5"></span>`;
    case 'cafe':
      return `<span class="cs-rain r1"></span><span class="cs-rain r2"></span><span class="cs-rain r3"></span><span class="cs-rain r4"></span>`;
    case 'mercado':
      return `<svg class="cs-banner cs-deco-mercado" viewBox="0 0 360 44" preserveAspectRatio="none">
        <path d="M0 5 Q90 20 180 7 T360 5" fill="none" stroke="rgba(112,74,46,0.32)" stroke-width="1.6"/>
        <rect x="24" y="10" width="22" height="18" rx="3" fill="#D86840" opacity="0.82"/>
        <rect x="64" y="12" width="22" height="18" rx="3" fill="#E3A336" opacity="0.84"/>
        <rect x="104" y="13" width="22" height="18" rx="3" fill="#4A8571" opacity="0.8"/>
        <rect x="234" y="11" width="22" height="18" rx="3" fill="#C74B4B" opacity="0.8"/>
        <rect x="274" y="10" width="22" height="18" rx="3" fill="#E3A336" opacity="0.84"/>
        <rect x="314" y="9" width="22" height="18" rx="3" fill="#4A8571" opacity="0.8"/>
      </svg>`;
    case 'sobremesa':
      return `<span class="cs-steam cs-deco-sobremesa s1" aria-hidden="true"></span><span class="cs-steam cs-deco-sobremesa s2" aria-hidden="true"></span><span class="cs-steam cs-deco-sobremesa s3" aria-hidden="true"></span>`;
    case 'terraza':
      return `<span class="cs-lantern l1"></span><span class="cs-lantern l2"></span>`;
    default:
      return '';
  }
}

function renderTopDetails(id, p) {
  switch (id) {
    case 'nova':
      return `<path d="M60 28 L60 15" stroke="${p.shade}" stroke-width="3.5" stroke-linecap="round"/>
              <circle cx="60" cy="12" r="5.5" fill="#E3A336" stroke="${p.shade}" stroke-width="2"/>
              <circle cx="58.5" cy="10.5" r="1.6" fill="#FFF8E6"/>`;
    case 'kaito':
      return `<path d="M40 31 L45 15 L60 24 L75 15 L80 31 Z" fill="#E3A336" stroke="#9B6A18" stroke-width="2.2" stroke-linejoin="round"/>
              <circle cx="60" cy="24" r="2.8" fill="#FFF3D0"/>`;
    case 'capibara':
      return `<ellipse cx="38" cy="30" rx="8" ry="6.5" fill="${p.body}" stroke="${p.shade}" stroke-width="2.2"/>
              <ellipse cx="38" cy="31" rx="4.2" ry="3.2" fill="${p.ear}"/>
              <ellipse cx="82" cy="30" rx="8" ry="6.5" fill="${p.body}" stroke="${p.shade}" stroke-width="2.2"/>
              <ellipse cx="82" cy="31" rx="4.2" ry="3.2" fill="${p.ear}"/>
              <ellipse cx="60" cy="19" rx="7" ry="4.5" fill="#E3A336" stroke="#B37B1A" stroke-width="1.6"/>
              <path d="M60 15 C63 11 66 13 64 16" stroke="#4A8571" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    case 'luchador':
      return `<path d="M35 30 L28 16 L45 25 Z" fill="#E3A336" stroke="${p.shade}" stroke-width="2" stroke-linejoin="round"/>
              <path d="M85 30 L92 16 L75 25 Z" fill="#E3A336" stroke="${p.shade}" stroke-width="2" stroke-linejoin="round"/>
              <path d="M60 24 L60 40" stroke="#E3A336" stroke-width="3" stroke-linecap="round"/>`;
    case 'michi':
      return `<path d="M31 38 L34 15 L51 29 Z" fill="${p.body}" stroke="${p.shade}" stroke-width="2.2" stroke-linejoin="round"/>
              <path d="M36 33 L37 21 L46 28 Z" fill="${p.ear}"/>
              <path d="M89 38 L86 15 L69 29 Z" fill="${p.body}" stroke="${p.shade}" stroke-width="2.2" stroke-linejoin="round"/>
              <path d="M84 33 L83 21 L74 28 Z" fill="${p.ear}"/>`;
    case 'lomito':
      return `<ellipse cx="29" cy="48" rx="9" ry="15" transform="rotate(18 29 48)" fill="${p.ear}" stroke="${p.shade}" stroke-width="2.2"/>
              <ellipse cx="91" cy="48" rx="9" ry="15" transform="rotate(-18 91 48)" fill="${p.ear}" stroke="${p.shade}" stroke-width="2.2"/>`;
    case 'ajolote':
      return `<g fill="${p.ear}" stroke="${p.shade}" stroke-width="1.6">
                <path d="M32 41 L18 35 L29 46 Z"/>
                <path d="M31 49 L15 48 L29 55 Z"/>
                <path d="M33 57 L19 61 L33 63 Z"/>
                <path d="M88 41 L102 35 L91 46 Z"/>
                <path d="M89 49 L105 48 L91 55 Z"/>
                <path d="M87 57 L101 61 L87 63 Z"/>
              </g>
              <circle cx="48" cy="24" r="3" fill="#FFF0F3" opacity="0.9"/>
              <circle cx="72" cy="24" r="3" fill="#FFF0F3" opacity="0.9"/>`;
    case 'elote':
      return `<path d="M44 29 C38 14 48 9 54 22" fill="#558B4F" stroke="#366031" stroke-width="2"/>
              <path d="M76 29 C82 14 72 9 66 22" fill="#558B4F" stroke="#366031" stroke-width="2"/>
              <path d="M56 26 C57 12 63 12 64 26" fill="#6AA862" stroke="#366031" stroke-width="2"/>`;
    case 'concha':
      return `<path d="M36 34 C44 27 56 27 60 35" stroke="#FFF4DF" stroke-width="3.2" fill="none" stroke-linecap="round"/>
              <path d="M60 35 C64 27 76 27 84 34" stroke="#FFF4DF" stroke-width="3.2" fill="none" stroke-linecap="round"/>
              <path d="M44 27 C52 22 68 22 76 27" stroke="#FFF4DF" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'taco':
      return `<path d="M34 30 Q48 16 60 22 Q72 14 86 30" fill="#5A934E" stroke="#366031" stroke-width="2" stroke-linecap="round"/>
              <circle cx="46" cy="24" r="3.4" fill="#C74B4B"/>
              <circle cx="62" cy="20" r="3" fill="#F4D58D"/>
              <circle cx="74" cy="24" r="3.4" fill="#C74B4B"/>`;
    case 'colibri':
      return `<path d="M52 24 C50 10 58 8 60 22" fill="#46B3AD" stroke="${p.shade}" stroke-width="1.8"/>
              <path d="M60 22 C63 9 72 11 67 25" fill="#E3A336" stroke="${p.shade}" stroke-width="1.8"/>
              <path d="M27 52 L17 50 L29 58 Z" fill="${p.shade}"/>
              <path d="M93 52 L103 50 L91 58 Z" fill="${p.shade}"/>`;
    case 'calaverita':
      return `<circle cx="48" cy="28" r="4.5" fill="#D86840"/>
              <circle cx="60" cy="25" r="5" fill="#E3A336"/>
              <circle cx="72" cy="28" r="4.5" fill="#4A8571"/>
              <circle cx="60" cy="25" r="2" fill="#FFF8E6"/>`;
    case 'maya':
      return `<path d="M46 27 C42 12 52 9 57 23" fill="#E3A336" stroke="#9B6A18" stroke-width="2"/>
              <path d="M63 23 C68 9 78 12 74 27" fill="#D86840" stroke="#9B4324" stroke-width="2"/>
              <path d="M55 24 C56 10 64 10 65 24" fill="#448957" stroke="#2D603B" stroke-width="2"/>`;
    case 'rex':
      return `<path d="M42 29 L38 14 L52 25 Z" fill="#E3A336" stroke="${p.shade}" stroke-width="2" stroke-linejoin="round"/>
              <path d="M56 25 L60 12 L64 25 Z" fill="#E3A336" stroke="${p.shade}" stroke-width="2" stroke-linejoin="round"/>
              <path d="M68 25 L82 14 L78 29 Z" fill="#E3A336" stroke="${p.shade}" stroke-width="2" stroke-linejoin="round"/>`;
    case 'luna':
      return `<path d="M32 39 L36 16 L51 30 Z" fill="${p.body}" stroke="${p.shade}" stroke-width="2.2" stroke-linejoin="round"/>
              <path d="M88 39 L84 16 L69 30 Z" fill="${p.body}" stroke="${p.shade}" stroke-width="2.2" stroke-linejoin="round"/>
              <path d="M63 14 A7 7 0 1 0 63 26 A5 5 0 1 1 63 14 Z" fill="#F4D58D" stroke="#A67D24" stroke-width="1.5"/>`;
    case 'jefe':
      return `<path d="M38 30 L42 16 L53 26 L60 13 L67 26 L78 16 L82 30 Z" fill="#E3A336" stroke="#87571B" stroke-width="2.2" stroke-linejoin="round"/>
              <circle cx="60" cy="24" r="3" fill="#C74B4B"/>`;
    case 'dragon':
      return `<path d="M34 32 L24 14 L46 25 Z" fill="#E3A336" stroke="#872D25" stroke-width="2.2" stroke-linejoin="round"/>
              <path d="M86 32 L96 14 L74 25 Z" fill="#E3A336" stroke="#872D25" stroke-width="2.2" stroke-linejoin="round"/>
              <path d="M54 25 L60 11 L66 25 Z" fill="#E3A336" stroke="#872D25" stroke-width="2" stroke-linejoin="round"/>`;
    case 'robot':
      return `<rect x="52" y="13" width="16" height="12" rx="4" fill="#E3A336" stroke="#3F635C" stroke-width="2"/>
              <circle cx="60" cy="10" r="4" fill="#D86840" stroke="#3F635C" stroke-width="1.8"/>
              <rect x="24" y="42" width="8" height="14" rx="4" fill="#E3A336" stroke="#3F635C" stroke-width="2"/>
              <rect x="88" y="42" width="8" height="14" rx="4" fill="#E3A336" stroke="#3F635C" stroke-width="2"/>`;
    case 'octopus':
      return `<circle cx="38" cy="29" r="5" fill="#D86840" opacity="0.6"/>
              <circle cx="78" cy="25" r="4" fill="#F4D58D" opacity="0.7"/>
              <path d="M30 88 C20 92 22 104 34 100" stroke="${p.shade}" stroke-width="6" fill="none" stroke-linecap="round"/>
              <path d="M90 88 C100 92 98 104 86 100" stroke="${p.shade}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    default:
      return '';
  }
}

function renderFaceDetails(id, mood) {
  const isHappy = mood === 'correct' || mood === 'victory';
  const isHyped = mood === 'streak' || mood === 'hyped';
  const isSad = mood === 'wrong' || mood === 'defeat';
  const isThinking = mood === 'thinking';

  const eyes = isHyped
    ? `<polygon points="47,42 49,47 54,47.5 50,51 51.5,56 47,53 42.5,56 44,51 40,47.5 45,47" fill="#E3A336" stroke="#8C590C" stroke-width="1.4"/>
       <polygon points="73,42 75,47 80,47.5 76,51 77.5,56 73,53 68.5,56 70,51 66,47.5 71,47" fill="#E3A336" stroke="#8C590C" stroke-width="1.4"/>`
    : isHappy
      ? `<path d="M41 51 Q47 44 53 51" stroke="#2E2018" stroke-width="3.6" fill="none" stroke-linecap="round"/>
         <path d="M67 51 Q73 44 79 51" stroke="#2E2018" stroke-width="3.6" fill="none" stroke-linecap="round"/>`
      : isSad
        ? `<path d="M42 46 L52 52 M52 46 L42 52" stroke="#2E2018" stroke-width="3.2" stroke-linecap="round"/>
           <path d="M68 46 L78 52 M78 46 L68 52" stroke="#2E2018" stroke-width="3.2" stroke-linecap="round"/>
           <path d="M84 40 C86 44 88 47 84 50 C80 47 82 44 84 40 Z" fill="#6BB8C9"/>`
        : isThinking
          ? `<g class="ch-eyes">
               <path d="M41 43 L52 45" stroke="#2E2018" stroke-width="2.6" stroke-linecap="round"/>
               <path d="M79 43 L68 45" stroke="#2E2018" stroke-width="2.6" stroke-linecap="round"/>
               <circle cx="48" cy="50" r="4.6" fill="#2E2018"/>
               <circle cx="72" cy="50" r="4.6" fill="#2E2018"/>
             </g>
             <path d="M86 35 C88 39 90 42 86 45 C82 42 84 39 86 35 Z" fill="#77BBD1"/>`
          : `<g class="ch-eyes">
               <circle cx="47" cy="49" r="5" fill="#2E2018"/>
               <circle cx="45.2" cy="47.2" r="1.9" fill="#FFFDF9"/>
               <circle cx="73" cy="49" r="5" fill="#2E2018"/>
               <circle cx="71.2" cy="47.2" r="1.9" fill="#FFFDF9"/>
             </g>`;

  const mouth = (isHappy || isHyped)
    ? `<path d="M51 58 Q60 67 69 58" stroke="#2E2018" stroke-width="3" fill="#E68B7A" stroke-linecap="round" stroke-linejoin="round"/>`
    : isSad
      ? `<path d="M52 63 Q60 57 68 63" stroke="#2E2018" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
      : isThinking
        ? `<circle cx="60" cy="61" r="3.4" fill="none" stroke="#2E2018" stroke-width="2.4"/>`
        : id === 'michi'
          ? `<path d="M53 58 Q56.5 62 60 58 Q63.5 62 67 58" stroke="#2E2018" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
          : id === 'capibara' || id === 'lomito'
            ? `<ellipse cx="60" cy="57" rx="4.5" ry="3.2" fill="#2E2018"/>
               <path d="M55 61.5 Q60 65 65 61.5" stroke="#2E2018" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
            : `<path d="M53 59 Q60 64 67 59" stroke="#2E2018" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;

  const extra = id === 'calaverita'
    ? `<path d="M56 59 L56 63 M60 59 L60 63 M64 59 L64 63" stroke="#2E2018" stroke-width="1.8" stroke-linecap="round"/>`
    : id === 'luchador'
      ? `<rect x="37" y="42" width="18" height="14" rx="7" fill="none" stroke="#E3A336" stroke-width="2.2"/>
         <rect x="65" y="42" width="18" height="14" rx="7" fill="none" stroke="#E3A336" stroke-width="2.2"/>`
      : '';

  return `${eyes}${mouth}${extra}`;
}

function renderAccessory(accId) {
  switch (accId) {
    case 'lentes':
      return `<g class="ch-acc">
                <rect x="34" y="43" width="22" height="12" rx="5" fill="#2E2018" opacity="0.9"/>
                <rect x="64" y="43" width="22" height="12" rx="5" fill="#2E2018" opacity="0.9"/>
                <path d="M56 48 L64 48" stroke="#2E2018" stroke-width="3"/>
                <path d="M38 46 L44 46" stroke="#FFF8EC" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>
                <path d="M68 46 L74 46" stroke="#FFF8EC" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>
              </g>`;
    case 'cempasuchil':
      return `<g class="ch-acc">
                <circle cx="78" cy="27" r="7.5" fill="#F29124" stroke="#B55B0A" stroke-width="1.6"/>
                <circle cx="74" cy="25" r="3.5" fill="#F7B23B"/>
                <circle cx="82" cy="25" r="3.5" fill="#F7B23B"/>
                <circle cx="78" cy="27" r="3" fill="#FFDE7D"/>
                <path d="M84 31 L90 36" stroke="#4A8571" stroke-width="2.6" stroke-linecap="round"/>
              </g>`;
    case 'bufanda':
      return `<g class="ch-acc">
                <rect x="33" y="66" width="54" height="11" rx="5.5" fill="#C74B4B" stroke="#7F2929" stroke-width="1.8"/>
                <rect x="68" y="74" width="12" height="18" rx="4" fill="#C74B4B" stroke="#7F2929" stroke-width="1.8"/>
                <path d="M39 71.5 H81" stroke="#E3A336" stroke-width="2.2" stroke-dasharray="6 5" stroke-linecap="round"/>
              </g>`;
    case 'sombrero':
      return `<g class="ch-acc">
                <ellipse cx="60" cy="27" rx="34" ry="7" fill="#9A5328" stroke="#5C2D12" stroke-width="2"/>
                <path d="M43 26 L46 11 Q60 7 74 11 L77 26 Z" fill="#B56532" stroke="#5C2D12" stroke-width="2"/>
                <rect x="44" y="21" width="32" height="4.5" rx="2" fill="#E3A336"/>
              </g>`;
    case 'chistera':
      return `<g class="ch-acc">
                <ellipse cx="60" cy="27" rx="27" ry="5.5" fill="#2E2018"/>
                <rect x="43" y="6" width="34" height="22" rx="4" fill="#3B2B23" stroke="#1F1510" stroke-width="1.8"/>
                <rect x="43" y="20" width="34" height="5" fill="#D86840"/>
              </g>`;
    case 'audifonos':
      return `<g class="ch-acc">
                <path d="M29 48 C29 22 91 22 91 48" stroke="#4A8571" stroke-width="5.5" fill="none" stroke-linecap="round"/>
                <rect x="23" y="42" width="11" height="18" rx="5.5" fill="#D86840" stroke="#2E2018" stroke-width="1.8"/>
                <rect x="86" y="42" width="11" height="18" rx="5.5" fill="#D86840" stroke="#2E2018" stroke-width="1.8"/>
              </g>`;
    case 'corona':
      return `<g class="ch-acc">
                <path d="M41 26 L44 10 L53 19 L60 7 L67 19 L76 10 L79 26 Z" fill="#E3A336" stroke="#9B6A18" stroke-width="2" stroke-linejoin="round"/>
                <circle cx="60" cy="19" r="2.8" fill="#C74B4B"/>
              </g>`;
    case 'aureola':
      return `<g class="ch-acc">
                <ellipse cx="60" cy="12" rx="20" ry="5" fill="none" stroke="#E3A336" stroke-width="4" opacity="0.95"/>
              </g>`;
    case 'estetoscopio':
      return `<g class="ch-acc">
                <path d="M43 72 C43 88 77 88 77 72" stroke="#3E7C8A" stroke-width="4" fill="none" stroke-linecap="round"/>
                <circle cx="60" cy="88" r="5" fill="#E5E9EC" stroke="#3E7C8A" stroke-width="2"/>
              </g>`;
    case 'rayo':
      return `<g class="ch-acc">
                <polygon points="84,8 73,25 81,25 75,38 92,19 83,19" fill="#F7C948" stroke="#9C6B0F" stroke-width="1.8" stroke-linejoin="round"/>
              </g>`;
    default:
      return '';
  }
}

// Embroidered emblems remain visible even at the small in-game size.
const embroidery = {
  nova: 'M61 76l-9 12h7l-1 8 10-13h-7z',
  kaito: 'M48 81l8 4 4-7 4 7 8-4-4 12H52z',
  capibara: 'M50 90Q47 74 70 79Q69 96 50 90',
  luchador: 'M60 76l11 5-3 10-8 5-8-5-3-10z',
  michi: 'M49 86q9-11 17-3l6-4v14l-6-4q-8 8-17-3',
  luna: 'M64 76a10 10 0 1 0 6 15Q55 91 64 76',
  colibri: 'M60 91Q38 75 60 81Q82 75 60 91',
};

export function renderCharacterSVG(id, opts = {}) {
  const { accessory = 'none', mood = 'idle', className = '' } = opts;
  try {
    const def = getDef(id);
    const p = CHAR_PALETTES[id];
    if (!p) {
      const initial = esc((def?.name || id || '?').slice(0, 1).toUpperCase());
      return `<svg class="ch-svg ${className}" viewBox="0 0 120 120" role="img" aria-label="Personaje">
        <circle cx="60" cy="60" r="44" fill="#D86840" stroke="#9A4121" stroke-width="3"/>
        <circle cx="60" cy="60" r="34" fill="#F9E6CD"/>
        <text x="60" y="72" text-anchor="middle" font-family="Fredoka, system-ui, sans-serif" font-size="36" font-weight="700" fill="#2E2018">${initial}</text>
      </svg>`;
    }

    const label = esc(def ? def.name : id);
    const gradId = `cg_${esc(id)}_${Math.random().toString(36).slice(2, 6)}`;
    return `<svg class="ch-svg ${className}" viewBox="0 0 120 120" role="img" aria-label="${label}">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.08"/>
        </linearGradient>
      </defs>
      <!-- Pies -->
      <ellipse cx="47" cy="103" rx="10" ry="6.5" fill="${p.shade}"/>
      <ellipse cx="73" cy="103" rx="10" ry="6.5" fill="${p.shade}"/>
      <!-- Brazos -->
      <g class="ch-arm-l">
        <ellipse cx="30" cy="82" rx="9" ry="13" transform="rotate(24 30 82)" fill="${p.body}" stroke="${p.shade}" stroke-width="2.2"/>
      </g>
      <g class="ch-arm-r">
        <ellipse cx="90" cy="82" rx="9" ry="13" transform="rotate(-24 90 82)" fill="${p.body}" stroke="${p.shade}" stroke-width="2.2"/>
      </g>
      <!-- Cuerpo -->
      <rect x="35" y="67" width="50" height="36" rx="18" fill="${p.body}" stroke="${p.shade}" stroke-width="2.4"/>
      <rect x="35" y="67" width="50" height="36" rx="18" fill="url(#${gradId})"/>
      <ellipse cx="60" cy="86" rx="15" ry="12" fill="${p.belly}" opacity="0.92"/>
      ${embroidery[id] ? `<path d="${embroidery[id]}" fill="${p.shade}"/>` : ''}
      <path d="M35 72Q60 81 85 72L82 78Q60 87 38 78Z" fill="${p.ear}" stroke="${p.shade}" stroke-width="1.5"/>
      <!-- Detalles superiores -->
      ${renderTopDetails(id, p)}
      <!-- Cabeza -->
      <circle cx="60" cy="49" r="29" fill="${p.body}" stroke="${p.shade}" stroke-width="2.5"/>
      <circle cx="60" cy="49" r="29" fill="url(#${gradId})"/>
      <ellipse cx="60" cy="53" rx="22" ry="18" fill="${p.belly}" opacity="0.72"/>
      <!-- Mejillas cálidas -->
      <ellipse cx="39" cy="56" rx="5.2" ry="3.2" fill="${p.cheek}" opacity="0.78"/>
      <ellipse cx="81" cy="56" rx="5.2" ry="3.2" fill="${p.cheek}" opacity="0.78"/>
      <!-- Expresión facial -->
      ${renderFaceDetails(id, mood)}
      <!-- Accesorio -->
      ${renderAccessory(accessory)}
      <!-- Brillo suave en la cabeza -->
      <ellipse cx="48" cy="30" rx="8" ry="3.6" transform="rotate(-22 48 30)" fill="#FFFFFF" opacity="0.32"/>
    </svg>`;
  } catch {
    return `<svg class="ch-svg ${className}" viewBox="0 0 120 120" role="img" aria-label="Avatar">
      <circle cx="60" cy="60" r="42" fill="#E3A336" stroke="#9B6A18" stroke-width="3"/>
      <text x="60" y="72" text-anchor="middle" font-size="38">⚡</text>
    </svg>`;
  }
}

export class CozyStage {
  constructor(container) {
    this.container = container;
    this.arenaId = 'coliseo';
    this.leftId = 'nova';
    this.rightId = 'kaito';
    this.leftAcc = 'none';
    this.rightAcc = 'none';
    this.dual = false;
    this.activeTurn = 'left';
    this.fever = false;
    this.moodLeft = 'idle';
    this.moodRight = 'idle';
    this._timers = { left: null, right: null };
    this._bubbleTimers = { left: null, right: null };
    this._build();
  }

  _build() {
    if (!this.container) return;
    this.container.classList.add('cozy-stage');
    this.container.innerHTML = `
      <div class="cs-sky"></div>
      <div class="cs-env" aria-hidden="true"></div>
      <div class="cs-deco" aria-hidden="true">
        <span class="cs-mote m1"></span>
        <span class="cs-mote m2"></span>
        <span class="cs-mote m3"></span>
        <span class="cs-mote m4"></span>
      </div>
      <div class="cs-table"></div>
      <div class="cs-actors">
        <div class="cs-actor cs-left" data-side="left">
          <div class="cs-bubble hidden" role="status" aria-live="polite"></div>
          <div class="cs-shadow"></div>
          <div class="cs-spark" aria-hidden="true">✨</div>
          <div class="cs-avatar"></div>
        </div>
        <div class="cs-vs hidden" aria-hidden="true">VS</div>
        <div class="cs-actor cs-right hidden" data-side="right">
          <div class="cs-bubble hidden" role="status" aria-live="polite"></div>
          <div class="cs-shadow"></div>
          <div class="cs-spark" aria-hidden="true">✨</div>
          <div class="cs-avatar"></div>
        </div>
      </div>
    `;
    this.setArena(this.arenaId);
    this.setCharacters(this.leftId, this.rightId, this.dual, this.leftAcc, this.rightAcc);
  }

  setArena(arenaId) {
    this.arenaId = ARENA_THEMES[arenaId] ? arenaId : (ARENAS.find((a) => a.id === arenaId)?.id || 'coliseo');
    if (!this.container) return;
    const t = ARENA_THEMES[this.arenaId] || ARENA_THEMES.coliseo;
    const sky = this.container.querySelector('.cs-sky');
    const table = this.container.querySelector('.cs-table');
    const env = this.container.querySelector('.cs-env');
    if (sky) sky.style.background = t.sky;
    if (table) table.style.background = `linear-gradient(180deg, ${t.tableTop} 0%, ${t.table} 100%)`;
    if (env) env.innerHTML = renderArenaDeco(t.deco);
    this.container.dataset.arena = this.arenaId;
  }

  _renderSlot(side) {
    if (!this.container) return;
    const el = this.container.querySelector(`.cs-${side}`);
    if (!el) return;
    const id = side === 'left' ? this.leftId : this.rightId;
    const acc = side === 'left' ? this.leftAcc : this.rightAcc;
    const mood = side === 'left' ? this.moodLeft : this.moodRight;
    const av = el.querySelector('.cs-avatar');
    if (av) av.innerHTML = renderCharacterSVG(id, { accessory: acc, mood });
    el.dataset.mood = mood;
  }

  setCharacters(leftId, rightId, dual = false, leftAcc = 'none', rightAcc = 'none') {
    this.leftId = leftId || 'nova';
    this.rightId = rightId || 'kaito';
    this.dual = Boolean(dual);
    this.leftAcc = leftAcc || 'none';
    this.rightAcc = rightAcc || 'none';
    if (!this.container) return;
    this.container.classList.toggle('is-dual', this.dual);
    const rightEl = this.container.querySelector('.cs-right');
    const vsEl = this.container.querySelector('.cs-vs');
    if (rightEl) rightEl.classList.toggle('hidden', !this.dual);
    if (vsEl) vsEl.classList.toggle('hidden', !this.dual);
    this._renderSlot('left');
    if (this.dual) this._renderSlot('right');
    this.highlightActiveTurn(this.activeTurn);
  }

  highlightActiveTurn(side = 'left') {
    this.activeTurn = side;
    if (!this.container) return;
    const l = this.container.querySelector('.cs-left');
    const r = this.container.querySelector('.cs-right');
    if (!this.dual) {
      if (l) l.classList.remove('is-dim', 'is-active');
      return;
    }
    if (l) {
      l.classList.toggle('is-active', side === 'left');
      l.classList.toggle('is-dim', side !== 'left');
    }
    if (r) {
      r.classList.toggle('is-active', side === 'right');
      r.classList.toggle('is-dim', side !== 'right');
    }
  }

  setFever(active) {
    this.fever = Boolean(active);
    if (this.container) this.container.classList.toggle('is-fever', this.fever);
  }

  say(text, side = 'left', dur = 1800) {
    if (!this.container || !text) return;
    const targetSide = side === 'right' && !this.dual ? 'left' : side;
    const el = this.container.querySelector(`.cs-${targetSide} .cs-bubble`);
    if (!el) return;
    clearTimeout(this._bubbleTimers[targetSide]);
    el.textContent = text;
    el.classList.remove('hidden');
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
    this._bubbleTimers[targetSide] = setTimeout(() => {
      el.classList.add('hidden');
    }, dur);
  }

  setMood(mood, side = 'left') {
    const targetSide = side === 'right' && !this.dual ? 'left' : side;
    if (targetSide === 'left' && this.moodLeft === mood) return;
    if (targetSide === 'right' && this.moodRight === mood) return;
    if (targetSide === 'left') this.moodLeft = mood;
    else this.moodRight = mood;
    this._renderSlot(targetSide);
  }

  trigger(name, side = 'left') {
    const apply = (s) => {
      if (s === 'right' && !this.dual) return;
      clearTimeout(this._timers[s]);
      if (s === 'left') this.moodLeft = name;
      else this.moodRight = name;
      this._renderSlot(s);
      const el = this.container?.querySelector(`.cs-${s}`);
      if (el) {
        el.classList.remove('anim-correct', 'anim-wrong', 'anim-victory', 'anim-defeat', 'anim-select', 'anim-enter', 'anim-streak');
        void el.offsetWidth;
        if (name !== 'idle' && name !== 'thinking') {
          const animClass = name === 'celebration' ? 'victory' : name === 'hyped' ? 'streak' : name;
          el.classList.add(`anim-${animClass}`);
        }
      }
      if (name !== 'idle' && name !== 'victory' && name !== 'defeat' && name !== 'thinking') {
        const dur = name === 'celebration' ? 1600 : name === 'select' ? 560 : name === 'streak' ? 1200 : 980;
        this._timers[s] = setTimeout(() => {
          if (s === 'left') this.moodLeft = 'idle';
          else this.moodRight = 'idle';
          this._renderSlot(s);
          el?.classList.remove('anim-correct', 'anim-wrong', 'anim-select', 'anim-enter', 'anim-streak');
        }, dur);
      }
    };
    if (side === 'both') { apply('left'); apply('right'); }
    else apply(side);
  }

  resize() {}

  dispose() {
    clearTimeout(this._timers.left);
    clearTimeout(this._timers.right);
    clearTimeout(this._bubbleTimers.left);
    clearTimeout(this._bubbleTimers.right);
  }
}
