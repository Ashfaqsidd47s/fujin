import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "rich-text",
  name: "Rich text",
  category: "sections",
  summary:
    "Statement copy and brand manifestos, set large and revealed with care.",
  guidance: [
    "The words are always real, selectable text in reading order. When a statement is split into words for an effect, screen readers get the sentence whole and the split copy is hidden from them.",
    "Effects decorate the type; they never hold it back. Nothing is set to zero opacity, and a statement mid-effect is still legible.",
    "One effect per statement and one statement per screen: these are pauses in a page, not a page of effects.",
    "Anything inside the text that does something is a real button or link with a visible focus ring and at least a 24px target.",
    "Reduced motion shows the finished state from the start: fully dark text, drawn marks, images in place.",
  ],
  variants: [
    {
      id: "scroll-highlight",
      name: "Scroll-filled statement",
      description:
        "A brand statement whose words darken from 20% to full ink as it is scrolled through, so the reading pace follows the scroll. For a manifesto of two or three sentences in the middle of a home page; too slow for anything a shopper needs to act on.",
      motion:
        "Scroll-linked, no duration: from when the statement's top reaches 85% of the viewport to when its end reaches the middle, each word's opacity rises from 0.2 to 1 across its own overlapping slice, so the fill flows along the line. Reduced motion: every word is full ink from the start.",
      references: [
        {
          theme: "Stretch",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/stretch",
          note: "reading-text: text starts at 10% opacity and fills as you scroll, respecting reduced motion",
        },
        {
          theme: "Blum",
          by: "eComX",
          url: "https://themes.shopify.com/themes/blum",
          note: "revealing-text: a light grey fill to full colour on scroll",
        },
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "statement_selected (scroll-statement--scroll)",
        },
      ],
      height: 640,
    },
    {
      id: "inline-images",
      name: "Headline with inline images",
      description:
        "A large headline with small pill-shaped photographs set between its words, each illustrating the word before it. For a brand line that names places, materials or steps that photograph well. Keep it to three images; more turns the line into a collage.",
      motion:
        "Once, when most of the headline is in view, each photograph scales from 60% and fades in (700ms, ease-out-quint), 120ms apart after a 150ms pause. Their space is reserved in em units, so the line never reflows. Reduced motion: a fade only, no scale.",
      references: [
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "text with inline images: thumbnails between the words of a heading, zooming in on reveal",
        },
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "highlight_text_with_image: a headline built from text, icon and image parts",
        },
      ],
      height: 640,
    },
    {
      id: "word-bloom",
      name: "Word bloom",
      description:
        "A styling sentence whose keywords are buttons; each opens a small card of the matching pieces, with prices and a link to the collection. A playful, editorial way into three or four categories, best on fashion and home stores with a strong voice.",
      motion:
        "A keyword opens its card on click, tap or Enter: the card scales from 95% and fades in from the word (250ms, ease-out-quint); its plus turns 45° into a cross. Escape, an outside tap or the close button reverses it, and focus returns to the word. Reduced motion: the card fades without scaling.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "word_bloom: a sentence whose keywords open cards of matching products",
        },
      ],
      height: 640,
    },
    {
      id: "drawn-marks",
      name: "Drawn marks",
      description:
        "A headline with three hand-drawn marks in the accent colour: an underline, a loose circle and a highlighter stroke, each on the word that matters. For a product promise in three parts; one mark per idea, never more than three.",
      motion:
        "Once, when most of the headline is in view, each mark draws along its path (pathLength 0 to 1, 700ms, ease-in-out), starting 350ms after the one before. Reduced motion: the marks are already drawn.",
      references: [
        {
          theme: "Stretch",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/stretch",
          note: "highlighted-heading: marker, underline and circle effects drawn in over 700ms with a 350ms stagger",
        },
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "accent-word--underline: an SVG underline that draws in",
        },
        {
          theme: "Sleek",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/sleek",
          note: "highlight-text--circle: a hand-drawn circle around a phrase in a heading",
        },
      ],
      height: 640,
    },
  ],
}
