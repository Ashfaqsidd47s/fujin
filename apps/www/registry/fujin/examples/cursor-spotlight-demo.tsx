import { CursorSpotlight } from "@/registry/fujin/animated/cursor-spotlight/cursor-spotlight"

export default function CursorSpotlightDemo() {
  return (
    <div className="relative isolate flex h-[26rem] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border bg-background">
      <CursorSpotlight />
      <p className="font-serif text-3xl tracking-tight text-foreground">Look closer</p>
      <p className="text-sm text-muted-foreground">A soft light follows your cursor and shows the grid</p>
    </div>
  )
}
