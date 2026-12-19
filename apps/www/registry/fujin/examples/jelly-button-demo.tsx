import { HeartIcon } from "lucide-react"

import { JellyButton } from "@/registry/fujin/animated/jelly-button/jelly-button"

export default function JellyButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-5 py-10">
      <JellyButton size="lg" className="h-12 px-7">
        Squish me
      </JellyButton>
      <JellyButton
        size="lg"
        jellyColor="color-mix(in oklab, var(--destructive) 92%, black)"
        className="h-12 px-6"
      >
        <HeartIcon aria-hidden className="fill-current" />
        Like
      </JellyButton>
      <JellyButton
        size="lg"
        jellyColor="color-mix(in oklab, var(--success) 70%, black)"
        className="h-12 px-6"
      >
        Add to cart
      </JellyButton>
    </div>
  )
}
