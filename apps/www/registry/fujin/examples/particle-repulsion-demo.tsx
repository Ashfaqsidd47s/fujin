import { ParticleRepulsion } from "@/registry/fujin/animated/particle-repulsion/particle-repulsion"

export default function ParticleRepulsionDemo() {
  return (
    <div className="relative isolate flex h-[26rem] w-full items-center justify-center overflow-hidden rounded-xl border bg-background">
      <ParticleRepulsion />
      <p className="text-sm text-muted-foreground">Move your cursor through the field</p>
    </div>
  )
}
