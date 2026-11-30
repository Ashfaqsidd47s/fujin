import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "product-quiz",
  name: "Product quiz",
  category: "engagement",
  summary: "A few questions that lead to a recommendation.",
  guidance: [
    "Say what it costs up front ('Three questions · about a minute') and never add a fake 'analysing' wait: the result appears the moment the last answer is given.",
    "Every recommendation shows its reasons, each tied to the answer that produced it, and the rules behind it are a short table a merchant can read and change.",
    "Back always works and keeps earlier answers marked; Start again clears them. Nothing is lost by changing your mind.",
    "Answers are real buttons, radios or native selects with full text labels; focus moves to each new question's heading and progress is announced politely.",
    "Results are real products with their real price, options and stock: a sold-out product says so and is never offered as the only answer.",
    "When nothing fits, say so plainly, name the closest product, and offer one action that widens the search.",
  ],
  variants: [
    {
      id: "stepper",
      name: "Stepper",
      description:
        "An intro that states the cost, then three questions with lettered answers, a progress line and Back, ending on one coffee or tea with the grind to match, three reasons (each labelled with the answer behind it), Add to bag and one alternative. The rules come from the products themselves: Hearth is chosen for milk drinks because it is 'built for milk', Huila for bright cups because it is roasted light, and the grind is limited to the grinds each coffee is actually sold in. Choose it when a small range needs a guided first purchase, such as coffee, tea or skin care.",
      motion:
        "Each question slides in 24px from the side it is heading to while the last slides out the other way (250ms, ease-out); Back reverses the direction. The progress line grows by scaleX (400ms, ease-out). Add to bag swaps its label for a tick and 'Added to your bag' (150ms). Reduced motion: questions crossfade with no slide.",
      references: [
        {
          theme: "Flux",
          by: "Mana Themes",
          url: "https://themes.shopify.com/themes/flux",
          note: "product quiz: intro with '3 questions · 1 minute', Back, progress fill, counter and lettered A–D answers",
        },
        {
          theme: "Be Yours",
          by: "RoarTheme",
          url: "https://themes.shopify.com/themes/be-yours",
          note: "skin quiz with a progress bar announced as 'Question n of total'",
        },
        {
          theme: "Sleek",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/sleek",
          note: "product-quiz section on a beauty storefront",
        },
      ],
      height: 720,
    },
    {
      id: "shade-finder",
      name: "Shade finder",
      description:
        "A complexion finder that narrows twelve shades by depth, then undertone from two everyday signs (wrist veins, then silver or gold), with a chart of the whole range that dims as each answer rules shades out. It ends on a fan of swatch cards: the match in the middle with its neighbours (the other undertones at that depth, a step lighter and a step deeper), and the explanation says how the two signs were combined. The demo catalogue has no complexion range, so the twelve shades of 'Sheer Skin Tint' are defined in this component. Choose it for foundation, tint, concealer or any shade-led range where returns come from the wrong shade.",
      motion:
        "Questions slide 24px and fade (250ms, ease-out). Chart swatches fade to 18% and shrink slightly as they are ruled out (250ms, ease-out). The result's cards deal out from a stack into a fan, rotating 7° apart from a point below the deck on a soft spring with a 60ms stagger; the chosen card lifts 14px. Reduced motion: no slide or deal; the fan is drawn in place and the chosen card is marked by its outline.",
      references: [
        {
          theme: "Be Yours",
          by: "RoarTheme",
          url: "https://themes.shopify.com/themes/be-yours",
          note: "colour-fan shade picker: shade cards fanned at 10° steps with a 60ms stagger",
        },
        {
          theme: "Vetro",
          url: "https://themes.shopify.com/themes/vetro",
          note: "named shade swatches for a base product",
        },
      ],
      height: 720,
    },
    {
      id: "finder",
      name: "Product finder",
      description:
        "Not a quiz: three menus in a row (what you are into, how you will use it, your budget), each narrowing the next, with matching products appearing below as soon as the first is chosen. The budget menu shows how many products each band leaves, so 'none' is never a surprise; when nothing fits, the copy says so, names the closest product and its price, and offers Show any budget. Every match carries one line on why it is there. Choose it for catalogues where shoppers know their need but not the product names, such as electronics, tools or parts.",
      motion:
        "Matches fade in rising 8px with a 50ms stagger (250ms, ease-out); when the set changes, leaving cards fade out (150ms, ease-in) and the rest slide into place on a soft spring. Reduced motion: matches fade only and the grid reflows without movement.",
      references: [
        {
          theme: "Electro",
          by: "eComX",
          url: "https://themes.shopify.com/themes/electro",
          note: "three-level compatibility finder ('I'm into / How I'll use it / My pick') with a no-match message",
        },
        {
          theme: "Ignite",
          by: "Benchmark Themes",
          url: "https://themes.shopify.com/themes/ignite",
          note: "quick filter: dropdowns that lead to products, lighter than a quiz",
        },
      ],
      height: 720,
    },
  ],
}
