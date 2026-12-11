import { load, save } from "../storage.js";
import { mapMatcher } from "./game.js";
import { createView, regions } from "./renderer.js";
const $ = (s) => document.querySelector(s);
const [countries, world, anchors] = await Promise.all(
  ["countries", "world.topo", "anchors"].map((file) =>
    fetch("data/" + file + ".json").then((r) => r.json()),
  ),
);
const features = topojson.feature(world, world.objects.countries).features;
const key = "flag-atlas-map-v1";
const ids = countries.map((c) => c.id);
const fresh = () => ({
  order: ids,
  correct: new Set(),
  elapsed: 0,
  ended: false,
});
const game = load(ids, key) ?? fresh();
const match = mapMatcher(countries);
const input = $("#guess");
const views = [
  createView($("#world"), "World", null, features, countries, anchors, game),
];
for (const [title, ...bounds] of regions) {
  const root = document.createElement("section");
  root.className = "card";
  $("#insets").append(root);
  views.push(
    createView(root, title, bounds, features, countries, anchors, game),
  );
}
const groups = [
  "Africa",
  "Asia",
  "Europe",
  "North America",
  "South America",
  "Oceania",
].map((name) => {
  const members = countries.filter((c) => c.continent === name);
  const card = document.createElement("div");
  card.innerHTML = `<div class="line">${name}<span></span></div><div class="line"><progress aria-label="${name}" max="${members.length}"></progress><small></small></div>`;
  $("#stats").append(card);
  return { members, card };
});
let last = null,
  notice;
function resume() {
  if (!game.ended && !document.hidden && last === null)
    last = performance.now();
}
function sync() {
  const now = performance.now();
  if (last !== null) {
    game.elapsed += now - last;
    last = document.hidden || game.ended ? null : now;
  }
  const seconds = Math.floor(game.elapsed / 1000);
  const parts = [Math.floor(seconds / 60) % 60, seconds % 60];
  if (seconds >= 3600) parts.unshift(Math.floor(seconds / 3600));
  $("time").textContent = parts
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  save(game, key);
}
setInterval(() => {
  if (last !== null) sync();
}, 1000);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) sync();
  else if (game.elapsed) resume();
});
window.addEventListener("pagehide", sync);
window.addEventListener("pageshow", () => {
  if (game.elapsed) resume();
});
const pct = (n, total) => Math.round((n * 1000) / total) / 10 + "%";
function render() {
  sync();
  views.forEach((update) => update());
  $("#score").textContent = game.correct.size;
  $("#total").textContent = ids.length;
  $("#percent").textContent = pct(game.correct.size, ids.length);
  $(".overall progress").max = ids.length;
  $(".overall progress").value = game.correct.size;
  for (const { members, card } of groups) {
    const n = members.filter((c) => game.correct.has(c.id)).length;
    card.querySelector("span").textContent = n + " / " + members.length;
    card.querySelector("progress").value = n;
    card.querySelector("small").textContent = pct(n, members.length);
  }
  input.disabled = $("#give").disabled = game.ended;
  input.placeholder = !game.ended
    ? "Type a country name…"
    : game.correct.size === ids.length
      ? "All countries guessed!"
      : "Game over · Missed answers in red";
  $("#answers").hidden = !game.correct.size && !game.ended;
  $("#answers div").replaceChildren(
    ...countries
      .filter((c) => game.ended || game.correct.has(c.id))
      .map((c) => {
        const el = document.createElement("button");
        el.onclick = () => {
          document.querySelector(".large .caption button")?.click();
          $("#world").dispatchEvent(
            new CustomEvent("locate", { detail: c.id }),
          );
          $(".controls").scrollIntoView();
        };
        el.textContent = c.name;
        if (!game.correct.has(c.id)) el.className = "missed";
        return el;
      }),
  );
}
function clear() {
  input.value = "";
  $("#submit").hidden = true;
  $("#feedback").textContent = "";
}
function guess(confirm) {
  if (game.ended) return;
  resume();
  clearTimeout(notice);
  $("#feedback").textContent = "";
  const { id, pending } = match(input.value, confirm);
  $("#submit").hidden = !pending;
  if (pending) {
    $("#feedback").textContent = "Keep typing or press Enter to confirm";
    return;
  }
  if (!id) return;
  const duplicate = game.correct.has(id);
  clear();
  game.correct.add(id);
  game.ended = game.correct.size === ids.length;
  $("#feedback").textContent = duplicate
    ? "Already guessed"
    : "✓ " + countries.find((c) => c.id === id).name;
  notice = setTimeout(() => ($("#feedback").textContent = ""), 1500);
  if (!duplicate) render();
  input.focus({ preventScroll: true });
}
input.oninput = (e) => {
  if (!e.isComposing) guess(false);
};
input.form.onsubmit = (e) => {
  e.preventDefault();
  guess(true);
};
const dialog = $("dialog");
function ask(reset) {
  dialog.returnValue = "";
  $("#question").textContent = reset ? "Reset quiz?" : "Give up?";
  $("#message").textContent = reset
    ? "Clear all map answers and reset your time?"
    : "Freeze your score and time and reveal the remaining countries in red?";
  $("#confirm").textContent = reset ? "Reset Quiz" : "Give up";
  dialog.onclose = () => {
    if (dialog.returnValue === "yes") {
      clear();
      if (reset) {
        last = null;
        Object.assign(game, fresh());
      } else game.ended = true;
      render();
    }
    input.focus({ preventScroll: true });
  };
  dialog.showModal();
}
$("#give").onclick = () => ask(false);
$("#reset").onclick = () => ask(true);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !dialog.open)
    document.querySelector(".large .caption button")?.click();
});
render();
if (game.elapsed) resume();
