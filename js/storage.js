const defaultKey = "flag-atlas-v1";
export function load(ids, key = defaultKey) {
  try {
    const g = JSON.parse(localStorage.getItem(key));
    if (
      !g ||
      !Array.isArray(g.order) ||
      g.order.length !== ids.length ||
      !ids.every((id) => g.order.includes(id)) ||
      !Array.isArray(g.correct) ||
      !g.correct.every((id) => ids.includes(id)) ||
      !Number.isFinite(g.elapsed) ||
      g.elapsed < 0 ||
      typeof g.ended !== "boolean"
    )
      return;
    return { ...g, correct: new Set(g.correct) };
  } catch {
    return;
  }
}
export function save(game, key = defaultKey) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ ...game, correct: [...game.correct] }),
    );
  } catch {
    document.querySelector("#warning").hidden = false;
  }
}
