import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "trust-badges",
  name: "Trust badges",
  category: "product",
  summary:
    "Guarantees, payment methods and reassurance near the purchase action.",
  guidance: [
    "Badges sit directly under the add button, where the doubt they answer arises; never in a separate band further down the page.",
    "Every badge states a specific, checkable promise (60 nights, ten years, two people) and the detail behind it agrees with the policy it links to.",
    "Payment methods are named in neutral text chips, never brand logos, so they read in any theme and in dark mode.",
    "Detail opens on click, tap or keyboard and closes with Escape; nothing is reachable only by hovering.",
    "Motion confirms rather than decorates: a tick drawn once, an amount that rolls when it changes. Under reduced motion every badge is simply there.",
  ],
  variants: [
    {
      id: "payment-row",
      name: "Payment row",
      description:
        "A secure-checkout line, the accepted payment methods as quiet text chips and an instalment amount that follows the quantity. The default for any store: it answers how will I pay and is it safe in one glance, without a wall of logos.",
      motion:
        "When the quantity changes, the instalment amount lifts out as the new one rises in (250ms, ease-out). The add button swaps to a tick and Added to bag (150ms) for two seconds. Reduced motion: the amount and label cross-fade without moving.",
      references: [
        {
          theme: "Hyper (Trove preset)",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper/presets/trove",
          note: "trust points under the add-to-cart button: free returns, secure payment and payment methods",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "payment-icons block that can be placed in the product information",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "payment-terms (instalments) shown in the buy box",
        },
      ],
      height: 420,
    },
    {
      id: "guarantees",
      name: "Guarantees",
      description:
        "Three guarantees, each an icon, a title and a one-line summary; tapping one opens a popover with the detail, the terms and a link to the full policy. For considered, expensive purchases (furniture, mattresses, appliances) where delivery, returns and longevity decide the sale.",
      motion:
        "The popover scales from 95% and fades in from its badge (250ms, ease-out) and leaves faster (150ms, ease-in); the badge's chevron turns 180° (250ms). Reduced motion: the popover only fades and the chevron does not turn.",
      references: [
        {
          theme: "Bullet",
          by: "OpenThinking",
          url: "https://themes.shopify.com/themes/bullet",
          note: "gs_guarantee: three icon guarantees (free shipping, free returns, secure payments)",
        },
        {
          theme: "Be Yours",
          by: "RoarTheme",
          url: "https://themes.shopify.com/themes/be-yours",
          note: "trust points under the add-to-cart button: a 30-day free trial, gift wrapping and a three-year warranty",
        },
      ],
      height: 420,
    },
    {
      id: "checklist",
      name: "Quality checklist",
      description:
        "A short list of quality facts beside a product photograph, each with a tick and one line of evidence. For brands whose case is how the thing is made (cloth, construction, repairs); keep it to facts the product page already states.",
      motion:
        "The first time the list is well into view, the ticks draw themselves one after another (350ms each, ease-out, 120ms apart, all five within a second). The page renders them already drawn, so nothing is missing without script. Reduced motion: the ticks are simply there.",
      references: [
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "checklist section: an image beside quality lines with check icons",
        },
        {
          theme: "Shapes",
          by: "Switch",
          url: "https://themes.shopify.com/themes/shapes",
          note: "a value and claims checklist (cruelty free, alcohol free, paraben free)",
        },
      ],
      height: 420,
    },
  ],
}
