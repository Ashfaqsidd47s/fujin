import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "before-after",
  name: "Before and after",
  category: "social-proof",
  summary: "Two images compared with a slider anyone can operate.",
  guidance: [
    "Only compare two states of the same thing, and say what they are. The demo catalogue has no genuine result photographs, so these previews compare two lights, two shades and two finishes, and each one says it is not a before-and-after.",
    "Line the two photographs up: scale and shift them until the subject sits in the same place on both sides, or the divider ends up comparing framing instead of the product.",
    "Drag is never the only way in: the divider is a native range input (arrow keys, Page Up and Down, Home and End, tap to jump), and jump buttons and toggles are ordinary buttons.",
    "Label each side on the photo itself, inside its own side, so a label never sits over the other image.",
    "The divider follows the shopper's input exactly, with no easing. Only a button press may glide it, and under reduced motion even that jumps.",
  ],
  variants: [
    {
      id: "slider",
      name: "Slider",
      description:
        "The classic comparison: two aligned photographs with a draggable divider over a native range input, beside a short explanation. Here it shows one colourway in two lights, the honest use of the pattern when a store has no result photography. Choose it whenever the two images line up well.",
      motion:
        "None of its own: the divider and the clip-path of the top photo follow the input value directly, by drag, tap or keys. Reduced motion changes nothing, because the shopper drives every movement.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "comparison-slider block: before/after on a native <input type=range>",
        },
        {
          theme: "Vetro",
          by: "The4",
          url: "https://themes.shopify.com/themes/vetro",
          note: "before_after: a plain comparison slider under a short heading",
        },
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "before-after: a drag handle with a label on each side",
        },
      ],
      height: 640,
    },
    {
      id: "with-tabs",
      name: "With tabs",
      description:
        "The comparison beside tabs that explain what differs and what stays the same, with buttons under it that glide the divider to either side or back to the middle. For products where the difference needs words as well as a picture: shades, formulas, finishes.",
      motion:
        "Dragging is direct, as in the slider. The jump buttons glide the divider to its target (400ms, ease-in-out), and any drag stops a glide at once. Tab panels switch without animation. Reduced motion: the jump buttons move the divider instantly.",
      references: [
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "compare_and_explore: an image comparison with Before/After badges next to tabs explaining ingredients",
        },
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "before-after with visible chevron buttons, so the comparison works without dragging",
        },
        {
          theme: "Pebble (Wellina)",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/pebble/presets/wellina",
          note: "comparison_gallery: a range-input comparison with labelled badges beside product information",
        },
      ],
      height: 640,
    },
    {
      id: "toggle",
      name: "Toggle",
      description:
        "A two-state switch that cross-fades between two photographs in one frame instead of splitting them. Better than a slider when the photos cannot be lined up (different settings or mounts) or each state should be seen whole. Here the switch also sets which finish goes in the bag.",
      motion:
        "Switching cross-fades the photographs (400ms, ease-in-out) and slides the switch's pill to the chosen side on a snappy spring. Reduced motion: the pill jumps; the photographs still fade, since a fade does not move.",
      references: [
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "before-after with chevron buttons as the non-drag control; here those buttons become a two-state switch",
        },
      ],
      height: 640,
    },
  ],
}
