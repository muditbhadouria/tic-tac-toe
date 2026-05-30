# Tic Tac Toe

A self-contained tic tac toe game built with plain HTML, CSS, and JavaScript. The app can be opened directly in a browser with no build step, package manager, framework, or external dependency.
This repository is intentionally small for quick local experiments.

## How It Works

- `index.html` defines the game UI: title, status message, mode selector, difficulty selector, board, scores, and action buttons.
- `styles.css` handles the responsive layout, board sizing, X/O colors, focus states, and winning-cell highlight.
- `script.js` owns all game state and behavior.

The board is represented as a 9-item array. Each item is either empty, `X`, or `O`. After every legal move, the game checks the eight possible winning lines, then checks for a draw if the board is full.

## Modes

- `Player vs Player`: two local players alternate turns. `X` always starts.
- `Player vs Computer`: the human is always `X`, the computer is always `O`, and `X` always starts.

The board is locked while the computer is choosing a move and after the round ends.

## Computer Difficulty

- `Easy`: chooses a random legal move.
- `Normal`: takes an immediate winning move if available, blocks an immediate `X` win if needed, otherwise chooses randomly.
- `Hard`: uses minimax to choose an optimal move, so the computer cannot lose.

## Scores and Rounds

- Scores are tracked for `X`, `O`, and draws during the current browser session.
- `New Round` clears the board and keeps scores.
- `Reset Scores` clears scores and starts a fresh round.
- Changing mode or difficulty starts a fresh round while keeping the current scores.

## Constraints

- Plain HTML, CSS, and JavaScript only.
- No external libraries, images, frameworks, build tools, or server requirements.
- The app should work by opening `index.html` directly.
- The layout should remain usable on desktop and mobile widths.
- Occupied cells cannot be overwritten.
- Input must stop after a win or draw.
