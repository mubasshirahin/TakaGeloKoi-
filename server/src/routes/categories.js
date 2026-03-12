const express = require("express");
const Category = require("../models/Category");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

router.get("/", async (req, res) => {
  try {
    const { type } = req.query;
    const filter = { userId: req.user.id };

    if (type === "income" || type === "expense") {
      filter.type = type;
    }
    const items = await Category.find(filter).sort({ name: 1 }).lean();
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { type, name } = req.body || {};
    if (!type || !name || !name.trim()) {
      return res.status(400).json({ message: "Type and name are required" });
    }
    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({ message: "Invalid type" });
    }

    const trimmed = name.trim();
    const existing = await Category.findOne({
      userId: req.user.id,
      type,
      name: trimmed,
    }).lean();
    if (existing) {
      return res.status(409).json({ message: "Category already exists" });
    }

    const created = await Category.create({
      userId: req.user.id,
      type,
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
    const removed = await Category.findOneAndDelete({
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
