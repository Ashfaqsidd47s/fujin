import type { Metadata, Route } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from "lucide-react"

import { categories, components, getComponent } from "@/ecommerce/catalog"
import { VariantFrame } from "@/components/ecommerce/variant-frame"

type ComponentParams = { slug: string }

const pagerLink =
  "group flex flex-1 flex-col gap-1 rounded-xl border p-4 transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"

export default async function EcommerceComponentPage(props: {
  params: Promise<ComponentParams>
}) {
  const { slug } = await props.params
  const component = getComponent(slug)
  if (!component) notFound()

  const category = categories.find((item) => item.id === component.category)
  const position = components.indexOf(component)
  const previous = components[position - 1]
  const next = components[position + 1]

  return (
    <article className="flex flex-col gap-12">
      <header className="flex flex-col gap-5">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link
                href="/ecommerce"
                className="rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                E-commerce
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>{category?.name}</li>
          </ol>
        </nav>
        <div className="flex flex-col gap-3">
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            {component.name}
          </h1>
          <p className="max-w-2xl text-lg text-balance text-muted-foreground">
            {component.summary}
          </p>
        </div>
        {component.guidance.length > 0 ? (
          <section
            aria-labelledby="guidance-heading"
            className="max-w-3xl rounded-xl border bg-card p-5"
          >
            <h2 id="guidance-heading" className="text-sm font-medium">
              What every variant gets right
            </h2>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
              {component.guidance.map((rule) => (
                <li key={rule} className="flex gap-2.5">
                  <CheckIcon
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-success"
                  />
                  {rule}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <nav aria-label="Variants" className="flex flex-wrap gap-2">
          {component.variants.map((variant, index) => (
            <a
              key={variant.id}
              href={`#${variant.id}`}
              className="inline-flex h-8 items-center gap-2 rounded-full border px-3 text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              {variant.name}
            </a>
          ))}
        </nav>
      </header>

      {component.variants.map((variant, index) => (
        <section
          key={variant.id}
          id={variant.id}
          aria-labelledby={`${variant.id}-heading`}
          className="flex scroll-mt-20 flex-col gap-4"
        >
          <div className="flex max-w-3xl flex-col gap-1.5">
            <h2
              id={`${variant.id}-heading`}
              className="flex items-baseline gap-3 text-xl font-semibold tracking-tight"
            >
              <span className="font-mono text-sm font-normal text-muted-foreground tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              {variant.name}
            </h2>
            <p className="text-muted-foreground">{variant.description}</p>
          </div>

          <VariantFrame
            slug={component.slug}
            variant={variant.id}
            title={`${component.name}: ${variant.name}`}
            height={variant.height}
            defaultViewport={variant.viewport}
          />

          <dl className="grid gap-x-10 gap-y-4 text-sm lg:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <dt className="font-medium">Motion</dt>
              <dd className="text-muted-foreground">{variant.motion}</dd>
            </div>
            <div className="flex flex-col gap-1.5">
              <dt className="font-medium">Seen in</dt>
              <dd>
                <ul className="flex flex-col gap-1.5">
                  {variant.references.map((reference) => (
                    <li
                      key={`${reference.theme}-${reference.note ?? ""}`}
                      className="text-muted-foreground"
                    >
                      {reference.url ? (
                        <a
                          href={reference.url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-sm font-medium text-foreground underline decoration-border underline-offset-4 outline-none hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {reference.theme}
                        </a>
                      ) : (
                        <span className="font-medium text-foreground">
                          {reference.theme}
                        </span>
                      )}
                      {reference.by ? ` by ${reference.by}` : null}
                      {reference.note ? `: ${reference.note}` : null}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </section>
      ))}

      <nav aria-label="More components" className="flex gap-4 border-t pt-8">
        {previous ? (
          <Link
            href={`/ecommerce/${previous.slug}` as Route}
            className={pagerLink}
          >
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ArrowLeftIcon aria-hidden className="size-3.5" />
              Previous
            </span>
            <span className="font-medium">{previous.name}</span>
          </Link>
        ) : (
          <span className="flex-1" />
        )}
        {next ? (
          <Link
            href={`/ecommerce/${next.slug}` as Route}
            className={`${pagerLink} items-end text-right`}
          >
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              Next
              <ArrowRightIcon aria-hidden className="size-3.5" />
            </span>
            <span className="font-medium">{next.name}</span>
          </Link>
        ) : (
          <span className="flex-1" />
        )}
      </nav>
    </article>
  )
}

// Every component is known at build time; anything else is a 404.
export const dynamicParams = false

export function generateStaticParams(): ComponentParams[] {
  return components.map((component) => ({ slug: component.slug }))
}

export async function generateMetadata(props: {
  params: Promise<ComponentParams>
}): Promise<Metadata> {
  const { slug } = await props.params
  const component = getComponent(slug)
  if (!component) notFound()

  return { title: component.name, description: component.summary }
}
