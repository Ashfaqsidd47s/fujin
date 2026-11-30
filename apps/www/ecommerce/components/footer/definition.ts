import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "footer",
  name: "Footer",
  category: "navigation",
  summary:
    "The end of every page: secondary navigation, newsletter sign-up, policies, markets and payment methods.",
  guidance: [
    "Every link is a real link of at least 24px height, grouped under a heading or in a labelled list, and the footer has its own “Footer” navigation landmark.",
    "On phones the footer gets shorter, not smaller: link columns fold into an accordion with 48px rows, and nothing is hidden that the desktop footer shows.",
    "A newsletter field keeps what was typed when it fails, says what is wrong next to the field, and its success message takes the form's place without changing the footer's height.",
    "Payment methods are neutral text chips, never brand logos, and sit in a list labelled “Payment methods we accept”.",
    "Social links name the network in words; a generic glyph may sit beside the name but never replaces it.",
    "Effects never cost access: a footer that animates or sits beneath the page is an ordinary, fully visible footer under reduced motion, and focusing any link brings it fully into view.",
  ],
  variants: [
    {
      id: "columns-newsletter",
      name: "Columns and newsletter",
      description:
        "The complete footer: a serif newsletter pitch with a working sign-up, four link columns, the country and language menus, social links, policy links and payment chips. Below `md` the columns become one accordion, so a phone scrolls past four rows instead of twenty links. The default for any store with a real catalogue and a mailing list.",
      motion:
        "Submitting shows a spinner in the button (no layout change) for the length of the request; the success message rises 8px and fades in (250ms, ease-out-quint) while the form fades out (150ms) in the same grid cell. Accordion rows open by height (200ms, ease-out) with the chevron turning 180°. Link underlines grow from the left on hover (250ms, ease-out-quint). Reduced motion: the accordion and underlines change instantly; the message only fades.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "footer section with menus, newsletter, social links, payment icons and localization",
        },
        {
          theme: "Be Yours",
          by: "RoarTheme",
          url: "https://themes.shopify.com/themes/be-yours",
          note: "`footer-accordion`: link columns fold into an accordion on mobile",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "`footer-details`, the same mobile disclosure built on details elements",
        },
      ],
      height: 760,
    },
    {
      id: "wordmark",
      name: "Giant wordmark",
      description:
        "An inverted footer with a short statement, one compact row of links and the legal line, closed by the store's name set exactly as wide as the page. The size is measured and refitted on every resize, so the name never wraps or overflows at any width. For brands whose name is their strongest asset; it needs a short name (Halvard has seven letters) to stay legible on a phone.",
      motion:
        "The first time half of the name is in view, each letter rises from below a mask (700ms, ease-out-quint), 40ms after the one before, so the whole name settles in under a second. It plays once. Reduced motion: the letters are in place from the first paint, with no hidden state at all.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian/presets/radian",
          note: "`footer-wordmark`: the giant logo repeated in the footer",
        },
        {
          theme: "Shapes",
          by: "Switch",
          url: "https://themes.shopify.com/themes/shapes",
          note: "`hero_logo` placed in the footer group",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "`jumbo-text` block: display text fitted to the full width, with reduced-motion handling",
        },
        {
          theme: "Shine",
          by: "eComX",
          url: "https://themes.shopify.com/themes/shine/presets/shine",
          note: "`fullwidth_logo` in the footer",
        },
      ],
      height: 760,
    },
    {
      id: "minimal-centered",
      name: "Minimal, centred",
      description:
        "Everything on one centred axis: the logo and tagline, a single row of six links, three social links and the legal line. No columns and no forms. For small, focused catalogues and brand sites where a full directory would outweigh the shop itself; pair it with a newsletter section above if sign-ups matter.",
      motion:
        "None beyond feedback: link underlines grow from the left on hover (250ms, ease-out-quint) and social pills darken their border and text (150ms). Reduced motion: both change instantly.",
      references: [],
      height: 760,
    },
    {
      id: "reveal",
      name: "Reveal",
      description:
        "The page scrolls away like a lifted sheet, rounded and shadowed at its lower edge, uncovering a footer that was waiting beneath it. The footer carries a showroom address, hours and a “Book a visit” action beside its link columns. It only does this when the footer fits the viewport with 80px to spare; on short screens, on most phones and with reduced motion it is an ordinary footer. Suits image-led stores that end pages with an invitation rather than a directory.",
      motion:
        "Scroll-linked, no duration: while the footer is uncovered, its content drifts 64px down into place and rises from 40% to full opacity, read once per animation frame and written as a transform. The page itself moves only with the scroll. Focusing a link in a covered footer scrolls to the end so the focus is never hidden. Reduced motion: an ordinary static footer, no pinning and no drift.",
      references: [
        {
          theme: "Palo Alto",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/palo-alto",
          note: "`footer-effect.js`, the footer reveal effect",
        },
        {
          theme: "Wonder",
          by: "UX Experts",
          url: "https://themes.shopify.com/themes/wonder",
          note: "`wt-footer--scroll-effect`: a footer revealed on scroll",
        },
      ],
      height: 760,
    },
  ],
}
