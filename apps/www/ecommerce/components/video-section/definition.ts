import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "video-section",
  name: "Video",
  category: "sections",
  summary: "Brand and product film, from an inline player to shoppable clips.",
  guidance: [
    'Film is fetched only when it is about to be seen: preload="none" behind a poster, or no video element at all until the shopper opens it.',
    "Nothing plays with sound unless the shopper pressed play. Anything that plays on its own is muted, has a visible pause control and stops when scrolled out of view.",
    "The poster stays over the film until frames are actually moving, then fades, so there is never a black flash or a frozen first frame.",
    "Every control is a real button or range input with a label: play and pause, seek with the arrow keys, mute. Clicking the picture is a shortcut, never the only way.",
    "Under reduced motion nothing starts by itself; one press on play is always enough to watch.",
    "The poster, title and copy describe what the film actually shows, so the section still makes sense to someone who never presses play.",
  ],
  variants: [
    {
      id: "inline-player",
      name: "Inline player",
      description:
        "A wide poster with one large Watch the film button that turns into the player in place, with a minimal set of custom controls: play and pause, a seek bar, the time and mute. For a single brand or how-to film that deserves the full width of the page; the copy above it says what the film is about, and the recipe line below it carries the information for anyone who does not watch.",
      motion:
        "Pressing play swaps the button's icon for a spinner while the first frames load, then the poster fades out over the moving film (500ms, ease-out). Controls appear with the film, without animation. The button scales to 97% while pressed. Reduced motion: no press scale, the spinner does not spin and the poster disappears without a fade.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "video section as a deferred embed: a poster with a play button, loaded only when pressed",
        },
        {
          theme: "Shine",
          by: "eComX",
          url: "https://themes.shopify.com/themes/shine",
          note: "video loaded on click from a template, so nothing autoplays or downloads early",
        },
        {
          theme: "Wellina",
          note: "deferred video cards with their own custom play and pause controls",
        },
      ],
    },
    {
      id: "lightbox",
      name: "Lightbox",
      description:
        "Text beside a poster; the poster opens the film in a dialog with the browser's full controls. The page keeps its layout and pays nothing for the film until it is asked for. Closing with Escape, the close button or the backdrop stops playback at once and returns focus to the poster. Choose it when the film supports a story rather than being the story, or when the page cannot spare a full-width player.",
      motion:
        "On fine pointers the poster eases to 103% over 700ms and the play disc grows to 110% (300ms, ease-out) on hover. The dialog scales from 95% and fades in (150ms, ease-out) over a fading backdrop, and leaves the same way; the film is paused the moment closing starts. Reduced motion: no zoom and no scale; the dialog appears and disappears without transition.",
      references: [
        {
          theme: "Galleria",
          by: "Mile High Themes",
          url: "https://themes.shopify.com/themes/galleria",
          note: "hero video with a modal player",
        },
        {
          theme: "Ignite",
          by: "Benchmark Themes",
          url: "https://themes.shopify.com/themes/ignite",
          note: "Peak preset's social_video_reel: clicking opens a popup player",
        },
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "video testimonials that open in a popup player",
        },
      ],
    },
    {
      id: "shoppable-cards",
      name: "Shoppable clips",
      description:
        "Portrait clips in a rail, each paired with the product it shows being used and a quick add. Only one clip plays at a time, muted: the first when the section comes into view, the snapped one on phones, or whichever the shopper presses play on. One Pause clips button stops them all. For stores whose products are best understood in use; keep it to a few short, quiet clips, never as the only route to the products.",
      motion:
        "A clip's poster fades out once its frames move (500ms, ease-out); other clips stop and keep their last frame. Scrolling the rail on a phone hands playback to the clip that snaps into view. Quick add swaps plus for a tick with a scale-and-fade (150ms) for two seconds, and the bag count bumps. Everything stops when the section leaves the screen and resumes on return unless the shopper paused. Reduced motion: nothing plays until a play button is pressed, and posters disappear without a fade.",
      references: [
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "shoppable_videos: vertical video cards, each with an attached product and quick add",
        },
        {
          theme: "Stiletto",
          by: "Fluorescent",
          url: "https://themes.shopify.com/themes/stiletto",
          note: "muted portrait video carousel with products attached",
        },
        {
          theme: "Wonder",
          url: "https://themes.shopify.com/themes/wonder",
          note: "video_reels: vertical product videos with a play and pause control and a product card per reel",
        },
        {
          theme: "Futurer",
          by: "Xotiny",
          url: "https://themes.shopify.com/themes/futurer",
          note: "video that plays only while it is in view",
        },
      ],
    },
  ],
}
