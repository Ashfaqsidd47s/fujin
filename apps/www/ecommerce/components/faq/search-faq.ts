import type { FaqCategory, FaqItem } from "./faq-data"

/*
 * Plain, local search over a few dozen answers: no index, no debounce. A
 * question matches when every word the shopper typed appears somewhere in
 * its question, answer or topic, so adding words narrows the list.
 */

export type FaqMatch = {
  item: FaqItem
  category: FaqCategory
  /** A typed word appears in the question itself. */
  inQuestion: boolean
  /** A typed word appears in the answer, so it should open to show it. */
  inAnswer: boolean
}

export function tokenize(query: string) {
  return query
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token.length > 1)
    .map(stem)
}

/** "returns" finds "return", "batteries" finds "batter(y)". */
function stem(token: string) {
  if (token.length > 4 && token.endsWith("ies")) return token.slice(0, -3)
  if (token.length > 3 && token.endsWith("s") && !token.endsWith("ss"))
    return token.slice(0, -1)
  return token
}

export function searchFaq(categories: FaqCategory[], query: string) {
  const tokens = tokenize(query)
  if (tokens.length === 0) return []

  const matches: FaqMatch[] = []
  for (const category of categories) {
    for (const item of category.items) {
      const question = item.question.toLowerCase()
      const answer = item.answer.join(" ").toLowerCase()
      const haystack = `${question} ${answer} ${category.name.toLowerCase()}`
      if (!tokens.every((token) => haystack.includes(token))) continue
      matches.push({
        item,
        category,
        inQuestion: tokens.some((token) => question.includes(token)),
        inAnswer: tokens.some((token) => answer.includes(token)),
      })
    }
  }

  // Questions that say it outright come first; the rest keep their order.
  return matches.sort((a, b) => Number(b.inQuestion) - Number(a.inQuestion))
}

/** Splits text into plain and matched runs for highlighting. */
export function splitMatches(text: string, tokens: string[]) {
  if (tokens.length === 0) return [{ text, match: false }]
  const escaped = [...tokens]
    // Longest first, so "charger" wins over "charge" where both apply.
    .sort((a, b) => b.length - a.length)
    .map((token) => token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  const pattern = new RegExp(`(${escaped.join("|")})`, "gi")
  // With one capturing group, split() alternates plain and matched runs.
  return text
    .split(pattern)
    .map((part, index) => ({ text: part, match: index % 2 === 1 }))
    .filter((part) => part.text.length > 0)
}
