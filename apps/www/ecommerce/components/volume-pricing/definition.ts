import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "volume-pricing",
  name: "Volume pricing",
  category: "product",
  summary: "Buy-more-save-more tiers and multipacks.",
  guidance: [
    "Every figure comes from one calculation: the unit price is rounded to the cent once, the total is that price times the quantity, and the saving is the difference from the full price. What the cards, the table and the button say always adds up.",
    "Savings are stated in money and in percent, side by side. A percentage alone hides how much is actually saved; a money figure alone hides how good the deal is.",
    "The price the shopper is agreeing to is on the add button and changes the moment the quantity does.",
    "The smallest quantity is the default. Nothing is pre-selected to steer the shopper into a bigger pack, and a 'most popular' label is the only nudge.",
    "Terms sit next to the choice: what the discount applies to, and any cap on quantity, in a sentence rather than an asterisk.",
  ],
  variants: [
    {
      id: "tier-cards",
      name: "Pack cards",
      description:
        "Three radio cards for one, two or three bags, each with its total, per-bag price, per-cup price and the saving in money and percent; one is marked most popular. For consumables sold in natural multiples, where the shopper is choosing a pack rather than typing a number.",
      motion:
        "The chosen card's border darkens and its radio dot scales in (150ms, ease-out). The add button carries the pack's total; on press its label rises out for a spinner, then a tick (150ms, ease-out), and the bag badge pops on a snappy spring. Reduced motion: the dot appears without scaling and the label swaps with a fade.",
      references: [
        {
          theme: "Flux",
          by: "Mana Themes",
          url: "https://themes.shopify.com/themes/flux",
          note: "quantity-breaks block with a per-item price, a saving value and a per-serving price",
        },
        {
          theme: "Ecomus",
          by: "The4",
          url: "https://themeforest.net/item/ecomus-ultimate-shopify-os-20-theme/50243724",
          note: "volume discount listed among the product-page features",
        },
      ],
      height: 560,
    },
    {
      id: "tier-table",
      name: "Quantity-break table",
      description:
        "A compact table of quantity breaks (price each and saving per unit from 5, 10 and 25) above a quantity stepper. The row that applies follows the stepper, any row sets the quantity, and a summary shows quantity × price, the full-price total and the saving. For team, office and wholesale orders where shoppers type a number rather than pick a pack.",
      motion:
        "When the quantity crosses a break, the highlighted row moves by background colour (150ms) and the summary figures change in place; nothing slides, so the numbers stay readable while the shopper steps. The add button swaps label, spinner and tick (150ms, ease-out). Reduced motion: unchanged apart from the button's 4px rise.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "volume-pricing-info snippet beside the quantity selector",
        },
        {
          theme: "Shopify volume pricing",
          by: "Shopify",
          note: "the reference pattern: a 'volume pricing available' note, a list of minimum quantities with a price each, and quantity rules that refresh with the variant",
        },
      ],
      height: 560,
    },
    {
      id: "nudge",
      name: "Next-tier nudge",
      description:
        "A plain quantity stepper with one sentence above it that always says what the shopper is saving now and exactly what one more would cost and save ('Add 1 more to save 15%: three for $117.30'), over a progress line marked at each break. The marker labels set the quantity directly. For gifts and small consumables where the shopper starts at one and a single extra unit is a real decision.",
      motion:
        "On every change the sentence crossfades with a 4px rise (250ms in, ease-out; 150ms out, ease-in) in a box with reserved height, and is read out politely. The line's fill grows by scaleX (400ms, ease-out) and reached markers fill and show a tick (250ms colour). Reduced motion: the fill and sentence change instantly, with no rise.",
      references: [
        {
          theme: "Sleek",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/sleek",
          note: "a live 'Add [count] more to unlock' message that counts down to a discount tier",
        },
        {
          theme: "Wonder",
          by: "UX Experts",
          url: "https://themes.shopify.com/themes/wonder",
          note: "discount-progress-bar: a tiered-discount meter rather than a single free-shipping bar",
        },
        {
          theme: "Flux",
          by: "Mana Themes",
          url: "https://themes.shopify.com/themes/flux",
          note: "quantity breaks that state the saving per tier",
        },
      ],
      height: 560,
    },
  ],
}
