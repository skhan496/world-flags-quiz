export function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("&", "and")
    .replace(/[\s.'’,-]/g, "");
}

export function matcher(countries) {
  const answers = new Map();
  for (const { name, id, aliases } of countries) {
    for (const label of [name, ...aliases]) {
      const key = normalize(label);
      if (!key || (answers.has(key) && answers.get(key) !== id))
        throw Error("Ambiguous answer " + label);
      answers.set(key, id);
    }
  }
  return (text) => answers.get(normalize(text));
}

export function newGame(ids) {
  const order = [...ids];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { order, correct: new Set(), elapsed: 0, ended: false };
}

export function score(game, id, answerId) {
  if (id !== answerId) return false;
  if (game.ended || !game.order.includes(id) || game.correct.has(id))
    return false;
  game.correct.add(id);
  game.ended = game.correct.size === game.order.length;
  return true;
}
