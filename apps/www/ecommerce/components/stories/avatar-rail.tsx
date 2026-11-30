"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { fashionStories } from "./data"
import { DemoPage } from "./demo-page"
import { StoryViewer } from "./story-viewer"

const store = stores.fashion
const stories = fashionStories

function AvatarRailStories() {
  const [open, setOpen] = React.useState(false)
  const [startAt, setStartAt] = React.useState(0)
  const [seen, setSeen] = React.useState<ReadonlySet<string>>(new Set())

  const markSeen = React.useCallback((index: number) => {
    const id = stories[index]?.id
    if (!id) return
    setSeen((current) => (current.has(id) ? current : new Set(current).add(id)))
  }, [])

  return (
    <section data-slot="stories" aria-label="Stories" className="border-b">
      {/* `relative` keeps visually hidden text inside the scroller. */}
      <ul className="relative mx-auto flex max-w-7xl [scrollbar-width:none] gap-4 overflow-x-auto overscroll-x-contain px-4 pt-5 pb-4 md:justify-center md:gap-7 md:px-8 [&::-webkit-scrollbar]:hidden">
        {stories.map((story, index) => {
          const viewed = seen.has(story.id)
          return (
            <li key={story.id} className="shrink-0">
              <button
                type="button"
                data-slot="story-avatar"
                data-seen={viewed ? "" : undefined}
                aria-haspopup="dialog"
                aria-label={`${story.title}, ${story.slides.length} slides${viewed ? ", seen" : ""}`}
                className="group flex w-[4.5rem] cursor-pointer flex-col items-center gap-2 rounded-lg p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-20"
                onClick={() => {
                  setStartAt(index)
                  setOpen(true)
                }}
              >
                {/* The ring says whether a story is new: the brand colour
                    until it has been opened, then a quiet border. */}
                <span
                  className={cn(
                    "block size-16 rounded-full p-[3px] ring-2 transition-[box-shadow] duration-250 md:size-[4.5rem]",
                    viewed ? "ring-border" : "ring-primary"
                  )}
                >
                  <span className="block size-full overflow-hidden rounded-full bg-muted">
                    <StoreImage
                      image={story.cover}
                      ratio={1}
                      sizes="72px"
                      alt=""
                      className="ease-out-quint transition-[scale] duration-500 group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  </span>
                </span>
                <span
                  className={cn(
                    "w-full truncate text-center text-xs",
                    viewed ? "text-muted-foreground" : "font-medium"
                  )}
                >
                  {story.title}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <StoryViewer
        open={open}
        onOpenChange={setOpen}
        stories={stories}
        startAt={startAt}
        owner={store.name}
        onStoryShown={markSeen}
      />
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["New in", "Outerwear", "Knitwear", "Footwear", "Journal"]}
      hint="Open a story. Tap the right of the photo or press → to go on; hold, or use the pause button, to stop."
    >
      <AvatarRailStories />
    </DemoPage>
  )
}
