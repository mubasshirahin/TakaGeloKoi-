const express = require("express");
const Budget = require("../models/Budget");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

router.get("/", async (req, res) => {
  try {
    const { type, year } = req.query || {};
    if (!type || !["daily", "monthly"].includes(type)) {
      return res.status(400).json({ message: "Invalid budget type" });
    }
    const parsedYear = Number(year);
    if (!Number.isFinite(parsedYear)) {
      return res.status(400).json({ message: "Invalid year" });
    }

    const budgets = await Budget.find({
      userId: req.user.id,
      type,
      year: parsedYear,
    })
      .sort({ month: 1 })
      .lean();

    return res.json(budgets);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { type, year, month, amount } = req.body || {};
    if (!type || !["daily", "monthly"].includes(type)) {
      return res.status(400).json({ message: "Invalid budget type" });
    }

    const parsedYear = Number(year);
    const parsedMonth = Number(month);
    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedYear)) {
      return res.status(400).json({ message: "Invalid year" });
    }
    if (!Number.isFinite(parsedMonth) || parsedMonth < 0 || parsedMonth > 11) {
      return res.status(400).json({ message: "Invalid month" });
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    const saved = await Budget.findOneAndUpdate(
      { userId: req.user.id, type, year: parsedYear, month: parsedMonth },
      { $set: { amount: parsedAmount } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    return res.status(201).json(saved);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const removed = await Budget.findOneAndDelete({
      _id: req.params.id,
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
