const { test } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const { auth } = require("../src/middleware/auth");

process.env.JWT_SECRET = "test-secret";

const run = (authorization) => {
  const req = { headers: authorization ? { authorization } : {} };
  const result = { status: null, body: null, nextCalled: false };
  const res = {
    status(code) {
      result.status = code;
      return this;
    },
    json(body) {
      result.body = body;
      return this;
    },
  };
  auth(req, res, () => {
    result.nextCalled = true;
  });
  return { req, result };
};

test("rejects a request without a bearer token", () => {
  const { result } = run();
  assert.equal(result.status, 401);
  assert.equal(result.body.message, "Missing token");
  assert.equal(result.nextCalled, false);
});

test("rejects a token signed with the wrong secret", () => {
  const token = jwt.sign({ sub: "abc" }, "other-secret");
  const { result } = run(`Bearer ${token}`);
  assert.equal(result.status, 401);
  assert.equal(result.body.message, "Invalid token");
});

test("accepts a valid token and sets req.user.id", () => {
  const token = jwt.sign({ sub: "user-123" }, "test-secret", { expiresIn: "7d" });
  const { req, result } = run(`Bearer ${token}`);
  assert.equal(result.nextCalled, true);
  assert.equal(req.user.id, "user-123");
});
