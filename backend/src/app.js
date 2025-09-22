import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import { Server as SocketIOServer } from "socket.io";

import userRoutes from "./routes/users.routes.js";
import meetingRoutes from "./routes/meeting.routes.js";
import connectDB from "./config/zoom.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

// Allow all origins for testing. In production set a specific origin.
const io = new SocketIOServer(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// ==== SOCKET.IO SETUP ====
// rooms: Map<roomCode, Set<socketId>>
const rooms = new Map();

io.on("connection", (socket) => {
  console.log("🔌 New socket connected:", socket.id);

  // Join room
  socket.on("room:join", ({ roomCode, username }) => {
    try {
      roomCode = String(roomCode).toUpperCase();
      socket.join(roomCode);

      if (!rooms.has(roomCode)) rooms.set(roomCode, new Set());
      const members = rooms.get(roomCode);

      // Send the existing members (socket ids) to the newly joined user
      io.to(socket.id).emit("room:users", { users: Array.from(members) });

      // Add this socket to the room set and save metadata
      members.add(socket.id);
      socket.data.username = username;
      socket.data.roomCode = roomCode;

      // Notify others in the room that a new user joined (send new user's id)
      socket.to(roomCode).emit("room:user-joined", { id: socket.id });

      console.log(`User ${socket.id} joined room ${roomCode}. Members:`, Array.from(members));
    } catch (err) {
      console.error("Error in room:join:", err);
    }
  });

  // Offer: must include `to` (socket id)
  socket.on("webrtc:offer", ({ to, description }) => {
    try {
      if (!to) return console.warn("webrtc:offer missing 'to'");
      // send offer only to the intended peer
      io.to(to).emit("webrtc:offer", { from: socket.id, description });
    } catch (err) {
      console.error("Error forwarding offer:", err);
    }
  });

  // Answer: must include `to` (socket id)
  socket.on("webrtc:answer", ({ to, description }) => {
    try {
      if (!to) return console.warn("webrtc:answer missing 'to'");
      // send answer only to the intended peer
      io.to(to).emit("webrtc:answer", { from: socket.id, description });
    } catch (err) {
      console.error("Error forwarding answer:", err);
    }
  });

  // ICE candidate:
  // - if `to === "all"` -> broadcast to the room (excluding sender)
  // - otherwise -> send to specific peer
  socket.on("webrtc:ice-candidate", ({ to, candidate }) => {
    try {
      const roomCode = socket.data.roomCode;
      if (!candidate) return;

      if (to === "all") {
        // broadcast to everyone else in the room
        if (roomCode) {
          socket.to(roomCode).emit("webrtc:ice-candidate", { from: socket.id, candidate });
        } else {
          // fallback: broadcast to all connected peers except sender
          socket.broadcast.emit("webrtc:ice-candidate", { from: socket.id, candidate });
        }
      } else if (to) {
        // send to a specific socket id
        io.to(to).emit("webrtc:ice-candidate", { from: socket.id, candidate });
      } else {
        console.warn("webrtc:ice-candidate missing 'to' — ignoring");
      }
    } catch (err) {
      console.error("Error forwarding ice-candidate:", err);
    }
  });

  // Chat message in-room
  socket.on("chat:message", ({ roomCode, from, message }) => {
    try {
      if (!roomCode) return;
      socket.to(roomCode).emit("chat:message", { from, message });
    } catch (err) {
      console.error("Error forwarding chat message:", err);
    }
  });

  // Leave room (explicit)
  socket.on("room:leave", () => {
    try {
      const { roomCode } = socket.data || {};
      if (!roomCode) return;

      socket.leave(roomCode);
      const members = rooms.get(roomCode);
      if (members) {
        members.delete(socket.id);
        socket.to(roomCode).emit("room:user-left", { id: socket.id });
        if (members.size === 0) rooms.delete(roomCode);
      }
      // clear metadata
      delete socket.data.roomCode;
      delete socket.data.username;
    } catch (err) {
      console.error("Error in room:leave:", err);
    }
  });

  // Disconnect (implicit leave)
  socket.on("disconnect", () => {
    try {
      const { roomCode } = socket.data || {};
      if (!roomCode) {
        console.log("🔌 Socket disconnected:", socket.id);
        return;
      }
      const members = rooms.get(roomCode);
      if (members) {
        members.delete(socket.id);
        socket.to(roomCode).emit("room:user-left", { id: socket.id });
        if (members.size === 0) rooms.delete(roomCode);
      }
      console.log(`🔌 Socket ${socket.id} disconnected and removed from room ${roomCode}`);
    } catch (err) {
      console.error("Error during disconnect:", err);
    }
  });
});

// ==== EXPRESS MIDDLEWARE ====
app.use(cors());
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ limit: "40kb", extended: true }));

// ==== ROUTES ====
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/meetings", meetingRoutes);

// ==== START SERVER ====
const PORT = process.env.PORT || 8000;
app.set("port", PORT);

const start = async () => {
  try {
    // connect to MongoDB
    await connectDB(process.env.MONGO_URI);

    // start HTTP + Socket.IO server
    server.listen(PORT, "0.0.0.0", () => {
      console.log(`✅ Server listening on http://localhost:${app.get("port")}`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  }
};

start();



