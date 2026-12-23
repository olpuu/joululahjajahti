// Kuvitus: kaikki piirretään SVG:nä, joten kuvatiedostoja ei tarvita.

// Neulekuvio: jokainen merkki on yksi silmukka
function stitches(rows, colors, w = 10, h = 11) {
  return rows.map((row, y) => [...row].map((ch, x) => colors[ch]
    ? `<path d="M${x * w} ${y * h}l${w / 2} 4l${w / 2} -4v${h - 4}l${-w / 2} 4l${-w / 2} -4z" fill="${colors[ch]}"/>` : '').join('')).join('');
}

const BAND = [
  '................',
  'x...x...x...x...',
  '.x.x.x.x.x.x.x.x',
  '..x...x...x...x.',
  '................',
  '.......o........',
  '...x..ooo..x....',
  '..xxxooooooxxx..'.slice(0, 16),
  '...x..ooo..x....',
  '.......o........',
  '................',
  '..x...x...x...x.',
  '.x.x.x.x.x.x.x.x',
  'x...x...x...x...'
];
{
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 158" width="160" height="158"><rect width="160" height="158" fill="#8f1420"/>${stitches(BAND.map(r => r.replace(/\./g, 'r')), { r: '#a81a26', x: '#fff', o: '#ffd45c' })}</svg>`;
  document.documentElement.style.setProperty('--knit', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
}

const SOCK_ROWS = {
  konsta: ['b.b.b.b.b', '.........', '.w.....w.', '.ww...ww.', '..w.w.w..', '...www...', '..wwwww..', '...www...', '....r....', '.........', 'b.b.b.b.b', '.b.b.b.b.'],
  peetu: ['.w.w.w.w.', 'w.w.w.w.w', '.........', '....y....', '...yyy...', '..yyyyy..', '..yyyyy..', '...yyy...', '....w....', '.........', '.w.w.w.w.', 'w.w.w.w.w'],
  joona: ['r...r...r', '.r.r.r.r.', '..r...r..', '.........', '....w....', '....r....', '...rrr...', '..rrrrr..', '.rrrrrrr.', '.wwwwwww.', '.........', 'r.r.r.r.r']
};
const SOCK_COLOR = { konsta: '#2c7fb0', peetu: '#0f3d33', joona: '#ffc94d' };

function sockSvg(who, done) {
  const leg = 'M26 34H92V98q0 9 10 15q18 11 14 28q-4 15 -23 15H72q-14 0 -26 -11q-20 -19 -20 -44z';
  const colors = { w: '#fff', y: '#ffd45c', r: '#d42a2f', b: '#a9dcf0' };
  return `<svg viewBox="0 0 124 164" aria-hidden="true">
    <path d="M59 0v10" stroke="#fff" stroke-width="4"/>
    ${done ? `<g transform="rotate(-8 58 14)"><rect x="36" y="4" width="44" height="34" fill="#ffd45c"/><path d="M58 4v34" stroke="#d42a2f" stroke-width="8"/><path d="M58 5q-16 -14 -15 -2q4 5 15 2q11 3 15 -2q1 -12 -15 2" fill="#d42a2f"/></g>` : ''}
    <clipPath id="c-${who}"><path d="${leg}"/></clipPath>
    <path d="${leg}" transform="translate(4 4)" fill="#7a101a"/>
    <path d="${leg}" fill="${SOCK_COLOR[who]}"/>
    <g clip-path="url(#c-${who})">
      <g transform="translate(28 39) scale(.69 .62)">${stitches(SOCK_ROWS[who], colors)}</g>
      <path d="M26 122q26 2 36 40H20zM90 160q-2 -26 20 -46l20 20v30z" fill="${who === 'joona' ? '#d42a2f' : '#fff'}"/>
      <path d="M26 34h10v66q0 30 26 58H26z" fill="#0002"/>
    </g>
    <rect x="19" y="14" width="80" height="25" rx="9" fill="#fff"/><path d="M27 32h64" stroke="#d9dfe6" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 8"/>
  </svg>`;
}

// Konstan koneen koristeet: pallo, tähti ja kuusi eroavat myös muodoltaan
const DECOR = {
  p: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4v14" stroke="#8a6a1c" stroke-width="5"/><rect x="40" y="13" width="20" height="13" rx="3" fill="#d9a92c"/><circle cx="50" cy="59" r="36" fill="#d42a2f"/><path d="M50 23a36 36 0 0 1 0 72q26 -34 0 -72z" fill="#ae1c26"/><path d="M15 53q35 16 70 0v12q-35 16 -70 0z" fill="#fff"/></svg>',
  t: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4l14 30 33 4-24 23 6 33-29-16-29 16 6-33L3 38l33-4z" fill="#f5b81f"/><path d="M50 4l14 30 33 4-24 23 6 33-29-16z" fill="#d9970c"/></svg>',
  k: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M43 80h14v17H43z" fill="#6b3a1c"/><path d="M50 3l22 32H62l20 24H70l22 24H8l22-24H18l20-24H28z" fill="#1b7a5c"/><path d="M50 3l22 32H62l20 24H70l22 24H50z" fill="#125c45"/></svg>'
};

const HAT = { r: '#d42a2f', g: '#86c96b', b: '#2a5fc4' };
const HAT_SHADE = { r: '#a81a26', g: '#5fa648', b: '#1d468f' };
function elfSvg(e) {
  return `<svg viewBox="0 0 100 104" aria-hidden="true">
    <path d="M16 104q2 -28 34 -28t34 28z" fill="#5b6b78"/>
    <path d="M24 52L8 44Q10 62 26 64zM76 52L92 44Q90 62 74 64z" fill="#eeb58d"/>
    <ellipse cx="50" cy="56" rx="27" ry="26" fill="#f8cba6"/>
    ${e.beard ? '<path d="M23 56q4 8 14 8q13 -5 26 0q10 0 14 -8q2 40 -27 46q-29 -6 -27 -46z" fill="#fff"/><path d="M42 70q8 7 16 0" stroke="#b5564a" stroke-width="3" fill="none" stroke-linecap="round"/>' : '<path d="M40 69q10 9 20 0" stroke="#b5564a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="33" cy="64" r="5" fill="#f19d86"/><circle cx="67" cy="64" r="5" fill="#f19d86"/>'}
    <circle cx="40" cy="52" r="3.4" fill="#2c1a06"/><circle cx="60" cy="52" r="3.4" fill="#2c1a06"/><circle cx="50" cy="60" r="5" fill="#ee9f7c"/>
    ${e.glasses ? '<g fill="#ffffff55" stroke="#111" stroke-width="3.4"><circle cx="39" cy="52" r="9.5"/><circle cx="61" cy="52" r="9.5"/><path d="M48.500 51h3M29 50l-6 -2M71 50l6 -2"/></g>' : ''}
    ${e.scarf ? '<path d="M24 82q26 14 52 0l3 11q-29 14 -58 0z" fill="#8a3fa0"/><path d="M60 92l14 -4l4 16H62z" fill="#6d2c82"/><path d="M34 86l-2 11M48 89v11" stroke="#f3d9fa" stroke-width="4"/>' : ''}
    <path d="M20 42Q28 4 74 6Q66 14 80 42Q50 32 20 42z" fill="${HAT[e.hat]}"/><path d="M74 6Q66 14 80 42Q70 38 60 37Q56 16 74 6z" fill="${HAT_SHADE[e.hat]}"/>
    <path d="M20 41q30 -12 60 0" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="76" cy="8" r="7.500" fill="#fff"/>
  </svg>`;
}

const BOX = `<svg viewBox="0 0 220 210" aria-hidden="true"><path d="M110 100L60 0M110 100L110 -14M110 100L164 0" stroke="#ffd45c" stroke-width="10" stroke-linecap="round" stroke-dasharray="26 16"/>
  <rect x="30" y="96" width="160" height="108" fill="#0f3d33"/><path d="M110 96h80v108h-80z" fill="#0a2c25"/><path d="M96 96h28v108H96z" fill="#ffd45c"/>
  <g class="lid"><rect x="20" y="66" width="180" height="36" rx="4" fill="#1a5b4c"/><path d="M96 66h28v36H96z" fill="#ffd45c"/><path d="M110 66q-58 -50 -54 -10q12 16 54 10q42 6 54 -10q4 -40 -54 10" fill="#ffd45c"/></g></svg>`;
