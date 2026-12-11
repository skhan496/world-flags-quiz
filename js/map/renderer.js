// Bounds run west to east. Pacific longitudes continue past 180 degrees.
export const regions = [
  ["Europe", -24, 34, 43, 72],
  ["Central America and the Caribbean", -94, 6, -58, 28],
  ["Africa", -27, -36, 65, 38],
  ["Oceania and the Pacific Islands", 110, -49, 209, 24],
  ["Southeast Asia", 91, -12, 143, 25],
  ["Middle East", 25, 11, 65, 44],
];
function within([x, y], [l, b, r, t]) {
  return (
    y >= b && y <= t && ((x >= l && x <= r) || (x + 360 >= l && x + 360 <= r))
  );
}
const offsets = [[0, 0]];
for (let r = 16; r <= 180; r += 14) {
  const count = Math.ceil((2 * Math.PI * r) / 16);
  for (let j = 0; j < count; j++)
    offsets.push([
      Math.cos((j * 2 * Math.PI) / count) * r,
      Math.sin((j * 2 * Math.PI) / count) * r,
    ]);
}
const measure = document.createElement("canvas").getContext("2d");
measure.font = "700 12px system-ui";
const compact = matchMedia("(max-width:900px)");
function projection(bounds, w, h) {
  if (!bounds) {
    const p = d3.geoEqualEarth().scale(1).translate([0, 0]);
    const scale = Math.min(
      (w - 12) / (2 * p([180, 0])[0]),
      (h - 22) / (p([0, -58])[1] - p([0, 84])[1]),
    );
    return p.scale(scale).translate([w / 2, h / 2 + scale * 0.085]);
  }
  const [west, south, east, north] = bounds;
  const p = d3
    .geoMercator()
    .rotate([-(west + east) / 2, 0])
    .scale(1)
    .translate([0, 0]);
  const top = p([west, north])[1],
    bottom = p([east, south])[1];
  const scale = Math.min(
    (w - 30) / (((east - west) * Math.PI) / 180),
    (h - 30) / (bottom - top),
  );
  return p.scale(scale).translate([w / 2, (h - scale * (top + bottom)) / 2]);
}

