const express = require("express");
const Account = require("../models/Account");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

router.get("/", async (req, res) => {
  try {
    const count = await Account.countDocuments({ userId: req.user.id });
    if (count === 0) {
      await Account.create({ userId: req.user.id, name: "Cash" });
    }

    const accounts = await Account.find({ userId: req.user.id })
      .sort({ name: 1 })
      .lean();
    return res.json(accounts);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name } = req.body || {};
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Account name is required" });
    }

    const trimmed = name.trim();
    const existing = await Account.findOne({
      userId: req.user.id,
      name: trimmed,
    }).lean();
    if (existing) {
      return res.status(409).json({ message: "Account already exists" });
    }

    const created = await Account.create({
      userId: req.user.id,
      name: trimmed,
    });

    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const removed = await Account.findOneAndDelete({
      _id: id,
      userId: req.user.id,
    });
    if (!removed) {
      return res.status(404).json({ message: "Not found" });
    }
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
