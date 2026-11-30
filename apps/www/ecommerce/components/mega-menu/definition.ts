import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "mega-menu",
  name: "Mega menu",
  category: "navigation",
  summary:
    "The wide dropdown that lays a whole department out at once, with room for promotions and imagery.",
  guidance: [
    "Hover opens after a 150ms intent delay; keyboard focus, click, Enter, Space and Arrow Down open at once. Nothing is reachable by hover alone.",
    "The pointer can cut diagonally from a trigger into its panel: while it is heading for the panel, crossing another trigger does not switch, and leaving gives a 300ms grace period before closing.",
    "A menu opened by click or key stays until it is dismissed: Escape (focus returns to the trigger), a press outside, the trigger again, or choosing a link.",
    "Closed panels are inert as well as clipped, so they can never be tabbed into or clicked through. The open department is marked under its trigger and in `aria-expanded`.",
    "Below `lg` the same triggers become a sideways-scrolling row, and a tap opens the panel full width, scrollable within the viewport.",
    "Panels reveal top-down with clip-path in 360ms (ease-out) and close in 200ms (ease-in); moving between open panels swaps them instantly and only the new content fades. Reduced motion: a plain fade.",
  ],
  variants: [
    {
      id: "columns-with-promo",
      name: "Columns with promotions",
      description:
        "Three columns of links beside two campaign tiles: the most common mega menu, with in-menu promotions listed by 63 of 68 surveyed themes. Choose it for apparel and lifestyle catalogues, where the season's story sells as well as the category tree does.",
      motion:
        "The panel unclips from the top (360ms, ease-out-quint) while its content fades in over 270ms; it closes in 200ms (ease-in). Promotion photographs zoom to 1.05 over 1.5s under the pointer. Reduced motion: the panel fades, and the photographs do not zoom.",
      references: [
        {
          theme: "Tokyo",
          by: "Truly Fine Pixels",
          url: "https://themes.shopify.com/themes/tokyo/presets/torque",
          note: "`mega-menu-column` link columns with a `mega-menu-feature` media tile",
        },
        {
          theme: "Whisk",
          by: "Coquelicot",
          url: "https://themes.shopify.com/themes/whisk/presets/whisk",
          note: "`mega-menu-promos`, including a promotional card inside the menu",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "link lists plus `mega-menu__promo` images, opened on hover",
        },
      ],
      height: 760,
    },
    {
      id: "tabbed-departments",
      name: "Tabbed departments",
      description:
        "One Shop trigger opens a panel with the departments listed down the left. Hovering or focusing a department swaps the right side to its sub-categories, each with a thumbnail and a “From $” price, beside a staff pick. The last tab is an A–Z index of every product: Cornerstone's brand index, adapted because this store sells a single brand. For large catalogues whose tree is too deep for one screen.",
      motion:
        "Changing department fades the new content in while it slides 8px from the right (250ms, ease-out), and the selection line slides along the list (200ms). A hovered department takes over at once, unless the pointer is heading diagonally into the content (inside the triangle to its left edge); then it waits 120ms for the pointer to rest. Arrow keys move between departments and select them. Reduced motion: content fades, the line jumps.",
      references: [
        {
          theme: "Multi",
          by: "Mile High Themes",
          url: "https://themes.shopify.com/themes/multi/presets/multi",
          note: "sub-category thumbnails with a starting price, and a Staff Picks panel",
        },
        {
          theme: "Cornerstone (Barista)",
          by: "Fluorescent Design Inc.",
          url: "https://themes.shopify.com/themes/cornerstone/presets/barista",
          note: "alphabetical brand index in the mega menu",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "`menu-sidebar`: a list of top-level categories that switches the panel",
        },
      ],
      height: 760,
    },
    {
      id: "image-swap",
      name: "Image swap",
      description:
        "A typographic list of collections or products, set large in serif, beside one big photograph. Hovering or focusing a line darkens it and cross-fades its photograph in. For small, image-led catalogues such as beauty or interiors, where each line deserves a picture but a grid of tiles would be too busy.",
      motion:
        "The photograph cross-fades over 500ms (ease-in-out) while the incoming one settles from 1.04 to 1; the line's colour changes over 250ms and a small arrow slides in beside its price. Every image is mounted up front, so a swap never waits for a download. Reduced motion: the photographs fade without scaling.",
      references: [
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea/presets/purevea",
          note: "`megamenu-block-image` and `megamenu-block-swap` (the research infers the hover swap from the class names)",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "`collection-links`: a text list of collections with an image preview on hover",
        },
      ],
      height: 760,
    },
    {
      id: "with-products",
      name: "With products",
      description:
        "Sub-category links beside the department's best sellers. Each card shows price, rating and the options Quick add will choose, and adds straight to the bag without leaving the menu. The shortest path from menu to bag, for consumables and repeat purchases where shoppers already know what they want.",
      motion:
        "Quick add swaps its plus for a tick with a quick scale-and-fade (150ms) and fills the button; it resets after 2s. The header's bag count pops with a snappy spring, and a polite live region says what was added. The menu stays open, so several things can be added in a row. Reduced motion: the swaps happen without scaling.",
      references: [
        {
          theme: "Poco",
          by: "Webibazaar Templates",
          url: "https://themes.shopify.com/themes/poco/presets/poco",
          note: "four product cards with quick-add forms inside the header menu",
        },
        {
          theme: "Shine",
          by: "eComX",
          url: "https://themes.shopify.com/themes/shine/presets/shine",
          note: "`menu-products__list` with quick add inside the mega menu",
        },
        {
          theme: "Hyper (Ceramide)",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper/presets/ceramide",
          note: "`menu-product-list`: products inside the mega menu",
        },
      ],
      height: 760,
    },
  ],
}
