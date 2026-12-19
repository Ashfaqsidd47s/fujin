import { TypewriterText } from "@/registry/fujin/animated/typewriter-text/typewriter-text"

export default function TypewriterTextDemo() {
  return (
    <div className="grid gap-4 py-10 text-center">
      <p className="text-2xl font-semibold tracking-tight">
        We ship{" "}
        <TypewriterText
          lines={["on Fridays.", "with confidence.", "and then we pray."]}
          trigger="mount"
          className="text-success"
        />
      </p>
      <p className="text-sm text-muted-foreground">
        Fun fact:{" "}
        <TypewriterText
          lines={["it's mostly trees.", "the owls never signed the NDA."]}
          trigger="mount"
          delay={800}
          className="font-mono text-foreground/80"
        />
      </p>
    </div>
  )
}
