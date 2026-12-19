import { MagneticDotGrid } from "@/registry/fujin/animated/magnetic-dot-grid/magnetic-dot-grid"

export default function MagneticDotGridDemo() {
  return (
    <div className="relative isolate flex h-[26rem] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border bg-background">
      <MagneticDotGrid />
      <p className="font-serif text-3xl tracking-tight text-foreground">Drawn to you</p>
      <p className="text-sm text-muted-foreground">The grid leans toward your cursor</p>
    </div>
  )
}
