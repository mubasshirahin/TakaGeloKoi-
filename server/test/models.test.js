const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

const User = require("../src/models/User");
const Transaction = require("../src/models/Transaction");
const Budget = require("../src/models/Budget");
const Category = require("../src/models/Category");
const RecurringItem = require("../src/models/RecurringItem");

const userId = new mongoose.Types.ObjectId();

test("User defaults currency to BDT and lowercases email", () => {
  const user = new User({ email: "Rahim@Example.COM", passwordHash: "x" });
  assert.equal(user.validateSync(), undefined);
  assert.equal(user.currency, "BDT");
  assert.equal(user.email, "rahim@example.com");
});

test("Transaction requires type, amount, category, account and date", () => {
  const err = new Transaction({ userId }).validateSync();
  for (const field of ["type", "amount", "category", "account", "date"]) {
    assert.ok(err.errors[field], `${field} should be required`);
  }
});

test("Transaction rejects an unknown type and a negative amount", () => {
  const err = new Transaction({
    userId,
    type: "loan",
    amount: -5,
    category: "Food",
    account: "Cash",
    date: new Date(),
  }).validateSync();
  assert.ok(err.errors.type);
  assert.ok(err.errors.amount);
});

test("Budget month must be between 0 and 11", () => {
  const base = { userId, type: "monthly", year: 2026, amount: 5000 };
  assert.equal(new Budget({ ...base, month: 11 }).validateSync(), undefined);
  assert.ok(new Budget({ ...base, month: 12 }).validateSync().errors.month);
});

test("Category type is limited to income or expense", () => {
  const err = new Category({ userId, type: "transfer", name: "X" }).validateSync();
  assert.ok(err.errors.type);
});

test("RecurringItem accepts the five supported frequencies", () => {
  for (const frequency of ["daily", "weekly", "monthly", "custom", "yearly"]) {
    const item = new RecurringItem({
      userId,
      type: "expense",
      amount: 100,
      category: "Rent",
      account: "Cash",
      frequency,
      startDate: new Date(),
    });
    assert.equal(item.validateSync(), undefined, frequency);
  }
});
