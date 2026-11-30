import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "scrolling-text",
  name: "Scrolling text",
  category: "sections",
  summary: "Oversized moving type used as a divider or brand statement.",
  guidance: [
    "Anything that moves on its own has a visible pause button and also holds still under the pointer and while anything inside it has keyboard focus (WCAG 2.2.2).",
    "Speed is set in pixels per second from the measured width of the line, so a phone and a wide monitor read it at the same pace; slow enough to read a phrase before it leaves.",
    "The text is real text, read out once: the copy that makes the loop seamless is hidden from screen readers, and any links in it are inert.",
    "Reduced motion stops the band entirely and shows the words in full: they wrap, or the row becomes a strip you can scroll by hand. Nothing is left cut off at the screen's edge.",
    "Keep it to statements and names. Prices, codes and anything a shopper must act on belong in still text nearby.",
  ],
  variants: [
    {
      id: "oversize",
      name: "Oversize line",
      description:
        "One line of display type, about an eighth of the screen tall, running between sections as a brand statement, with a caption and a Pause button beneath it. Resting the pointer on it slows it to a halt rather than freezing it mid-letter. Choose it for a single confident sentence, such as a promise or a schedule, on a store with room to be loud.",
      motion:
        "A seamless linear loop at 70px per second, its duration recalculated from the line's measured width whenever the type resizes. Hover, keyboard focus and the Pause button all ramp the loop's playback rate to zero over 500ms on a smoothstep curve, and back up the same way. Reduced motion: no loop; the phrases stack and wrap at a smaller size, and the button is hidden because nothing moves.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          note: "marquee eases its playback rate from 1 to 0 over 500ms with smoothstep on hover, and only animates when motion is allowed",
        },
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "an oversize repeating line in its product showcase, and a labelled pause toggle with aria-pressed on its ticker",
        },
        {
          theme: "Seventh",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/seventh",
          note: "scrolling banner with set speed and direction and an eased pause on hover",
        },
      ],
      height: 480,
    },
    {
      id: "dual-row",
      name: "Two rows, words and products",
      description:
        "Two bands running in opposite directions: brand words in large serif type, each beside a small round photograph of a product, over a row of product chips that link to their pages. One round button pauses both. Choose it when the band should sell as well as set a tone, as in beauty and homeware, where the products are small and pretty enough to carry it.",
      motion:
        "Two seamless linear loops, the upper at 46px per second and the lower at 38px per second in reverse, so they never move in lock step; each duration follows its row's measured width. Hovering the band, focusing a product link or pressing the button holds both rows at once. The rows fade out at their edges instead of being cut. Reduced motion: no movement; each row becomes a still strip that scrolls sideways by hand, and the button is hidden.",
      references: [
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "marquee-band interleaves products and words, with a play/pause toggle",
        },
        {
          theme: "Zenith",
          by: "Apparent Collective",
          url: "https://themes.shopify.com/themes/zenith",
          note: "ticker keyframes for two rows running in opposite directions",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "scrolling promotion that mixes large text with small rounded images and pauses on hover",
        },
      ],
      height: 480,
    },
    {
      id: "scroll-linked",
      name: "Scroll-linked line",
      description:
        "A line of display type that moves only as the page scrolls: it slides left while the band travels up the screen and back when the shopper scrolls up, then stops when they stop. Because nothing moves on its own it needs no pause button. Choose it for a statement inside a long editorial page, where a constantly running ticker would compete with the reading.",
      motion:
        "The line's horizontal position is mapped directly to the band's progress through the viewport, from 20% to -30% of the track, with no easing and no inertia, so it is exactly as fast as the scroll. A second, fainter copy follows the first to fill the width. Reduced motion: the line does not move and is shown as a normal wrapped heading.",
      references: [
        {
          theme: "Blum",
          by: "eComX",
          url: "https://themes.shopify.com/themes/blum",
          note: "revealing text driven by scroll position with animation-timeline",
        },
        {
          theme: "Stretch",
          note: "reading text fills word by word as you scroll, and only animates when motion is allowed",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "scroll-driven parallax that falls back to static where scroll timelines are unsupported",
        },
      ],
      height: 480,
    },
  ],
}
