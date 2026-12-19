import { TiltCard } from "@/registry/fujin/animated/tilt-card/tilt-card"

export default function TiltCardDemo() {
  return (
    <div className="py-10">
      <TiltCard wrapperClassName="w-80" className="p-6">
        <div data-depth="30" className="flex items-center justify-between">
          <span className="text-sm font-medium">Fujin</span>
          <span className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground">Pro</span>
        </div>
        <p data-depth="50" className="mt-10 font-serif text-5xl tracking-tight">
          $0
        </p>
        <p data-depth="20" className="mt-1 text-sm text-muted-foreground">
          Every component, forever.
        </p>
        <div data-depth="10" className="mt-8 flex justify-between text-xs text-muted-foreground">
          <span>4111 · 2026</span>
          <span>Valid thru 12/99</span>
        </div>
      </TiltCard>
    </div>
  )
}
