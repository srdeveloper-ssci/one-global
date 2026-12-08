/**
 * Heading words, each in its own overflow mask so GSAP can slide them up into
 * view (animate `wordClass` with `yPercent: 110 → 0`). Text stays in the DOM.
 */
export function MaskedWords({
  words,
  wordClass,
}: {
  words: { word: string; accent?: boolean }[];
  wordClass: string;
}) {
  return words.map(({ word, accent }, i) => (
    <span key={`${word}-${i}`}>
      {i > 0 && " "}
      <span className="inline-block overflow-hidden pb-[0.06em] align-top">
        <span className={`${wordClass} inline-block ${accent ? "text-gradient-accent" : ""}`}>{word}</span>
      </span>
    </span>
  ));
}
