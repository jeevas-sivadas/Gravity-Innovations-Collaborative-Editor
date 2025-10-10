import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;   // use email instead of username
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password required" });
  }
  try {
    const hashed = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hashed });
    res.json({ msg: "User registered" });
  } catch (err) {
    res.status(400).json({ error: "User exists or invalid data" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;   // changed username to email
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = jwt.sign(
    { id: user._id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: "1h" }
  );
  res.json({ token, name: user.name });
});

export default router;
