import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "back-to-top",
  name: "Back to top",
  category: "navigation",
  summary: "A quiet way back up a long collection or product page.",
  guidance: [
    "It stays out of the way until it is useful: nothing shows in the first screen of the page, and it never covers the page while the shopper is reading near the top.",
    "Going back up moves keyboard focus too, to a target at the very start of the page, so the next Tab continues from the logo instead of from the bottom of the page.",
    "The return is a smooth scroll for most people and an instant jump with reduced motion; showing and hiding fall back to a plain fade.",
    "A hidden button is never a hidden tab stop: it is either inert while hidden, or it shows itself the moment it receives focus.",
    "It has a real name (“Back to top”), a target of at least 44px and a solid focus ring, and it sits in the bottom corner or centre where a thumb can reach it.",
  ],
  variants: [
    {
      id: "fade-button",
      name: "Fade-in button",
      description:
        "A round arrow button in the bottom-right corner that appears once the shopper has scrolled one full screen. The familiar, low-cost choice for long collection pages and journal articles.",
      motion:
        "Passing one viewport of scroll: the button rises 12px and fades in (250ms, ease-out-quint); scrolling back above it, it drops and fades out faster (150ms, ease-in). Pressing it scrolls smoothly to the top (the browser's own smooth scroll) and focuses the top of the page. Reduced motion: it fades without moving, and the return is an instant jump.",
      references: [
        {
          theme: "Toyo",
          by: "MUUP",
          url: "https://themes.shopify.com/themes/toyo",
          note: "`scroll-to-top` button",
        },
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea/presets/purevea",
          note: "`scroll-top-button`",
        },
        {
          theme: "Reformation",
          by: "Fuel Themes",
          url: "https://themes.shopify.com/themes/reformation",
          note: "back-to-top button",
        },
      ],
      height: 620,
    },
    {
      id: "progress-ring",
      name: "Progress ring",
      description:
        "The same corner button with a thin ring around its edge that fills as the page is read, so it doubles as a quiet sense of how much is left. Suits long editorial pages and lookbooks, where position in the page is worth showing; on short pages the ring jumps too quickly to mean anything.",
      motion:
        "The ring is tied directly to scroll position (no duration or easing; it simply tracks the scroll), drawn from the top clockwise. The button itself appears and leaves like the fade-in button (rise 12px, 250ms ease-out-quint in; 150ms ease-in out), and the arrow nudges up 2px on hover (150ms). Reduced motion: the ring still tracks the scroll, because the shopper drives it; the button only fades and the return is instant.",
      references: [
        {
          theme: "Electro",
          by: "eComX",
          url: "https://themes.shopify.com/themes/electro/presets/electro",
          note: "floating back-to-top button shown after 10% of the page (`data-show-after=10`); the ring is this variant's addition",
        },
        {
          theme: "Shine",
          by: "eComX",
          url: "https://themes.shopify.com/themes/shine/presets/shine",
          note: "the same floating back-to-top button",
        },
      ],
      height: 620,
    },
    {
      id: "scroll-up-pill",
      name: "Scroll-up pill",
      description:
        "A labelled “Back to top” pill at the bottom centre that appears only while the shopper is scrolling back up past the first screen, which is exactly when they are looking for the top. Scrolling down or three seconds of stillness tuck it away; hovering or focusing it holds it. For mobile-heavy stores with infinite or very long grids, where a permanent button would sit over products.",
      motion:
        "Any upward scroll of 4px or more: the pill rises 16px and fades in (250ms, ease-out-quint). Scrolling down or 3s without scrolling up: it drops and fades (150ms, ease-in). Smooth scroll to the top on press. Reduced motion: it fades in place, and the return is instant.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "the `on-scroll-up` logic of its sticky header (compare scroll positions once per frame, reveal on the way up), applied here to the way back",
        },
      ],
      height: 620,
    },
  ],
}