export function createView(
  root,
  title,
  bounds,
  features,
  countries,
  anchors,
  game,
) {
  const header = document.createElement("div");
  header.className = "caption";
  header.innerHTML = "<span></span>";
  header.firstChild.textContent = title;
  if (!bounds) {
    const tip = document.createElement("small");
    tip.textContent = "Drag to pan · Zoom for detail";
    header.append(tip);
  }
  const surface = document.createElement("div");
  surface.className = "surface";
  const tools = document.createElement("div");
  tools.className = "tools";
  root.append(header, surface, tools);
  const svg = d3.select(surface).append("svg").attr("aria-label", title);
  const land = svg.append("g"),
    labels = svg.append("g").attr("pointer-events", "none");
  const paths = land
    .selectAll("path")
    .data(features)
    .join("path")
    .attr("data-id", (d) => d.id);
  const tiny = new Set(
    features.filter((f) => f.id && d3.geoArea(f) < 0.0001).map((f) => f.id),
  );
  let w,
    h,
    points = [],
    frame;
  const zoom = d3
    .zoom()
    .filter((e) => {
      // Let the regional panel scroll until a map is enlarged.
      if (bounds && !root.classList.contains("large") && e.type === "wheel")
        return false;
      return (!e.ctrlKey || e.type === "wheel") && !e.button;
    })
    .scaleExtent([1, 64])
    .on("zoom", (event) => {
      land.attr("transform", event.transform);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    });
  svg.call(zoom);
  for (const [caption, label, factor] of [
    ["−", "Zoom out", 0.5],
    ["+", "Zoom in", 2],
    ["⌂", "Reset map view", 0],
  ]) {
    const button = document.createElement("button");
    button.textContent = caption;
    button.setAttribute("aria-label", label);
    button.onclick = () =>
      factor
        ? svg.call(zoom.scaleBy, factor)
        : svg.call(zoom.transform, d3.zoomIdentity);
    tools.append(button);
  }
  function state(id) {
    return !id
      ? "context"
      : game.correct.has(id)
        ? "correct"
        : game.ended
          ? "missed"
          : "";
  }
  function place() {
    if (!w || !h) return;
    const transform = d3.zoomTransform(svg.node());
    const taken = [[w - 121, h - 46, w, h]];
    const entries = [];
    // Place solved labels first. Displace crowded labels along a leader line.
    const visible = points.map(({ id, name, xy, priority }) => ({
      id,
      name,
      priority,
      xy: transform.apply(xy),
      status: state(id),
    }));
    visible.sort((a, b) => Number(!!b.status) - Number(!!a.status));
    for (const {
      id,
      name,
      xy: [x, y],
      status,
      priority,
    } of visible) {
      if (x < 0 || x > w || y < 0 || y > h) continue;
      const text = status ? name : "?";
      const half = measure.measureText(text).width / 2 + 4;
      let pos;
      for (const [dx, dy] of offsets) {
        if (
          Math.hypot(dx, dy) >
          (status
            ? bounds
              ? 110
              : w < 600
                ? 36
                : 85
            : bounds
              ? 110
              : priority
                ? 70
                : w < 600
                  ? 18
                  : 32)
        )
          break;
        // Tiny islands and microstates need a visible pinpoint even with a label.
        if (!dx && !dy && tiny.has(id)) continue;
        const px = x + dx,
          py = y + dy;
        if (px < half || px > w - half || py < 9 || py > h - 9) continue;
        if (
          taken.some(
            ([l, t, r, b]) =>
              px + half > l && px - half < r && py + 8 > t && py - 8 < b,
          )
        )
          continue;
        taken.push([px - half, py - 8, px + half, py + 8]);
        pos = [px, py];
        break;
      }
      entries.push({ id, status, x, y, pos, text });
    }
    const groups = labels
      .selectAll("g")
      .data(entries, (d) => d.id)
      .join((enter) => {
        const g = enter.append("g");
        g.append("line");
        g.append("circle").attr("r", 3);
        g.append("text");
        return g;
      })
      .attr("data-id", (d) => d.id)
      .attr("class", (d) => d.status);
    groups
      .select("line")
      .attr("display", (d) => (d.pos && d.x !== d.pos[0] ? null : "none"))
      .attr("x1", (d) => d.x)
      .attr("y1", (d) => d.y)
      .attr("x2", (d) => d.pos?.[0])
      .attr("y2", (d) => d.pos?.[1]);
    groups
      .select("circle")
      .attr("display", (d) => (d.pos && d.x === d.pos[0] ? "none" : null))
      .attr("cx", (d) => d.x)
      .attr("cy", (d) => d.y);
    groups
      .select("text")
      .attr("x", (d) => d.pos?.[0])
      .attr("y", (d) => d.pos?.[1])
      .text((d) => (d.pos ? d.text : ""));
  }
  function draw() {
    w = surface.clientWidth;
    h = surface.clientHeight;
    if (!w || !h) return;
    const p = projection(bounds, w, h);
    const path = d3.geoPath(p.precision(0.4)).digits(2);
    paths.attr("d", path);
    points = countries
      .filter((c) => !bounds || within(anchors[c.id], bounds))
      .map(({ id, name }) => ({
        id,
        name,
        xy: p(anchors[id]),
        // Reserve room for countries with no regional fallback.
        priority:
          !bounds && !regions.some(([, ...box]) => within(anchors[id], box)),
      }))
      .sort((a, b) => Number(b.priority) - Number(a.priority));
    zoom.translateExtent([
      [0, 0],
      [w, h],
    ]);
    svg.call(zoom.transform, d3.zoomIdentity);
  }
  new ResizeObserver(draw).observe(surface);
  // Bring a revealed answer into focus even when its label was crowded out.
  if (!bounds)
    root.addEventListener("locate", (event) => {
      const point = points.find((c) => c.id === event.detail);
      if (!point) return;
      svg.call(
        zoom.transform,
        d3.zoomIdentity
          .translate(w / 2, h / 2)
          .scale(8)
          .translate(-point.xy[0], -point.xy[1]),
      );
    });
  if (bounds) {
    const button = document.createElement("button");
    header.append(button);
    header.firstChild.onclick = () => button.click();
    function collapse() {
      root.classList.toggle("folded", compact.matches);
      button.textContent = compact.matches ? "Open ▾" : "Enlarge";
      button.setAttribute("aria-expanded", "false");
    }
    collapse();
    compact.addEventListener("change", () => {
      if (!root.classList.contains("large")) collapse();
    });
    button.onclick = () => {
      const large = root.classList.toggle("large");
      root.closest(".atlas").classList.toggle("expanded", large);
      if (large) {
        root.classList.remove("folded");
        button.textContent = "Close ×";
        button.setAttribute("aria-expanded", "true");
      } else collapse();
      document.querySelector(".controls").scrollIntoView({ block: "start" });
    };
  }
  return () => {
    paths.attr("class", (d) => state(d.id));
    place();
  };
}
