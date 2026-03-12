const express = require("express");
const LoginAudit = require("../models/LoginAudit");
const User = require("../models/User");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

const requireAdmin = async (req, res, next) => {
  try {
    const adminEmail = (process.env.ADMIN_EMAIL || "").toLowerCase();
    if (!adminEmail) {
      return res.status(403).json({ message: "Admin access not configured" });
    }
    const user = await User.findById(req.user.id).select("email").lean();
    if (!user || String(user.email).toLowerCase() !== adminEmail) {
      return res.status(403).json({ message: "Forbidden" });
    }
    return next();
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
};

router.get("/logins", requireAdmin, async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 100, 500);
    const items = await LoginAudit.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
