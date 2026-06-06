const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static("public"));

let rooms = {};

function createDeck() {
  let deck = [];
  for (let i = 0; i <= 6; i++) {
    for (let j = i; j <= 6; j++) {
      deck.push([i, j]);
    }
  }
  return deck.sort(() => Math.random() - 0.5);
}

io.on("connection", (socket) => {

  socket.on("createRoom", (roomId) => {
    rooms[roomId] = {
      players: [socket.id],
      hands: {},
      board: [],
      turn: 0
    };

    let deck = createDeck();
    rooms[roomId].hands[socket.id] = deck.splice(0, 7);

    socket.join(roomId);
    socket.emit("roomCreated", roomId);
  });

  socket.on("joinRoom", (roomId) => {
    let room = rooms[roomId];
    if (!room) return;

    room.players.push(socket.id);

    let deck = createDeck();
    room.hands[socket.id] = deck.splice(0, 7);

    socket.join(roomId);

    io.to(roomId).emit("startGame", {
      board: room.board,
      turn: room.turn
    });
  });

  socket.on("playTile", ({ roomId, tile }) => {
    let room = rooms[roomId];
    if (!room) return;

    room.board.push(tile);
    room.turn = 1 - room.turn;

    io.to(roomId).emit("update", {
      board: room.board,
      turn: room.turn
    });
  });

});

http.listen(3000, () => {
  console.log("Gara server running");
});
