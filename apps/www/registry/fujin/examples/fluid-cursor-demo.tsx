import { FluidCursor } from "@/registry/fujin/animated/fluid-cursor/fluid-cursor"

export default function FluidCursorDemo() {
  return (
    <div className="relative isolate flex h-[26rem] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border bg-background">
      <FluidCursor />
      <p className="font-serif text-3xl tracking-tight text-foreground">Ink in water</p>
      <p className="text-sm text-muted-foreground">Stir it with your cursor, press to drop a blot</p>
    </div>
  )
}
