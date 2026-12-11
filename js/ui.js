export const $ = (selector) => document.querySelector(selector);
const pct = (count, total) => Math.round((count * 1000) / total) / 10 + "%";
export function board(countries, order, select) {
  const byId = new Map(countries.map((c) => [c.id, c]));
  const cards = order.map((id, i) => {
    const card = document.createElement("button");
    card.onclick = () => select(id);
    card.innerHTML = `<img draggable="false" src="assets/flags/${id}.svg" alt="Flag ${i + 1}"><span></span>`;
    return card;
  });
  $("#grid").replaceChildren(...cards);
  const groups = [
    "Africa",
    "Asia",
    "Europe",
    "North America",
    "South America",
    "Oceania",
  ].map((region) => {
    const members = countries.filter((c) => c.continent === region);
    const row = document.createElement("div");
    row.innerHTML = `<img alt="" src="assets/maps/${region.replace(" ", "-")}.svg"><div><div class="line">${region}<span></span></div><div class="line"><progress aria-label="${region}" max="${members.length}"></progress><small></small></div></div>`;
    $("#regions").append(row);
    return { members, row };
  });
  $("#total").textContent = countries.length;
  return ({ correct, ended }, selected) => {
    cards.forEach((card, i) => {
      const id = order[i],
        ok = correct.has(id);
      card.disabled = ok || ended;
      card.setAttribute("aria-pressed", String(!card.disabled && selected === id));
      if (!card.disabled && card.className) {
        card.className = "";
        card.lastChild.textContent = "";
        card.lastChild.className = "";
      } else if (card.disabled && !card.className) {
        card.className = ok ? "right" : "missed";
        card.lastChild.textContent = byId.get(id).name;
        if (byId.get(id).name.length > 21) card.lastChild.className = "long";
      }
    });
    for (const { members, row } of groups) {
      const count = members.filter((c) => correct.has(c.id)).length;
      row.querySelector("span").textContent = count + " / " + members.length;
      row.querySelector("progress").value = count;
      row.querySelector("small").textContent = pct(count, members.length);
    }
    $("#score").textContent = correct.size;
    $("#percent").textContent = pct(correct.size, countries.length);
    $(".overall progress").max = countries.length;
    $(".overall progress").value = correct.size;
    $("#guess").disabled = $("#submit").disabled = ended || !selected;
    $("#guess").placeholder = selected ? "Type a country name…" : "Select a flag first";
    $("#give").disabled = ended;
    $("#submit").hidden = ended;
    if (ended) {
      $("#guess").value = "";
      $("#feedback").textContent = "";
      $("#guess").placeholder =
        correct.size === countries.length
          ? "All flags guessed!"
          : "Game over · Missed answers in red";
    }
  };
}
