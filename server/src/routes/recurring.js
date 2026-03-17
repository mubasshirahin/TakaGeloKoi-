const express = require("express");
const RecurringItem = require("../models/RecurringItem");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

router.get("/", async (req, res) => {
  try {
    const items = await RecurringItem.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .lean();
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const {
      type,
      amount,
      category,
      account,
      frequency,
      intervalMonths,
      startDate,
      note,
    } = req.body || {};

    if (!type || !["income", "expense"].includes(type)) {
      return res.status(400).json({ message: "Invalid type" });
    }
    if (!frequency || !["daily", "weekly", "monthly", "custom", "yearly"].includes(frequency)) {
      return res.status(400).json({ message: "Invalid frequency" });
    }

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }
    if (!category || !String(category).trim()) {
      return res.status(400).json({ message: "Category is required" });
    }
    if (!account || !String(account).trim()) {
      return res.status(400).json({ message: "Account is required" });
    }
    if (!startDate) {
      return res.status(400).json({ message: "Start date is required" });
    }

    let interval = null;
    if (frequency === "custom") {
      interval = Number(intervalMonths || 1);
      if (!Number.isFinite(interval) || interval < 1) {
        return res.status(400).json({ message: "Custom interval is required" });
      }
    }

    const created = await RecurringItem.create({
      userId: req.user.id,
      type,
      amount: parsedAmount,
      category: String(category).trim(),
      account: String(account).trim(),
      frequency,
      intervalMonths: interval,
      startDate: new Date(startDate),
      note: String(note || "").trim(),
    });

    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const removed = await RecurringItem.findOneAndDelete({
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
