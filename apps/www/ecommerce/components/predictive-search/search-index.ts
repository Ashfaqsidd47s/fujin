import type { Collection, Product, Store } from "@/ecommerce/data/types"

/*
 * A small, honest search over a demo store: products, collections and
 * content pages are matched in memory, the way a store's predictive search
 * endpoint would match them on the server. No React here; the variants and
 * `use-predictive-search` build on it.
 */

export type ContentEntry = {
  id: string
  kind: "page" | "article"
  title: string
  /** One line under the title. */
  excerpt: string
  /** Extra words the entry should be found by. */
  keywords?: string
  /** Articles only, e.g. "6 min read". */
  meta?: string
}

export type SearchIndex = {
  store: Store
  content: ContentEntry[]
  /** Phrases offered as completions: "linen shirt", "wool coat". */
  phrases: string[]
  /** Searches to offer when nothing matches. */
  fallback: string[]
}

export type SearchResults = {
  /** The normalised query these results are for. */
  term: string
  suggestions: string[]
  products: Product[]
  collections: Collection[]
  content: ContentEntry[]
  /** A spelling that would have found something, when nothing did. */
  correction: string | null
}

/** Lowercase, accents removed: "Bouclé" matches "boucle". */
export function normalize(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
}

export function tokenize(text: string) {
  return normalize(text)
    .split(/[^a-z0-9%]+/)
    .filter(Boolean)
}

/** Trimmed, single-spaced. Two queries with the same term share results. */
export function toTerm(query: string) {
  return query.trim().replace(/\s+/g, " ")
}

function productWords(product: Product) {
  return {
    title: tokenize(product.title),
    type: tokenize(product.type),
    rest: tokenize(
      [
        product.vendor,
        product.blurb,
        ...product.options.flatMap((option) =>
          option.values.map((value) => value.label)
        ),
      ].join(" ")
    ),
  }
}

/*
 * Every query word must begin some word of the item ("lin shi" finds the
 * Marin Linen Shirt). Matches in the title weigh most, then the type.
 */
function scoreProduct(product: Product, tokens: string[]) {
  const words = productWords(product)
  let score = 0
  for (const token of tokens) {
    if (words.title.some((word) => word.startsWith(token))) score += 3
    else if (words.type.some((word) => word.startsWith(token))) score += 2
    else if (words.rest.some((word) => word.startsWith(token))) score += 1
    else return 0
  }
  return score
}

function matchesAll(words: string[], tokens: string[]) {
  return tokens.every((token) => words.some((word) => word.startsWith(token)))
}

function editDistance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0] ?? 0
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const current = row[j] ?? 0
      row[j] = Math.min(
        current + 1,
        (row[j - 1] ?? 0) + 1,
        previous + (a[i - 1] === b[j - 1] ? 0 : 1)
      )
      previous = current
    }
  }
  return row[b.length] ?? Number.POSITIVE_INFINITY
}

function vocabulary(index: SearchIndex) {
  const words = new Set<string>()
  for (const product of index.store.products) {
    for (const word of tokenize(`${product.title} ${product.type}`))
      words.add(word)
  }
  for (const collection of index.store.collections) {
    for (const word of tokenize(collection.title)) words.add(word)
  }
  for (const phrase of index.phrases) {
    for (const word of tokenize(phrase)) words.add(word)
  }
  return [...words].filter((word) => word.length > 2)
}

export type SearchOptions = {
  /** Limits products to one part of the catalogue. */
  scope?: (product: Product) => boolean
  limits?: Partial<
    Record<"suggestions" | "products" | "collections" | "content", number>
  >
}

function run(index: SearchIndex, tokens: string[], options: SearchOptions) {
  const { scope, limits = {} } = options

  const products = index.store.products
    .filter((product) => (scope ? scope(product) : true))
    .map((product) => ({ product, score: scoreProduct(product, tokens) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.product)
    .slice(0, limits.products ?? 8)

  const collections = index.store.collections
    .filter((collection) =>
      matchesAll(tokenize(`${collection.title} ${collection.blurb}`), tokens)
    )
    .slice(0, limits.collections ?? 4)

  const content = index.content
    .filter((entry) =>
      matchesAll(
        tokenize(`${entry.title} ${entry.excerpt} ${entry.keywords ?? ""}`),
        tokens
      )
    )
    .slice(0, limits.content ?? 4)

  const term = tokens.join(" ")
  const candidates = [
    ...index.phrases,
    ...index.store.collections.map((collection) => collection.title),
    ...index.store.products.map((product) => product.type),
  ]
  const seen = new Set<string>()
  const suggestions: string[] = []
  for (const candidate of candidates) {
    const phrase = normalize(candidate)
    if (phrase === term || seen.has(phrase)) continue
    if (!matchesAll(tokenize(phrase), tokens)) continue
    seen.add(phrase)
    suggestions.push(phrase)
  }

  return {
    products,
    collections,
    content,
    // Completions that start with the query read best, so they lead.
    suggestions: suggestions
      .sort((a, b) => Number(b.startsWith(term)) - Number(a.startsWith(term)))
      .slice(0, limits.suggestions ?? 4),
  }
}

export function search(
  index: SearchIndex,
  query: string,
  options: SearchOptions = {}
): SearchResults {
  const tokens = tokenize(query)
  const term = tokens.join(" ")
  const found = run(index, tokens, options)
  const empty =
    found.products.length === 0 &&
    found.collections.length === 0 &&
    found.content.length === 0

  // Nothing found: try the nearest spelling of each word, and offer it only
  // if that spelling really finds something.
  let correction: string | null = null
  if (empty && tokens.length > 0) {
    const words = vocabulary(index)
    const corrected = tokens.map((token) => {
      if (token.length < 3) return token
      const allowed = token.length > 5 ? 2 : 1
      let best = token
      let bestDistance = allowed + 1
      for (const word of words) {
        const distance = editDistance(token, word.slice(0, token.length + 1))
        const full = editDistance(token, word)
        const candidate = Math.min(distance, full)
        if (candidate < bestDistance) {
          bestDistance = candidate
          best = word
        }
      }
      return bestDistance <= allowed ? best : token
    })
    const next = corrected.join(" ")
    if (next !== term) {
      const retry = run(index, corrected, options)
      if (retry.products.length > 0 || retry.collections.length > 0) {
        correction = next
      }
    }
  }

  return { term, correction, ...found }
}

export function resultCount(results: SearchResults) {
  return (
    results.products.length +
    results.collections.length +
    results.content.length
  )
}

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}

/** The sentence for the polite live region: counts, not a list. */
export function describeResults(results: SearchResults) {
  const parts = [
    results.products.length > 0
      ? plural(results.products.length, "product", "products")
      : null,
    results.collections.length > 0
      ? plural(results.collections.length, "collection", "collections")
      : null,
    results.content.length > 0
      ? plural(results.content.length, "page", "pages")
      : null,
  ].filter(Boolean)
  if (parts.length === 0) {
    return results.correction
      ? `No results for ${results.term}. Did you mean ${results.correction}?`
      : `No results for ${results.term}.`
  }
  const list =
    parts.length === 1
      ? parts[0]
      : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`
  return `${list} for ${results.term}.`
}
