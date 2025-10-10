import React, { useState } from "react";
import Registration from "./Registration";
import Login from "./Login";
import CollaborativeEditor from "./CollaborativeEditor";

export default function App() {
  const [token, setToken] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const docId = "demo-doc-123"; // fixed document ID for collaboration

  if (!token) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#f9fafb"
        }}
      >
        <div className="auth-card">
          {isRegistering ? (
            <>
              <Registration onRegister={setToken} />
              <div className="toggle-link-container">
                Already have an account?{" "}
                <button
                  onClick={() => setIsRegistering(false)}
                  className="toggle-link"
                  style={{
                    background: "none",
                    border: "none",
                    color: "#2563eb",
                    fontWeight: 600,
                    cursor: "pointer",
                    padding: 0
                  }}
                >
                  Log in
                </button>
              </div>
            </>
          ) : (
            <>
              <Login onLogin={setToken} />
              <div className="toggle-link-container">
                Don't have an account?{" "}
                <button
                  onClick={() => setIsRegistering(true)}
                  className="toggle-link"
                  style={{
                    background: "none",
                    border: "none",
                    color: "#2563eb",
                    fontWeight: 600,
                    cursor: "pointer",
                    padding: 0
                  }}
                >
                  Register
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>Real-time Collaborative Document Editor (CRDT/OT + Scale)</h1>
      <CollaborativeEditor docId={docId} jwtToken={token} />
    </div>
  );
}
