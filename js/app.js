// Navigation
function showPuzzle(name) {
  document.getElementById('select-screen').classList.remove('active');
  document.getElementById(name + '-screen').classList.add('active');

  if (name === 'oskari') initNonogram();
  if (name === 'aarni') initMastermind();
}

function goBack() {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('select-screen').classList.add('active');
}

// ========== NONOGRAM (Oskari) ==========
// Christmas tree pattern 10x10
const solution = [
  [0,0,0,0,1,1,0,0,0,0],
  [0,0,0,1,1,1,1,0,0,0],
  [0,0,0,0,1,1,0,0,0,0],
  [0,0,1,1,1,1,1,1,0,0],
  [0,0,0,1,1,1,1,0,0,0],
  [0,1,1,1,1,1,1,1,1,0],
  [1,1,1,1,1,1,1,1,1,1],
  [0,0,0,0,1,1,0,0,0,0],
  [0,0,0,0,1,1,0,0,0,0],
  [0,0,0,1,1,1,1,0,0,0]
];
let playerGrid = [];

function initNonogram() {
  const grid = document.getElementById('nonogram-grid');
  grid.innerHTML = '';
  playerGrid = Array(10).fill().map(() => Array(10).fill(0));

  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 10; col++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.row = row;
      cell.dataset.col = col;
      cell.onclick = () => toggleCell(row, col, cell);
      grid.appendChild(cell);
    }
  }
  document.getElementById('oskari-result').innerHTML = '';
}

function toggleCell(row, col, cell) {
  playerGrid[row][col] = playerGrid[row][col] === 1 ? 0 : 1;
  cell.classList.toggle('filled');
}

function resetNonogram() {
  initNonogram();
}

function checkNonogram() {
  let correct = true;
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      if (playerGrid[r][c] !== solution[r][c]) {
        correct = false;
        break;
      }
    }
  }

  const result = document.getElementById('oskari-result');
  if (correct) {
    result.innerHTML = `
      <div class="success">
        <p>🎄 Oikein meni! 🎄</p>
        <p>Sinun koodisi on:</p>
        <div class="code-reveal">MISSA</div>
        <p>Muista tämä ja kerro muille, kun kaikki ovat ratkaisseet arvoituksensa!</p>
      </div>`;
  } else {
    result.innerHTML = '<div class="message error">Ei ihan vielä... Tarkista vihjeet ja yritä uudelleen! 🎅</div>';
  }
}

// ========== CIPHER (Pietu) ==========
function checkCipher() {
  const answer = document.getElementById('cipher-answer').value.trim().toUpperCase();
  const result = document.getElementById('pietu-result');

  if (answer === 'MEIDAN') {
    result.innerHTML = `
      <div class="success">
        <p>⭐ Loistavaa työtä! ⭐</p>
        <p>Sinun koodisi on:</p>
        <div class="code-reveal">MEIDAN</div>
        <p>Muista tämä ja kerro muille, kun kaikki ovat ratkaisseet arvoituksensa!</p>
      </div>`;
  } else if (answer === '') {
    result.innerHTML = '<div class="message error">Kirjoita vastaus ensin! 📝</div>';
  } else {
    result.innerHTML = '<div class="message error">Se ei ollut oikein... Muista: jokainen kirjain siirtyy 3 askelta taaksepäin! 🤔</div>';
  }
}

// ========== MASTERMIND (Aarni) ==========
const secretCode = ['#ffffff', '#1e90ff', '#c41e3a', '#1a472a']; // Valkoinen, Sininen, Punainen, Vihreä
let currentGuess = [null, null, null, null];
let selectedColor = null;
let attemptsLeft = 8;
let gameOver = false;

function initMastermind() {
  currentGuess = [null, null, null, null];
  selectedColor = null;
  attemptsLeft = 8;
  gameOver = false;
  document.getElementById('guesses-container').innerHTML = '';
  document.getElementById('attempts-left').textContent = attemptsLeft;
  document.getElementById('aarni-result').innerHTML = '';
  updateCurrentGuessDisplay();

  document.querySelectorAll('.color-btn').forEach(btn => btn.classList.remove('selected'));
}

function selectColor(color) {
  selectedColor = color;
  document.querySelectorAll('.color-btn').forEach(btn => {
    btn.classList.toggle('selected', btn.style.background === color);
  });
}

function setSlot(index) {
  if (gameOver || !selectedColor) return;
  currentGuess[index] = selectedColor;
  updateCurrentGuessDisplay();
}

