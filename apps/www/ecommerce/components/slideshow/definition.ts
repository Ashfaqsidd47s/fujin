import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "slideshow",
  name: "Slideshow",
  category: "sections",
  summary:
    "Several full-width stories in one slot, with controls shoppers can actually use.",
  guidance: [
    "Autoplay is off unless a variant exists for it. When it runs it has a visible pause button, holds on hover, on focus and in hidden tabs, and stops for good once the shopper uses any control.",
    "Every slide is reachable three ways: buttons, the arrow keys and a swipe or native scroll. Nothing depends on dragging alone.",
    'The carousel is labelled as one, each slide reads "2 of 4", and slide changes are announced politely only when the shopper made them.',
    "Slide text is live HTML, never part of the photograph, and a swipe never follows a link by accident.",
    "Under reduced motion slides change in place: no travel, zoom or swing, and no autoplay until the shopper presses play.",
    "Arrows and play buttons are at least 40 pixels (every target clears 24), stay put as slides change, and an end arrow that cannot go further keeps keyboard focus instead of being disabled out from under it.",
  ],
  variants: [
    {
      id: "fade-progress",
      name: "Cross-fade with progress bars",
      description:
        "Full-bleed slides that cross-fade on a six-second timer, with one bar per slide that fills as the time runs and doubles as navigation. The one variant here that autoplays: choose it for two to four short, image-led campaign messages, never for anything a shopper must read in full.",
      motion:
        "The active bar fills linearly over 6s and the slide changes when it is full. Slides cross-fade (700ms, ease-in-out) while the new photograph settles from scale 1.05 to 1 (1.4s, ease-out) and its text rises 16px. Hovering or focusing a slide holds the timer, as does a hidden tab; the pause button pauses it, and using the bars, arrows, keys or a swipe stops it for good. Reduced motion: no autoplay until the shopper presses play, no zoom or rise; slides only cross-fade.",
      references: [
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "hero-slideshow: a pace setting, pause and play labels, a fill per slide and content anchored low over a scrim",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "slideshow autoplay that pauses on hover and focus, with a play/pause button and no autoplay under reduced motion",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "slideshow.js skips autoplay ticks while hovered or while the tab is hidden, and changes slides instantly under reduced motion",
        },
      ],
      height: 720,
    },
    {
      id: "split-screen",
      name: "Split screen",
      description:
        "Text on one half and a photograph on the other, with a numbered index of the slides. For a few collections or stories that each deserve a sentence or two; the copy never sits on the image, so any photograph works. On phones the photograph stacks above the text.",
      motion:
        "On change the two halves travel in opposite directions (700ms, ease-in-out): going forwards the text rises out while the next photograph drops in from above; going backwards reverses both. The index underline slides to the new number. No autoplay. Reduced motion: no travel; both halves cross-fade in place (250ms).",
      references: [
        {
          theme: "Split",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/split",
          note: "split-screen-slider: a 50/50 text box and media with index navigation",
        },
        {
          theme: "Wellina",
          note: "testimonials_split_slider: media on one side, text on the other, changing together",
        },
      ],
      height: 720,
    },
    {
      id: "peek",
      name: "Peeking carousel",
      description:
        'Rounded slides in a native scroll-snap row, with the next one peeking in from the right, arrows and a "1 / 4" counter. The honest carousel: the peek tells shoppers there is more before they read a word. Choose it for three to six stories of equal weight, inside the page margins rather than full-bleed.',
      motion:
        "The browser scrolls and snaps, so swipes and trackpads feel native; arrows and arrow keys scroll one slide smoothly. The slides that only peek sit under a 40% dark wash that lifts from the current one (400ms, ease-out). No autoplay. Reduced motion: arrows jump without smooth scrolling and the wash changes instantly.",
      references: [
        {
          theme: "Borders",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/borders",
          note: 'vertical-slider with a "1 / 3" counter',
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "slideshow built on a native scroll container, with controls linked to each slide's scroll position",
        },
        {
          theme: "Stiletto",
          by: "Fluorescent Design Inc.",
          url: "https://themes.shopify.com/themes/stiletto",
          note: "shoppable hero slider with a peek animation (shoppable-hero-slider-peek)",
        },
      ],
      height: 720,
    },
    {
      id: "layered",
      name: "Layered panels",
      description:
        "Overlapping panels in one row, one open and the rest folded to a strip with a vertical title. Every slide stays in view, so it works as navigation as much as a slideshow: choose it for four or five collections a shopper should be able to compare at a glance. On phones the panels stack vertically.",
      motion:
        "Choosing a panel opens it while the others fold (grid tracks, 500ms, ease-in-out), each photograph re-cropping as it widens rather than stretching. The folded panels' dark wash lifts from the open one and its text rises 12px and fades in once it has room (400ms, ease-out, 250ms delay). No autoplay. Reduced motion: panels switch at once and the text only fades.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "layered-slideshow: stacked, overlapping slides, with its own reduced-motion handling",
        },
      ],
      height: 720,
    },
    {
      id: "fanned-cards",
      name: "Fanned product cards",
      description:
        "Product cards fanned at slight angles beside the front card's details, rating, price and a working add to bag. A slideshow that sells rather than tells: choose it for a short run of hero products, such as a week's roasts or a new range, where each one deserves a moment of its own.",
      motion:
        'On change every card moves one place in the fan (600ms, ease-in-out). Going forwards, the front card swings out to the left and tucks in at the back; going backwards, the back card swings round to the front. The details cross-fade with an 8px shift in the direction of travel (250ms). Adding swaps the label for a tick and "Added to bag" (150ms) for two seconds and the header count bumps. No autoplay. Reduced motion: cards change places at once and the details only fade.',
      references: [
        {
          theme: "Symmetry",
          by: "Clean Canvas",
          url: "https://themes.shopify.com/themes/symmetry",
          note: "slide-show--cards-askew: a fanned, tilted stack of product cards used as the slideshow",
        },
        {
          theme: "Be Yours",
          by: "RoarTheme",
          note: "color-fan: cards fanned at 10° steps (a shade picker, the same deck geometry)",
        },
      ],
      height: 720,
    },
  ],
}
