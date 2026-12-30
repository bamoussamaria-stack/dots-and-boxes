// Draws the board and sends clicks to the server.
const socket = io();
const $ = (id) => document.getElementById(id);
const names = ["Blue", "Pink"];
let seat = null;

$("joinBtn").onclick = () => socket.emit("join", $("code").value);
socket.on("seat", (s) => { seat = s; $("join").hidden = true; });
socket.on("problem", (text) => { $("status").textContent = text; });
socket.on("disconnect", () => {
  $("status").textContent = "Connection lost. Reload the page.";
});
$("again").onclick = () => socket.emit("restart");

function shape(tag, attrs) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const key in attrs) el.setAttribute(key, attrs[key]);
  $("board").appendChild(el);
  return el;
}

socket.on("state", (g) => {
  const board = $("board");
  board.innerHTML = "";
  board.removeAttribute("hidden");
  const gap = 300 / (g.size - 1);
  const at = (i) => 20 + i * gap;

  g.boxes.forEach((row, r) => row.forEach((owner, c) => {
    if (owner !== null)
      shape("rect", { x: at(c), y: at(r), width: gap, height: gap,
                      class: "p" + owner, "fill-opacity": 0.3, "stroke-width": 0 });
  }));

  for (const direction of ["h", "v"]) {
    g[direction].forEach((row, r) => row.forEach((owner, c) => {
      const pos = {
        x1: at(c), y1: at(r),
        x2: at(direction === "h" ? c + 1 : c),
        y2: at(direction === "v" ? r + 1 : r)
      };
      if (owner === null) {
        const hit = shape("line", { ...pos, class: "hit" });
        hit.onclick = () => socket.emit("move", { row: r, col: c, direction });
      }
      const line = shape("line", { ...pos, class: owner === null ? "line" : "p" + owner });
      line.setAttribute("stroke-width", 8);
      line.setAttribute("stroke-linecap", "round");
      if (owner === null) {
        line.onclick = () => socket.emit("move", { row: r, col: c, direction });
      }
    }));
  }

  for (let r = 0; r < g.size; r++)
    for (let c = 0; c < g.size; c++)
      shape("circle", { cx: at(c), cy: at(r), r: 8, class: "dot" });

  const [a, b] = g.scores;
  $("score").textContent = `Blue ${a}, Pink ${b}. You are ${names[seat]}.`;
  $("again").hidden = !g.over;
  if (!g.ready) $("status").textContent = "Waiting for your friend…";
  else if (g.over) $("status").textContent = a === b ? "Draw!" : a > b ? "Blue wins!" : "Pink wins!";
  else $("status").textContent = g.turn === seat ? "Your turn" : "Your friend's turn";
});