import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "product-features",
  name: "Product features",
  category: "product",
  summary: "Ingredients, nutrition, specifications and how-to-use content.",
  guidance: [
    "Every figure has one source: the large callouts, the table and any download are drawn from the same data, so they can never disagree.",
    "Copy stays factual: what something is, why it is there and how much. No medical, clinical or performance promises the product page cannot back up.",
    "Anything that advances on its own does so only on wide screens and only while in view, shows its timer, holds on hover and focus, has a visible Pause button, and stops for good once the shopper chooses a step.",
    "Reduced motion removes every timer; each step is still one tap or one key away.",
    "Tables are real tables with a caption and row and column headers, so a screen reader can hear any figure with its label and basis.",
    "Long sheets open progressively: the common answers first, the rest behind a labelled disclosure.",
  ],
  variants: [
    {
      id: "ingredients",
      name: "Key actives",
      description:
        "Four numbered tabs, one per active, each giving what the ingredient is, why it is in the formula and its concentration, beside a photograph that changes with it. For skin care and supplements, where shoppers compare formulas by what is in them and how much; on a wide screen it can walk itself through the list.",
      motion:
        "On screens 768px and wider each active holds for 5s while a ring fills around its number (linear; the ring is the timer), then the next tab opens. The photograph cross-fades (400ms, ease-in-out) and the panel text rises 8px as it fades in (250ms, ease-out). Hover or focus inside, scrolling it out of view, a hidden browser tab or the Pause button holds the ring where it is; choosing a tab stops the tour until Play is pressed. Phones and reduced motion: no timer and no ring; tabs change only on request, with a fade.",
      references: [
        {
          theme: "Shine",
          by: "eComX",
          url: "https://themes.shopify.com/themes/shine",
          note: "info_tab: four numbered ingredients that advance every 5s, each number inside a filling progress ring, with the image cross-fading",
        },
        {
          theme: "Eurus (Arise preset)",
          by: "BSS Commerce",
          url: "https://themes.shopify.com/themes/eurus/presets/arise",
          note: "product_tabs: numbered ingredient tabs giving the form, the standardisation and why each one is in",
        },
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "compare_and_explore: tabs explaining individual skin-care ingredients",
        },
      ],
      height: 720,
    },
    {
      id: "nutrition",
      name: "Nutrition",
      description:
        "A back-of-pack nutrition table with a per serving / per 100 g switch, three figures set large (protein, fibre, sugars) that follow the switch, a row of diet marks and the ingredient list with allergens in bold. For food and drink, where shoppers check one number first and then read the rest.",
      motion:
        "The switch's thumb slides to the chosen side on the snappy spring. Every figure that changes lifts out as its new value rises in (250ms, ease-out), in the table and the large callouts at once, so the eye sees which numbers moved. Reduced motion: the thumb jumps and the figures cross-fade.",
      references: [
        {
          theme: "Shapes",
          by: "Switch",
          url: "https://themes.shopify.com/themes/shapes",
          note: "ingredients_and_nutrition: an ingredients line above a table with Per Serving and Per 100g columns",
        },
        {
          theme: "Ignite (Peak preset)",
          by: "Benchmark Themes",
          url: "https://themes.shopify.com/themes/ignite/presets/peak",
          note: "nutrition facts table, a row of diet icons (vegan, gluten free, plant based) and macro callouts set large around the product",
        },
      ],
      height: 720,
    },
    {
      id: "spec-sheet",
      name: "Spec sheet",
      description:
        "Four headline figures set large, then grouped specification rows (sound, cancelling, battery, connectivity, design, in the box) with the first three groups open, and a downloads block for the manual, quick start guide and specification sheet. For electronics and anything bought on numbers; the downloads are generated from the table, so they always match it.",
      motion:
        "Show all specifications grows the remaining groups open and fades them in (400ms, ease-in-out), and its chevron turns 180° (250ms, ease-out); closing reverses. A download's arrow dips 2px on hover (150ms). Reduced motion: the groups open at once and the chevron does not turn.",
      references: [
        {
          theme: "Zenith",
          by: "Apparent Collective",
          url: "https://themes.shopify.com/themes/zenith",
          note: "specifications section: group titles over label and value rows",
        },
        {
          theme: "Futurer",
          by: "Xotiny",
          url: "https://themes.shopify.com/themes/futurer",
          note: "product specification page with stacked groups (dimension and weight, design, audio, connectivity) and a big-number specification banner",
        },
        {
          theme: "Be Yours (Harmony preset)",
          by: "RoarTheme",
          url: "https://themes.shopify.com/themes/be-yours/presets/harmony",
          note: "key-numbers strip (battery, Bluetooth, range) and a downloads block: user guide, quick start guide, product sheet",
        },
      ],
      height: 720,
    },
    {
      id: "how-to-use",
      name: "How to use",
      description:
        "Numbered steps laid side by side, each a photograph; the open step widens to show its picture and instructions while the others narrow to a number and a title. On a phone it becomes a stacked list where the open step shows its photograph. For routines and brew guides, where the order matters and each step has something to see.",
      motion:
        "On screens 768px and wider each step stays open for 6s while a bar grows under its text (linear; the bar is the timer). The columns then re-divide (400ms, ease-in-out): the next step widens as the last narrows, and its text rises 8px and fades in once the column has mostly grown (250ms, 180ms delay). Hover, focus, scrolling away, a hidden browser tab or Pause holds the bar; choosing a step stops the tour until Play. Phones: no timer, steps open on a tap. Reduced motion: no timer; columns change at once and the text only fades.",
      references: [
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "expandable_gallery: a numbered how-to-use gallery whose panels expand in turn on a timer, highlighting the active number",
        },
        {
          theme: "Shine",
          by: "eComX",
          url: "https://themes.shopify.com/themes/shine",
          note: "numbered steps that auto-advance and swap the image, with a progress ring as the timer",
        },
      ],
      height: 720,
    },
  ],
}
