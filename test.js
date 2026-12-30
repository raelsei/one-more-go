const test = require("node:test");
const assert = require("node:assert");
const { readFileSync } = require("node:fs");
const { GRADES, SOURCES, MECHANICS, chestOdds } = require("./mechanics.js");

test("20 complete mechanics, and every non-craft grade cites a study", () => {
  assert.deepEqual(MECHANICS.map((m) => m.id), Array.from({ length: 20 }, (_, i) => i + 1));
  for (const m of MECHANICS) {
    assert.ok(GRADES[m.grade] && m.idea && m.finding && m.keep, m.name);
    assert.equal(Boolean(m.sources), m.grade !== "craft", m.name);
    for (const s of m.sources ?? []) assert.ok(SOURCES[s], s);
  }
});

test("README table matches the data", () => {
  const readme = readFileSync(`${__dirname}/README.md`, "utf8");
  for (const m of MECHANICS) assert.ok(readme.includes(`| ${m.id} | ${m.name} | ${GRADES[m.grade].label} |`), m.name);
});

test("chest odds match a chest-by-chest sum", () => {
  for (const [p, pity] of [[0.05, 30], [0.006, 90], [0.5, 1], [1, 10]]) {
    let average = 0, alive = 1;
    for (let n = 1; n <= pity; n++) {
      const drop = n === pity ? 1 : p;
      average += n * alive * drop;
      alive *= 1 - drop;
    }
    assert.ok(Math.abs(chestOdds(p, pity).averageChests - average) < 1e-9);
  }
});
