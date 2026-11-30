"use client"

import * as React from "react"

import {
  search,
  toTerm,
  type SearchIndex,
  type SearchOptions,
  type SearchResults,
} from "./search-index"

/** Wait this long after the last keystroke before searching (Horizon: 200ms). */
export const DEBOUNCE_MS = 200

/*
 * Stand-in for the round trip to a store's predictive search endpoint. The
 * demo searches in memory, which would make the loading state impossible to
 * see; a real store spends about this long on the network. Results are then
 * cached per query, as Dawn does, so a repeated query only waits for the
 * debounce.
 */
const REQUEST_MS = 260

const cache = new Map<string, SearchResults>()

type Settled = { key: string; results: SearchResults }

/**
 * Debounced, cached search as the shopper types.
 *
 * - `results`: the answer for the current query, or `null` while it is on
 *   its way (and for an empty query).
 * - `loading`: a query is typed and its answer has not arrived yet.
 * - `previous`: the last answer shown, so a variant can keep it on screen,
 *   dimmed, instead of flashing a skeleton on every keystroke.
 */
export function usePredictiveSearch(
  index: SearchIndex,
  query: string,
  options: SearchOptions & { scopeKey?: string } = {}
) {
  const { scopeKey = "all", ...searchOptions } = options
  const term = toTerm(query)
  const key = `${index.store.id}|${scopeKey}|${term.toLowerCase()}`
  const [settled, setSettled] = React.useState<Settled | null>(null)

  // Options are read when the timer fires; keeping them in a ref means a new
  // object each render does not restart the debounce.
  const optionsRef = React.useRef(searchOptions)
  React.useEffect(() => {
    optionsRef.current = searchOptions
  })

  React.useEffect(() => {
    if (!term) return
    let request = 0
    const debounce = window.setTimeout(() => {
      const cached = cache.get(key)
      if (cached) {
        setSettled({ key, results: cached })
        return
      }
      request = window.setTimeout(() => {
        const results = search(index, term, optionsRef.current)
        cache.set(key, results)
        setSettled({ key, results })
      }, REQUEST_MS)
    }, DEBOUNCE_MS)
    // A newer keystroke cancels both the debounce and the "request", like
    // aborting a fetch, so answers can never arrive out of order.
    return () => {
      window.clearTimeout(debounce)
      window.clearTimeout(request)
    }
  }, [index, key, term])

  const results = term && settled?.key === key ? settled.results : null
  return {
    term,
    results,
    loading: term !== "" && results === null,
    previous: settled?.results ?? null,
  }
}
