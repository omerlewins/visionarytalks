import { test } from "node:test";
import assert from "node:assert/strict";
import {
  groupForAge,
  parseMoney,
  percentileOf,
  short,
} from "../src/lib/net-worth-by-age";
import data from "../src/data/net-worth-by-age-2025.json";

test("net worth by age data keeps the Fed's published 2025 medians and a full percentile grid", () => {
  assert.equal(data.released, "2026-10-09");
  assert.equal(data.published["<35"].median2025, 33000);
  assert.equal(data.published["75+"].median2025, 504900);
  assert.equal(data.published.all.median2025, 215900);
  for (const [key, g] of Object.entries(data.groups)) {
    for (const grid of [g.all, g.owner, g.renter]) {
      assert.equal(grid.length, 99, key);
      // Percentiles never decrease.
      grid.forEach((v, i) => i && assert.ok(v >= grid[i - 1], `${key} p${i + 1}`));
    }
    // Computed medians stay within 2.5% of the Fed's published medians.
    const pub = data.published[key as keyof typeof data.published].median2025;
    assert.ok(Math.abs(g.all[49] - pub) / pub < 0.025, key);
  }
});

test("the calculator ranks a household against its age group's distribution", () => {
  const g = data.groups["35-44"].all;
  assert.equal(groupForAge(18), "<35");
  assert.equal(groupForAge(34), "<35");
  assert.equal(groupForAge(35), "35-44");
  assert.equal(groupForAge(74), "65-74");
  assert.equal(groupForAge(92), "75+");
  assert.equal(Math.round(percentileOf(g, g[49])), 50);
  assert.equal(percentileOf(g, g[0] - 1), 0.5);
  assert.equal(percentileOf(g, g[98] + 1), 99.5);
  const p = percentileOf(g, (g[59] + g[60]) / 2);
  assert.ok(p > 60 && p < 61);
  // A flat run of equal cutoffs ranks a value at the first of them.
  assert.equal(percentileOf([-5, 0, 0, 0, 10], 0), 2);
});

test("money input accepts the formats people type", () => {
  assert.equal(parseMoney("150,000"), 150000);
  assert.equal(parseMoney("$250k"), 250000);
  assert.equal(parseMoney("1.2M"), 1200000);
  assert.equal(parseMoney("-12,000"), -12000);
  assert.equal(parseMoney(""), null);
  assert.equal(parseMoney("abc"), null);
  assert.equal(short(1591500), "$1.59M");
  assert.equal(short(16453200), "$16.5M");
  assert.equal(short(32700), "$33K");
  assert.equal(short(-11300), "-$11K");
});
