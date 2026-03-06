import express from "express";
import { createServer as createViteServer } from "vite";
import { createServer } from "http";
import { Server } from "socket.io";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("candidates.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS candidates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    skills TEXT,
    experience INTEGER,
    score REAL,
    summary TEXT,
    resume_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // WebSocket Logic
  const rooms = new Map();

  io.on("connection", (socket) => {
    socket.on("join-room", ({ meetingCode, role }) => {
      socket.join(meetingCode);
      if (!rooms.has(meetingCode)) {
        rooms.set(meetingCode, { code: "// Start coding here...", roles: {} });
      }
      const room = rooms.get(meetingCode);
      room.roles[socket.id] = role;
      
      socket.emit("init-state", room);
      io.to(meetingCode).emit("participants-update", room.roles);
    });

    socket.on("code-change", ({ meetingCode, code }) => {
      if (rooms.has(meetingCode)) {
        rooms.get(meetingCode).code = code;
        socket.to(meetingCode).emit("code-update", code);
      }
    });

    socket.on("resume-upload", ({ meetingCode, resume }) => {
      if (rooms.has(meetingCode)) {
        rooms.get(meetingCode).resume = resume;
        io.to(meetingCode).emit("resume-updated", resume);
      }
    });

    socket.on("questions-update", ({ meetingCode, questions }) => {
      if (rooms.has(meetingCode)) {
        rooms.get(meetingCode).questions = questions;
        io.to(meetingCode).emit("questions-updated", questions);
      }
    });

    socket.on("ask-question", ({ meetingCode, question }) => {
      if (rooms.has(meetingCode)) {
        rooms.get(meetingCode).currentQuestion = question;
        io.to(meetingCode).emit("current-question-updated", question);
      }
    });

    socket.on("promote-co-interviewer", ({ meetingCode, targetSocketId }) => {
      if (rooms.has(meetingCode)) {
        const room = rooms.get(meetingCode);
        room.roles[targetSocketId] = "co-interviewer";
        io.to(meetingCode).emit("participants-update", room.roles);
      }
    });

    socket.on("end-interview", ({ meetingCode }) => {
      io.to(meetingCode).emit("interview-ended");
    });

    socket.on("disconnect", () => {
      for (const [meetingCode, room] of rooms.entries()) {
        if (room.roles[socket.id]) {
          delete room.roles[socket.id];
          io.to(meetingCode).emit("participants-update", room.roles);
        }
      }
    });
  });

  // API Routes
  app.post("/api/candidates", (req, res) => {
    const { name, email, phone, skills, experience, score, summary, resume_url } = req.body;
    
    try {
      const stmt = db.prepare(`
        INSERT INTO candidates (name, email, phone, skills, experience, score, summary, resume_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const result = stmt.run(name, email, phone, JSON.stringify(skills), experience, score, summary, resume_url);
      res.json({ id: result.lastInsertRowid, success: true });
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Failed to save candidate" });
    }
  });

  app.get("/api/candidates", (req, res) => {
    try {
      const candidates = db.prepare("SELECT * FROM candidates ORDER BY score DESC, created_at DESC").all();
      const parsedCandidates = candidates.map(c => ({
        ...c,
        skills: JSON.parse(c.skills || "[]")
      }));
      res.json(parsedCandidates);
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Failed to fetch candidates" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
