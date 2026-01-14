import express from "express";
import bodyParser from "body-parser";
import authRoutes from "./routes/auth.js";
import mongoose from "mongoose";
import cors from "cors";
import http from "http";
import https from "https";
import fs from "fs";
import { Server } from "socket.io";
import dotenv from "dotenv";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import User from "./models/User.js";
import Message from "./models/Message.js";
import { SecurityLogger, getLogs } from "./utils/logger.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

let clientOrigins = process.env.CLIENT_ORIGINS || "http://localhost:5173";

clientOrigins = clientOrigins.split(",").map((item) => item.trim());

const checkOrigin = (origin) => {
  return clientOrigins.includes(origin);
};

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || checkOrigin(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"), false);
    }
  },
  credentials: true,
};

// Security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        imgSrc: ["'self'", "data:", "https://api.dicebear.com"],
      },
    },
  })
);

app.use(cors(corsOptions));
app.use(bodyParser.json());

// Rate limiting for auth endpoints

const registerLimiter = rateLimit({
  windowMs: 7 * 60 * 1000, 
  max: 20, 
  message: "Too many registration attempts, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

const loginLimiter = rateLimit({
  windowMs: 7 * 60 * 1000, 
  max: 20, 
  message: "Too many login attempts, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api/auth", authRoutes);

app.get("/user/:username/key", async (req, res) => {
  const user = await User.findOne({ username: req.params.username });
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ publicKey: user.publicKey });
});

app.get("/api/logs", async (req, res) => {
  const { eventType, username, severity, limit } = req.query;
  const logs = await getLogs({ eventType, username, severity }, limit);
  res.json(logs);
});

const dbConnect = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/chat-e2ee"
    );
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Database connection failed", error);
  }
};

// HTTPS Configuration
let server;
const useHTTPS = process.env.USE_HTTPS === "true";
const certPath = process.env.CERT_PATH || "./certs";
const keyFile = process.env.KEY_FILE || `${certPath}/key.pem`;
const certFile = process.env.CERT_FILE || `${certPath}/cert.pem`;

if (useHTTPS) {
  try {
    const key = fs.readFileSync(keyFile, "utf8");
    const cert = fs.readFileSync(certFile, "utf8");
    server = https.createServer({ key, cert }, app);
    console.log("HTTPS enabled");
  } catch (error) {
    console.warn("HTTPS certificate not found, falling back to HTTP");
    console.warn(
      "To enable HTTPS, set USE_HTTPS=true and provide certificates"
    );
    server = http.createServer(app);
  }
} else {
  server = http.createServer(app);
  console.log("Running in HTTP mode (set USE_HTTPS=true to enable HTTPS)");
}

const io = new Server(server, {
  cors: {
    origin: clientOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

let connectedUsers = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);
  socket.on("join", async (username) => {
    connectedUsers[username] = socket.id;

    await SecurityLogger({
      eventType: "SESSION_START",
      username,
      ipAddress: socket.handshake.address,
      details: "User connected to socket",
      severity: "INFO",
    });

    io.emit("user_list", Object.keys(connectedUsers));
  });

  socket.on("signal", async (payload) => {
    const receiverSocketId = connectedUsers[payload.target];

    if (payload.type === "handshake_offer") {
      await SecurityLogger({
        eventType: "KEY_EXCHANGE_INIT",
        username: payload.sender,
        targetUser: payload.target,
        ipAddress: socket.handshake.address,
        details: `Key exchange initiated with ${payload.target}`,
        severity: "INFO",
      });
    } else if (payload.type === "handshake_answer") {
      await SecurityLogger({
        eventType: "KEY_EXCHANGE_COMPLETE",
        username: payload.sender,
        targetUser: payload.target,
        ipAddress: socket.handshake.address,
        details: `Key exchange completed with ${payload.target}`,
        severity: "INFO",
      });
    }

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("signal", payload);
    }
  });

  socket.on("security_event", async (eventData) => {
    await SecurityLogger({
      eventType: eventData.eventType,
      username: eventData.username,
      targetUser: eventData.targetUser,
      ipAddress: socket.handshake.address,
      details: eventData.details,
      severity: eventData.severity,
    });
  });

  socket.on("private_message", async (payload) => {
    const { sender, receiver, ciphertext, iv } = payload;

    const newMessage = new Message({ sender, receiver, ciphertext, iv });
    await newMessage.save();

    const receiverSocketId = connectedUsers[receiver];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("private_message", payload);
    }
  });

  socket.on("disconnect", async () => {
    const username = Object.keys(connectedUsers).find(
      (key) => connectedUsers[key] === socket.id
    );
    if (username) {
      await SecurityLogger({
        eventType: "SESSION_END",
        username,
        ipAddress: socket.handshake.address,
        details: "User disconnected from socket",
        severity: "INFO",
      });

      delete connectedUsers[username];
      io.emit("user_list", Object.keys(connectedUsers));
    }
  });
});

const start = () => {
  try {
    dbConnect();
    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start the server", error);
  }
};

start();
