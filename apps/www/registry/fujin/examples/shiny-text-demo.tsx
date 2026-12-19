import { ShinyText } from "@/registry/fujin/animated/shiny-text/shiny-text"

export default function ShinyTextDemo() {
  return (
    <div className="grid place-items-center gap-6 py-10">
      <ShinyText className="text-3xl font-semibold tracking-tight">New: live sensor feeds</ShinyText>
      <span className="rounded-full bg-muted px-3 py-1.5 text-xs font-medium">
        <ShinyText speed={2.5}>Available for work</ShinyText>
      </span>
    </div>
  )
}
