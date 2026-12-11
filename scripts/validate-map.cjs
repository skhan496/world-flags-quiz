const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const libs = {};
for (const name of ["d3", "topojson-client"])
  vm.runInNewContext(
    fs.readFileSync("assets/vendor/" + name + ".min.js", "utf8"),
    libs,
  );
const { d3, topojson } = libs;
const world = require("../data/world.topo.json");
const countries = require("../data/countries.json");
const anchors = require("../data/anchors.json");
const ids = new Set(countries.map((c) => c.id));
const features = topojson.feature(world, world.objects.countries).features;
assert.equal(ids.size, 197);
assert.deepEqual(new Set(Object.keys(anchors)), ids);
assert.deepEqual(new Set(features.map((f) => f.id).filter(Boolean)), ids);
for (const f of features)
  assert(d3.geoArea(f) < 1, "Invalid winding for " + f.id);
for (const id of ids) {
  const point = anchors[id];
  assert(
    point.length === 2 &&
      point.every(Number.isFinite) &&
      Math.abs(point[0]) <= 180 &&
      Math.abs(point[1]) <= 90,
    id,
  );
  if (id === "va") {
    assert(d3.geoDistance(point, [12.4534, 41.9029]) < 0.0001);
  } else
    assert(
      features.some((f) => f.id === id && d3.geoContains(f, point)),
      id,
    );
}
console.log(
  "Validated 197 IDs, 196 polygon anchors and Vatican City marker, and all feature windings",
);
