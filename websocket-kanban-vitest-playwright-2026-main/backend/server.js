const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" },
});

// 🧠 In-memory task list
let tasks = [];

io.on("connection", (socket) => {
  console.log("User connected");

  // send all tasks
  socket.emit("tasks", tasks);

  // CREATE
  socket.on("createTask", (task) => {
    tasks.push(task);
    io.emit("tasks", tasks);
  });

  // DELETE
  socket.on("deleteTask", (id) => {
    tasks = tasks.filter((t) => t.id !== id);
    io.emit("tasks", tasks);
  });

  // UPDATE TITLE
  socket.on("updateTask", ({ id, title }) => {
    tasks = tasks.map((t) => (t.id === id ? { ...t, title } : t));
    io.emit("tasks", tasks);
  });

  // MOVE COLUMN
  socket.on("moveTask", ({ id, status }) => {
    tasks = tasks.map((t) => (t.id === id ? { ...t, status } : t));
    io.emit("tasks", tasks);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

server.listen(4001, () => {
  console.log("Server running on port 4001");
});