import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { components, getComponent, getVariant } from "@/ecommerce/catalog"
import { PreviewStage } from "@/components/ecommerce/preview-stage"

type PreviewParams = { slug: string; variant: string }

/*
 * One variant, alone on a bare page. The gallery embeds this in an iframe so
 * the variant gets a real viewport; it also works opened directly.
 */
export default async function PreviewPage(props: {
  params: Promise<PreviewParams>
}) {
  const { slug, variant } = await props.params
  if (!getVariant(slug, variant)) notFound()

  // A plain wrapper, not <main>: a variant that stands in for a whole page
  // brings its own landmarks, and landmarks must not nest.
  return (
    <div
      data-slot="ecommerce-preview"
      className="flex min-h-svh flex-col bg-background text-foreground"
    >
      <PreviewStage slug={slug} variant={variant} />
    </div>
  )
}

// Every preview is known at build time; anything else is a 404.
export const dynamicParams = false

export function generateStaticParams(): PreviewParams[] {
  return components.flatMap((component) =>
    component.variants.map((variant) => ({
      slug: component.slug,
      variant: variant.id,
    }))
  )
}

export async function generateMetadata(props: {
  params: Promise<PreviewParams>
}): Promise<Metadata> {
  const { slug, variant } = await props.params
  const component = getComponent(slug)
  const definition = getVariant(slug, variant)
  if (!component || !definition) notFound()

  return {
    title: `${component.name}: ${definition.name}`,
    // Previews are fragments of the gallery, not pages worth indexing.
    robots: { index: false, follow: false },
  }
}
