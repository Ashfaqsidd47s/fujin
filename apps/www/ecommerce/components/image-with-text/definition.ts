import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "image-with-text",
  name: "Image with text",
  category: "sections",
  summary: "Storytelling blocks that pair media with copy.",
  guidance: [
    "The copy is real text, never baked into the photograph, and stays readable before any animation runs: only the media moves on entry.",
    "On phones every variant becomes one column with the photograph first and the words directly under it; nothing is hidden at small sizes.",
    "One idea per block: a heading of six words or fewer, two or three sentences, and a single link that says where it goes.",
    "Media reveals use transform, opacity and clip-path only, happen once, and run no longer than 700ms; scroll-linked effects follow the scrollbar and never take it over.",
    "With reduced motion every photograph is shown at full size from the start and every state is reachable without scrolling tricks.",
  ],
  variants: [
    {
      id: "alternating",
      name: "Alternating rows",
      description:
        "Three rows that swap sides, each with a numbered eyebrow, a short story and a link. The default for a brand explaining how its things are made, one idea per row; the alternation keeps a long sequence from reading as a list.",
      motion:
        "When a third of a photograph is on screen it opens from a 9% inset frame to its full size (clip-path, 700ms, ease-out-quint) while the image inside settles from 112% to 100% scale. Once only. Reduced motion: no inset and no zoom; the photograph is simply there.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "the multirow section: alternating image and text rows",
        },
        {
          theme: "Motion",
          by: "Archetype Themes",
          url: "https://themes.shopify.com/themes/motion",
          note: "the zoom-fade image entrance, where the photograph settles from a larger scale",
        },
        {
          theme: "Impact",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/impact",
          note: "its split_clip reveal: a clip-path inset opening on cubic-bezier(.22,1,.36,1), run only when motion is welcome",
        },
      ],
      height: 760,
    },
    {
      id: "overlap-card",
      name: "Overlapping card",
      description:
        "A wide photograph with a solid text card laid over its edge, naming one product and its price. Use it to give a single hero product an editorial setting; the card keeps the copy on a plain surface, so any photograph works behind it.",
      motion:
        "Scroll-linked: while the section crosses the viewport the card drifts 112px against the photograph (56px down to 56px up, linear with scroll), so it reads as a sheet laid over the print. No entrance animation; the copy is visible from the first paint. Reduced motion: the card does not move.",
      references: [
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "scroll-speed parallax on hero and product imagery (data-parallax-speed)",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "image parallax gated behind prefers-reduced-motion: no-preference",
        },
      ],
      height: 760,
    },
    {
      id: "accordion-swap",
      name: "Accordion with image",
      description:
        "An accordion of three to five points beside one photograph; opening a point crossfades the photograph to match it. For explaining ingredients, materials or a method, where each point deserves its own picture but a gallery would be too much. On phones each panel carries its own photograph instead, so the picture is never off screen.",
      motion:
        "The panel opens with the accordion's height transition (200ms, ease-out). The new photograph fades in over the old one (400ms, ease-out-quint) while settling from 104% scale; the old one stays underneath until covered, so the crossfade never dips. Reduced motion: an opacity crossfade only; panels open instantly.",
      references: [
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "the image_with_accordion section",
        },
        {
          theme: "Sleek",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/sleek",
          note: "accordion-with-text, an accordion section on a beauty storefront",
        },
      ],
      height: 760,
    },
    {
      id: "revealed-image",
      name: "Revealed image",
      description:
        "An inset photograph that pins and grows to full bleed as the shopper scrolls through it, then shows a caption with one product. A single, deliberate moment for a campaign or a room set; use it once per page, and only with a photograph strong enough to fill the screen.",
      motion:
        "Scroll-linked, never time-based: the frame pins for about 1.4 screens of scrolling. Over the first 60% its clip-path inset (22% at the sides on desktop, 20px on phones) closes to zero and its corner radius to square, while the photograph settles from 115% to 100% scale. The caption then fades and rises 16px. Native scrolling throughout. Reduced motion: no pinning and no extra scroll length; the photograph is full bleed with its caption from the start.",
      references: [
        {
          theme: "Impact",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/impact",
          note: "the revealed-image section: a scroll-driven image unclip with content inside or outside",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "image-banner zoom-in behaviour: scroll-linked scale, skipped under reduced motion",
        },
      ],
      height: 760,
    },
  ],
}
