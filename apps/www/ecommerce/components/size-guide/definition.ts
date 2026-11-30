import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "size-guide",
  name: "Size guide",
  category: "product",
  summary:
    "Measurement tables and fit help, opened without leaving the product.",
  guidance: [
    "The trigger sits on the same line as the size label, where the doubt arises, and the guide opens over the product so nothing chosen is lost.",
    "The size already chosen in the buy box is marked in the guide, and a recommendation lands in the buy box with one tap.",
    "Centimetres and inches switch in place, and the choice holds for the visit: closing and reopening the guide keeps it.",
    "Tables are real tables with row and column headers. On phones a wide table scrolls sideways inside the guide, with the size column pinned; the page itself never does.",
    "A sold-out size is never recommended in silence: the guide says so and offers the nearest sizes either side.",
    "Hover tints and previews only help reading. Every choice works by tap and by keyboard, and Escape closes the guide and returns focus to its link.",
  ],
  variants: [
    {
      id: "table-dialog",
      name: "Table dialog",
      description:
        "A measurement table in a dialog, with a cm and inch switch and UK, US and EU equivalents. The row and column under the pointer are tinted so a shopper can follow a size across to a measurement, and the size already chosen in the buy box is marked. The standard choice for apparel with a conventional size run.",
      motion:
        "The dialog scales up from 95% and fades in (150ms, ease-out). The unit switch's thumb slides on a snappy spring and the figures cross-fade (150ms). Row and column tints fade in 150ms. Reduced motion: the thumb jumps and the dialog appears at once.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "a size chart popup opened from the product page",
        },
        {
          theme: "Seventh",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/seventh",
          note: "a size chart link beside the product options",
        },
        {
          theme: "Cornerstone",
          by: "Fluorescent Design Inc.",
          url: "https://themes.shopify.com/themes/cornerstone",
          note: "an information popup for size charts (from its documentation); the pointer crosshair and unit switch are ours",
        },
      ],
      height: 760,
    },
    {
      id: "fit-finder",
      name: "Fit finder",
      description:
        "A drawer that asks height, weight and how the shopper likes a coat to fit, then recommends one size with the reason, and one tap puts it in the buy box. If the recommended size is sold out it says so and offers the nearest closer and roomier sizes. For tailoring and outerwear, where a chart of body measurements leaves most people guessing.",
      motion:
        "The drawer slides in from the right on desktop and up from the bottom on phones (300ms in, ease-out; 200ms out, ease-in). The recommendation rises 8px and fades in (250ms, ease-out); changing an answer fades it out (150ms, ease-in) because it is no longer true. The unit switch's thumb slides on a snappy spring. Reduced motion: the drawer appears at once and the recommendation only fades.",
      references: [
        {
          theme: "Avone (ThemeForest)",
          note: "size charts set per product, brand or type, which is the data a finder reads. No theme in the research ships a fit recommender; this variant is built from first principles",
        },
      ],
      height: 760,
    },
    {
      id: "how-to-measure",
      name: "How to measure",
      description:
        "A dialog with two tabs: the size chart, and a measuring guide whose line drawing of the garment shows where each tape goes. Choosing a step draws that measurement on the diagram. For cuts where the number on the label means a body measurement shoppers rarely know, such as jeans by waist size.",
      motion:
        "The dialog scales up from 95% and fades in (150ms, ease-out). The tab underline slides (200ms, ease-out). Choosing a measurement draws its line across the diagram (400ms, ease-out) while the others stay as faint dashes; its number fills in 150ms. Reduced motion: the line appears whole, the underline jumps and the dialog appears at once.",
      references: [
        {
          theme: "Cornerstone",
          by: "Fluorescent Design Inc.",
          url: "https://themes.shopify.com/themes/cornerstone",
          note: "an information popup for size charts and care guides (from its documentation)",
        },
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "a size chart on the product page. The tabbed guide and drawn diagram have no theme precedent in the research",
        },
      ],
      height: 760,
    },
  ],
}
