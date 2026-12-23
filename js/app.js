// ---------------------------------------------------------------------------
// ASETUKSET: vaihda sanat ja viimeinen vihje tästä.
// Peetun sana päättää salakirjeen lauseen "Ne ovat ...", joten sen on sovittava siihen.
// ---------------------------------------------------------------------------
const WORDS = { konsta: 'MISSÄ', peetu: 'MEIDÄN', joona: 'LAHJAT' };
const FINAL_URL = 'https://tinyurl.com/missa-meidan-lahjat';

const PLAYERS = [
  { id: 'konsta', name: 'Konsta', game: 'Oikukas kone' },
  { id: 'peetu', name: 'Peetu', game: 'Salakirje' },
  { id: 'joona', name: 'Joona', game: 'Tonttuetsivä' }
];
const $ = id => document.getElementById(id);

// Eteneminen säilyy, vaikka sivun lataisi uudelleen
const STORE = 'lahjajahti-2026c';
let progress = {};
try { progress = JSON.parse(localStorage.getItem(STORE)) || {}; } catch { /* selain ei salli tallennusta */ }
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(progress)); } catch { /* jatketaan ilman tallennusta */ }
}
// Taso 0..n, jossa n tarkoittaa ratkaistua
const levelOf = id => progress[id] || 0;
function setLevel(id, level) { progress[id] = level; save(); }

const games = {}; // id -> { levels, start }

// Selaimen takaisin-painike toimii, koska näkymä on osoitteen lopussa
function route() {
  const id = ['konsta', 'peetu', 'joona', 'sanat'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'koti';
  document.querySelectorAll('.screen').forEach(s => { s.hidden = s.id !== id; });
  document.body.style.background = getComputedStyle($(id)).backgroundColor;
  scrollTo(0, 0);
  if (id === 'koti') renderHome();
  if (games[id]) openGame(id);
}
addEventListener('hashchange', route);

function openGame(id) {
  const done = levelOf(id) >= games[id].levels;
  const screen = $(id);
  screen.querySelector('.play').hidden = done;
  screen.querySelector('.result').innerHTML = '';
  if (done) showWord(id); else games[id].start(levelOf(id));
}

// Kutsutaan, kun taso on ratkaistu
function levelDone(id, text, detail = '') {
  setLevel(id, levelOf(id) + 1);
  confetti();
  if (levelOf(id) >= games[id].levels) {
    $(id).querySelector('.play').hidden = true;
    showWord(id);
  } else {
    const result = $(id).querySelector('.result');
    result.innerHTML = `<div class="reveal"><h2>${text}</h2>${detail && `<p>${detail}</p>`}<button class="btn">Jatka</button></div>`;
    result.querySelector('button').onclick = () => { openGame(id); scrollTo(0, 0); };
    result.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
}

function showWord(id) {
  const result = $(id).querySelector('.result');
  result.innerHTML = `<div class="reveal"><h2>Ratkaistu!</h2><p>Sinun sanasi on</p><strong class="code">${WORDS[id]}</strong>
    <p>Paina se mieleesi. Sitä tarvitaan, kun kaikki kolme ovat valmiita.</p><a class="btn" href="#koti">Takaisin sukille</a></div>`;
  scrollTo(0, 0);
}

function renderHome() {
  $('socks').innerHTML = PLAYERS.map(p => {
    const done = levelOf(p.id) >= games[p.id].levels;
    return `<a class="sock" href="#${p.id}">${sockSvg(p.id, done)}${p.name}<small>${done ? 'Ratkaistu' : p.game}</small></a>`;
  }).join('');
  $('reset-all').textContent = 'Aloita koko jahti alusta';
}

$('reset-all').onclick = e => {
  if (e.target.dataset.sure) {
    delete e.target.dataset.sure;
    progress = {};
    save();
    renderHome();
  } else {
    e.target.dataset.sure = '1';
    e.target.textContent = 'Napauta uudelleen, niin kaikki nollautuu';
    setTimeout(() => {
      delete e.target.dataset.sure;
      e.target.textContent = 'Aloita koko jahti alusta';
    }, 4000);
  }
};

// Sanojen yhdistäminen. Pisteillä ei ole väliä: MISSA kelpaa siinä missä MISSÄ.
const plain = s => s.trim().toUpperCase().replace(/Ä/g, 'A').replace(/Ö/g, 'O');
$('final').onsubmit = e => {
  e.preventDefault();
  const inputs = PLAYERS.map(p => $('w-' + p.id));
  const wrong = PLAYERS.filter((p, i) => plain(inputs[i].value) !== plain(WORDS[p.id]));
  const msg = $('final-msg');
  if (inputs.some(i => !i.value.trim())) {
    msg.textContent = 'Kaikki kolme sanaa tarvitaan.';
  } else if (wrong.length) {
    msg.textContent = wrong.length === 1 ? 'Melkein! Yksi sana on väärin.' : 'Ei aukea vielä. Tarkistakaa sanat.';
    e.target.classList.remove('shake');
    void e.target.offsetWidth;
    e.target.classList.add('shake');
  } else {
    msg.textContent = '';
    e.target.hidden = true;
    const t = $('treasure');
    t.innerHTML = `${BOX}<h2>${PLAYERS.map(p => WORDS[p.id]).join(' ')}?</h2><p class="lead">Hienoa yhteistyötä! Vastaus löytyy täältä:</p>
      <a class="btn big" target="_blank" rel="noopener" href="${FINAL_URL}">${FINAL_URL.replace('https://', '')}</a>`;
    t.hidden = false;
    scrollTo(0, 0);
    confetti(80);
  }
};

// Lumisade
$('snow').innerHTML = Array.from({ length: 16 }, (_, i) => {
  const size = 4 + (i * 7) % 6;
  return `<i style="left:${(i * 37 + 4) % 100}%;width:${size}px;height:${size}px;animation-duration:${10 + (i * 5) % 9}s;animation-delay:-${(i * 3.7) % 17}s"></i>`;
}).join('');

function confetti(count = 36) {
  const colors = ['#ffd45c', '#fff', '#e0262e', '#86c96b', '#2a5fc4'];
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i');
    bit.style.cssText = `left:${Math.random() * 100}%;width:9px;height:14px;background:${colors[i % 5]};animation-delay:${Math.random() * .7}s;--dx:${Math.random() * 160 - 80}px`;
    bit.onanimationend = () => bit.remove();
    $('confetti').append(bit);
  }
}
