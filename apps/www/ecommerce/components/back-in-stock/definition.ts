import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "back-in-stock",
  name: "Back in stock",
  category: "engagement",
  summary: "Asking to be told when a sold-out variant returns.",
  guidance: [
    "The alert is for one exact variant, and every confirmation names it in full: product, colour and size, and the address the email will go to.",
    "Validate the email on submit, not while typing; on an error, say what a valid address looks like and put focus back in the field.",
    "Anything typed survives switching variants, closing the form or reopening it. Paste is never blocked and the field autofills.",
    "The alert is not a newsletter sign-up: marketing consent is a separate, unticked box, and the copy says the address is used for this alert only.",
    "Give a restock date only when there is a real one; otherwise say plainly that there is none rather than inventing urgency.",
    "When the form gives way to the confirmation, focus moves to the confirmation, so keyboard and screen-reader users land on the result.",
  ],
  variants: [
    {
      id: "inline",
      name: "Inline form",
      description:
        "Picking a sold-out size swaps Add to bag for an email field and a Notify me button in the same reserved slot, so nothing below moves and no click is spent opening anything. Picking an available size brings the button back; the address typed is kept, and each size remembers its own alert. Choose it for apparel and footwear, where most sold-out moments are one size of an otherwise available product.",
      motion:
        "The slot's contents swap with a short fade and a 4px drift (150ms, ease-out; the outgoing state drifts up as the new one rises). The slot's height is reserved, so there is no layout movement at all. Reduced motion: the swap is a fade with no drift.",
      references: [
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "listed on the Theme Store with the back-in-stock alert feature",
        },
        {
          theme: "Palo Alto",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/palo-alto",
          note: "listed on the Theme Store with the back-in-stock alert feature",
        },
      ],
      height: 640,
    },
    {
      id: "dialog",
      name: "Dialog with variant choice",
      description:
        "From a collection grid, a sold-out card offers Notify me instead of Add to bag. The dialog asks which colour (each one sold out, plus 'Either colour' for whichever returns first), an email and an optional, separate news opt-in, then confirms inside the dialog. The card then reads 'Alert set' and reopens the same form to edit. Choose it when the shopper has not picked a variant yet, as on collection pages and quick views.",
      motion:
        "The dialog fades and scales in from 95% (150ms, ease-out) over a fading backdrop and leaves the same way. The confirmation rises 8px as it fades in (250ms, ease-out) while the form fades out (150ms). Reduced motion: both are fades only.",
      references: [
        {
          theme: "Capital",
          url: "https://themes.shopify.com/themes/capital",
          note: "restock popup: 'we will tell you the moment they are back'",
        },
        {
          theme: "Outsiders",
          url: "https://themes.shopify.com/themes/outsiders",
          note: "documents a popup notification for back-in-stock alerts",
        },
      ],
      height: 640,
    },
    {
      id: "drawer",
      name: "Drawer with product summary",
      description:
        "A side drawer (a bottom sheet on phones) holds a summary of the product that stays in view through both steps: photograph, title, chosen colour and price. Below it the shopper can still change colour, then leaves an email. The confirmation names the mug and colour, repeats the expected restock month the store actually knows, and offers to add the other colour with the same address. Choose it when the product is wholly sold out and a considered, branded moment suits it, as with small-batch goods.",
      motion:
        "The drawer slides in from the right on wide screens and up from the bottom on phones (300ms, ease-out) and leaves faster (200ms, ease-in). The confirmation rises 8px as it fades in (250ms, ease-out). Reduced motion: no slide; the drawer and the confirmation appear in place.",
      references: [
        {
          theme: "Zenith",
          url: "https://themes.shopify.com/themes/zenith",
          note: "availability-notification drawer with product information and a form",
        },
        {
          theme: "Capital",
          url: "https://themes.shopify.com/themes/capital",
          note: "restock note copy that promises one message when stock returns",
        },
      ],
      height: 640,
    },
  ],
}
