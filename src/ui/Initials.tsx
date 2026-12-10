/** A person's initials. Decorative: their name or the link label is always beside it. */
export function Initials({ name }: { name: string }) {
  const words = name.trim().split(/\s+/);
  const letters = [words[0], words.length > 1 ? words.at(-1) : ''].map((w) => w?.[0] ?? '').join('');
  return <span className="h-initials" aria-hidden="true">{letters.toUpperCase()}</span>;
}
