import { matcher, newGame, score } from "./game.js";
import { load, save } from "./storage.js";
import { $, board } from "./ui.js";

const countries = await fetch("data/countries.json").then((r) => r.json());
const ids = countries.map((c) => c.id);
const game = load(ids) ?? newGame(ids);
const match = matcher(countries),
  render = board(countries, game.order, select);
const input = $("#guess"),
  dialog = $("dialog");
let last = null,
  selected;
function tick() {
  const now = performance.now();
  if (last !== null) {
    game.elapsed += now - last;
    last = now;
  }
  const seconds = Math.floor(game.elapsed / 1000);
  const parts = [Math.floor(seconds / 60) % 60, seconds % 60];
  if (seconds >= 3600) parts.unshift(Math.floor(seconds / 3600));
  $("time").textContent = parts
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
function sync() {
  tick();
  if (game.ended || document.hidden) last = null;
  save(game);
}
function resume() {
  if (!game.ended && !document.hidden && last === null)
    last = performance.now();
}
render(game);
sync();
if (game.elapsed) resume();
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

function select(id) {
  if (game.ended || game.correct.has(id)) return;
  if (selected !== id) input.value = "";
  selected = id;
  $("#feedback").textContent = "";
  render(game, selected);
  input.focus({ preventScroll: true });
}

input.addEventListener("input", () => {
  resume();
  $("#feedback").textContent = "";
});
input.form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!selected || game.ended || dialog.open) return;
  if (!score(game, selected, match(input.value))) {
    $("#feedback").textContent = "Incorrect. Try again!";
    input.focus({ preventScroll: true });
    input.select();
    return;
  }
  selected = null;
  input.value = "";
  $("#feedback").textContent = "";
  sync();
  render(game);
});

function ask(restart) {
  dialog.returnValue = "";
  $("#question").textContent = restart ? "Start a new game?" : "Give up?";
  $("#message").textContent = restart
    ? "Your score and time will reset and the flags will shuffle."
    : "Your score and time will freeze. The remaining answers will appear in red.";
  $("#confirm").textContent = restart ? "New game" : "Give up";
  dialog.onclose = () => {
    if (dialog.returnValue !== "yes") {
      input.focus();
      return;
    }
    if (restart) {
      last = null;
      Object.assign(game, newGame(ids));
      save(game);
      location.reload();
    } else {
      game.ended = true;
      sync();
      render(game);
    }
  };
  dialog.showModal();
}
$("#give").onclick = () => ask(false);
$("#restart").onclick = () => ask(true);
$("#toggle").onclick = () => {
  const open = $("#regions").classList.toggle("open");
  $("#toggle").setAttribute("aria-expanded", open);
  $("#toggle").textContent = open ? "Continents ▴" : "Continents ▾";
};