function updateCurrentGuessDisplay() {
  const slots = document.querySelectorAll('#current-guess .guess-slot');
  slots.forEach((slot, i) => {
    slot.style.background = currentGuess[i] || 'rgba(255,255,255,0.2)';
    slot.style.borderStyle = currentGuess[i] ? 'solid' : 'dashed';
  });
}

function submitGuess() {
  if (gameOver) return;
  if (currentGuess.includes(null)) {
    document.getElementById('aarni-result').innerHTML = '<div class="message error">Täytä kaikki neljä paikkaa! 🎨</div>';
    return;
  }

  // Calculate feedback
  const feedback = [];
  const secretCopy = [...secretCode];
  const guessCopy = [...currentGuess];

  // First pass: correct position
  for (let i = 0; i < 4; i++) {
    if (guessCopy[i] === secretCopy[i]) {
      feedback.push('correct');
      secretCopy[i] = null;
      guessCopy[i] = null;
    }
  }

  // Second pass: wrong position
  for (let i = 0; i < 4; i++) {
    if (guessCopy[i] !== null) {
      const idx = secretCopy.indexOf(guessCopy[i]);
      if (idx !== -1) {
        feedback.push('misplaced');
        secretCopy[idx] = null;
      }
    }
  }

  // Add to history
  const container = document.getElementById('guesses-container');
  const row = document.createElement('div');
  row.className = 'guess-row';
  row.innerHTML = currentGuess.map(c => `<div class="guess-slot" style="background:${c};border-style:solid;"></div>`).join('') +
    '<div class="feedback">' +
    feedback.map(f => `<div class="feedback-dot ${f}"></div>`).join('') +
    Array(4 - feedback.length).fill('<div class="feedback-dot"></div>').join('') +
    '</div>';
  container.appendChild(row);

  // Check win
  if (feedback.filter(f => f === 'correct').length === 4) {
    gameOver = true;
    document.getElementById('aarni-result').innerHTML = `
      <div class="success">
        <p>🎁 Mahtavaa! Ratkaisit koodin! 🎁</p>
        <p>Sinun koodisi on:</p>
        <div class="code-reveal">LAHJAT</div>
        <p>Muista tämä ja kerro muille, kun kaikki ovat ratkaisseet arvoituksensa!</p>
      </div>`;
    return;
  }

  attemptsLeft--;
  document.getElementById('attempts-left').textContent = attemptsLeft;

  if (attemptsLeft === 0) {
    gameOver = true;
    document.getElementById('aarni-result').innerHTML = `
      <div class="message error">
        Arvaukset loppuivat! 😢 Oikea koodi oli: Valkoinen, Sininen, Punainen, Vihreä.<br>
        <button class="game-btn" onclick="resetMastermind()">Yritä uudelleen</button>
      </div>`;
    return;
  }

  // Reset current guess
  currentGuess = [null, null, null, null];
  updateCurrentGuessDisplay();
  document.getElementById('aarni-result').innerHTML = '';
}

function resetMastermind() {
  initMastermind();
}

// ========== FINAL CODE CHECK ==========
function checkFinalCode() {
  const code1 = document.getElementById('code1').value.trim().toUpperCase();
  const code2 = document.getElementById('code2').value.trim().toUpperCase();
  const code3 = document.getElementById('code3').value.trim().toUpperCase();
  const result = document.getElementById('final-result');

  if (code1 === 'MISSA' && code2 === 'MEIDAN' && code3 === 'LAHJAT') {
    result.innerHTML = `
      <div class="success" style="margin-top: 30px;">
        <p>🎄✨ ONNEKSI OLKOON! ✨🎄</p>
        <p>Ratkoitte kaikki arvoitukset!</p>
        <p style="margin-top: 20px;">Seuraava vihje löytyy osoitteesta:</p>
        <div class="code-reveal" style="font-size: 1.4em; word-break: break-all;">
          <a href="https://tinyurl.com/missa-meidan-lahjat" target="_blank" style="color: #ffd700;">
            tinyurl.com/missa-meidan-lahjat
          </a>
        </div>
      </div>`;
  } else if (code1 === '' || code2 === '' || code3 === '') {
    result.innerHTML = '<div class="message error">Täyttäkää kaikki kolme koodia! 📝</div>';
  } else {
    result.innerHTML = '<div class="message error">Jokin koodeista on väärin... Tarkistakaa arvoitusten vastaukset! 🤔</div>';
  }
}
