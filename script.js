const PLAYERS = {
  x: "X",
  o: "O",
};

const THEME_STORAGE_KEY = "ticTacToeTheme";
const THEMES = {
  light: "light",
  dark: "dark",
};

const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const state = {
  board: Array(9).fill(""),
  currentPlayer: PLAYERS.x,
  gameOver: false,
  inputLocked: false,
  mode: "pvp",
  difficulty: "easy",
  scores: {
    X: 0,
    O: 0,
    draws: 0,
  },
};

const boardElement = document.querySelector("#board");
const cells = Array.from(document.querySelectorAll(".cell"));
const statusElement = document.querySelector("#status");
const scoreXElement = document.querySelector("#score-x");
const scoreOElement = document.querySelector("#score-o");
const scoreDrawsElement = document.querySelector("#score-draws");
const modeInputs = Array.from(document.querySelectorAll("input[name='mode']"));
const difficultyInputs = Array.from(document.querySelectorAll("input[name='difficulty']"));
const difficultyControl = document.querySelector("#difficulty-control");
const newRoundButton = document.querySelector("#new-round");
const resetScoresButton = document.querySelector("#reset-scores");
const themeToggleButton = document.querySelector("#theme-toggle");
const systemDarkTheme = window.matchMedia("(prefers-color-scheme: dark)");

function getSavedTheme() {
  try {
    const theme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return Object.values(THEMES).includes(theme) ? theme : null;
  } catch {
    return null;
  }
}

function saveTheme(theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Theme still applies for the current page if storage is unavailable.
  }
}

function getPreferredTheme() {
  return getSavedTheme() || (systemDarkTheme.matches ? THEMES.dark : THEMES.light);
}

function applyTheme(theme) {
  const isDark = theme === THEMES.dark;
  document.documentElement.dataset.theme = theme;
  themeToggleButton.textContent = isDark ? "Light" : "Dark";
  themeToggleButton.setAttribute(
    "aria-label",
    `Switch to ${isDark ? "light" : "dark"} mode`,
  );
  themeToggleButton.setAttribute("aria-pressed", String(isDark));
}

function handleThemeToggle() {
  const nextTheme =
    document.documentElement.dataset.theme === THEMES.dark
      ? THEMES.light
      : THEMES.dark;

  applyTheme(nextTheme);
  saveTheme(nextTheme);
}

function handleSystemThemeChange() {
  if (!getSavedTheme()) {
    applyTheme(getPreferredTheme());
  }
}

function setStatus(message) {
  statusElement.textContent = message;
}

function updateScores() {
  scoreXElement.textContent = state.scores.X;
  scoreOElement.textContent = state.scores.O;
  scoreDrawsElement.textContent = state.scores.draws;
}

function getResult(board = state.board) {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;

    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {
        winner: board[a],
        line,
        draw: false,
      };
    }
  }

  return {
    winner: null,
    line: [],
    draw: board.every(Boolean),
  };
}

function getAvailableMoves(board = state.board) {
  return board
    .map((value, index) => (value ? null : index))
    .filter((index) => index !== null);
}

function renderBoard() {
  const result = getResult();

  cells.forEach((cell, index) => {
    const value = state.board[index];
    cell.textContent = value;
    cell.className = "cell";

    if (value) {
      cell.classList.add(value.toLowerCase());
    }

    if (result.line.includes(index)) {
      cell.classList.add("win");
    }

    cell.disabled = Boolean(value) || state.gameOver || state.inputLocked;
    cell.setAttribute(
      "aria-label",
      value ? `Cell ${index + 1}, ${value}` : `Cell ${index + 1}, empty`,
    );
  });
}

function finishGame(result) {
  state.gameOver = true;
  state.inputLocked = false;

  if (result.winner) {
    state.scores[result.winner] += 1;
    setStatus(`${result.winner} wins`);
  } else {
    state.scores.draws += 1;
    setStatus("Draw game");
  }

  updateScores();
}

function switchPlayer() {
  state.currentPlayer =
    state.currentPlayer === PLAYERS.x ? PLAYERS.o : PLAYERS.x;
}

function placeMark(index, player) {
  if (state.board[index] || state.gameOver) {
    return false;
  }

  state.board[index] = player;
  return true;
}

