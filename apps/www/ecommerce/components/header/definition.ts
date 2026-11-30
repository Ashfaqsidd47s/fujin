import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "header",
  name: "Header",
  category: "navigation",
  summary:
    "The store's masthead: logo, primary navigation, search, account and cart, and how it behaves as the page scrolls.",
  guidance: [
    "The header never moves the page. Compacting, hiding and colour changes use transform, opacity or a bar inside a box that keeps its height, so content never jumps under the pointer.",
    "Scroll behaviour is read once per frame and ignores movements under 4px; near the top of the page the full header always shows.",
    "The cart count is part of the cart link's name (“Cart, 2 items”). The visible badge is decoration and pops when the count changes.",
    "Every control is at least 40px square and keeps a solid focus ring in the bar's own text colour, so the ring survives a bar that sits over a photograph.",
    "Below `lg` every variant becomes logo, search and cart, with the navigation in a drawer from the left. Nothing depends on hover.",
    "Reduced motion makes compacting, hiding and unfolding instant; only colour and opacity fades remain.",
  ],
  variants: [
    {
      id: "inline",
      name: "Inline",
      description:
        "Logo, navigation and utilities on one sticky row. After 80px of scroll the bar tightens from 72px (64px on phones) to 56px, the wordmark scales down and a hairline appears, giving the page back a little room without losing the menu. The safe default for catalogues with five to eight top-level links.",
      motion:
        "Scroll past 80px: the bar's height, the wordmark's scale (to 0.86) and the bottom border's colour transition together over 250ms (ease-in-out). The page does not move, because the bar shrinks inside a box that keeps its full height. Adding to the bag pops the count badge with a snappy spring. Reduced motion: the bar compacts instantly and the badge changes without scaling.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "sticky header mode `reduce-logo-size`, one of its four sticky modes",
        },
        {
          theme: "Hyper (Ceramide)",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper/presets/ceramide",
          note: "always-sticky header with `data-collapse-on-scroll`, 250ms header transition",
        },
      ],
      height: 760,
    },
    {
      id: "centered-logo",
      name: "Centred logo",
      description:
        "Two rows on desktop: the wordmark centred between search on the left and account and cart on the right, with the navigation on its own row beneath. The search icon grows into a field where it stands and lists matching products as you type. Suits brand-led stores whose name is the strongest thing on the page.",
      motion:
        "Opening search reveals the field with clip-path from a 40px circle over the icon to its full width (300ms, ease-out-quint); closing reverses it faster (200ms, ease-in). Nothing beside it reflows. Escape, the close button or leaving the field closes it, and focus returns to the icon; the typed query is kept. Reduced motion: the field fades in place without the clip.",
      references: [
        {
          theme: "Combine",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/combine/presets/combine",
          note: "two-row header",
        },
      ],
      height: 760,
    },
    {
      id: "transparent-overlay",
      name: "Transparent over the hero",
      description:
        "Sits clear over a full-bleed photograph with white text and a soft top scrim, then turns into a normal solid bar once the hero has slid a header's height beneath it. For image-led home pages; check the photograph behind the bar for contrast, and never use it over busy imagery.",
      motion:
        "When the hero passes under the bar, a background layer fades in (300ms, ease-in-out) while the text and icons cross-fade from white to the theme's foreground and the cart badge inverts. Only colour and opacity change, so nothing jumps. Reduced motion: unchanged, since nothing moves.",
      references: [
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "`allow-transparent-header` on the slideshow, solid once sticky",
        },
        {
          theme: "Blum",
          by: "eComX",
          url: "https://themes.shopify.com/themes/blum",
          note: "`is-header-transparent` over the hero",
        },
        {
          theme: "Whisk",
          by: "Coquelicot",
          url: "https://themes.shopify.com/themes/whisk/presets/whisk",
          note: "transparent header with a reduced-motion class on the section",
        },
      ],
      height: 760,
    },
    {
      id: "hide-on-scroll",
      name: "Hide on scroll",
      description:
        "Slips out of view while the shopper scrolls down and comes back on the first scroll up. It stays put while its Shop menu is open or anything inside it has keyboard focus, and focusing it from the keyboard brings it back. Gives long pages and small screens their height back.",
      motion:
        "Scrolling down past 160px: the bar translates up by its own height (200ms, ease-in). Any upward scroll of 4px or more: it slides back (250ms, ease-out-quint). Transform only, so it never causes layout shift. Reduced motion: it shows and hides instantly.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "sticky mode `on-scroll-up`, and a header that stays while a menu is open",
        },
        {
          theme: "Stretch",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/stretch",
          note: "`x-header hide-on-scroll`",
        },
        {
          theme: "Flux (Tinki)",
          by: "Mana Themes",
          url: "https://themes.shopify.com/themes/flux/presets/tinki",
          note: "reveal on scroll up, transform-based",
        },
      ],
      height: 760,
    },
    {
      id: "sidebar",
      name: "Sidebar",
      description:
        "On wide screens the navigation lives in a fixed left column: wordmark, search, departments and utilities, with each department unfolding a sub-panel of links and a featured product beside it. Below `lg` it becomes a top bar with a drawer. For editorial or design-led stores with few departments and room to spare on desktop.",
      motion:
        "Choosing a department unfolds its panel from the sidebar's edge with clip-path (300ms, ease-out-quint) while its contents fade in 75ms behind; switching departments swaps panels, and the page behind dims (300ms). Closing is faster (200ms, ease-in). Escape and Arrow Left close and return focus to the department; Arrow Right opens and moves into the panel. Reduced motion: panels appear without the unfold.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian/presets/radian",
          note: "`header_sidebar`: navigation in a side panel with sub-panels",
        },
        {
          theme: "Split",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/split/presets/split",
          note: "sidebar header",
        },
      ],
      height: 760,
    },
  ],
}
