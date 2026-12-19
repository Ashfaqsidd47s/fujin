import { Constellation } from "@/registry/fujin/animated/constellation/constellation"

export default function ConstellationDemo() {
  return (
    <div className="relative isolate flex h-[26rem] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border bg-background">
      <Constellation />
      <p className="font-serif text-3xl tracking-tight text-foreground">Every part connects</p>
      <p className="text-sm text-muted-foreground">Move through it to light up the links</p>
    </div>
  )
}