function completeTurn() {
  const result = getResult();

  if (result.winner || result.draw) {
    finishGame(result);
    renderBoard();
    return;
  }

  switchPlayer();
  setStatus(`${state.currentPlayer}'s turn`);
  renderBoard();

  if (state.mode === "computer" && state.currentPlayer === PLAYERS.o) {
    queueComputerMove();
  }
}

function handleCellClick(event) {
  const index = cells.indexOf(event.target);

  if (
    index === -1 ||
    state.inputLocked ||
    state.gameOver ||
    (state.mode === "computer" && state.currentPlayer === PLAYERS.o)
  ) {
    return;
  }

  if (placeMark(index, state.currentPlayer)) {
    completeTurn();
  }
}

function chooseRandomMove(board = state.board) {
  const moves = getAvailableMoves(board);
  return moves[Math.floor(Math.random() * moves.length)];
}

function findImmediateMove(player, board = state.board) {
  for (const move of getAvailableMoves(board)) {
    const testBoard = [...board];
    testBoard[move] = player;

    if (getResult(testBoard).winner === player) {
      return move;
    }
  }

  return null;
}

function chooseNormalMove() {
  const winningMove = findImmediateMove(PLAYERS.o);

  if (winningMove !== null) {
    return winningMove;
  }

  const blockingMove = findImmediateMove(PLAYERS.x);

  if (blockingMove !== null) {
    return blockingMove;
  }

  return chooseRandomMove();
}

function minimax(board, maximizing) {
  const result = getResult(board);

  if (result.winner === PLAYERS.o) {
    return { score: 10 };
  }

  if (result.winner === PLAYERS.x) {
    return { score: -10 };
  }

  if (result.draw) {
    return { score: 0 };
  }

  const moves = getAvailableMoves(board);
  let best = maximizing
    ? { score: Number.NEGATIVE_INFINITY, move: null }
    : { score: Number.POSITIVE_INFINITY, move: null };

  for (const move of moves) {
    const testBoard = [...board];
    testBoard[move] = maximizing ? PLAYERS.o : PLAYERS.x;
    const next = minimax(testBoard, !maximizing);

    if (maximizing) {
      if (next.score > best.score) {
        best = { score: next.score, move };
      }
    } else if (next.score < best.score) {
      best = { score: next.score, move };
    }
  }

  return best;
}

function chooseHardMove() {
  return minimax([...state.board], true).move;
}

function chooseComputerMove() {
  if (state.difficulty === "hard") {
    return chooseHardMove();
  }

  if (state.difficulty === "normal") {
    return chooseNormalMove();
  }

  return chooseRandomMove();
}

function queueComputerMove() {
  state.inputLocked = true;
  setStatus("Computer is thinking");
  renderBoard();

  window.setTimeout(() => {
    if (state.gameOver || state.mode !== "computer") {
      state.inputLocked = false;
      renderBoard();
      return;
    }

    const move = chooseComputerMove();

    if (move !== undefined && move !== null) {
      placeMark(move, PLAYERS.o);
    }

    state.inputLocked = false;
    completeTurn();
  }, 450);
}

function resetRound() {
  state.board = Array(9).fill("");
  state.currentPlayer = PLAYERS.x;
  state.gameOver = false;
  state.inputLocked = false;
  setStatus("X starts");
  renderBoard();
}

function resetScores() {
  state.scores = {
    X: 0,
    O: 0,
    draws: 0,
  };
  updateScores();
  resetRound();
}

function handleModeChange(event) {
  state.mode = event.target.value;
  difficultyControl.hidden = state.mode !== "computer";
  resetRound();
}

function handleDifficultyChange(event) {
  state.difficulty = event.target.value;
  resetRound();
}

boardElement.addEventListener("click", handleCellClick);
newRoundButton.addEventListener("click", resetRound);
resetScoresButton.addEventListener("click", resetScores);
themeToggleButton.addEventListener("click", handleThemeToggle);
systemDarkTheme.addEventListener("change", handleSystemThemeChange);
modeInputs.forEach((input) => input.addEventListener("change", handleModeChange));
difficultyInputs.forEach((input) =>
  input.addEventListener("change", handleDifficultyChange),
);

applyTheme(getPreferredTheme());
updateScores();
renderBoard();
