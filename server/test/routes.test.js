const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const routesDir = path.join(__dirname, "..", "src", "routes");

for (const file of fs.readdirSync(routesDir).filter((f) => f.endsWith(".js"))) {
  test(`route module ${file} loads as an Express router`, () => {
    const router = require(path.join(routesDir, file));
    assert.equal(typeof router, "function");
    assert.ok(Array.isArray(router.stack) && router.stack.length > 0);
  });
}
