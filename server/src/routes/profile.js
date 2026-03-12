const express = require("express");
const User = require("../models/User");
const Account = require("../models/Account");
const Category = require("../models/Category");
const Transaction = require("../models/Transaction");
const LoginAudit = require("../models/LoginAudit");
const PasswordReset = require("../models/PasswordReset");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

router.get("/", async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "email name phone photoUrl currency"
    );
    if (!user) {
      return res.status(404).json({ message: "Not found" });
    }
    return res.json(user);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.put("/", async (req, res) => {
  try {
    const { name, phone, photoUrl, currency } = req.body || {};
    const update = {};
    if (typeof name === "string") update.name = name.trim();
    if (typeof phone === "string") update.phone = phone.trim();
    if (typeof photoUrl === "string") update.photoUrl = photoUrl.trim();
    if (typeof currency === "string") update.currency = currency.trim();

    const user = await User.findByIdAndUpdate(req.user.id, update, {
      new: true,
      select: "email name phone photoUrl currency",
    });
    if (!user) {
      return res.status(404).json({ message: "Not found" });
    }
    return res.json(user);
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.delete("/", async (req, res) => {
  try {
    const userId = req.user.id;
    await Promise.all([
      Account.deleteMany({ userId }),
      Category.deleteMany({ userId }),
      Transaction.deleteMany({ userId }),
      LoginAudit.deleteMany({ userId }),
      PasswordReset.deleteMany({ userId }),
    ]);
    await User.deleteOne({ _id: userId });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
