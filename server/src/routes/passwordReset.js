const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const User = require("../models/User");
const PasswordReset = require("../models/PasswordReset");

const router = express.Router();

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

router.post("/request", async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email: String(email).toLowerCase() }).lean();
    // Always return ok to avoid user enumeration
    if (!user) {
      return res.json({ ok: true });
    }

    const token = crypto.randomBytes(20).toString("hex");
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await PasswordReset.create({
      userId: user._id,
      tokenHash,
      expiresAt,
    });

    const response = { ok: true };
    if (process.env.NODE_ENV !== "production") {
      response.devToken = token;
    }

    return res.json(response);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/confirm", async (req, res) => {
  try {
    const { email, token, newPassword } = req.body || {};
    if (!email || !token || !newPassword) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const user = await User.findOne({ email: String(email).toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "Invalid token" });
    }

    const tokenHash = hashToken(String(token));
    const record = await PasswordReset.findOne({
      userId: user._id,
      tokenHash,
      expiresAt: { $gt: new Date() },
    });
    if (!record) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    user.passwordHash = await bcrypt.hash(String(newPassword), 10);
    await user.save();
    await PasswordReset.deleteMany({ userId: user._id });

    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
