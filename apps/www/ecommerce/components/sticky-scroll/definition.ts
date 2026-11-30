import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "sticky-scroll",
  name: "Sticky scroll",
  category: "sections",
  summary:
    "Scroll-led storytelling: media that pins while the story moves past it.",
  guidance: [
    "Pinning is plain `position: sticky` and every effect follows the scrollbar; nothing smooths, snaps or takes over native scrolling, and nothing sets state on every scroll frame.",
    "With reduced motion nothing pins and nothing swaps: every variant becomes plain stacked sections, each with its own photograph, in reading order.",
    "On phones the side-by-side layouts become one column with each step's photograph next to its words, so no picture is ever off screen while its text is read.",
    "Each pinned stretch is short (three or four steps) and the section ends with a clear way out: a product line or a link to the collection.",
    "Text is real HTML in the normal reading order, and photographs that only repeat the copy are hidden from screen readers.",
    "Nothing behind `overflow: hidden` wraps a sticky element (it would stop pinning); use `overflow: clip` or none.",
  ],
  variants: [
    {
      id: "pinned-media",
      name: "Pinned media, numbered steps",
      description:
        "Numbered steps scroll on the left while one photograph stays pinned on the right and changes to match the step in view, with a step counter on the photograph. The clearest way to walk through the features of one product.",
      motion:
        "The step crossing the middle of the viewport becomes current (an IntersectionObserver, so state changes once per step, not per frame). Its number fills (250ms colour) and the photograph crossfades: the new one fades in over the old (400ms, ease-out-quint) while settling from 104% scale. Reduced motion and phones: no pinning; each step shows its own photograph.",
      references: [
        {
          theme: "Sleek",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/sleek",
          note: "feature-showcase: a pinned section with a numbered feature list (aria-current) whose panel changes as you scroll",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "images-with-text-scroll: a sticky image with text scrolling beside it",
        },
        {
          theme: "Symmetry",
          by: "Clean Canvas",
          url: "https://themes.shopify.com/themes/symmetry",
          note: "scrolling-image-list: a feature list that drives the image",
        },
      ],
      height: 800,
    },
    {
      id: "stacked-cards",
      name: "Stacked cards",
      description:
        "Full-width cards that pin one step lower than the last, so each new card lands on top of the stack and the edges of the earlier ones stay visible. Suits a sequence with a strong order, such as origin to cup or fibre to garment, where each step is one photograph and a few lines.",
      motion:
        "Pinning is CSS sticky with a 20px step between cards (12px on phones). Scroll-linked: each covered card shrinks by 4% for every card above it, from its top edge, so the stack recedes. Reduced motion: no pinning and no scaling; a plain list of cards.",
      references: [
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "scrolling_cards (scrolling-card-layered): layered cards that stick as you scroll",
        },
        {
          theme: "Seventh",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/seventh",
          note: "a scrolling_cards section",
        },
      ],
      height: 800,
    },
    {
      id: "two-column-images",
      name: "Two pinned image columns",
      description:
        "Two photograph windows pinned at either side while short chapters scroll up between them; each window steps on one frame per chapter, the left upwards and the right downwards. An editorial spread for a making-of story with two pictures per chapter. Needs a wide screen, so below md it becomes chapters with a pair of photographs each.",
      motion:
        "Scroll-linked and stepped: each strip holds still while a chapter is centred and slides one frame between chapters (linear with scroll, over about three quarters of a screen). The two run in opposite directions. Reduced motion and phones: no pinning and no movement; each chapter is followed by its pair.",
      references: [
        {
          theme: "Impression",
          by: "UTD BV",
          url: "https://themes.shopify.com/themes/impression",
          note: "sticky_images: left and right image columns stick while text scrolls between them",
        },
      ],
      height: 800,
    },
    {
      id: "pinned-categories",
      name: "Pinned categories",
      description:
        "Shop by occasion: each occasion's title pins (a column on desktop, a bar across the top on phones) while its products scroll past, then hands over to the next. A rule under the title fills as its products pass. Use it to merchandise three or four curated edits on one page.",
      motion:
        "Pinning is CSS sticky contained by each occasion, so the hand-over needs no script. The progress rule's scaleX follows the occasion's scroll progress (linear). Product photographs scale to 103% on hover over 700ms on fine pointers. Reduced motion: nothing pins, the rule is hidden and there is no hover zoom.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "shop_by_occasion: categories pin (banner-sticky-scrolling--pin-top) with an active marker while their products scroll",
        },
        {
          theme: "Borders",
          by: "Krown Themes",
          note: "a huge typographic collection list beside a sticky image block",
        },
      ],
      height: 800,
    },
  ],
}
