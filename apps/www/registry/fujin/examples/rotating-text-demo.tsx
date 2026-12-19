import { RotatingText } from "@/registry/fujin/animated/rotating-text/rotating-text"

export default function RotatingTextDemo() {
  return (
    <h2 className="py-10 text-center text-4xl font-semibold tracking-tight">
      Characters you want to{" "}
      <RotatingText words={["squeeze.", "collect.", "hug.", "animate."]} className="text-chart-4" />
    </h2>
  )
}
