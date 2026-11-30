import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "age-verifier",
  name: "Age verifier",
  category: "engagement",
  summary: "An age gate for restricted products.",
  guidance: [
    "Gate only what is restricted. The check appears when a shopper asks for the restricted shelf or product, never on arrival and never over the whole store.",
    "The answers carry equal weight and plain words. Neither is styled as the expected one, and saying no is thanked, not scolded.",
    "A gate traps focus while it is open, but leaving is always easy: Escape, the close button and the polite 'no' path all return the shopper to the shop they were in, not to another website.",
    "The answer is remembered for the session (sessionStorage in a real store) so the gate never nags; this preview keeps it in memory only.",
    "A self-declared age is a courtesy, not proof. Say where the real check happens, such as ID on delivery, and keep the date of birth only as long as the check needs it.",
  ],
  variants: [
    {
      id: "confirm",
      name: "Yes or no",
      description:
        "One question, 'Are you 18 or older?', with two equal answers, opened from an 'Enter the Cellar' tile on the coffee store's home page. Yes closes the gate and reveals the restricted shelf, moving focus to its heading; no replaces the question with a short thank-you and a way back to the coffee, and the tile stays closed for the visit. The lightest gate, for stores where a self-declaration is all the law asks for at browse time.",
      motion:
        "The backdrop fades in while the dialog fades and scales from 96% (250ms, ease-out); it leaves faster (150ms, ease-in). The question and the thank-you cross-fade with a small rise (250ms, ease-out). The revealed products rise 12px and fade in, 100ms apart (400ms, ease-out). Reduced motion: no scaling or rising; content appears in place.",
      references: [
        {
          theme: "Whisk",
          by: "Coquelicot",
          url: "https://themes.shopify.com/themes/whisk",
          note: "age-verifier section in the overlay group of a food, coffee and wine theme",
        },
        {
          theme: "Ignite",
          by: "Benchmark Themes",
          url: "https://themes.shopify.com/themes/ignite",
          note: "Peak food preset's 21+ age verifier",
        },
        {
          theme: "Canopy",
          by: "Clean Canvas",
          url: "https://themes.shopify.com/themes/canopy",
          note: "ships an age-verification pop-up script",
        },
      ],
      height: 640,
    },
    {
      id: "birthdate",
      name: "Date of birth",
      description:
        "A stricter check that runs at the moment it matters: the first time an 18+ product goes in the bag, not when the page opens. Day, month and year are three short numeric fields with the bday-day, bday-month and bday-year autocomplete tokens, so browsers can fill them; paste works, and nothing jumps to the next field on its own. Errors name the field and what to fix, and entered values survive closing the dialog. Adults go straight back to the product with the item added; anyone younger gets a thank-you and nothing in the bag. Choose it where a self-declared yes is not enough, or the product page is the only gate.",
      motion:
        "The backdrop fades in while the dialog fades and scales from 96% (250ms, ease-out); it leaves faster (150ms, ease-in). The form and the thank-you cross-fade with a small rise (250ms, ease-out). The bag count rolls up when the item is added (250ms, ease-out). Reduced motion: no scaling, rising or rolling; content changes in place.",
      references: [
        {
          theme: "Shapes",
          by: "Switch",
          url: "https://themes.shopify.com/themes/shapes",
          note: "age-check section in the overlay group",
        },
        {
          theme: "Whisk",
          by: "Coquelicot",
          url: "https://themes.shopify.com/themes/whisk",
          note: "age verifier for a food, coffee and wine store",
        },
      ],
      height: 640,
    },
  ],
}
