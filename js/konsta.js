// Konsta: kone hyväksyy vain osan koristeriveistä. Salainen sääntö päätellään kokeilemalla,
// ja lopuksi on ennustettava koneen tuomio kuudelle uudelle riville.
{
  const KINDS = ['p', 't', 'k']; // pallo, tähti, kuusi
  const NAMES = { p: 'pallo', t: 'tähti', k: 'kuusi' };
  const count = (row, kind) => [...row].filter(c => c === kind).length;
  // ok ja no ovat valmiiksi annetut esimerkit
  const MACHINES = [
    {
      rule: row => ![...row].some((c, i) => c === row[i + 1]), ok: 'ptkp', no: 'ttpk',
      hint: 'Vertaa vierekkäisiä koristeita toisiinsa.',
      answer: 'Kaksi samanlaista ei saa olla vierekkäin.'
    },
    {
      rule: row => row[0] === row[3], ok: 'kttk', no: 'pptk',
      hint: 'Kahdella koristeella ei ole mitään väliä.',
      answer: 'Ensimmäisen ja viimeisen piti olla samanlaiset.'
    },
    {
      rule: row => count(row, 't') > count(row, 'k'), ok: 'tpkt', no: 'kptk',
      hint: 'Järjestyksellä ei ole väliä. Laske koristeita, mutta älä kaikkia.',
      answer: 'Tähtiä piti olla enemmän kuin kuusia.'
    }
  ];
  const ALL = KINDS.flatMap(a => KINDS.flatMap(b => KINDS.flatMap(c => KINDS.map(d => a + b + c + d))));
  const box = $('machine');
  let m, row, tried, exam, guesses, solved;

  const icons = r => [...r].map(c => DECOR[c]).join('');
  const spoken = r => [...r].map(c => NAMES[c]).join(', ');

  function start(level) {
    m = MACHINES[level];
    row = 'pppp';
    tried = [m.ok, m.no];
    solved = false;
    $('machine-level').textContent = `Kone ${level + 1}/${MACHINES.length}`;
    $('machine-hint-text').textContent = '';
    showLab();
    lamp('', 'Vaihda koristeita napauttamalla');
  }

  function showLab() {
    exam = null;
    $('lab').hidden = false;
    $('exam').hidden = true;
    drawRow();
    drawShelves();
  }

  function drawRow() {
    $('machine-row').innerHTML = [...row].map((c, i) => `<button data-i="${i}" aria-label="Paikka ${i + 1}: ${NAMES[c]}">${DECOR[c]}</button>`).join('');
  }
  function lamp(state, text) {
    box.className = 'machine ' + state;
    $('machine-says').textContent = text;
  }
  function drawShelves(latest) {
    for (const [id, good] of [['shelf-ok', true], ['shelf-no', false]]) {
      $(id).innerHTML = tried.filter(r => m.rule(r) === good).reverse()
        .map(r => `<li class="${r === latest ? 'new' : ''}" aria-label="${spoken(r)}">${icons(r)}</li>`).join('');
    }
    $('machine-tries').textContent = `Kokeiluja ${tried.length - 2}`;
  }

  $('machine-row').onclick = e => {
    const el = e.target.closest('button');
    if (!el) return;
    const i = +el.dataset.i;
    row = row.slice(0, i) + KINDS[(KINDS.indexOf(row[i]) + 1) % 3] + row.slice(i + 1);
    drawRow();
    $('machine-row').children[i].focus({ preventScroll: true });
    lamp('', 'Kelpaakohan tämä?');
  };
  $('machine-run').onclick = () => {
    if (!tried.includes(row)) tried.push(row);
    const good = m.rule(row);
    lamp(good ? 'ok' : 'no', good ? 'Kelpaa!' : 'Hylätty!');
    void box.offsetWidth;
    box.classList.add('rumble');
    drawShelves(row);
  };
  $('machine-hint').onclick = () => { $('machine-hint-text').textContent = m.hint; };

  // Koe: kuusi riviä, joita ei ole vielä kokeiltu. Hyväksyttäviä on 2-4.
  $('exam-start').onclick = () => {
    const draw = good => {
      const every = ALL.filter(r => m.rule(r) === good);
      const fresh = every.filter(r => !tried.includes(r));
      return shuffle(fresh.length >= 4 ? fresh : every);
    };
    const good = 2 + Math.floor(Math.random() * 3);
    exam = shuffle([...draw(true).slice(0, good), ...draw(false).slice(0, 6 - good)]);
    guesses = {};
    $('exam-rows').innerHTML = exam.map((r, i) => `<li><span role="img" aria-label="${spoken(r)}">${icons(r)}</span>
      <button data-i="${i}" data-v="1" aria-pressed="false">Kelpaa</button><button data-i="${i}" data-v="0" aria-pressed="false">Hylätään</button></li>`).join('');
    $('exam-check').disabled = true;
    $('lab').hidden = true;
    $('exam').hidden = false;
    $('exam').scrollIntoView({ block: 'center' });
  };
  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
  $('exam-rows').onclick = e => {
    const el = e.target.closest('button');
    if (!el || solved) return;
    guesses[el.dataset.i] = el.dataset.v === '1';
    el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el));
    $('exam-check').disabled = Object.keys(guesses).length < exam.length;
  };
  $('exam-back').onclick = () => { if (!solved) { showLab(); lamp('', 'Jatketaan kokeilua'); } };
  $('exam-check').onclick = () => {
    if (solved) return;
    const right = exam.filter((r, i) => m.rule(r) === guesses[i]).length;
    if (right === exam.length) {
      solved = true;
      $('exam-check').disabled = true;
      levelDone('konsta', 'Sääntö selvisi!', m.answer);
      return;
    }
    // Väärästä arvauksesta oppii: koerivit siirtyvät oikeille hyllyille
    exam.forEach(r => { if (!tried.includes(r)) tried.push(r); });
    showLab();
    lamp('no', `${right}/6 oikein. Katso hyllyjä uudelleen.`);
    box.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  games.konsta = { levels: MACHINES.length, start, machines: MACHINES, all: ALL };
}
