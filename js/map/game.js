import { normalize, matcher } from "../game.js";
export function mapMatcher(countries) {
  const lookup = matcher(countries);
  const keys = countries.flatMap((c) => [c.name, ...c.aliases].map(normalize));
  const ambiguous = new Set(
    keys.filter((key) =>
      keys.some((other) => other.length > key.length && other.startsWith(key)),
    ),
  );
  return (text, confirm = false) => {
    const id = lookup(text);
    return { id, pending: !!id && !confirm && ambiguous.has(normalize(text)) };
  };
}
