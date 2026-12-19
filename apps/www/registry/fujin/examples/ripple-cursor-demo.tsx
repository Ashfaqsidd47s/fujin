import { RippleCursor } from "@/registry/fujin/animated/ripple-cursor/ripple-cursor"

export default function RippleCursorDemo() {
  return (
    <div className="relative isolate flex h-[26rem] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border bg-background">
      <RippleCursor />
      <p className="font-serif text-3xl tracking-tight text-foreground">Still water</p>
      <p className="text-sm text-muted-foreground">Skim it with your cursor, click to drop a stone</p>
    </div>
  )
}
