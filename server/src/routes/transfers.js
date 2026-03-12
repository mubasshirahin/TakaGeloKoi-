const express = require("express");
const Transaction = require("../models/Transaction");
const Account = require("../models/Account");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

router.post("/", async (req, res) => {
  try {
    const { fromAccount, toAccount, amount, date, note } = req.body || {};
    if (!fromAccount || !toAccount || !date) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    if (fromAccount === toAccount) {
      return res.status(400).json({ message: "Accounts must be different" });
    }
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    const accounts = await Account.find({
      userId: req.user.id,
      name: { $in: [fromAccount, toAccount] },
    })
      .select("name")
      .lean();

    if (accounts.length !== 2) {
      return res.status(400).json({ message: "Account not found" });
    }

    const payloadBase = {
      userId: req.user.id,
      amount: amt,
      category: "Transfer",
      date,
      note: note || "",
    };

    const outgoing = await Transaction.create({
      ...payloadBase,
      type: "expense",
      account: fromAccount,
    });

    const incoming = await Transaction.create({
      ...payloadBase,
      type: "income",
      account: toAccount,
    });

    return res.status(201).json({ outgoing, incoming });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
