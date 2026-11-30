import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "subscription-selector",
  name: "Subscription selector",
  category: "product",
  summary: "Choosing between a one-time purchase and subscribe-and-save.",
  guidance: [
    "Subscribing is always an explicit choice: either one-time purchase is the default, or the two are separate buttons. Never a pre-selected subscription the shopper has to notice and undo.",
    "The saving is stated in money per delivery, not only as a percentage, and the subscription price sits beside the one-time price it is measured against.",
    "How often, what is charged and when, and how to skip or cancel are written next to the choice in plain sentences, before the button, not behind a link or an asterisk.",
    "The button names the commitment and the price: 'Subscribe · $17.85 every 3 weeks', not just 'Add to bag'.",
    "Every figure, including any yearly saving, comes from one calculation, so the card, the button and the small print always agree.",
  ],
  variants: [
    {
      id: "radio-cards",
      name: "Radio cards",
      description:
        "Two stacked cards: a one-time purchase and subscribe-and-save. Choosing the subscription opens its card to show a delivery-frequency menu, what is charged and when, how to cancel, and the yearly saving at that frequency. The familiar default for consumables, where both options deserve equal weight.",
      motion:
        "The chosen card's border darkens and its radio dot scales in (150ms, ease-out). The subscription card's terms open by height and fade (250ms, ease-out) and close the same way. The button's label, spinner and tick swap with a 4px rise (150ms). Reduced motion: the terms appear and disappear at once; the dot does not scale.",
      references: [
        {
          theme: "Paper",
          by: "Brickspace Lab",
          url: "https://themes.shopify.com/themes/paper",
          note: "a subscription option in the featured-product buy box",
        },
        {
          theme: "Eurus",
          by: "BSS Commerce",
          url: "https://themes.shopify.com/themes/eurus",
          note: "Arise preset's subscribe-and-save terms: a discount on every recurring order and 'pause, swap or cancel anytime'",
        },
      ],
      height: 560,
    },
    {
      id: "switch",
      name: "Upgrade switch",
      description:
        "One switch under the price turns the purchase into a subscription in place: the price line changes to the subscription price beside the one-time price, a short frequency picker and the billing and cancellation terms open below, and the button names the schedule. For products bought one at a time where subscribing is the exception, so the page stays a normal product page until the shopper opts in.",
      motion:
        "Flipping the switch slides its thumb (Fujin switch transition) and the price line crossfades: the old price leaves upward (150ms, ease-in) as the new one rises 6px into the same reserved slot (250ms, ease-out), and is read out politely. The terms panel opens by height and fades (250ms, ease-out). Reduced motion: the price swaps with a fade and the panel appears at once.",
      references: [
        {
          theme: "Paper",
          by: "Brickspace Lab",
          url: "https://themes.shopify.com/themes/paper",
          note: "a subscription option inside the buy box of a featured product",
        },
        {
          theme: "Eurus",
          by: "BSS Commerce",
          url: "https://themes.shopify.com/themes/eurus",
          note: "'pause, swap or cancel anytime' stated with the subscription offer (Arise preset)",
        },
      ],
      height: 560,
    },
    {
      id: "plan-picker",
      name: "Plan picker",
      description:
        "Subscription-led: frequency chips that say what each pace means in use ('about a bowl a day'), three short perks with the saving in money, and a comparison of what each delivery costs against a single tin with its shipping. 'Subscribe' and 'Buy once' are separate buttons, so neither is a hidden default. For replenishment products whose shoppers mostly come back on a rhythm.",
      motion:
        "Deliberately calm: choosing a chip fills it (150ms colour) and the perks, comparison and button figures change in place, with no movement, because the shopper is comparing numbers. Each button swaps label, spinner and tick (150ms, ease-out). Reduced motion: unchanged apart from the button's 4px rise, which becomes a fade.",
      references: [
        {
          theme: "Eurus",
          by: "BSS Commerce",
          url: "https://themes.shopify.com/themes/eurus",
          note: "Arise's subscribe-and-save panel: a perks list ('Up to 20% off every recurring order', free shipping, 'Pause, swap or cancel anytime')",
        },
        {
          theme: "Foodie",
          by: "We are Underground",
          url: "https://themes.shopify.com/themes/foodie",
          note: "subscriptions promoted as a way to shop a food store",
        },
      ],
      height: 560,
    },
  ],
}
