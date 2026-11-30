/*
 * The consent model every cookie-consent variant shares. Only the strictly
 * necessary group is on before the shopper chooses; nothing optional is
 * pre-ticked, and "reject" and "accept" each set every optional group at once.
 */

export type CategoryId = "necessary" | "preferences" | "analytics" | "marketing"

export type Consent = Record<CategoryId, boolean>

export type Category = {
  id: CategoryId
  name: string
  /** One sentence, in the shopper's terms: what it does for them. */
  summary: string
  /** What is actually set, for the shopper who wants the detail. */
  cookies: { name: string; purpose: string; lasts: string }[]
  /** Strictly necessary cookies cannot be switched off. */
  locked?: boolean
}

export const categories: Category[] = [
  {
    id: "necessary",
    name: "Strictly necessary",
    summary:
      "Keep your bag, sign-in and checkout working, and remember this choice.",
    cookies: [
      {
        name: "cart",
        purpose: "Holds the items in your bag",
        lasts: "14 days",
      },
      {
        name: "consent",
        purpose: "Remembers the choice you make here",
        lasts: "6 months",
      },
    ],
    locked: true,
  },
  {
    id: "preferences",
    name: "Preferences",
    summary:
      "Remember your currency, your recently viewed products and your wishlist on this device.",
    cookies: [
      {
        name: "currency",
        purpose: "Keeps prices in your currency",
        lasts: "1 year",
      },
      {
        name: "recently_viewed",
        purpose: "Lists the products you looked at",
        lasts: "30 days",
      },
    ],
  },
  {
    id: "analytics",
    name: "Analytics",
    summary:
      "Show us, without your name, which pages are slow or confusing so we can fix them.",
    cookies: [
      {
        name: "_store_visit",
        purpose: "Counts visits and the pages seen",
        lasts: "30 minutes",
      },
      {
        name: "_store_device",
        purpose: "Tells one visit from the next",
        lasts: "1 year",
      },
    ],
  },
  {
    id: "marketing",
    name: "Marketing",
    summary:
      "Let advertising partners show you our products on other sites, and measure whether those ads work.",
    cookies: [
      {
        name: "_ads_click",
        purpose: "Links an ad you clicked to a later order",
        lasts: "90 days",
      },
      {
        name: "_social_px",
        purpose: "Lets social networks show you our products",
        lasts: "90 days",
      },
    ],
  },
]

export const optionalCategories = categories.filter(
  (category) => !category.locked
)

/** Nothing optional before a choice: the state a first visit starts in. */
export const necessaryOnly: Consent = {
  necessary: true,
  preferences: false,
  analytics: false,
  marketing: false,
}

export const acceptAll: Consent = {
  necessary: true,
  preferences: true,
  analytics: true,
  marketing: true,
}

/** "necessary cookies only", "all cookies", or the groups chosen. */
export function describeConsent(consent: Consent) {
  const chosen = optionalCategories.filter((category) => consent[category.id])
  if (chosen.length === 0) return "necessary cookies only"
  if (chosen.length === optionalCategories.length) return "all cookies"
  const names = chosen.map((category) => category.name.toLowerCase())
  return `necessary cookies plus ${names.join(" and ")}`
}
