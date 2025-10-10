import React, { useState } from "react";

export default function Registration({ onRegister }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState(""); 
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPassword) {
      setError("All fields are required");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError("Please enter a valid email address");
      return;
    }

    if (trimmedPassword.length < 6) {
      setError("Password should be at least 6 characters long");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          password: trimmedPassword,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        if (data.error === "User exists or invalid data") {
          setError(
            "User already exists or invalid data provided. Please check your inputs."
          );
        } else {
          setError(data.error || "Registration failed");
        }
        return;
      }

      const data = await res.json();
      onRegister(data.token);
      setSuccess("Registration successful! You can now log in.");
      setError("");
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setError("Network error");
    }
  };

  return (
    <div className="auth-card">
      <form onSubmit={handleSubmit}>
        <h2>Register</h2>
        <input
          type="text" // <-- important fix
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Register</button>
        {error && (
          <span
            style={{
              color: "red",
              display: "block",
              width: "100%",
              textAlign: "center",
              marginTop: "1rem"
            }}
          >
            {error}
          </span>
        )}
        {success && (
          <span
            style={{
              color: "green",
              display: "block",
              width: "100%",
              textAlign: "center",
              marginTop: "1rem"
            }}
          >
            {success}
          </span>
        )}
      </form>
    </div>
  );
}
