import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "bundle-builder",
  name: "Bundle builder",
  category: "product",
  summary: "Building a box from a set of products towards a discount.",
  guidance: [
    "The rule is stated before the first choice, in one sentence with real numbers: how many items, what comes off, and what it applies to.",
    "A live tray or meter shows progress, and one message says both what is saved now (in money and percent) and exactly how many more items reach the next tier.",
    "Subtotal, saving and total come from one calculation over the prices on the cards, and update the moment an item is added, removed or swapped.",
    "Nothing is added to the bundle for the shopper, and every item in it can be removed from where it is shown.",
    "The add button stays visible but explains what is missing ('Choose 2 more') until the bundle is valid; it never silently does nothing.",
    "On phones the tray becomes a bar fixed to the bottom of the screen, and the page reserves room for it so no product sits underneath.",
  ],
  variants: [
    {
      id: "slots",
      name: "Slots with tiers",
      description:
        "A product grid beside a tray of five numbered slots. Each 'Add to bundle' drops the piece into the next slot; slots three, four and five carry their discount (10, 15, 20%), and the message under them counts down to the next tier. The tray lists full price, saving and total, and fixes to the bottom of the screen on phones. For curated sets of distinct products, such as a desk set or a gift box, where the count drives the price.",
      motion:
        "A chosen piece scales into its slot on a snappy spring (0.6 to 1, with a fade); a removed one shrinks out (150ms, ease-in). The card's button fills and its photo gains a ring (150ms). The message is read out politely. The add button swaps label, spinner and tick (150ms). Reduced motion: pieces fade in and out of their slots without scaling.",
      references: [
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "Trove preset's 'Build Your Own Bundle': 3 items 10%, 4 items 15%, 5 items 20%, with a 'Your Bundle' panel, counter, running total and 'Add bundle to cart'",
        },
        {
          theme: "Sleek",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/sleek",
          note: "bundle-builder with a minimum of 2 and a maximum of 4 items, a 20% tier and a live 'Add [count] more' message",
        },
        {
          theme: "Combine",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/combine",
          note: "product-bundler: 'Add 3 items or more to save', with 'Add to bundle' on every card",
        },
      ],
      height: 800,
    },
    {
      id: "build-a-box",
      name: "Build a box",
      description:
        "Two box sizes with their own saving (three items 15%, six items 20%), a grid where every product has a − n + stepper so doubles are easy, and a segmented fill meter beside an itemised summary. The saving applies only to a full box, so the total never promises a discount the bag won't give; shrinking the box below what is in it asks the shopper to take items out rather than dropping any. For food, samples and gift boxes, where quantities matter more than variety.",
      motion:
        "Each meter segment fills from the left by scale (250ms, ease-out) as an item goes in, and empties the same way; an overfull box turns the segments to the destructive colour. The chosen box size fills its card (150ms). The add button swaps label, spinner and tick (150ms). Reduced motion: segments fill instantly.",
      references: [
        {
          theme: "Flux",
          by: "Mana Themes",
          url: "https://themes.shopify.com/themes/flux",
          note: "build-your-box with a box-size radio, '3 items · Save 15%' or '6 items · Save 20%', for meal, snack or sample boxes",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "Trove preset's grocery bundle with a counter and running total in a 'Your Bundle' panel",
        },
      ],
      height: 800,
    },
    {
      id: "routine",
      name: "Routine builder",
      description:
        "A guided, three-step routine (Tone, Treat, Moisturise): one step at a time, each with one or two products, a size choice with its own price, and Back, Skip and Next. The step bar shows what is chosen and jumps to any step; the summary lists each step's pick and takes 15% off only when all three are chosen, saying which step is missing until then. For skincare, haircare and supplements, where order of use matters and the shopper wants guidance rather than a grid.",
      motion:
        "Steps slide 24px and crossfade in the direction of travel (250ms, ease-in-out); focus moves to the new step's heading once it has arrived. The chosen card's border darkens and its size pills appear (150ms). The add button swaps label, spinner and tick (150ms). Reduced motion: steps crossfade only (150ms), with no slide.",
      references: [
        {
          theme: "Eurus",
          by: "BSS Commerce",
          url: "https://themes.shopify.com/themes/eurus",
          note: "Arise preset's 'Build Your Own' stack builder: step tabs, a pack-size option per product, 'save up to 25%'",
        },
        {
          theme: "Shine",
          by: "eComX",
          url: "https://themes.shopify.com/themes/shine",
          note: "routine bundle with a size choice per item and the total, compare-at total and saving shown before adding",
        },
        {
          theme: "Taiga",
          by: "Woolman",
          url: "https://themes.shopify.com/themes/taiga",
          note: "numbered routine-step tabs, each with its own product",
        },
      ],
      height: 800,
    },
  ],
}
