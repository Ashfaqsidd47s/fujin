import Link from "next/link"
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react"

import { Magnetic, MagneticButton } from "@/registry/fujin/animated/magnetic-button/magnetic-button"

export default function MagneticButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 py-16">
      <MagneticButton size="lg">
        Get started
        <ArrowRightIcon />
      </MagneticButton>
      <MagneticButton size="lg" variant="outline" strength={0.25}>
        Read the docs
      </MagneticButton>
      <Magnetic strength={0.5} radius={40}>
        <Link
          href="/docs/changelog"
          aria-label="What's new"
          className="grid size-11 place-items-center rounded-full border text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowUpRightIcon className="size-4" data-magnetic-inner="" />
        </Link>
      </Magnetic>
    </div>
  )
}
