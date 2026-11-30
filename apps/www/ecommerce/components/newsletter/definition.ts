import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "newsletter",
  name: "Newsletter",
  category: "engagement",
  summary: "Email capture as a section, with a proper success state.",
  guidance: [
    "The email field has a visible label, type=email, inputmode=email and autocomplete=email, so phones show the @ keyboard and browsers offer the saved address. Paste is never blocked.",
    "Errors appear only after the first submit, sit in a reserved line under the field (wired with aria-describedby), keep what was typed, and clear as soon as the address is fixed. Common domain typos get a one-tap 'Did you mean' fix.",
    "While the request runs, the button shows a spinner and keeps focus, and the field becomes read-only rather than disabled, so nothing is lost or dropped.",
    "Success replaces the form in the same grid cell, so the section keeps its height whatever was typed; focus moves to the success heading, and the shopper can go back with the address still filled in.",
    "The promise is specific and honest: what arrives, how often, and that leaving takes one click. No pre-ticked boxes and no shaming 'No thanks' links.",
  ],
  variants: [
    {
      id: "inline",
      name: "Inline",
      description:
        "A centred section: eyebrow, a heading that says what arrives, one sentence of detail and a single-line form that stacks on phones. The success message is a compact confirmation with a link to use a different address. The default for a home page or footer-adjacent signup where the letter itself is the offer.",
      motion:
        "On a valid submit the button shows a spinner for the request; then the form fades out (150ms, ease-in) and the confirmation fades in and rises 8px (250ms, ease-out, after the fade). Reduced motion: no rise; the fades remain.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "newsletter section: heading, text and a single email field",
        },
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "centred newsletter with the honest note 'We only email when there is something to say'",
        },
        {
          theme: "Stretch",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/stretch",
          note: "newsletter section closing the home page",
        },
      ],
      height: 560,
    },
    {
      id: "split-image",
      name: "Split with image",
      description:
        "Copy and form beside a photograph (above it on phones), built around a stated welcome offer. The success state is the offer itself: the discount code appears where the form was, with a copy button, a note that it was also emailed and when it expires. Choose it when the signup carries an incentive and the brand has photography worth the space.",
      motion:
        "The form-to-success swap is the same fade out (150ms, ease-in) and fade-and-rise in (250ms, ease-out). The copy button swaps its icon and label to 'Copied' for 2.4s without changing width, and announces 'Code copied' politely. Reduced motion: no rise.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "email-signup-banner: a newsletter form paired with a photograph (over it there; beside it here)",
        },
      ],
      height: 560,
    },
    {
      id: "banner",
      name: "Banner",
      description:
        "A full-width band in the brand colour with statement-sized serif type, one word underlined by a drawn pen stroke, and a minimal underlined field beside it. Errors use the band's own colour with an icon, because red on a dark band fails contrast. Choose it as a bold closing section on an editorial home page.",
      motion:
        "When the band is 60% in view, the underline draws once along its path (700ms, ease-out, after 250ms). The form swap fades out (150ms) and fades and rises in (250ms). Reduced motion: the underline is already drawn and the success message does not rise.",
      references: [
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "accent-word--underline: an SVG underline that draws in, with a newsletter-draw keyframe",
        },
        {
          theme: "Stretch",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/stretch",
          note: "highlighted-heading effects including underline and underline-pencil",
        },
      ],
      height: 560,
    },
    {
      id: "with-preferences",
      name: "With preferences",
      description:
        "The email field plus optional interest tiles (real checkboxes, whole tile clickable) and a short note on how often and who writes. Ticking none means everything, and the form says so. The confirmation repeats exactly what the shopper chose, and 'Change my choices' returns to the form with every answer kept. Choose it for stores with distinct audiences, such as trade, sale hunters and event-goers.",
      motion:
        "Tiles change border and fill on check (150ms). The form fades out (150ms, ease-in) and the confirmation fades and rises in (250ms, ease-out). Reduced motion: no rise.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "email-signup block, composable with other blocks in one section",
        },
      ],
      height: 560,
    },
  ],
}
