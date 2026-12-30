// Connects the two players. The server holds the real game, so nobody can cheat.
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { newGame, play } = require("./game");

const app = express();
app.use(express.static(__dirname + "/public"));
const server = http.createServer(app);
const io = new Server(server);
const rooms = new Map(); // code -> { players: [id, id], game }

io.on("connection", (socket) => {
  socket.on("join", (code) => {
    if (socket.data.code) return;
    code = String(code).trim().toLowerCase().slice(0, 20);
    if (!code) return;

    const room = rooms.get(code) || { players: [null, null], game: newGame() };
    const seat = room.players.indexOf(null);
    if (seat === -1) return socket.emit("problem", "This room is full.");

    rooms.set(code, room);
    room.players[seat] = socket.id;
    socket.data = { code, seat };
    socket.join(code);
    socket.emit("seat", seat);
    update(code);
  });

  socket.on("move", (move) => {
    const room = rooms.get(socket.data.code);
    if (!room || room.players.includes(null)) return;
    if (play(room.game, socket.data.seat, move)) update(socket.data.code);
  });

  socket.on("restart", () => {
    const room = rooms.get(socket.data.code);
    if (!room || !room.game.over) return;
    room.game = newGame();
    update(socket.data.code);
  });

  socket.on("disconnect", () => {
    const room = rooms.get(socket.data.code);
    if (!room) return;
    room.players[socket.data.seat] = null;
    room.game = newGame();
    if (room.players.every((p) => p === null)) rooms.delete(socket.data.code);
    else update(socket.data.code);
  });
});

function update(code) {
  const room = rooms.get(code);
  io.to(code).emit("state", { ...room.game, ready: !room.players.includes(null) });
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Open http://localhost:${PORT}`));