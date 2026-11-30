import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "press-logos",
  name: "Press logos",
  category: "social-proof",
  summary: "Publications and partners that vouch for the brand.",
  guidance: [
    "Show only publications that really covered the brand, as their own logo files or as type; never borrow a masthead the brand has no right to. The marks here are invented.",
    "All marks share one muted colour and a matched optical size, so no single publication shouts over the others or over the page.",
    "Marks are text or labelled images, so a screen reader hears each publication's name once; looping copies are hidden from it.",
    "Anything that moves on its own has a visible pause control, holds on hover (and on focus where it has controls) and stands still under reduced motion with every mark visible.",
    "On narrow screens marks wrap onto centred lines rather than shrinking below legibility or scrolling off the side.",
  ],
  variants: [
    {
      id: "row",
      name: "Row",
      description:
        "A quiet, static line of five wordmarks under an 'As featured in' label, wrapping into centred lines on phones. The default: it costs nothing in attention and suits any brand with a handful of credible mentions. Use it directly under a hero or above the footer.",
      motion:
        "None. Logos that move ask for attention a credibility strip has not earned; this one stays still in every mode.",
      references: [
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "press logos section",
        },
        {
          theme: "Stretch",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/stretch",
          note: "press logos section",
        },
      ],
      height: 420,
    },
    {
      id: "marquee",
      name: "Marquee",
      description:
        "Eight wordmarks drifting in a continuous loop with soft edges and a Pause button. It suits brands with more coverage than fits in one row, and pages with a livelier rhythm. Avoid it when there are fewer than six marks; a static row reads better.",
      motion:
        "A linear, seamless loop at a slow, constant speed (one pass every 45s). Hovering holds it; the Pause button stops it until pressed again. Edges fade through a mask so it works on any background. Reduced motion: no movement, no pause button, the copy is removed and all eight marks wrap onto centred lines.",
      references: [
        {
          theme: "Flux",
          by: "Mana Themes",
          url: "https://themes.shopify.com/themes/flux",
          note: "press_logos: an 'As seen in' logo marquee",
        },
        {
          theme: "Blaze",
          by: "Almost Perfect Studio",
          url: "https://themes.shopify.com/themes/blaze",
          note: "brands ticker with faded edges",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          note: "marquee that comes to rest on hover and stands still under reduced motion",
        },
      ],
      height: 420,
    },
    {
      id: "quotes",
      name: "Press quotes",
      description:
        "A large quote above a row of wordmarks that act as tabs: choosing one shows what that publication wrote. Quotes advance every six seconds with a progress line under the active mark and a pause control. Choose it when the coverage says something worth reading, not just that it exists.",
      motion:
        "The progress line fills linearly over 6s and the next quote fades up 8px (400ms, ease-out) as the last fades out (150ms, ease-in). Hover, keyboard focus, a hidden browser tab or the pause button freeze the line in place and resume it from there. Choosing a publication stops rotation until play is pressed. Reduced motion: no rotation, no pause control, a static underline marks the active publication and quotes crossfade.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "press_quotes section",
        },
        {
          theme: "Pebble",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/pebble",
          note: "press_slider (Wellina preset): each quote synced to a strip of publication logos",
        },
        {
          theme: "Vetro",
          by: "The4",
          url: "https://themes.shopify.com/themes/vetro",
          note: "quote slides paced by a progress bar",
        },
      ],
      height: 420,
    },
  ],
}
