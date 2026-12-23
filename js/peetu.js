// Peetu: käännä johdonpätkiä, kunnes virta kulkee jokaiseen lamppuun.
// Lamppujen kirjaimista kootaan lopuksi sana.
{
  // sol: oikea asento ruutua kohden heksana (1 ylös, 2 oikealle, 4 alas, 8 vasemmalle)
  // turns: montako neljänneskierrosta ruutu on aluksi pielessä. letters: ruutu -> monesko kirjain
  const BOARDS = [
    { w: 4, src: 10, sol: '6aac3c456d39556c1391', turns: '33313113222030100300', letters: { 6: 3, 16: 1, 19: 5 } },
    { w: 5, src: 17, sol: '6c6a85152c7eb8553aa93eac447c15393a9', turns: '33211132203103131021230121311022213', letters: { 4: 2, 13: 0, 25: 4 } }
  ];
  const SIDES = [[1, 0, -1, 4], [2, 1, 0, 8], [4, 0, 1, 1], [8, -1, 0, 2]];
  const ENDS = { 1: '50 0', 2: '100 50', 4: '50 100', 8: '0 50' };
  const COLORS = ['#ffd45c', '#ff9c8a', '#a5e08c', '#9ad9f5'];
  const word = [...WORDS.peetu];
  const grid = $('lights');
  let b, h, sol, turns, lamps, locked;
  let slots, pool;

  const mask = i => { let m = sol[i]; for (let t = turns[i] % 4; t--;) m = (m << 1 | m >> 3) & 15; return m; };

  function start(level) {
    $('word').hidden = level < BOARDS.length;
    if (level >= BOARDS.length) return startWord();
    $('lights-lead').textContent = 'Tontut sotkivat jouluvalojen johdot. Käännä paloja napauttamalla, kunnes pistokkeesta kulkee virta jokaiseen lamppuun.';
    b = BOARDS[level];
    sol = [...b.sol].map(c => parseInt(c, 16));
    turns = [...b.turns].map(Number);
    h = sol.length / b.w;
    lamps = sol.flatMap((m, i) => [1, 2, 4, 8].includes(m) && i !== b.src ? [i] : []);
    locked = false;
    grid.style.gridTemplateColumns = `repeat(${b.w}, minmax(0, 1fr))`;
    grid.style.maxWidth = b.w * 76 + 16 + 'px';
    grid.innerHTML = sol.map((m, i) => {
      const wires = SIDES.filter(s => m & s[0]).map(s => `<path class="wire" d="M50 50L${ENDS[s[0]]}"/>`).join('');
      const lamp = lamps.indexOf(i);
      const mid = i === b.src ? '<rect class="plug" x="28" y="28" width="44" height="44" rx="10"/><path d="M42 42v14M58 42v14" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'
        : lamp >= 0 ? '<circle class="bulb" cx="50" cy="50" r="31"/>' : '';
      const letter = i in b.letters ? `<b>${word[b.letters[i]]}</b>` : '';
      return `<button data-i="${i}" style="--c:${COLORS[Math.max(lamp, 0) % 4]}" aria-label="${i === b.src ? 'Pistoke' : lamp >= 0 ? 'Lamppu' : 'Johto'}, rivi ${Math.floor(i / b.w) + 1}, sarake ${i % b.w + 1}"><svg viewBox="0 0 100 100">${wires}${mid}</svg>${letter}</button>`;
    }).join('');
    $('lights-level').textContent = `Valosarja ${level + 1}/${BOARDS.length}`;
    draw();
  }

  function powered() {
    const on = new Set([b.src]);
    for (const i of on) {
      const x = i % b.w, y = Math.floor(i / b.w);
      for (const [bit, dx, dy, back] of SIDES) {
        const a = x + dx, c = y + dy, j = c * b.w + a;
        if (mask(i) & bit && a >= 0 && c >= 0 && a < b.w && c < h && mask(j) & back) on.add(j);
      }
    }
    return on;
  }

  function draw() {
    const on = powered();
    [...grid.children].forEach((el, i) => {
      el.classList.toggle('on', on.has(i));
      el.firstChild.style.transform = `rotate(${turns[i] * 90}deg)`;
    });
    const lit = lamps.filter(i => on.has(i)).length;
    $('lights-count').textContent = `Lamppuja palaa ${lit}/${lamps.length}`;
    if (lit === lamps.length && !locked) {
      locked = true;
      setTimeout(() => levelDone('peetu', levelOf('peetu') ? 'Kaikki valot palavat!' : 'Kolme kirjainta löytyi!'), 700);
    }
  }

  grid.onclick = e => {
    const el = e.target.closest('button');
    if (!el || locked) return;
    el.classList.remove('tip');
    turns[el.dataset.i]++;
    draw();
  };
  // Vihje kääntää yhden väärässä asennossa olevan palan oikein, pistokkeesta alkaen
  $('lights-hint').onclick = () => {
    if (locked) return;
    const seen = new Set([b.src]);
    for (const i of seen) {
      if (mask(i) !== sol[i]) {
        while (mask(i) !== sol[i]) turns[i]++;
        grid.querySelectorAll('.tip').forEach(t => t.classList.remove('tip'));
        grid.children[i].classList.add('tip');
        return draw();
      }
      for (const [bit, dx, dy] of SIDES) if (sol[i] & bit) seen.add(i + dy * b.w + dx);
    }
  };

  // Viimeinen vaihe: kirjaimet järjestykseen
  function startWord() {
    $('peetu').querySelector('.play').hidden = true;
    $('lights-lead').textContent = 'Kuudessa lampussa oli kirjain. Mikä sana niistä syntyy? Napauta kirjaimet oikeaan järjestykseen.';
    pool = [3, 0, 5, 2, 4, 1].map(i => word[i]);
    slots = [];
    $('word-msg').textContent = 'Kenen lahjat? Ne ovat…';
    drawWord();
  }
  function drawWord() {
    $('word-slots').innerHTML = word.map((_, i) => i in slots ? `<button data-i="${i}">${pool[slots[i]]}</button>` : '<button class="empty" disabled aria-label="Tyhjä paikka"></button>').join('');
    $('word-pool').innerHTML = pool.map((c, i) => `<button data-i="${i}" ${slots.includes(i) ? 'style="visibility:hidden"' : ''}>${c}</button>`).join('');
  }
  $('word-pool').onclick = e => {
    if (!e.target.dataset.i) return;
    slots.push(+e.target.dataset.i);
    drawWord();
    if (slots.length < word.length) return;
    if (slots.map(i => pool[i]).join('') === WORDS.peetu) {
      $('word').hidden = true;
      $('lights-lead').textContent = '';
      levelDone('peetu');
    } else {
      $('word-msg').textContent = 'Ei ihan. Napauta kirjainta, niin se palaa takaisin.';
    }
  };
  $('word-slots').onclick = e => {
    if (!e.target.dataset.i) return;
    slots.splice(+e.target.dataset.i, 1);
    drawWord();
  };

  games.peetu = { levels: BOARDS.length + 1, start };
}
