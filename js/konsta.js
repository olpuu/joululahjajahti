// Konsta: päättele todistajien vihjeistä, kuka kahdestatoista tontusta on syyllinen.
{
  const elf = (name, hat, beard, glasses, scarf) => ({ name, hat, beard, glasses, scarf });
  const ELVES = [
    elf('Nuutti', 'r', 1, 0, 1), elf('Tilda', 'g', 0, 1, 0), elf('Vilho', 'b', 1, 1, 0), elf('Helka', 'r', 0, 0, 0),
    elf('Okko', 'g', 1, 0, 1), elf('Minttu', 'b', 0, 1, 1), elf('Taavi', 'r', 1, 1, 0), elf('Saima', 'g', 0, 0, 1),
    elf('Pirkko', 'b', 0, 0, 0), elf('Kaapo', 'g', 1, 1, 1), elf('Lumi', 'r', 0, 1, 1), elf('Jalo', 'b', 1, 0, 0)
  ];
  const HATS = { r: 'punainen', g: 'vihreä', b: 'sininen' };
  const beside = (i, test) => (i % 4 > 0 && test(ELVES[i - 1])) || (i % 4 < 3 && test(ELVES[i + 1]));

  // Jokaisessa vihjeessä on teksti ja ehto. lies: montako todistajaa valehtelee.
  const CASES = [
    {
      story: 'Joulupukin piparit on syöty! Joku näistä tontuista teki sen.', lies: 0,
      clues: [
        ['Syyllisellä ei ollut partaa.', e => !e.beard],
        ['Syyllisellä oli raidallinen kaulahuivi.', e => e.scarf],
        ['Lakki ei ainakaan ollut punainen.', e => e.hat !== 'r'],
        ['Näin silmälasien välähtävän!', e => e.glasses]
      ]
    },
    {
      story: 'Pukin vasen saapas on kateissa. Katso nyt tarkkaan myös, missä kohdassa kukin tonttu seisoo.', lies: 0,
      clues: [
        ['Syyllinen ei seiso rivinsä päässä.', (e, i) => i % 4 === 1 || i % 4 === 2],
        ['Syyllisen vieressä samalla rivillä on vihreälakkinen tonttu.', (e, i) => beside(i, n => n.hat === 'g')],
        ['Suoraan syyllisen alapuolella on partasuu.', (e, i) => i < 8 && ELVES[i + 4].beard],
        ['Syyllisellä ei ollut kaulahuivia.', e => !e.scarf]
      ]
    },
    {
      story: 'Lahjojen piilopaikan kartta on varastettu! Todistajia on viisi, mutta tasan yksi heistä valehtelee.', lies: 1,
      clues: [
        ['Syyllisellä oli punainen lakki.', e => e.hat === 'r'],
        ['Syyllisellä on parta.', e => e.beard],
        ['Syyllinen seisoo alimmalla rivillä.', (e, i) => i >= 8],
        ['Syyllisellä ei ollut silmälaseja.', e => !e.glasses],
        ['Syyllisellä oli kaulahuivi.', e => e.scarf]
      ]
    }
  ];
  let c, heard, out, solved;

  const culprit = k => ELVES.findIndex((e, i) => k.clues.filter(([, test]) => !test(e, i)).length === k.lies);

  function start(level) {
    c = CASES[level];
    heard = 1;
    solved = false;
    out = new Set();
    $('case-lead').textContent = c.story;
    $('case-level').textContent = `Tapaus ${level + 1}/${CASES.length}`;
    $('elves').innerHTML = ELVES.map((e, i) => {
      const traits = [`${HATS[e.hat]} lakki`, e.beard && 'parta', e.glasses && 'silmälasit', e.scarf && 'kaulahuivi'].filter(Boolean).join(', ');
      return `<button data-i="${i}" aria-label="${e.name}: ${traits}">${elfSvg(e)}${e.name}</button>`;
    }).join('');
    draw();
  }

  function draw(message = '') {
    const left = ELVES.length - out.size;
    $('clues').innerHTML = c.clues.slice(0, heard).map(([text]) => `<li>${text}</li>`).join('');
    $('next-clue').hidden = heard >= c.clues.length;
    [...$('elves').children].forEach((el, i) => {
      el.classList.toggle('out', out.has(i));
      el.setAttribute('aria-pressed', out.has(i));
    });
    $('case-left').textContent = `Epäiltyjä ${left}`;
    $('accuse').disabled = left !== 1;
    $('accuse').textContent = left === 1 ? `Syyllinen on ${ELVES.find((_, i) => !out.has(i)).name}!` : 'Rajaa yhteen epäiltyyn';
    $('case-msg').textContent = message;
  }

  $('elves').onclick = e => {
    const el = e.target.closest('button');
    if (!el || solved) return;
    const i = +el.dataset.i;
    if (!out.delete(i)) out.add(i);
    draw();
  };
  $('next-clue').onclick = () => { heard++; draw(); };
  $('case-reset').onclick = () => { if (!solved) { out.clear(); draw(); } };
  $('accuse').onclick = () => {
    const i = ELVES.findIndex((_, k) => !out.has(k));
    if (i === culprit(c)) {
      solved = true;
      $('accuse').disabled = true;
      levelDone('konsta', `${ELVES[i].name} tunnusti!`);
    } else {
      out.clear();
      draw(`${ELVES[i].name} on syytön. Tutki vihjeet uudelleen.`);
    }
  };

  games.konsta = { levels: CASES.length, start, cases: CASES, elves: ELVES };
}
