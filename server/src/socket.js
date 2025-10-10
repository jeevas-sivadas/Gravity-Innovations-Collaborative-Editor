import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import Operation from "./models/Operation.js";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

export const authSocket = (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      const err = new Error("Authentication error: no token provided");
      err.data = { content: "Please provide valid auth token." };
      return next(err);
    }
    const user = jwt.verify(token, JWT_SECRET);
    socket.user = user;
    next();
  } catch (err) {
    err.data = { content: "Token invalid or expired." };
    return next(err);
  }
};

export const setupSocket = (io) => {
  io.use(authSocket);

  io.on("connection", async (socket) => {
    console.log(`User connected: ${socket.user.username}, Socket ID: ${socket.id}`);

    const { documentId } = socket.handshake.query;
    if (!documentId) {
      console.log("documentId missing from query, disconnecting socket");
      socket.disconnect();
      return;
    }

    socket.join(documentId);
    console.log(`User ${socket.user.username} joined document room: ${documentId}`);

    // Send operation history of this document to the newly connected client
    try {
      const history = await Operation.find({ documentId }).sort({ timestamp: 1 });
      socket.emit("init", history.map(h => h.ops).flat());
    } catch (err) {
      console.error("Error fetching operation history:", err);
      socket.emit("error", "Failed to load operation history");
    }

    // Handle incoming document operations from clients
    socket.on("operation", async (op) => {
      try {
        await Operation.create({ documentId, ops: [op], userId: socket.user.id });
        socket.to(documentId).emit("remoteOperation", op);
      } catch (err) {
        console.error("Error saving operation to DB:", err);
        socket.emit("error", "Failed to save operation");
      }
    });

    // Handle cursor position updates from clients (optional)
    socket.on("cursor-position", ({ position }) => {
      socket.to(documentId).emit("cursor-position", {
        userId: socket.user.id,
        position,
      });
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.user.username}, Socket ID: ${socket.id}`);
    });
  });
};
