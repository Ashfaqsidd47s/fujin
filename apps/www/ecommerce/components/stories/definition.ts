import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "stories",
  name: "Stories",
  category: "social-proof",
  summary:
    "Tap-through stories and shoppable clips, the social format brought on site.",
  guidance: [
    "Nothing plays until the shopper opens or chooses a story, and nothing opens by itself on page load.",
    "Every timed story can be stopped three ways: a visible pause button, pressing and holding the photo, and closing it. Playback also holds in a background tab and, for cards on the page, when scrolled out of view.",
    "Under reduced motion a story opens paused: nothing advances by itself and clips do not autoplay, but every slide is reachable with taps, buttons and the arrow keys. Pressing play is the shopper's choice.",
    "The tap zones (left third back, the rest forward) are real buttons, so stepping through works by keyboard and assistive tech; only the shopper's own steps are announced, never the timer's.",
    "A slide links to the product it shows, and only that product; captions are taken from the product's own description and claim nothing more.",
    "Seen stories are marked: the ring around a cover turns from the brand colour to a quiet border once it has been opened.",
  ],
  variants: [
    {
      id: "avatar-rail",
      name: "Avatar rail",
      description:
        "A rail of round covers under the header that opens a full-screen viewer: a progress bar per slide, tap zones and arrow keys to step, hold or a button to pause, previous and next story buttons, and a product link on each slide. The familiar Instagram pattern, for brands with a steady flow of new content per department.",
      motion:
        "Each still slide's bar fills linearly over 5s, then the next slide swaps in at once. Moving to another story fades its media in (250ms, ease-out). Holding hides the chrome (150ms fade) and freezes the bar. The viewer fades in (150ms). Covers ease to 106% on hover (500ms). Reduced motion: the viewer opens paused and nothing advances on its own.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "stories section: an avatar rail opening a full-screen viewer with a progress bar per item, previous/next and a product call to action",
        },
      ],
      height: 780,
    },
    {
      id: "story-cards",
      name: "Story cards",
      description:
        "A rail of portrait cards that play their slides in place when chosen, mixing stills with short muted clips. Only one card plays at a time; it returns to its cover when it ends, is stopped, or another card is chosen. Use it for brewing guides and how-tos that belong on the page rather than in an overlay.",
      motion:
        "A still slide's bar fills over 5s; a clip's bar follows the clip's own playback and the story moves on when it ends. Covers ease to 104% on hover (700ms) and the play disc to 105% (150ms). Playback pauses when the card is under half visible. Reduced motion: the card opens paused and clips show their poster until play is pressed.",
      references: [
        {
          theme: "Wonder (Root)",
          by: "Nethype",
          url: "https://themes.shopify.com/themes/wonder",
          note: "video_reels: vertical videos with a play/pause control and a product card per reel",
        },
        {
          theme: "Shine",
          by: "eComX",
          url: "https://themes.shopify.com/themes/shine",
          note: "video_shoppable: vertical clips with a product mini-card, loaded only on click so nothing autoplays",
        },
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "shoppable_videos: vertical cards, each with an attached product",
        },
      ],
      height: 780,
    },
    {
      id: "product-highlights",
      name: "Product highlights",
      description:
        "A small row of highlights under the price on a product page (Fit, Fabric, Styling, Details), each opening the same full-screen viewer at that topic. Slides about the product itself carry no link, since the shopper is already on its page; slides that suggest something to wear with it link to that piece.",
      motion:
        "As the avatar rail: 5s linear progress per slide, a 250ms fade between highlights and a 150ms fade of the chrome while held. Reduced motion: opens paused; nothing advances on its own.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "the stories viewer, here reused as product-page highlights",
        },
      ],
      height: 780,
      viewport: "mobile",
    },
  ],
}
