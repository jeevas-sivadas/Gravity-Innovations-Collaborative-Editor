import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

const SOCKET_SERVER_URL = "http://localhost:5000";

export default function CollaborativeEditor({ docId, jwtToken }) {
  const [content, setContent] = useState("");
  const [cursors, setCursors] = useState({});
  const socketRef = useRef(null);
  const userIdRef = useRef(null);

  useEffect(() => {
    if (!jwtToken || !docId) return;

    const socket = io(SOCKET_SERVER_URL, {
      auth: { token: jwtToken },
      query: { documentId: docId },
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      userIdRef.current = socket.id;
      socket.emit("join-doc", docId);
    });

    // Listen to initial operation history
    socket.on("init", (history) => {
      // Optionally, rebuild content from history ops
      // Here assuming history is an array of ops that can be applied sequentially
      let doc = "";
      history.forEach((op) => {
        if (op.type === "insert") doc = doc.slice(0, op.pos) + op.char + doc.slice(op.pos);
        else if (op.type === "delete") doc = doc.slice(0, op.pos) + doc.slice(op.pos + 1);
      });
      setContent(doc);
    });

    // Listen for remote operations broadcast by backend
    socket.on("remoteOperation", (op) => {
      if (!op) return;
      setContent((prev) => {
        if (op.type === "insert") {
          return prev.slice(0, op.pos) + op.char + prev.slice(op.pos);
        }
        if (op.type === "delete") {
          return prev.slice(0, op.pos) + prev.slice(op.pos + 1);
        }
        return prev;
      });
    });

    // Listen for cursor position updates
    socket.on("cursor-position", ({ userId, position }) => {
      setCursors((prev) => ({ ...prev, [userId]: position }));
    });

    // Fetch initial document content securely (optional if you rely on init ops)
    fetch(`${SOCKET_SERVER_URL}/document/${docId}`, {
      headers: { Authorization: `Bearer ${jwtToken}` },
    })
      .then((res) => res.json())
      .then((data) => setContent(data.content))
      .catch(console.error);

    return () => {
      socket.disconnect();
    };
  }, [docId, jwtToken]);

  const handleChange = (e) => {
    const newValue = e.target.value;
    const oldValue = content;
    let op = null;

    if (newValue.length === oldValue.length + 1) {
      // Detect inserted character
      for (let i = 0; i < newValue.length; i++) {
        if (newValue[i] !== oldValue[i]) {
          op = { type: "insert", pos: i, char: newValue[i] };
          break;
        }
      }
      if (!op) op = { type: "insert", pos: newValue.length - 1, char: newValue[newValue.length - 1] };
    } else if (newValue.length === oldValue.length - 1) {
      // Detect deleted character
      for (let i = 0; i < oldValue.length; i++) {
        if (oldValue[i] !== newValue[i]) {
          op = { type: "delete", pos: i };
          break;
        }
      }
      if (!op) op = { type: "delete", pos: oldValue.length - 1 };
    } else {
      // Complex edits fallback: just update locally
      setContent(newValue);
      return;
    }

    setContent(newValue);
    socketRef.current.emit("operation", op);
    socketRef.current.emit("cursor-position", { position: e.target.selectionStart });
  };

  const handleCursorChange = (e) => {
    socketRef.current.emit("cursor-position", { position: e.target.selectionStart });
  };

  return (
    <div style={{ position: "relative", fontFamily: "monospace" }}>
      <textarea
        value={content}
        onChange={handleChange}
        onSelect={handleCursorChange}
        rows={15}
        cols={80}
        style={{ fontSize: 16, padding: 10, whiteSpace: "pre-wrap" }}
      />
      <div style={{ position: "absolute", top: 10, left: 10, pointerEvents: "none" }}>
        {Object.entries(cursors).map(([user, pos]) =>
          user !== userIdRef.current ? (
            <div key={user} style={{ backgroundColor: "yellow", opacity: 0.6, marginTop: 2 }}>
              User {user} cursor at {pos}
            </div>
          ) : null
        )}
      </div>
    </div>
  );
}
