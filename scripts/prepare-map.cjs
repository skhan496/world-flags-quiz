// Use NODE_PATH pointing to the build-only modules documented in README.
const fs = require("node:fs");
const topo = require("topojson-client");
const { presimplify, simplify } = require("topojson-simplify");
const d3 = require("d3");
const source = require("world-atlas/countries-10m.json");
const records = require("world-countries");
const quiz = require("../data/countries.json");
const byNumber = new Map();
for (const { id } of quiz) {
  const row = records.find((r) => r.cca2.toLowerCase() === id);
  if (id !== "xk") byNumber.set(row.ccn3, id);
}
const extra = {
  Kosovo: "xk",
  Somaliland: "so",
  "N. Cyprus": "cy",
  Baikonur: "kz",
};
delete source.objects.land;
const shapes = source.objects.countries.geometries;
for (const g of shapes) {
  g.id = byNumber.get(g.id) || extra[g.properties.name] || null;
  delete g.properties;
}
const weighted = presimplify(source);
for (const arc of weighted.arcs) {
  if (arc.length < 80) for (const p of arc) p[2] = Infinity;
}
const world = topo.quantize(simplify(weighted, 0.0006), 1e6);
// Reverse quantized rings whose winding would fill the rest of the globe.
for (const shape of world.objects.countries.geometries) {
  const parts = shape.type === "Polygon" ? [shape.arcs] : shape.arcs;
  for (const part of parts) {
    const poly = topo.feature(world, { type: "Polygon", arcs: part });
    if (d3.geoArea(poly) > 2 * Math.PI)
      part[0] = part[0].reverse().map((i) => ~i);
  }
}
const points = {};
for (const { id } of quiz) {
  const row = records.find((r) => r.cca2.toLowerCase() === id);
  const shape = topo.feature(
    world,
    shapes.find((g) => g.id === id),
  );
  const polygons =
    shape.geometry.type === "Polygon"
      ? [shape.geometry]
      : shape.geometry.coordinates.map((coordinates) => ({
          type: "Polygon",
          coordinates,
        }));
  const largest = polygons.sort((a, b) => d3.geoArea(b) - d3.geoArea(a))[0];
  const [[west, south], [east, north]] = d3.geoBounds(largest);
  const options = [
    row.latlng.slice().reverse(),
    d3.geoCentroid(largest),
    row.capitalInfo?.latlng?.slice().reverse(),
  ].filter(Boolean);
  let point = options.find((p) => d3.geoContains(shape, p));
  for (let i = 1; !point && i < 20; i++)
    for (let j = 1; j < 20; j++) {
      const p = [
        west + ((east - west) * i) / 20,
        south + ((north - south) * j) / 20,
      ];
      if (d3.geoContains(largest, p)) {
        point = p;
        break;
      }
    }
  if (id === "il") point = [34.85, 31.4];
  if (id === "va") point = [12.4534, 41.9029];
  if (!point) throw Error(id);
  points[id] = point;
}
fs.writeFileSync("data/world.topo.json", JSON.stringify(world));
fs.writeFileSync("data/anchors.json", JSON.stringify(points, null, 2) + "\n");
