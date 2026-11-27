const test = require("node:test");
const assert = require("node:assert");
const { cleanProfile, cleanMessages, parseJson } = require("../src/validate");

test("cleanProfile clamps and defaults", () => {
  const p = cleanProfile({ aqi: 9999, km: -4, mode: "rocket", city: "  Pune\n", kids: 1 });
  assert.equal(p.aqi, 500); assert.equal(p.km, 0); assert.equal(p.mode, "car");
  assert.equal(p.city, "Pune"); assert.equal(p.kids, true);
});
test("cleanMessages maps roles and caps history", () => {
  const m = cleanMessages(Array.from({ length: 12 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: "hi " + i })));
  assert.equal(m.length, 8); assert.ok(["user", "model"].includes(m[0].role));
});
test("parseJson strips code fences", () => {
  assert.deepEqual(parseJson("```json\n{\"a\":1}\n```"), { a: 1 });
});
