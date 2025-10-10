import express from "express";
import http from "http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import { setupSocket } from "./socket.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO with CORS allowed from any origin
const io = new Server(server, {
  cors: { origin: "*" },
});

// Middleware setup
app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);

// In-memory documents store (for demo purposes)
const documents = {
  "demo-doc-123": { content: "Welcome to the collaborative editor! Start typing..." },
};

// Route to get document content by ID
app.get("/document/:docId", (req, res) => {
  const { docId } = req.params;
  if (documents[docId]) {
    res.json({ content: documents[docId].content });
  } else {
    res.status(404).json({ error: "Document not found" });
  }
});

// MongoDB connection with fallback to local MongoDB
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/collab-editor", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Setup Socket.IO event handlers
setupSocket(io);

// Basic root route
app.get("/", (req, res) => res.send("Collaborative Editor Backend Running"));

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
