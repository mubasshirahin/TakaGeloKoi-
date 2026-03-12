const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Account = require("../models/Account");
const LoginAudit = require("../models/LoginAudit");

const router = express.Router();

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }
  return jwt.sign({ sub: userId }, secret, { expiresIn: "7d" });
};

const logLoginAttempt = async ({ userId, email, success, req }) => {
  try {
    await LoginAudit.create({
      userId: userId || undefined,
      email: String(email || "").toLowerCase(),
      success: Boolean(success),
      ip: req.ip || "",
      userAgent: req.headers["user-agent"] || "",
    });
  } catch (err) {
    // Do not block auth flow if logging fails
  }
};

router.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body || {};
    if (!email || !password || !name) {
      return res.status(400).json({ message: "Name, email, and password required" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: "Email already in use" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, passwordHash, name: name.trim() });

    // Seed defaults: Cash account only
    try {
      await Account.create({ userId: user._id, name: "Cash" });
    } catch (seedErr) {
      console.error("Failed to seed default account", seedErr);
    }
    const token = signToken(user._id.toString());

    return res.status(201).json({ token });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      await logLoginAttempt({ email, success: false, req });
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      await logLoginAttempt({ userId: user._id, email: user.email, success: false, req });
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = signToken(user._id.toString());
    await logLoginAttempt({ userId: user._id, email: user.email, success: true, req });
    return res.json({ token });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
