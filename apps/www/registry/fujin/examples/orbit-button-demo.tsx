import { ArrowRightIcon } from "lucide-react"

import { OrbitButton } from "@/registry/fujin/animated/orbit-button/orbit-button"

export default function OrbitButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 py-10">
      <OrbitButton size="lg" className="h-12 px-6">
        Get started
        <ArrowRightIcon aria-hidden />
      </OrbitButton>
      <OrbitButton size="lg" variant="outline" orbitColor="var(--chart-4)" className="h-12 bg-background px-6">
        Book a demo
      </OrbitButton>
    </div>
  )
}
