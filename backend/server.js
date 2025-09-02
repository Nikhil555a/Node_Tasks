
const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");
const cors = require("cors");
const dotenv = require("dotenv");
const userRoutes = require("./routes/userRoutes");
const connectDb = require("./config/db");

dotenv.config({});

const app = express();
const port = process.env.PORT || 9000;
const server = http.createServer(app);

const io = new socketIo.Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

app.use(cors());
app.use(express.json());

// use routes
app.use("/api/users", userRoutes);

// serve frontend (public folder me users.html, script.js, users.css rakho)
app.use(express.static(path.join(__dirname, "../public")));

// ========== In-memory local variable to maintain live users ==========
let liveUsers = []; 
// structure: [{ name, email, socketId, status }, ...]

// Helper: emit current live user list to room
function emitRoomUsers() {
  io.to("Live User").emit("roomUsers", liveUsers);
}

// ========== Socket.io handlers ==========
io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  // Client will emit 'joinRoom' with userData {name, email}
  socket.on("joinRoom", (userData) => {
    try {
      if (!userData || !userData.email) return;

      // Add/Update user in liveUsers
      const existingIndex = liveUsers.findIndex(u => u.email === userData.email);
      const userObj = { 
        name: userData.name, 
        email: userData.email, 
        socketId: socket.id,
        status: "online"   // ✅ online mark
      };

      if (existingIndex !== -1) {
        // update socketId + status
        liveUsers[existingIndex] = userObj;
      } else {
        liveUsers.push(userObj);
      }

      // Put socket into room "Live User"
      socket.join("Live User");

      // send updated list to everyone in room
      emitRoomUsers();

      console.log(`User joined room: ${userData.email} -> ${socket.id}`);
    } catch (err) {
      console.error("joinRoom error:", err);
    }
  });

  // Optional: client can ask to leave room explicitly
  socket.on("leaveRoom", (email) => {
    liveUsers = liveUsers.map(u =>
      u.email === email ? { ...u, status: "offline" } : u
    );
    socket.leave("Live User");
    emitRoomUsers();
    console.log(`User left room: ${email}`);
  });

  // On disconnect: mark user offline and notify room
  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
    liveUsers = liveUsers.map(u =>
      u.socketId === socket.id ? { ...u, status: "offline" } : u
    );
    emitRoomUsers();
  });
});

// start server
server.listen(port, () => {
  console.log(`✅ Server running on http://localhost:${port}`);
  connectDb();
});
