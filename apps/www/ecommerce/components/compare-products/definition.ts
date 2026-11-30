import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "compare-products",
  name: "Compare products",
  category: "collection",
  summary:
    "Picking a few products and reading their specifications side by side.",
  guidance: [
    "Comparisons are real tables (or description lists): product names head the columns and spec names head the rows, so a screen reader hears the spec, the product and the value together.",
    "The spec column stays fixed while product columns scroll sideways on small screens; nothing is squeezed until it wraps letter by letter.",
    "A row that does not apply shows an em dash that reads as 'Not applicable', never an empty cell.",
    "Choosing what to compare is always visible: checkboxes and menus on the page, never controls that appear only on hover.",
    "Limits are explained, not enforced silently: picking a fifth product says 'up to four' and leaves the choice with the shopper.",
    "Every product column keeps its price, rating and a working add-to-bag button, so the comparison ends in a decision.",
  ],
  variants: [
    {
      id: "compare-tray",
      name: "Compare tray",
      description:
        "Each card in the grid has a 'Compare' checkbox. Ticked products gather in a tray that rises from the bottom with four slots; 'Compare' opens a dialog with the full specification table. Choose it for catalogues with many similar, spec-heavy products, such as electronics, where shoppers narrow a grid down to a shortlist themselves.",
      motion:
        "The tray slides up from below (400ms, ease-out) when the first product is ticked and drops away (250ms, ease-in) when the last is removed. Each product pops into its slot (scale 90% to 100% on a snappy spring, fade 150ms). The dialog scales from 95% and fades (150ms). Reduced motion: the tray, slots and dialog appear and disappear without moving or scaling.",
      references: [
        {
          theme: "Tokyo",
          by: "Truly Fine Pixels",
          url: "https://themes.shopify.com/themes/tokyo",
          note: "product-compare-checkbox on every card, a compare bar and a product-compare-modal",
        },
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "compare-checkbox, compare-preview and an overlay compare-modal",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "compare checkboxes on cards and a sticky compare bar that opens a side-by-side drawer",
        },
      ],
      height: 780,
    },
    {
      id: "table",
      name: "Specification table",
      description:
        "A fixed side-by-side table of four products, grouped into Sound, Battery, Connectivity and Build, with photos, prices and add-to-bag buttons in the column heads. A 'Show differences only' switch hides rows that are identical for all four and lists what it hid. Choose it for a curated buying guide where the merchant picks the products, such as one product family in several tiers.",
      motion:
        "Toggling 'Show differences only' cross-fades the table: the old set of rows fades out (150ms, ease-in), then the new one fades in (250ms, ease-out). The switch thumb slides. Add to bag swaps its label for a tick and 'Added' (150ms). Reduced motion: the cross-fade stays (opacity only); nothing slides.",
      references: [
        {
          theme: "Tokyo",
          by: "Truly Fine Pixels",
          url: "https://themes.shopify.com/themes/tokyo",
          note: "product_comparison: a side-by-side table with image, title, buy button, price and stock rows",
        },
        {
          theme: "Multi",
          by: "Mile High Themes",
          url: "https://themes.shopify.com/themes/multi",
          note: "a compare drawer listing attributes such as connectivity, dimensions and weight",
        },
        {
          theme: "Electro",
          by: "eComX",
          url: "https://themes.shopify.com/themes/electro",
          note: "'Compare headphones: noise cancelling, battery life and weight, side by side', a table that scrolls sideways",
        },
      ],
      height: 780,
    },
    {
      id: "head-to-head",
      name: "Head to head",
      description:
        "Two products side by side, each chosen from its own menu, with a button to swap sides. Every spec is read line by line; where both match, the value is said once and marked 'both', so the differences stand out. Choose it when the real question is 'this one or that one', such as two tiers of the same product, and on phones, where two columns still fit.",
      motion:
        "Picking a new product fades its column in from 8px below (250ms, ease-out) while the old one fades out (150ms, ease-in). Swapping glides each product, and each of its values, to the other column on a soft spring (stiffness 260, damping 30). Reduced motion: columns swap and change by fading only.",
      references: [
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "compare-switch-dropdown: a menu on each side of the comparison to change the product",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "compare-switch inside its comparison drawer",
        },
      ],
      height: 780,
    },
  ],
}
