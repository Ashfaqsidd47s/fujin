import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "store-locator",
  name: "Store locator",
  category: "engagement",
  summary:
    "Finding a shop: a searchable list with opening hours and directions.",
  guidance: [
    "'Open now' is computed from each shop's weekly hours on the shop's own clock, and the time zone is stated; it is rendered only after hydration, in a reserved slot, so server and browser never disagree.",
    "Say when a shop closes, not only that it is open: 'Open · closes 6 pm', and 'closes in 30 min' in the final hour, with the dot changing colour as well as the words.",
    "The list is the primary interface and works without the map; every pin is a 40-pixel button with a full name ('2. Alberta, open now'), and choosing a pin or a row selects the other.",
    "Search matches area, street and postcode, and an empty result says plainly where the shops are, with one action to show them all again.",
    "Directions and phone numbers are links, hours are a real table with today marked for screen readers, and nothing depends on a third-party map loading.",
    "The drawn maps here stand in for a real map provider; a store would load its map only when the section is in view, and keep the list usable if it fails.",
  ],
  variants: [
    {
      id: "list-and-map",
      name: "List and map",
      description:
        "A searchable list of cafés beside a map, with an Open now filter. Each row shows the address and today's status and expands to the week's hours, a note on what that café offers, directions and the phone number; choosing a row or a pin highlights the other and brings the row into view. Phones get the map above the list. Choose it for brands with five or more locations in one city. The SVG map is a stylised placeholder for a real map provider (no tiles, libraries or third-party scripts).",
      motion:
        "A chosen pin grows to 120% on a snappy spring (stiffness 520, damping 38) from its tip and gains a name label; the row's details open by height and fade (250ms, ease-out) as the chevron turns. Choosing a pin scrolls its row into view smoothly. Reduced motion: no growth, no smooth scrolling; details appear in place.",
      references: [
        {
          theme: "Keystone",
          url: "https://themes.shopify.com/themes/keystone",
          note: "store_locator section: a map beside a sticky accordion list of stores",
        },
        {
          theme: "Whisk",
          by: "Coquelicot",
          url: "https://themes.shopify.com/themes/whisk",
          note: "map with several locations, their hours, seasonal closures and Get directions",
        },
        {
          theme: "Expanse",
          url: "https://themes.shopify.com/themes/expanse",
          note: "store-locator map section loaded on demand",
        },
      ],
      height: 760,
    },
    {
      id: "featured-store",
      name: "Featured store",
      description:
        "One shop told well: its name set large, a sketch map of the surrounding streets, today's status, the address and phone, the week's hours with today in bold, what that shop offers, and Get directions with Book a fitting where there is a tailor. 'All stores' opens a drawer of every shop with its own open state, each one on its own clock (the Chicago shop keeps Chicago time), and any of them can become the featured shop. Choose it for brands with a flagship and a handful of shops in different cities. The SVG sketch map is a placeholder for a real map provider.",
      motion:
        "The drawer slides in from the right on wide screens and from the bottom on phones (300ms, ease-out; out in 200ms, ease-in). Changing the featured shop fades the old one out (150ms, ease-in) and the new one in (250ms, ease-out). Reduced motion: no slide; the content swaps with a plain fade.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "stockists: a featured store with hours, phone, Book a fitting and Get directions, then All stores in a drawer",
        },
        {
          theme: "Be Yours",
          by: "RoarTheme",
          url: "https://themes.shopify.com/themes/be-yours",
          note: "store locator block with address, weekly hours and Get directions",
        },
      ],
      height: 760,
    },
    {
      id: "pickup-selector",
      name: "Pickup store selector",
      description:
        "The shopper picks a pickup store once, from the header, and every product card then says what that means for it: 'Pickup today', 'Only 2 left', 'Not at Wicker Park. In stock at The Loop' or delivery only. A filter shows just what can be collected there, and the header keeps the store's name and closing time in view. Before a store is chosen, each card offers the same selector. Choose it for quick commerce, electronics and grocery, where same-day collection drives the visit. It has no map: the decision is about stock and hours, not geography.",
      motion:
        "The selector scales and fades in from the header control (150ms, ease-out) and its chevron turns. Availability lines fade and rise 4px into place (150ms, ease-out) when the store changes; card heights are reserved, so the grid never shifts. Reduced motion: lines change in place with no rise.",
      references: [
        {
          theme: "Poco",
          by: "Webibazaar Templates",
          url: "https://themes.shopify.com/themes/poco",
          note: "header store-selector ('Select pickup location') and cards that say 'Choose a store to see availability'",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "pickup availability shown against the product, with each store's status",
        },
      ],
      height: 760,
    },
  ],
}
