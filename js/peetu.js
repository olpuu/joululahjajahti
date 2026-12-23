// Peetu: salakirje. Jokainen kirjain on korvattu merkillä, ja sama merkki on aina sama kirjain.
// Peetun sana paljastuu, kun kaikki kirjeet on luettu.
{
  const LETTERS = [
    { text: 'MIKÄ ON PUNAINEN JA KULKEE YLÖS JA ALAS? JOULUPUKKI HISSISSÄ.', given: 'AKN' },
    { text: 'MITÄ LUMIUKKO TEKEE KAUPASSA? ETSII ITSELLEEN UUTTA NENÄÄ.', given: 'ES' },
    { text: 'MITÄ SAA, KUN RISTEYTTÄÄ LUMIUKON JA VAMPYYRIN? PUREVAN PAKKASEN.', given: 'T' }
  ];
  const ABC = [...'ABCDEFGHIJKLMNOPRSTUVYÄÖ'];
  const isLetter = c => ABC.includes(c);

  // 24 merkkiä: kuusi muotoa, joista jokaisesta on neljä versiota
  const SHAPES = [
    '<circle cx="12" cy="12" r="9"/>', '<path d="M4 4h16v16H4z"/>', '<path d="M12 3l10 18H2z"/>',
    '<path d="M12 1l10 11-10 11L2 12z"/>', '<path d="M12 21C-4 10 4 1 12 7c8-6 16 3 0 14z"/>', '<path d="M8 3h8v5h5v8h-5v5H8v-5H3V8h5z"/>'
  ];
  const glyph = i => {
    const shape = SHAPES[i % 6], style = Math.floor(i / 6);
    const inside = [
      '', `<g fill="currentColor">${shape}</g>`, '<circle cx="12" cy="13" r="3" fill="currentColor" stroke="none"/>',
      `<svg width="12" height="24" viewBox="0 0 12 24"><g fill="currentColor">${shape}</g></svg>`
    ][style];
    return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${shape}${inside}</svg>`;
  };

  let text, given, code, guess, picked, solved, run = 0;

  function start(level) {
    run++;
    text = LETTERS[level].text;
    given = [...LETTERS[level].given];
    solved = false;
    // Merkit vaihtuvat joka kirjeessä, joten vanha avain ei auta
    code = {};
    [...new Set([...text].filter(isLetter))].forEach((c, k) => { code[c] = (k * 7 + level * 5 + 2) % 24; });
    guess = Object.fromEntries(given.map(c => [c, c])); // oikea kirjain -> pelaajan arvaus
    picked = [...text].find(c => isLetter(c) && !guess[c]);
    $('letter-level').textContent = `Kirje ${level + 1}/${LETTERS.length}`;
    let at = 0;
    $('letter').innerHTML = text.split(' ').map(word => `<span class="w">${[...word].map(c => {
      at++;
      return isLetter(c) ? `<button data-c="${at - 1}">${glyph(code[c])}<b></b></button>` : `<i>${c}</i>`;
    }).join('')}</span>`).join(' ');
    // data-c on paikka ilman välilyöntejä, jottei ratkaisu näy sivun rakenteesta
    $('keys').innerHTML = ABC.map(c => `<button data-k="${c}">${c}</button>`).join('');
    draw();
  }

  const packed = () => text.replace(/ /g, '');
  function draw(message = '') {
    const chars = packed();
    $('letter').querySelectorAll('button').forEach(el => {
      const c = chars[el.dataset.c];
      el.lastChild.textContent = guess[c] || '';
      el.classList.toggle('picked', c === picked && !solved);
      el.classList.toggle('given', given.includes(c));
      el.setAttribute('aria-label', `Merkki ${code[c] + 1}, ${guess[c] || 'ei vielä kirjainta'}`);
    });
    const used = Object.values(guess);
    $('keys').querySelectorAll('button').forEach(el => el.classList.toggle('used', used.includes(el.dataset.k)));
    $('letter-count').textContent = `Merkkejä auki ${used.length}/${Object.keys(code).length}`;
    $('letter-msg').textContent = message;
  }

  function put(letter) {
    if (solved || !picked || given.includes(picked)) return;
    if (given.includes(letter)) return draw(`${letter} on jo varmasti oikealla paikallaan.`);
    // Sama kirjain ei voi olla kahdella merkillä: uusi arvaus siirtää sen
    for (const c in guess) if (guess[c] === letter) delete guess[c];
    if (letter) guess[picked] = letter; else delete guess[picked];
    next(letter);
  }
  function next(advance) {
    const all = Object.keys(code);
    const open = all.filter(c => !guess[c]);
    if (!open.length) {
      if (all.every(c => guess[c] === c)) return win();
      return draw('Kaikki merkit ovat auki, mutta jokin kirjain on väärin.');
    }
    if (advance) {
      const chars = [...packed()];
      const from = chars.indexOf(picked);
      picked = [...chars.slice(from), ...chars].find(c => isLetter(c) && !guess[c]);
    }
    draw();
  }
  function win() {
    solved = true;
    draw('Koodi murtui!');
    const id = run;
    // Hetki aikaa lukea kirje ennen kuin viimeinen sana paljastuu
    setTimeout(() => { if (id === run && !$('peetu').hidden) levelDone('peetu', 'Kirje on luettu!'); }, 1800);
  }

  $('letter').onclick = e => {
    const el = e.target.closest('button');
    if (!el || solved) return;
    picked = packed()[el.dataset.c];
    draw(given.includes(picked) ? 'Tämä kirjain on valmiiksi oikein.' : '');
  };
  $('keys').onclick = e => { const el = e.target.closest('button'); if (el) put(el.dataset.k); };
  $('letter-erase').onclick = () => put('');
  addEventListener('keydown', e => {
    if ($('peetu').hidden || $('peetu').querySelector('.play').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toUpperCase();
    if (isLetter(k)) put(k);
    if (e.key === 'Backspace' || e.key === 'Delete') put('');
  });
  // Vihje korjaa ensin väärän arvauksen, muuten avaa valitun merkin
  $('letter-hint').onclick = () => {
    if (solved) return;
    const c = Object.keys(guess).find(k => guess[k] !== k) || (guess[picked] ? Object.keys(code).find(k => !guess[k]) : picked);
    for (const k in guess) if (guess[k] === c) delete guess[k];
    guess[c] = c;
    given.push(c);
    picked = c;
    next(true);
  };

  games.peetu = { levels: LETTERS.length, start, letters: LETTERS };
}
