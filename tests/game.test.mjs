import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { matcher, newGame, score } from "../js/game.js";
const countries = JSON.parse(readFileSync("data/countries.json"));
const ids = countries.map((x) => x.id);
const match = matcher(countries);
test("197 distinct identifiers, names and local SVG files", () => {
  assert.equal(ids.length, 197);
  assert.equal(new Set(ids).size, 197);
  assert.equal(new Set(countries.map((x) => x.name)).size, 197);
  for (const id of ["tw", "xk", "ps", "va"]) assert(ids.includes(id));
  assert.deepEqual(
    readdirSync("assets/flags").sort(),
    ids.map((id) => id + ".svg").sort(),
  );
  const flags = ids.map((id) =>
    readFileSync("assets/flags/" + id + ".svg", "utf8"),
  );
  for (const flag of flags) assert.match(flag, /<svg\b/);
  assert.equal(new Set(flags).size, 197);
});
test("six continents", () => {
  const counts = {};
  for (const { continent } of countries)
    counts[continent] = (counts[continent] || 0) + 1;
  assert.deepEqual(counts, {
    Africa: 54,
    Asia: 49,
    Europe: 45,
    "North America": 23,
    "South America": 12,
    Oceania: 14,
  });
});
test("aliases and prefixes", () => {
  for (const c of countries)
    for (const alias of c.aliases) assert.equal(match(alias).id, c.id);
  for (const a of ["Niger", "Dominica", "Guinea", "UK", "US"])
    assert(match(a).wait);
  assert.equal(match("  Cote d'Ivoire ").id, "ci");
  assert.equal(match("U.S.A.").id, "us");
  assert.equal(match("Ukraine").id, "ua");
  assert.equal(match("Nigeria").id, "ng");
});
test("full game, stable positions, invalid and repeat guesses", () => {
  const game = newGame(ids),
    order = [...game.order];
  assert.deepEqual(new Set(order), new Set(ids));
  assert(!score(game, match("invalid").id));
  for (const c of countries) {
    assert(score(game, match(c.name).id));
    assert(!score(game, c.id));
  }
  assert.deepEqual(game.order, order);
  assert(game.ended);
  assert.equal(game.correct.size, 197);
});
