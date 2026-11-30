"use client"

import * as React from "react"

/*
 * Whether a hero photograph has finished loading, so its entrance plays on
 * the picture rather than on the placeholder colour behind it. The ref
 * catches images that were already complete (from cache) before hydration,
 * when `onLoad` has fired too early for React to see it.
 *
 *   const { loaded, catchCached, onLoad } = useImageLoaded()
 *   <StoreImage ref={catchCached} onLoad={onLoad} ... />
 */
export function useImageLoaded() {
  const [loaded, setLoaded] = React.useState(false)

  const catchCached = React.useCallback((node: HTMLImageElement | null) => {
    if (node?.complete && node.naturalWidth > 0) setLoaded(true)
  }, [])

  const onLoad = React.useCallback(() => setLoaded(true), [])

  return { loaded, catchCached, onLoad }
}
