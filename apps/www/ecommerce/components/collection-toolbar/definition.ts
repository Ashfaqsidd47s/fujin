import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "collection-toolbar",
  name: "Collection toolbar",
  category: "collection",
  summary:
    "Result count, sort order, grid density and the filters currently applied.",
  guidance: [
    "The result count is always visible and changes with the grid; a polite live region reads it once per change.",
    "The current sort is written on its control ('Sort by: Price, low to high'), not only inside the menu, so the order of the grid is never a mystery.",
    "Choosing a sort closes its menu at once; filter menus stay open, because shoppers usually tick more than one.",
    "Removing a chip moves focus to the next chip, or to the page heading when the last one goes, never to the top of the page.",
    "Toolbars stay in reach: sticky under the header on desktop, pinned to the bottom edge above the safe area on phones, and always leaving the last row of the grid uncovered.",
    "Layout choices adapt to the screen: one or two columns on a phone, two to four on larger screens, and the pressed choice cannot be unpressed into no choice at all.",
  ],
  variants: [
    {
      id: "sort-and-chips",
      name: "Sort and chips",
      description:
        "A sticky row with the result count, a Filter menu of checkable values with counts, and a Sort menu that names the current order. Applied filters sit underneath as chips labelled with their facet ('Category: Pantry'); one tap removes a chip and the rest close ranks. Choose it as the default toolbar for a collection that arrives with filters already on, such as a 'Coffee and pantry' link from the menu.",
      motion:
        "A removed chip shrinks to 85% and fades (150ms, ease-in) while the chips after it slide into its place (250ms, ease-in-out); a new chip grows in (250ms, ease-out). The count rolls up or down to its new value (250ms, ease-out). The grid cross-fades to its new contents and order (out 150ms, in 250ms). Menus scale and fade from their trigger. Reduced motion: chips and digits fade without moving; the grid cross-fade stays as opacity only.",
      references: [
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "sort as a popover from the toolbar (facets-sort-popover)",
        },
        {
          theme: "Split",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/split",
          note: "active-filter chips with a remove control (facet-remove)",
        },
        {
          theme: "Purity",
          by: "Nextsky",
          url: "https://themes.shopify.com/themes/purity",
          note: "the sort options a shopper expects: best selling, featured, price both ways",
        },
      ],
      height: 720,
    },
    {
      id: "density-toggle",
      name: "Density toggle",
      description:
        "Shopper-chosen columns (two, three or four on larger screens, one or two on phones) and a grid or list switch. The list adds each product's blurb, colours, orderable sizes and stock to the row. Choose it for visual catalogues where some shoppers browse by photograph and others compare details, such as apparel.",
      motion:
        "Changing columns, every card travels and resizes to its new cell (400ms, ease-in-out) instead of snapping. Switching between grid and list, the photographs travel and resize the same way while the text fades in at its new place after 200ms (250ms, ease-out), so it never slides across an image. Reduced motion: cards snap to their new layout with no movement.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          note: "grid-density-controls: shopper-chosen grid columns",
        },
        {
          theme: "Tokyo",
          by: "Truly Fine Pixels",
          url: "https://themes.shopify.com/themes/tokyo",
          note: "product-layout-switch between grid and list",
        },
        {
          theme: "Stretch",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/stretch",
          note: "collection-layout-selector-button, a grid density switch",
        },
      ],
      height: 720,
    },
    {
      id: "mobile-bar",
      name: "Mobile bar",
      description:
        "Filter and Sort pinned to the bottom of a phone screen, where a thumb rests, each opening its own bottom sheet. The filter sheet covers most of the screen with tall rows, swatches and price chips and a pinned 'Show 2 products' button; the sort sheet is a short list that closes on a tap. On larger screens the bar becomes a floating pill. Choose it for mobile-heavy traffic and long grids, where a toolbar at the top scrolls away.",
      motion:
        "Sheets rise from the bottom edge (400ms, ease-out-quint) over a fading backdrop and drop away faster (250ms, ease-in-quart). The count in the Show button rolls as choices change (250ms, ease-out). The bar itself does not move: it is there from the first paint. Reduced motion: sheets appear and disappear in place; the count changes without rolling.",
      references: [
        {
          theme: "Stretch",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/stretch",
          note: "a floating 'Filter' button on mobile (collection-facets-floating-button)",
        },
        {
          theme: "Tokyo",
          by: "Truly Fine Pixels",
          url: "https://themes.shopify.com/themes/tokyo",
          note: "a bottom dock on mobile (mobile_dock); here it carries Filter and Sort",
        },
      ],
      height: 720,
      viewport: "mobile",
    },
  ],
}
