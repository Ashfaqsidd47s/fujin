import { SplitText } from "@/registry/fujin/animated/split-text/split-text"

export default function SplitTextDemo() {
  return (
    <div className="grid gap-6 py-10 text-center">
      <SplitText
        as="h2"
        text={["Less busywork. ", { text: "More finished work.", className: "text-chart-1" }]}
        className="text-4xl font-semibold tracking-tight text-balance"
      />
      <SplitText
        as="p"
        by="letters"
        text="Letter by letter, out of a soft blur."
        delay={500}
        className="text-lg text-muted-foreground"
      />
    </div>
  )
}
