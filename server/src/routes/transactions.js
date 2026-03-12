const express = require("express");
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

router.get("/", async (req, res) => {
  try {
    const items = await Transaction.find({ userId: req.user.id })
      .sort({ date: -1 })
      .lean();
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { type, amount, category, account, date, note } = req.body || {};
    if (!type || !amount || !category || !account || !date) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const created = await Transaction.create({
      userId: req.user.id,
      type,
      amount,
      category,
      account,
      date,
      note: note || "",
    });

    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Transaction.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      req.body,
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Not found" });
    }
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const removed = await Transaction.findOneAndDelete({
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

router.get("/summary/month", async (req, res) => {
  try {
    const { month } = req.query;
    if (!month) {
      return res.status(400).json({ message: "month is required (YYYY-MM)" });
    }

    const start = new Date(`${month}-01T00:00:00.000Z`);
    const end = new Date(start);
    end.setUTCMonth(end.getUTCMonth() + 1);

    const rows = await Transaction.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.user.id),
          date: { $gte: start, $lt: end },
        },
      },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]);

    const result = { income: 0, expense: 0 };
    for (const row of rows) {
      result[row._id] = row.total;
    }

    return res.json({ month, ...result, net: result.income - result.expense });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
