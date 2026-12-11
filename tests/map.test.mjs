import test from "node:test";
import assert from "node:assert/strict";
import countries from "../data/countries.json" with { type: "json" };
import { mapMatcher } from "../js/map/game.js";
const match = mapMatcher(countries);
test("every complete country name and alias maps to its unique ID", () => {
  for (const { name, id, aliases } of countries) {
    for (const text of [name, ...aliases])
      assert.deepEqual(match(text, true), { id, pending: false });
  }
  assert.equal(match("unknown").id, undefined);
});
test("no ambiguous prefix auto-scores while typing longer answers", () => {
  for (const [prefix, long, id] of [
    ["Niger", "Nigeria", "ng"],
    ["Dominica", "Dominican Republic", "do"],
    ["UK", "Ukraine", "ua"],
    ["Guinea", "Guinea Bissau", "gw"],
    ["Congo", "Congo Kinshasa", "cd"],
    ["US", "USA", "us"],
  ]) {
    assert(match(prefix).pending, prefix);
    assert.deepEqual(match(long), { id, pending: false });
  }
});
