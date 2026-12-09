// Seeds one demo user with six months of sample Taka transactions.
// Safe to run more than once: it only resets the demo user's own data.
//
//   npm run seed
//
require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const { connectDB } = require("../src/config/db");
const User = require("../src/models/User");
const Account = require("../src/models/Account");
const Category = require("../src/models/Category");
const Transaction = require("../src/models/Transaction");
const Budget = require("../src/models/Budget");
const RecurringItem = require("../src/models/RecurringItem");

const DEMO_EMAIL = "demo@takagelokoi.local";
const DEMO_PASSWORD = "demo1234";

const ACCOUNTS = ["Cash", "bKash", "Bank"];
const CATEGORIES = {
  income: ["Salary", "Tuition", "Freelance"],
  expense: ["Food", "Transport", "House Rent", "Mobile Recharge", "Utilities", "Shopping"],
};

const dayOf = (monthsAgo, day) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsAgo);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return d;
};

const buildTransactions = (userId) => {
  const rows = [];
  const add = (type, amount, category, account, date, note = "") =>
    rows.push({ userId, type, amount, category, account, date, note });

  for (let m = 5; m >= 0; m -= 1) {
    add("income", 45000, "Salary", "Bank", dayOf(m, 1), "Monthly salary");
    add("income", 8000, "Tuition", "bKash", dayOf(m, 5), "Evening tuition");
    if (m % 2 === 0) add("income", 6500, "Freelance", "bKash", dayOf(m, 18));

    add("expense", 15000, "House Rent", "Bank", dayOf(m, 2), "Flat rent");
    add("expense", 2200, "Utilities", "bKash", dayOf(m, 8), "Electricity and gas");
    add("expense", 500, "Mobile Recharge", "bKash", dayOf(m, 10));
    add("expense", 1800 + m * 150, "Transport", "Cash", dayOf(m, 12), "Rickshaw and bus");
    add("expense", 6500 + m * 300, "Food", "Cash", dayOf(m, 15), "Groceries");
    add("expense", 2400, "Food", "bKash", dayOf(m, 22), "Eating out");
    if (m % 3 === 1) add("expense", 4800, "Shopping", "Bank", dayOf(m, 25), "Eid shopping");

    // Move cash out of the bank each month, recorded like the app's Transfer page does.
    const tDate = dayOf(m, 3);
    add("expense", 10000, "Transfer", "Bank", tDate, "ATM withdrawal");
    add("income", 10000, "Transfer", "Cash", tDate, "ATM withdrawal");
  }
  return rows;
};

const run = async () => {
  await connectDB();

  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    user = await User.create({
      email: DEMO_EMAIL,
      passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10),
      name: "Demo User",
      phone: "01700000000",
      currency: "BDT",
    });
  }
  const userId = user._id;

  await Promise.all([
    Account.deleteMany({ userId }),
    Category.deleteMany({ userId }),
    Transaction.deleteMany({ userId }),
    Budget.deleteMany({ userId }),
    RecurringItem.deleteMany({ userId }),
  ]);

  await Account.insertMany(ACCOUNTS.map((name) => ({ userId, name })));
  await Category.insertMany(
    Object.entries(CATEGORIES).flatMap(([type, names]) =>
      names.map((name) => ({ userId, type, name }))
    )
  );
  await Transaction.insertMany(buildTransactions(userId));

  const now = new Date();
  await Budget.insertMany([
    { userId, type: "monthly", year: now.getFullYear(), month: now.getMonth(), amount: 35000 },
    { userId, type: "daily", year: now.getFullYear(), month: now.getMonth(), amount: 1000 },
  ]);

  await RecurringItem.insertMany([
    {
      userId, type: "expense", amount: 15000, category: "House Rent", account: "Bank",
      frequency: "monthly", startDate: dayOf(0, 2), note: "Flat rent",
    },
    {
      userId, type: "income", amount: 45000, category: "Salary", account: "Bank",
      frequency: "monthly", startDate: dayOf(0, 1), note: "Monthly salary",
    },
    {
      userId, type: "expense", amount: 500, category: "Mobile Recharge", account: "bKash",
      frequency: "weekly", startDate: dayOf(0, 8),
    },
  ]);

  console.log(`Seeded demo data. Log in as ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
};

run()
  .catch((err) => {
    console.error("Seed failed", err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
