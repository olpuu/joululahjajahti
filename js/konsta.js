// Konsta: poro liukuu jäällä. # kuusi, P poro, L lahja, R reki.
{
  const LEVELS = [
    ['..L...', '.#P...', '..#...', '....#.', 'LR....', '..##..'],
    ['..#....', '.L.....', '...#...', '#......', '...#..L', 'R.##.PL', '...##..'],
    ['..#..L.P', '..L..L..', '.#...#..', 'L..#.#R#', '...#...#', '.....#..', '#.......', '.....#..']
  ];
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const board = $('ice');
  const pad = document.querySelector('.pad');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let n, map, gifts, sled, pos, got, history, moving = false, run = 0;

  const all = () => (1 << gifts.length) - 1;
  const place = (el, p) => { el.style.transform = `translate(${p % n * 100}%, ${Math.floor(p / n) * 100}%)`; };

  // Liu'uta poroa: palauttaa kuljetut ruudut, kerätyt lahjat ja tiedon perille pääsystä
  function slide(from, mask, dir) {
    const [dx, dy] = DIRS[dir];
    const path = [];
    let p = from;
    for (;;) {
      const x = p % n + dx, y = Math.floor(p / n) + dy;
      if (x < 0 || y < 0 || x >= n || y >= n || map[y * n + x] === '#') return { p, mask, path, won: false };
      p = y * n + x;
      path.push(p);
      const g = gifts.indexOf(p);
      if (g >= 0) mask |= 1 << g;
      if (p === sled && mask === all()) return { p, mask, path, won: true };
    }
  }

  function start(level) {
    run++;
    moving = false;
    n = LEVELS[level].length;
    map = LEVELS[level].join('');
    gifts = [...map].flatMap((c, i) => c === 'L' ? [i] : []);
    sled = map.indexOf('R');
    pos = map.indexOf('P');
    got = 0;
    history = [];
    board.style.setProperty('--n', n);
    board.innerHTML = [...map].map(c => `<div class="cell">${c === '#' ? SPRUCE : ''}</div>`).join('')
      + `<div class="sled">${SLED}</div>` + gifts.map(() => `<div class="gift">${GIFT}</div>`).join('') + `<div class="deer">${DEER}</div>`;
    board.querySelectorAll('.cell').forEach(place);
    place(board.querySelector('.sled'), sled);
    board.querySelectorAll('.gift').forEach((el, i) => place(el, gifts[i]));
    $('ice-level').textContent = `Lampi ${level + 1}/${LEVELS.length}`;
    draw();
  }

  function draw(ms = 0) {
    const deer = board.querySelector('.deer');
    deer.style.transitionDuration = ms + 'ms';
    place(deer, pos);
    showGifts(got);
    $('ice-undo').disabled = !history.length;
  }
  function showGifts(mask) {
    board.querySelectorAll('.gift').forEach((el, i) => el.classList.toggle('got', !!(mask >> i & 1)));
    board.querySelector('.sled').classList.toggle('wait', mask !== all());
    $('ice-gifts').textContent = `Lahjoja ${gifts.filter((_, i) => mask >> i & 1).length}/${gifts.length}`;
  }

  function move(dir) {
    if (moving || $('konsta').hidden || $('konsta').querySelector('.play').hidden) return;
    pad.querySelectorAll('.tip').forEach(b => b.classList.remove('tip'));
    const s = slide(pos, got, dir);
    if (!s.path.length) return;
    history.push([pos, got]);
    const before = got, id = run, step = still.matches ? 0 : 75;
    pos = s.p;
    got = s.mask;
    moving = true;
    if (dir === 1 || dir === 3) board.querySelector('.deer').classList.toggle('left', dir === 3);
    draw(step * s.path.length);
    showGifts(before);
    let mask = before;
    s.path.forEach((p, i) => {
      const g = gifts.indexOf(p);
      if (g < 0) return;
      mask |= 1 << g;
      const now = mask;
      setTimeout(() => { if (id === run) showGifts(now); }, step * (i + 1));
    });
    setTimeout(() => {
      if (id !== run) return;
      // Voiton jälkeen lampi jää lukkoon, kunnes seuraava taso alkaa
      if (s.won) levelDone('konsta', 'Lahjat ovat reessä!');
      else moving = false;
    }, step * s.path.length + 30);
  }

  // Vihje: lyhin reitti perille leveyshaulla, näytetään sen ensimmäinen siirto
  function hint() {
    if (moving) return;
    const seen = new Set([pos + ':' + got]);
    const queue = [{ p: pos, mask: got, first: -1 }];
    for (const q of queue) {
      for (let d = 0; d < 4; d++) {
        const s = slide(q.p, q.mask, d);
        const first = q.first < 0 ? d : q.first;
        if (s.won) return pad.querySelector(`[data-dir="${first}"]`).classList.add('tip');
        const key = s.p + ':' + s.mask;
        if (!seen.has(key)) { seen.add(key); queue.push({ p: s.p, mask: s.mask, first }); }
      }
    }
  }

  pad.onclick = e => { const b = e.target.closest('button'); if (b) move(+b.dataset.dir); };
  $('ice-reset').onclick = () => { if (!moving) start(levelOf('konsta')); };
  $('ice-hint').onclick = hint;
  $('ice-undo').onclick = () => {
    if (moving || !history.length) return;
    [pos, got] = history.pop();
    draw();
  };
  addEventListener('keydown', e => {
    const d = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key);
    if (d < 0 || $('konsta').hidden) return;
    e.preventDefault();
    move(d);
  });
  let from = null;
  board.onpointerdown = e => { from = [e.clientX, e.clientY]; board.setPointerCapture(e.pointerId); };
  board.onpointermove = e => {
    if (!from) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    from = null;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
  };
  board.onpointerup = board.onpointercancel = () => { from = null; };

  games.konsta = { levels: LEVELS.length, start };
}
