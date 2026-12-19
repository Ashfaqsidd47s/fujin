import { CursorTrail } from "@/registry/fujin/animated/cursor-trail/cursor-trail"

export default function CursorTrailDemo() {
  return (
    <div className="relative isolate flex h-[26rem] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border bg-background">
      <CursorTrail />
      <p className="font-serif text-3xl tracking-tight text-foreground">Draw a line</p>
      <p className="text-sm text-muted-foreground">Move fast to shed sparks</p>
    </div>
  )
}
