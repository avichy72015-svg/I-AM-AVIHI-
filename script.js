const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

const cells = [...document.querySelectorAll(".cell")];
const modeButtons = [...document.querySelectorAll(".mode-button")];
const statusText = document.querySelector("#status-text");
const turnDot = document.querySelector("#turn-dot");
const newRoundButton = document.querySelector("#new-round");
const resetScoreButton = document.querySelector("#reset-score");
const oLabel = document.querySelector("#o-label");
const scoreElements = {
  x: document.querySelector("#score-x"),
  o: document.querySelector("#score-o"),
  draw: document.querySelector("#score-draw")
};

let board = Array(9).fill("");
let currentPlayer = "x";
let gameOver = false;
let mode = "friend";
let scores = { x: 0, o: 0, draw: 0 };

function playerName(player) {
  if (player === "x") return "איקס";
  return mode === "bot" ? "המחשב" : "עיגול";
}

function updateTurnDisplay() {
  const isO = currentPlayer === "o";
  turnDot.textContent = currentPlayer.toUpperCase();
  turnDot.classList.toggle("is-o", isO);
  statusText.textContent = `התור של ${playerName(currentPlayer)}`;

  document.querySelectorAll(".score-card").forEach((card) => {
    card.classList.remove("is-turn");
  });

  const activeCard = document.querySelector(`[data-player="${currentPlayer}"]`);
  if (activeCard && !gameOver) {
    activeCard.classList.add("is-turn");
  }
}

function updateScoreboard() {
  scoreElements.x.textContent = scores.x;
  scoreElements.o.textContent = scores.o;
  scoreElements.draw.textContent = scores.draw;
  oLabel.textContent = mode === "bot" ? "מחשב" : "עיגול";
}

function setCell(index, player) {
  board[index] = player;
  cells[index].classList.add(player);
  cells[index].disabled = true;
  cells[index].setAttribute("aria-label", `משבצת ${index + 1}: ${player.toUpperCase()}`);
}

function getResult(state = board) {
  for (const line of winningLines) {
    const [a, b, c] = line;
    if (state[a] && state[a] === state[b] && state[a] === state[c]) {
      return { winner: state[a], line };
    }
  }

  if (state.every(Boolean)) {
    return { winner: "draw", line: [] };
  }

  return null;
}

function finishGame(result) {
  gameOver = true;
  cells.forEach((cell) => {
    cell.disabled = true;
  });

  if (result.winner === "draw") {
    scores.draw += 1;
    statusText.textContent = "תיקו";
    turnDot.textContent = "=";
    turnDot.classList.remove("is-o");
  } else {
    scores[result.winner] += 1;
    result.line.forEach((index) => cells[index].classList.add("win"));
    statusText.textContent = `${playerName(result.winner)} ניצח`;
    turnDot.textContent = result.winner.toUpperCase();
    turnDot.classList.toggle("is-o", result.winner === "o");
  }

  document.querySelectorAll(".score-card").forEach((card) => {
    card.classList.remove("is-turn");
  });
  updateScoreboard();
}

function switchTurn() {
  currentPlayer = currentPlayer === "x" ? "o" : "x";
  updateTurnDisplay();

  if (mode === "bot" && currentPlayer === "o" && !gameOver) {
    cells.forEach((cell) => {
      cell.disabled = true;
    });
    window.setTimeout(makeBotMove, 420);
  }
}

function playMove(index) {
  if (board[index] || gameOver) return;

  setCell(index, currentPlayer);
  const result = getResult();

  if (result) {
    finishGame(result);
    return;
  }

  switchTurn();
}

function getEmptyIndexes(state = board) {
  return state
    .map((value, index) => (value ? null : index))
    .filter((index) => index !== null);
}

function findBestImmediateMove(player) {
  for (const index of getEmptyIndexes()) {
    const nextBoard = [...board];
    nextBoard[index] = player;
    const result = getResult(nextBoard);
    if (result?.winner === player) {
      return index;
    }
  }

  return null;
}

function makeBotMove() {
  if (gameOver) return;

  const winningMove = findBestImmediateMove("o");
  const blockingMove = findBestImmediateMove("x");
  const preferredMoves = [4, 0, 2, 6, 8, 1, 3, 5, 7];
  const fallbackMove = preferredMoves.find((index) => !board[index]);
  const move = winningMove ?? blockingMove ?? fallbackMove;

  if (move !== undefined) {
    playMove(move);
  }

  if (!gameOver && currentPlayer === "x") {
    cells.forEach((cell, index) => {
      cell.disabled = Boolean(board[index]);
    });
  }
}

function startRound() {
  board = Array(9).fill("");
  currentPlayer = "x";
  gameOver = false;

  cells.forEach((cell, index) => {
    cell.className = "cell";
    cell.disabled = false;
    cell.setAttribute("aria-label", `משבצת ${index + 1}`);
  });

  updateTurnDisplay();
}

function resetScore() {
  scores = { x: 0, o: 0, draw: 0 };
  updateScoreboard();
  startRound();
}

cells.forEach((cell) => {
  cell.addEventListener("click", () => {
    if (mode === "bot" && currentPlayer === "o") return;
    playMove(Number(cell.dataset.index));
  });
});

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    mode = button.dataset.mode;
    modeButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    resetScore();
  });
});

newRoundButton.addEventListener("click", startRound);
resetScoreButton.addEventListener("click", resetScore);

updateScoreboard();
startRound();
