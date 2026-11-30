import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "collection-filters",
  name: "Collection filters",
  category: "collection",
  summary: "Faceted filtering by size, colour, price and availability.",
  guidance: [
    "Values in one facet widen the results (Camel or Cream) and facets narrow each other (Camel in size M); every value shows the count it would give with everything else applied.",
    "A value that would empty the grid is dimmed and disabled but stays where it is, so lists never reflow under the pointer.",
    "Every applied filter is also a removable chip outside the filter UI. Removing one moves focus to the next chip, or to the page heading when none are left, never to the top of the page.",
    "The result count is always on screen and a polite live region reads it once per change, so a screen reader hears the effect of a filter without leaving the control.",
    "Price takes exact amounts as well as a slider that works by drag, track click or arrow keys. The grid updates when the thumb is released or the field is left, not on every pixel.",
    "Colour swatches always carry their written name, and a chosen swatch gains a ring and a tick: colour alone never carries the label or the state.",
  ],
  variants: [
    {
      id: "sidebar",
      name: "Sidebar",
      description:
        "Facets in a sticky sidebar beside the grid: an in-stock switch, then accordions for category (with 'Show all'), size boxes, colour swatches and a price range with a slider and two number fields. Results update live and applied filters line up as chips above the grid. On phones the same panel opens in a sheet from the start edge. Choose it for catalogues with several meaningful facets and a desktop audience that compares as it narrows, such as apparel.",
      motion:
        "When the result set changes the grid cross-fades: the old set fades out (150ms, ease-in) as the new one fades in over it (250ms, ease-out). Chips scale and fade in (250ms, ease-out) and out (150ms, ease-in) while their neighbours slide into the gap (250ms, ease-in-out). Accordions open by height with the chevron turning 180° (200ms). The phone sheet slides in from the start edge (400ms, ease-out-quint) and out faster (250ms, ease-in-quart). Reduced motion: the cross-fade stays (opacity only); chips fade without scaling or sliding; accordions and the sheet change instantly.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "facets snippet with a vertical filter layout and a dedicated price-range facet",
        },
        {
          theme: "Borders",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/borders",
          note: "filters-sidebar with swatch lists for colour values",
        },
        {
          theme: "Poco",
          by: "Webibazaar Templates",
          url: "https://themes.shopify.com/themes/poco",
          note: "facets-vertical sidebar with removable active-filter chips",
        },
        {
          theme: "Purity",
          by: "Nextsky",
          url: "https://themes.shopify.com/themes/purity",
          note: "a count on every value, and 'Show more' on long facets",
        },
      ],
      height: 800,
    },
    {
      id: "horizontal-bar",
      name: "Horizontal bar",
      description:
        "A sticky bar above a full-width grid with one popover per facet: category, colour swatches, price bands and availability. Each popover applies choices at once, has its own Clear, and closes with a button that names the result count. On phones the bar scrolls sideways. Choose it when the grid should keep the full width, for wide imagery such as furniture, and when the catalogue has four or five facets at most.",
      motion:
        "Popovers scale up from 95% and fade in from their trigger (200ms, ease-out-quint) and close faster (150ms, ease-in-quart); the trigger's chevron turns 180°. The grid cross-fades on each change (out 150ms ease-in, in 250ms ease-out) and chips scale and fade in and out as in the sidebar. Reduced motion: popovers and chevrons change instantly; the grid cross-fade remains as opacity only.",
      references: [
        {
          theme: "Futurer",
          by: "Xotiny",
          url: "https://themes.shopify.com/themes/futurer",
          note: "facets-horizontal: a filter bar of per-facet fields with counts, beside a separate mobile drawer",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "the facets snippet's horizontal layout",
        },
        {
          theme: "Whisk",
          by: "Coquelicot",
          url: "https://themes.shopify.com/themes/whisk",
          note: "active-filter chips with a remove control under the bar",
        },
      ],
      height: 800,
    },
    {
      id: "drawer",
      name: "Filter and sort drawer",
      description:
        "One 'Filter and sort' button opens a drawer whose first screen lists sort, each facet with a summary of what is chosen, and an in-stock switch. Tapping a facet drills into its own screen with a back button. Choices apply at once and a pinned footer offers 'Clear all' and 'View 5 products'. Choose it for small screens and for catalogues where the grid should have the whole page, such as beauty and skin care.",
      motion:
        "The drawer slides in from the end edge (400ms, ease-out-quint) and out faster (250ms, ease-in-quart). Drilling in, the facet screen slides in from the end edge while the list drifts 30% the other way and fades (250ms, ease-in-out); Back reverses it. The count in the footer button rolls up as it changes (250ms, ease-out). Reduced motion: the drawer appears without sliding, screens cross-fade in place, and the count changes without rolling.",
      references: [
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "filters-drawer with facet-drill keyframes; the drill-down sub-panels are inferred from those keyframe names",
        },
        {
          theme: "Purity",
          by: "Nextsky",
          url: "https://themes.shopify.com/themes/purity",
          note: "one 'Filters and Sort' control opening a panel with counts and a Clear All button",
        },
        {
          theme: "Blaze",
          by: "Almost Perfect Studio",
          url: "https://themes.shopify.com/themes/blaze",
          note: "filter drawer with an active-filter count badge; sort lives in the same panel",
        },
      ],
      height: 800,
    },
    {
      id: "quick-chips",
      name: "Quick chips",
      description:
        "A single scrollable row of one-tap chips for the most-used filters: in stock, on sale, new, under $200, then the categories. Each chip shows its count, toggles on a second tap, and is dimmed when it would leave nothing. Choose it for small, browsable catalogues and for mobile-heavy traffic, where a filter panel is more ceremony than the catalogue needs; pair it with a full drawer when there are more facets than fit in a row.",
      motion:
        "A chip's plus turns into a tick with a quick scale-and-fade (150ms). Cards that no longer match fade and shrink slightly (150ms, ease-in); the remaining cards glide to their new cells on a soft spring (stiffness 260, damping 30); returning cards fade and grow in (250ms, ease-out). Arrow buttons page the chip row with smooth scrolling. Reduced motion: cards fade in and out without moving or scaling, and the row scrolls instantly.",
      references: [
        {
          theme: "Zenith",
          by: "Apparent Collective",
          url: "https://themes.shopify.com/themes/zenith",
          note: "pill-shaped filter chips (facet-remove); here the same pill also turns a filter on",
        },
        {
          theme: "Purity",
          by: "Nextsky",
          url: "https://themes.shopify.com/themes/purity",
          note: "a count on every filter value, so a dead end is visible before it is tapped",
        },
      ],
      height: 800,
    },
  ],
}
