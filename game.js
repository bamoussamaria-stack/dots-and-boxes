// Rules of the game. SIZE = number of dots per side.
const SIZE = 4;

const grid = (rows, cols) =>
  Array.from({ length: rows }, () => Array(cols).fill(null));

function newGame() {
  return {
    size: SIZE,
    h: grid(SIZE, SIZE - 1),        // horizontal lines
    v: grid(SIZE - 1, SIZE),        // vertical lines
    boxes: grid(SIZE - 1, SIZE - 1),
    scores: [0, 0],
    turn: 0,
    over: false
  };
}

const boxDone = (g, r, c) =>
  g.h[r][c] !== null && g.h[r + 1][c] !== null &&
  g.v[r][c] !== null && g.v[r][c + 1] !== null;

// Applies a move { row, col, direction: "h" or "v" }. Returns false if not allowed.
function play(g, player, move) {
  const { row, col, direction } = move || {};
  if (g.over || player !== g.turn) return false;
  if (direction !== "h" && direction !== "v") return false;
  if (!Number.isInteger(row) || !Number.isInteger(col)) return false;
  const lines = g[direction];
  if (!lines[row] || lines[row][col] !== null) return false;

  lines[row][col] = player;

  let closed = 0;
  g.boxes.forEach((boxRow, r) => boxRow.forEach((owner, c) => {
    if (owner === null && boxDone(g, r, c)) {
      g.boxes[r][c] = player;
      g.scores[player]++;
      closed++;
    }
  }));

  if (closed === 0) g.turn = 1 - g.turn;   // closing a box = play again
  g.over = g.scores[0] + g.scores[1] === (g.size - 1) ** 2;
  return true;
}

module.exports = { newGame, play };