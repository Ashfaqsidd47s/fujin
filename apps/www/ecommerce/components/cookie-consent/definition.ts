import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "cookie-consent",
  name: "Cookie consent",
  category: "engagement",
  summary: "Consent that is quick to answer and easy to refine.",
  guidance: [
    "Reject and accept are the same size, colour and weight, side by side; refusing never takes more clicks than agreeing.",
    "Nothing optional is pre-ticked. Only strictly necessary cookies run before a choice, and that group is shown switched on and locked so shoppers see what it covers.",
    "Each group is described by what it does for the shopper ('remember your currency'), with the actual cookies and how long they last a step deeper.",
    "Closing without choosing records nothing: only necessary cookies run, and the store asks again on the next visit. A real store keeps the saved choice in a first-party cookie for six months.",
    "'Cookie settings' in the footer reopens the choices with the saved state loaded, so changing your mind is as easy as deciding.",
    "Confirmation is spoken through a polite live region, and focus returns to whatever opened the banner.",
  ],
  variants: [
    {
      id: "bottom-bar",
      name: "Bottom bar",
      description:
        "A full-width bar along the bottom edge with one sentence, equal Reject all and Accept all buttons, and 'Choose cookies', which opens a row of checkboxes inside the bar. It leaves the page usable above it and suits most stores. Escape closes it without recording a choice. On a phone the two answers sit side by side under the thumb at 44px.",
      motion:
        "Rises from below the edge (300ms, ease-out) and drops away faster (200ms, ease-in). 'Choose cookies' opens the checkboxes by growing the bar's height (250ms, ease-in-out) while its chevron turns 180°. Reduced motion: the bar fades and the choices open instantly.",
      references: [
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "privacy banner in the overlay section group, shown at the edge of the page",
        },
        {
          theme: "Kalles",
          by: "The4",
          url: "https://themeforest.net/item/kalles-clean-versatile-shopify-theme/26320622",
          note: "cookie bar listed as a built-in feature",
        },
        {
          theme: "Gecko",
          by: "The4",
          url: "https://themeforest.net/item/gecko-responsive-shopify-theme/21398578",
          note: "cookie bar listed as a built-in feature",
        },
      ],
      height: 640,
    },
    {
      id: "corner-card",
      name: "Corner card",
      description:
        "A compact card in the bottom-left corner that covers far less of the page than a bar. Its first view holds one sentence, equal Reject all and Accept all buttons, and 'Manage choices'; the second view, inside the same card, lists each group with a switch and a plain description. Suits image-led stores where a full-width bar would cut across the photography. A close button and Escape dismiss it without recording a choice.",
      motion:
        "The card rises 16px and fades in (400ms, ease-out) and drops away faster (250ms, ease-in). Moving between the two views slides the content 16px in the direction of travel and cross-fades it (250ms, ease-in-out); focus moves to the new view's heading, and Back returns it to 'Manage choices'. Reduced motion: the card and its views fade without moving.",
      references: [
        {
          theme: "Combine",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/combine",
          note: "cookie popup shown as a small card in a stack of corner popups",
        },
        {
          theme: "Shella",
          by: "MPIthemes",
          url: "https://themeforest.net/item/shella-ultimate-fashion-responsive-shopify-theme/22804833",
          note: "cookie popup listed as a built-in feature",
        },
      ],
      height: 640,
    },
    {
      id: "preferences-dialog",
      name: "Preferences dialog",
      description:
        "A modal dialog for stores that must have an answer before anything optional loads. Each group has a switch (strictly necessary is on and locked) and opens to list its actual cookies, what each does and how long it lasts. Reject all and Accept all match; Save choices keeps a mix. Focus is trapped while it is open, yet leaving is easy: the close button and Escape keep necessary cookies only, and a stray click on the page is ignored rather than taken as an answer. 'Cookie settings' in the footer reopens it with the saved choice loaded.",
      motion:
        "The backdrop fades in while the dialog fades and scales from 96% (250ms, ease-out); it leaves faster (150ms, ease-in). Opening a group grows its panel (200ms, ease-out) and turns its chevron 180°; switches slide their thumb. Reduced motion: the dialog and panels appear at once.",
      references: [
        {
          theme: "Ella",
          by: "halothemes",
          url: "https://themeforest.net/item/ella-multipurpose-shopify-theme-os-20/9691007",
          note: "GDPR cookie popup listed as a built-in feature",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "privacy banner kept in the overlay section group, separate from marketing popups",
        },
      ],
      height: 640,
    },
  ],
}
