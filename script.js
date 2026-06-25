

'use strict';

const state = {
  board:       Array(9).fill(null),  
  current:     'X',
  gameOver:    false,
  scores:      { X: 0, O: 0, draw: 0 },
};

const WIN_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8],   
  [0,3,6],[1,4,7],[2,5,8],   
  [0,4,8],[2,4,6],           
];

const cells        = document.querySelectorAll('.cell');
const turnBanner   = document.getElementById('turn-banner');
const turnText     = document.getElementById('turn-text');
const resultOverlay = document.getElementById('result-overlay');
const resultEmoji  = document.getElementById('result-emoji');
const resultMsg    = document.getElementById('result-message');
const xScoreEl    = document.getElementById('x-score');
const oScoreEl    = document.getElementById('o-score');
const drawScoreEl = document.getElementById('draw-score');
const scoreX      = document.getElementById('score-x');
const scoreO      = document.getElementById('score-o');
const newGameBtn  = document.getElementById('new-game-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const resetAllBtn  = document.getElementById('reset-all-btn');

function checkWinner(board) {
  for (const [a, b, c] of WIN_COMBOS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], combo: [a, b, c] };
    }
  }
  return null;
}

function isDraw(board) {
  return board.every(cell => cell !== null);
}


function renderBoard() {
  cells.forEach((cell, i) => {
    const mark = state.board[i];
    cell.textContent   = mark || '';
    cell.className     = 'cell';
    cell.disabled      = !!mark || state.gameOver;
    cell.setAttribute('aria-label', mark ? `Cell ${i + 1}: ${mark}` : `Cell ${i + 1}`);

    if (mark === 'X') cell.classList.add('x-mark', 'taken');
    if (mark === 'O') cell.classList.add('o-mark', 'taken');
  });
}

function renderTurn() {
  const p = state.current;
  const cls = p === 'X' ? 'x-turn' : 'o-turn';
  turnText.innerHTML = `Player <strong class="${cls}">${p}</strong>'s turn`;
  turnBanner.style.opacity = state.gameOver ? '0.4' : '1';

  scoreX.classList.remove('active-x');
  scoreO.classList.remove('active-o');
  if (!state.gameOver) {
    if (p === 'X') scoreX.classList.add('active-x');
    else            scoreO.classList.add('active-o');
  }
}

function renderScores() {
  xScoreEl.textContent    = state.scores.X;
  oScoreEl.textContent    = state.scores.O;
  drawScoreEl.textContent = state.scores.draw;
}
function handleMove(index) {
  if (state.board[index] || state.gameOver) return;

  state.board[index] = state.current;

  
  cells[index].classList.add(
    state.current === 'X' ? 'x-mark' : 'o-mark',
    'taken', 'pop'
  );
  cells[index].textContent = state.current;
  cells[index].disabled = true;
  cells[index].addEventListener('animationend', () => {
    cells[index].classList.remove('pop');
  }, { once: true });

  const result = checkWinner(state.board);

  if (result) {
    state.gameOver = true;
    state.scores[result.winner]++;
    renderScores();
    renderTurn();

   
    result.combo.forEach(i => cells[i].classList.add('winner'));

    setTimeout(() => showResult(`Player ${result.winner} wins!`, result.winner === 'X' ? '🎉' : '✨'), 700);
    return;
  }

  if (isDraw(state.board)) {
    state.gameOver = true;
    state.scores.draw++;
    renderScores();
    renderTurn();
    setTimeout(() => showResult("It's a draw!", '🤝'), 700);
    return;
  }

  state.current = state.current === 'X' ? 'O' : 'X';
  renderTurn();
}

function showResult(message, emoji) {
  resultMsg.textContent   = message;
  resultEmoji.textContent = emoji;
  resultOverlay.hidden    = false;
}

function newGame() {
  state.board    = Array(9).fill(null);
  state.gameOver = false;
  
  resultOverlay.hidden = true;
  scoreX.classList.remove('active-x');
  scoreO.classList.remove('active-o');
  renderBoard();
  renderTurn();
}

function resetAll() {
  state.scores   = { X: 0, O: 0, draw: 0 };
  state.current  = 'X';
  renderScores();
  newGame();
}

cells.forEach(cell => {
  cell.addEventListener('click', () => {
    handleMove(Number(cell.dataset.index));
  });
});

newGameBtn.addEventListener('click', () => {
  state.current = 'X';
  newGame();
});

playAgainBtn.addEventListener('click', () => {

  state.current = state.current === 'X' ? 'O' : 'X';
  newGame();
});

resetAllBtn.addEventListener('click', resetAll);


document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !resultOverlay.hidden) {
    resultOverlay.hidden = true;
  }
});

// ── Init ─────────────────────────────────────────────────────
(function init() {
  renderBoard();
  renderTurn();
  renderScores();
})();