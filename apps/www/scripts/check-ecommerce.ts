/**
 * Checks the e-commerce gallery is internally consistent:
 *
 *   - every registered component has a folder, and every folder is registered
 *   - a variant's id, its file and its key in `previews.tsx` all agree
 *   - definitions are complete enough to render a gallery page
 *
 * It reads `previews.tsx` as text instead of importing it, so it never
 * executes client components.
 *
 * Usage: pnpm --filter www ecommerce:check
 */
import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"

import { categories } from "../ecommerce/categories"
import { definitions } from "../ecommerce/definitions"

const root = path.resolve(import.meta.dirname, "../ecommerce")
const componentsDir = path.join(root, "components")
const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
// Files in a component folder that are not variants.
const reserved = new Set(["definition", "previews"])

const errors: string[] = []
const warnings: string[] = []

const categoryIds = new Set<string>(categories.map((category) => category.id))
const centralPreviews = readFileSync(path.join(root, "previews.ts"), "utf8")
const seenSlugs = new Set<string>()

for (const definition of definitions) {
  const { slug } = definition
  const at = `components/${slug}`

  if (!kebab.test(slug)) errors.push(`${at}: slug is not kebab-case`)
  if (slug === "preview") errors.push(`${at}: "preview" is a reserved route`)
  if (seenSlugs.has(slug)) errors.push(`${at}: registered twice`)
  seenSlugs.add(slug)

  if (!categoryIds.has(definition.category)) {
    errors.push(`${at}: unknown category "${definition.category}"`)
  }
  if (!definition.summary.trim()) errors.push(`${at}: summary is empty`)
  // Prettier unquotes keys that are valid identifiers (`header:`).
  const key = new RegExp(`^\\s*"?${slug}"?:`, "m")
  if (!key.test(centralPreviews)) {
    errors.push(`${at}: not registered in ecommerce/previews.ts`)
  }

  const dir = path.join(componentsDir, slug)
  if (!existsSync(dir)) {
    errors.push(`${at}: folder is missing`)
    continue
  }

  const previewsPath = path.join(dir, "previews.tsx")
  const previews = existsSync(previewsPath)
    ? readFileSync(previewsPath, "utf8")
    : null
  if (previews === null) errors.push(`${at}: previews.tsx is missing`)

  if (definition.variants.length === 0) {
    warnings.push(`${at}: has no variants yet (hidden from the gallery)`)
  }
  if (definition.variants.length > 0 && definition.guidance.length === 0) {
    warnings.push(`${at}: has no guidance`)
  }

  const seenVariants = new Set<string>()
  for (const variant of definition.variants) {
    const where = `${at}/${variant.id}`

    if (!kebab.test(variant.id)) errors.push(`${where}: id is not kebab-case`)
    if (reserved.has(variant.id)) errors.push(`${where}: id is reserved`)
    if (seenVariants.has(variant.id)) errors.push(`${where}: duplicate id`)
    seenVariants.add(variant.id)

    if (!existsSync(path.join(dir, `${variant.id}.tsx`))) {
      errors.push(`${where}: ${variant.id}.tsx is missing`)
    }
    if (previews !== null && !previews.includes(`import("./${variant.id}")`)) {
      errors.push(`${where}: not lazily imported in previews.tsx`)
    }
    if (!variant.name.trim()) errors.push(`${where}: name is empty`)
    if (!variant.description.trim()) {
      errors.push(`${where}: description is empty`)
    }
    if (!variant.motion.trim()) errors.push(`${where}: motion is empty`)
    if (variant.references.length === 0) {
      warnings.push(`${where}: cites no reference theme`)
    }
    for (const reference of variant.references) {
      if (reference.url && !/^https:\/\//.test(reference.url)) {
        errors.push(`${where}: reference URL "${reference.url}" is not https`)
      }
    }
  }

  // A preview nobody listed would never be shown.
  if (previews !== null) {
    for (const match of previews.matchAll(/import\("\.\/([^"]+)"\)/g)) {
      const id = match[1]
      if (id && !seenVariants.has(id)) {
        errors.push(`${at}: previews.tsx imports "${id}", which is undefined`)
      }
    }
  }
}

for (const entry of readdirSync(componentsDir, { withFileTypes: true })) {
  if (entry.isDirectory() && !seenSlugs.has(entry.name)) {
    errors.push(
      `components/${entry.name}: folder is not registered in definitions.ts`
    )
  }
}

const variantTotal = definitions.reduce(
  (total, definition) => total + definition.variants.length,
  0
)

for (const warning of warnings) console.warn(`warn  ${warning}`)
for (const error of errors) console.error(`error ${error}`)
console.log(
  `\n${definitions.length} components, ${variantTotal} variants: ` +
    `${errors.length} errors, ${warnings.length} warnings`
)

if (errors.length > 0) process.exit(1)
