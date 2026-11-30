import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "hero",
  name: "Hero",
  category: "sections",
  summary:
    "The first screen of the home page: one image or video, one message, one action.",
  guidance: [
    "One message and at most two actions. The headline is live text, never lettering baked into the photograph.",
    "Text over photography sits on a calm area or a scrim placed only where the text is, and is checked at 1280, 820 and 390 pixels: the crop changes at every width.",
    "Entrance motion plays once, on load, and never holds up reading; the photograph's own movement starts only once it has loaded, so it is never seen on the placeholder.",
    "Film and parallax are decoration: a film has a visible pause control and stops off screen, and both stand completely still under reduced motion.",
    "On phones the headline and the first action fit on the first screen, and buttons go full width within reach of the thumb.",
    "The hero photograph is the one image loaded eagerly at high priority; everything below it can wait.",
  ],
  variants: [
    {
      id: "full-bleed",
      name: "Full-bleed image",
      description:
        "One photograph edge to edge with the headline anchored low on the left, over a scrim that darkens only where the text sits. The default for a brand with strong photography and one seasonal message; choose another variant when the image has no calm area for text.",
      motion:
        "Once the photograph has loaded it settles from scale 1.06 to 1 over 1.2s (ease-out), the long tail Palo Alto gives its hero. Each headline line rises out of its own mask (700ms, ease-out, 120ms apart) while it fades in; the copy and buttons follow, rising 12px. Nothing repeats or loops. Reduced motion: no scale and no rise; the lines and copy simply fade in.",
      references: [
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "hero content anchored low-start over the media with a scrim, revealed on load with a settle-in keyframe",
        },
        {
          theme: "Impact",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/impact",
          note: "split_clip heading reveal: each line unclipped in 0.7s, 0.15s apart, cubic-bezier(.22,1,.36,1)",
        },
        {
          theme: "Palo Alto",
          by: "Presidio Creative",
          note: "hero transform over 1.1s with a long ease-out, gated by its animation setting",
        },
      ],
      height: 760,
    },
    {
      id: "split",
      name: "Split text and image",
      description:
        "A text panel beside the photograph at 50/50, so the copy never competes with the picture. Choose it when the best image is busy or portrait, or when the message needs a second sentence; on phones the image comes first at a shorter crop with the headline still on the first screen.",
      motion:
        "The text rises 16px and fades in, line group by line group (700ms, ease-out, 100ms apart). Once the photo has loaded its panel unclips from the bottom edge (clip-path, 700ms, ease-in-out) while the image eases from scale 1.12 to 1 over 1.2s. Reduced motion: the image is uncovered without a wipe or zoom and the text only fades.",
      references: [
        {
          theme: "Split",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/split",
          note: "home page built from 50/50 text and media boxes",
        },
        {
          theme: "Motion",
          by: "Archetype Themes",
          url: "https://themes.shopify.com/themes/motion",
          note: "paint-across image reveal: a clip-path wipe while the image scales down from 1.1",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "image-with-text section: split media and text",
        },
      ],
      height: 760,
    },
    {
      id: "video",
      name: "Background film",
      description:
        "A short, muted loop behind a centred headline, for a brand whose product is a process: roasting, pouring, making. Use it only with a film that is calm enough to read over, and never as the only place the message lives; the poster carries the hero until the first frames move.",
      motion:
        "The film plays muted and inline once it can, fading in over its poster (700ms) so there is no black flash. A labelled pause button sits in the corner; the film also stops while the hero is scrolled out of view and resumes on return unless the shopper paused it. The text rises 16px and fades in (700ms, ease-out, 100ms apart). Reduced motion: nothing plays or downloads; the poster stays and the button reads Play.",
      references: [
        {
          theme: "Satoshi",
          by: "scandiweb",
          url: "https://themes.shopify.com/themes/satoshi",
          note: "video_hero section",
        },
        {
          theme: "Eurus",
          by: "BSS Commerce",
          url: "https://themes.shopify.com/themes/eurus",
          note: "video-hero section",
        },
        {
          theme: "Futurer",
          by: "Xotiny",
          url: "https://themes.shopify.com/themes/futurer",
          note: "banner video that plays only while it is in view",
        },
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "hero-video section",
        },
      ],
      height: 760,
    },
    {
      id: "product-spotlight",
      name: "Product spotlight",
      description:
        "Full-bleed media staged around one product, with a floating card that sells it on the spot: rating, size choice and a working add to bag. For brands whose hero product carries the business, or for a launch; avoid it when the image does not actually show the product in the card.",
      motion:
        'Once loaded the image settles from scale 1.04 to 1 over 1.2s (ease-out). The headline group rises 16px and fades in (700ms, 100ms apart), and the card follows, rising 24px (700ms, ease-out, 550ms delay). Adding swaps the button label for a tick and "Added to bag" (150ms) for two seconds, and the header count bumps. Reduced motion: no scale or rise; text, card and label fade.',
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "fullscreen_media_product: full-screen media with a product card sitting on it",
        },
        {
          theme: "Impulse",
          by: "Archetype Themes",
          url: "https://themes.shopify.com/themes/impulse",
          note: "shoppable hero with product popovers (kit-shoppable-hero)",
        },
      ],
      height: 760,
    },
    {
      id: "editorial-collage",
      name: "Editorial collage",
      description:
        "Three photographs overlapping like prints on a table, under a very large serif headline. For brands that sell a story of making as much as a product, and for campaign launches; it needs at least three strong, related images and copy short enough to sit in a corner.",
      motion:
        "On load the headline rises 16px and fades in (700ms, ease-out) and the photographs fade in one after another (150ms apart). While the section crosses the viewport each photograph drifts at its own rate (40, 110 and 50px either way, one against the scroll), linked directly to scroll position with no easing. Reduced motion: no drift at all and no rise; the images only fade in.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "duo_tailoring: a primary and secondary image with per-image parallax speeds and a reveal mask",
        },
        {
          theme: "Stretch",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/stretch",
          note: "parallax with per-element speed and direction",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "image parallax only under prefers-reduced-motion: no-preference",
        },
      ],
      height: 760,
    },
  ],
}
