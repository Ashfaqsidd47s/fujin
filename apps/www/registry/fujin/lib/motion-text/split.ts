/*
 * Text split into words, and words into letters, for effects that animate
 * pieces one by one. Words stay whole (no line breaks inside a word).
 */

/** A run of text, optionally styled (e.g. one accent word). */
export type TextSegment = string | { text: string; className?: string }

export type SplitWord = {
  key: string
  text: string
  letters: string[]
  className?: string
}

export function splitWords(text: TextSegment | TextSegment[]): SplitWord[] {
  const segments = Array.isArray(text) ? text : [text]
  const words: SplitWord[] = []
  for (const segment of segments) {
    const { text: run, className } =
      typeof segment === "string" ? { text: segment, className: undefined } : segment
    for (const word of run.split(/\s+/).filter(Boolean)) {
      words.push({
        key: `${words.length}-${word}`,
        text: word,
        letters: Array.from(word),
        className,
      })
    }
  }
  return words
}

/** The plain string, for screen readers. */
export function plainText(text: TextSegment | TextSegment[]) {
  return splitWords(text)
    .map((word) => word.text)
    .join(" ")
}
