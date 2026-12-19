import type { RegistryItemInput } from "@fujin/schema"

/*
 * Motion sections: illustrated, animated page sections (heroes and a value
 * section) on one shared kit, `motion-scene`, which drives them from data
 * attributes: cursor parallax, eyes that follow, blinks, floats, swings,
 * entrances and counters. It sits on `cursor-kit` for the pointer and loop.
 */

type Fujin = NonNullable<NonNullable<RegistryItemInput["meta"]>["fujin"]>

type Spec = {
  name: string
  title: string
  description: string
  categories: string[]
  /** Behaviour of its own, under lib/. */
  lib?: string[]
  /** Items it needs beyond the shared ones. */
  needs?: string[]
  fujin: Omit<Fujin, "status" | "editing">
}

const SCENE_A11Y = [
  "The illustration is `aria-hidden`; the heading, copy, buttons and stats are plain, real text.",
  "`prefers-reduced-motion`: nothing moves (no parallax, floats, blinks or count-ups); the scene shows its resting state and the final numbers.",
  "The motion loop sleeps off screen, in background tabs and once the cursor stops.",
]

function sectionItem({
  name,
  title,
  description,
  categories,
  lib = [],
  needs = [],
  fujin,
}: Spec): RegistryItemInput {
  return {
    name,
    type: "registry:block",
    title,
    description,
    categories: ["animated", "sections", ...categories],
    dependencies: ["lucide-react"],
    registryDependencies: ["@fujin/utils", "@fujin/button", "@fujin/motion-scene", ...needs],
    files: [
      {
        path: `registry/fujin/animated/${name}/${name}.tsx`,
        type: "registry:component",
      },
      ...lib.map((path) => ({ path: `registry/fujin/${path}`, type: "registry:lib" as const })),
    ],
    meta: {
      links: { doc: `/docs/animated/sections/${name}` },
      fujin: {
        status: "beta",
        ...fujin,
        a11y: [...SCENE_A11Y, ...(fujin.a11y ?? [])],
        related: fujin.related ?? ["motion-scene"],
        editing: {
          ui: [`components/${name}.tsx`],
          logic: [...lib, "lib/motion-scene/use-motion-scene.ts"],
        },
      },
    },
  }
}

export const sections: RegistryItemInput[] = [
  {
    name: "motion-scene",
    type: "registry:lib",
    title: "Motion Scene",
    description:
      "The kit behind the motion sections: mark up an illustration with data attributes and it gets cursor parallax, eyes that follow, blinks, floats, swings, a staggered entrance and counters that count up when seen.",
    categories: ["animated", "sections"],
    registryDependencies: ["@fujin/cursor-kit"],
    files: [
      {
        path: "registry/fujin/lib/motion-scene/use-motion-scene.ts",
        type: "registry:lib",
      },
    ],
    meta: {
      links: { doc: "/docs/animated/sections" },
      fujin: {
        status: "beta",
        summary:
          "`useMotionScene()` returns a ref; attributes on its descendants opt into motion: data-depth (parallax), data-turn (3D turn), data-look (pupils), data-swing (hanging parts), data-float, data-drift, data-blink, data-enter (staggered entrance), data-count (count-up). `useCycle(n, ms)` rotates through copy.",
        whenToUse: [
          "Building your own illustrated hero or section in the style of the motion sections.",
        ],
        whenNotToUse: [
          "Using one of the motion sections: install that item; it brings this kit.",
          "Scroll-driven timelines: this reacts to the cursor and to mounting, not to scroll position.",
        ],
        anatomy: `const { ref } = useMotionScene<HTMLElement>({ parallax: 28 })

<section ref={ref}>
  <h1 data-enter="0">…</h1>
  <svg aria-hidden>
    <g data-depth="0.4"><g data-float="8">…</g></g>
    <g data-blink className="[transform-box:fill-box] origin-center">
      <circle data-look="6" … />
    </g>
  </svg>
  <span data-count="1284">1,284</span>
</section>`,
        props: [
          { owner: "useMotionScene", name: "enabled", type: "boolean", default: "true", description: "Off: nothing moves." },
          { owner: "useMotionScene", name: "parallax", type: "number", default: "28", description: "Px a `data-depth=\"1\"` layer moves at the scene's edge." },
        ],
        pitfalls: [
          "Each attribute writes its own CSS property (`translate`, `transform`, `rotate`, `scale`, `opacity`), so one element can carry several, but don't style that property yourself on the same element. Nest a `<g>` instead.",
          "SVG parts that blink or turn need `transform-box: fill-box` and `transform-origin: center`, or they scale about the SVG's corner.",
          "Elements are found once, when the scene mounts. Parts added later don't move until it remounts.",
        ],
        a11y: SCENE_A11Y,
        related: ["cursor-kit"],
        editing: { logic: ["lib/motion-scene/use-motion-scene.ts"] },
      },
    },
  },
  sectionItem({
    name: "felt-hero",
    title: "Felt Hero",
    description:
      "A warm studio hero with a fuzzy felt character, Bramble, and a little helper bot, Pip. Real felt texture, eyes that follow the cursor, blinks, a swinging sprout, floating felt bits and a speech bubble that changes what it says.",
    categories: ["hero", "marketing", "3d"],
    fujin: {
      summary:
        "Two-column hero: copy, two buttons and count-up stats on the left; an SVG felt scene on the right (noise-displaced fuzzy edges, woolly grain, gradient lighting). Bramble's pupils follow the cursor and blink, its sprout swings with sideways motion; Pip floats with a rotating speech bubble; felt shapes parallax at different depths. Red, green and peach are mixed from theme tokens.",
      whenToUse: [
        "A creative studio, agency or kids' brand that wants a friendly, handmade first impression.",
        "A landing page where a mascot carries the tone.",
      ],
      whenNotToUse: [
        "Serious, regulated or enterprise products: a felt mascot sets a playful tone.",
        "Pages where the hero must load instantly on weak devices: the felt filter is an SVG noise filter.",
      ],
      anatomy: `<FeltHero
  eyebrow="…" title={…} description="…"
  actions={<Button>…</Button>}         // defaults to two
  stats={[{ value: 120, suffix: "+", label: "brands stitched" }]}
  messages={["Hi! I'm Pip.", "…"]}      // the bot's lines
  animated                              // false: holds still
/>`,
      props: [
        { owner: "FeltHero", name: "title / description / eyebrow", type: "ReactNode", description: "The copy. The default title colours one word in felt red." },
        { owner: "FeltHero", name: "actions", type: "ReactNode", description: "Replaces the two default buttons." },
        { owner: "FeltHero", name: "stats", type: "{ value; suffix?; decimals?; label }[]", description: "Count up from 0 when they scroll into view. `[]` hides the row." },
        { owner: "FeltHero", name: "messages", type: "string[]", description: "What Pip says, one after another every 3.4s." },
        { owner: "FeltHero", name: "animated", type: "boolean", default: "true", description: "Off: no parallax, blinking, floating or rotating copy." },
      ],
      examples: [
        {
          title: "Your own copy and buttons",
          code: `<FeltHero
  eyebrow="Thimble · toy studio"
  title="Toys that feel like home."
  actions={<Button size="lg" render={<a href="/shop" />}>Shop the range</Button>}
  messages={["Psst.", "New plushies on Friday."]}
/>`,
        },
      ],
      pitfalls: [
        "The felt look is an SVG `feTurbulence` + `feDisplacementMap` filter. It is cheap at this size, but don't scale the stage far past ~40rem.",
        "Colours mix `--destructive`, `--success` and `--warning` with white; a theme where those aren't red, green and amber changes the character. Override `--felt-red`, `--felt-green` and `--felt-peach` on the section to pin them.",
        "Pip's speech bubble is decorative (`aria-hidden`). Don't put anything people need to read there.",
      ],
      tokens: ["--destructive", "--success", "--warning", "--background", "--foreground", "--muted-foreground", "--card"],
    },
  }),
  sectionItem({
    name: "terrain-hero",
    title: "Terrain Hero",
    description:
      "A hero for a nature or climate data product, on a living topographic map drawn on the GPU. Contour lines drift, a sensor sweep passes over them, and a hill rises under the cursor with a coordinate probe beside it. Live readings count up in a glass bar.",
    categories: ["hero", "marketing", "saas", "data", "background"],
    lib: ["lib/terrain-hero/use-terrain-field.ts"],
    needs: ["@fujin/cursor-kit", "@fujin/split-text", "@fujin/rotating-text", "@fujin/shiny-text", "@fujin/decrypted-text", "@fujin/typewriter-text", "@fujin/orbit-button", "@fujin/magnetic-button"],
    fujin: {
      summary:
        "Centred copy (with a deadpan one-liner typed out under the buttons) over a transparent WebGL2 canvas that draws anti-aliased contour lines of a domain-warped noise field (index line every fifth, fading where the copy sits). The cursor raises a hill the lines ring round, with a probe showing map coordinates; a sweep passes down the map. Optional site markers decrypt in on the map; three readings count up in a slim glass bar. Lines and accent come from `--success` and `--foreground`, the paper from `--background`.",
      whenToUse: [
        "Landing pages for climate, agriculture, mapping, geodata or other nature-data products.",
        "A hero that should feel precise and calm rather than illustrated.",
      ],
      whenNotToUse: [
        "When readings are critical or real time to the second: the bar is a hero flourish, not a dashboard. Link to the real one.",
        "Pages that already run another WebGL background: two full-bleed shaders on one screen is too much for weak GPUs.",
      ],
      anatomy: `<TerrainHero
  eyebrow="…" title={…} description="…"
  actions={<Button>…</Button>}              // defaults to two
  readings={[{ label: "Canopy cover", value: 68.4, decimals: 1, unit: "%", trend: "+1.2 this month" }]}
  markers={[{ code: "A-12", label: "Wetland, north basin" }]}
  density={22} speed={1}                     // the map
  animated                                   // false: holds still
/>`,
      props: [
        { owner: "TerrainHero", name: "title", type: "ReactNode", description: "Replaces the default headline (split text with a rotating word)." },
        { owner: "TerrainHero", name: "words", type: "string[]", description: "The rotating word in the default headline." },
        { owner: "TerrainHero", name: "eyebrow / description", type: "ReactNode / string", description: "Optional, none by default. The eyebrow pill shines; the description rises in word by word." },
        { owner: "TerrainHero", name: "actions", type: "ReactNode", description: "Replaces the two default buttons." },
        { owner: "TerrainHero", name: "quips / quipLead", type: "string[] / string", default: "five jokes / \"Fun fact:\"", description: "One-liners typed out in turn under the buttons, after a still lead. `[]` hides the line." },
        { owner: "TerrainHero", name: "readings", type: "{ label; value; decimals?; unit?; trend? }[]", description: "Up to three, in the bar. Count up from 0 when seen. `[]` hides the bar." },
        { owner: "TerrainHero", name: "markers", type: "{ code; label }[]", description: "Up to two site tags on the map, from md up. None by default." },
        { owner: "TerrainHero", name: "density", type: "number", default: "22", description: "Contour lines across the height range, 8-40." },
        { owner: "TerrainHero", name: "speed", type: "number", default: "1", description: "How fast the land drifts. 0 holds it; the cursor hill still works." },
        { owner: "TerrainHero", name: "animated", type: "boolean", default: "true", description: "Off: no map, parallax or count-ups; the section shows its paper and copy." },
        { owner: "useTerrainField", name: "color / accent", type: "string", default: "mixed from --success", description: "Line and index-line colours, any CSS colour or token." },
        { owner: "useTerrainField", name: "focus", type: "[x, y]", default: "[0.5, 0.42]", description: "Where the copy sits (0-1); lines quieten there." },
      ],
      examples: [
        {
          title: "Your own readings, a denser, slower map",
          code: `<TerrainHero
  title="Know your watershed."
  density={30}
  speed={0.5}
  readings={[
    { label: "River flow", value: 412, unit: "m³/s", trend: "−8% vs last week" },
    { label: "Water quality", value: 92, unit: "/100" },
  ]}
  markers={[{ code: "R-02", label: "Upper weir" }]}
/>`,
        },
      ],
      pitfalls: [
        "The map needs WebGL2. Without it (or with `animated={false}`) the section shows its paper colour and a soft light, and everything else still works.",
        "The canvas is transparent: set the paper with the section's background, not on the canvas. A busy image behind it fights the contour lines.",
        "The probe is found as `[data-terrain-probe]`, a direct sibling of the canvas. Keep both directly inside the section if you restructure the markup.",
        "Readings are real list content (screen readers hear them). Don't ship made-up numbers.",
      ],
      a11y: [
        "The map, probe and markers are `aria-hidden`; readings are a list named \"Live readings\".",
        "Touch doesn't raise the hill: a finger on the hero is scrolling the page.",
      ],
      related: ["motion-scene", "cursor-kit", "felt-hero"],
      tokens: ["--success", "--foreground", "--background", "--muted-foreground"],
    },
  }),
  sectionItem({
    name: "toon-hero",
    title: "Toon Hero",
    description:
      "A portfolio hero for a 3D character artist: a glossy vinyl-toy head, ray-marched live on the GPU, that turns to follow the cursor, looks with its eyes, blinks, swings its chrome hoop earrings and squashes when pressed. Black, silver and pink-purple, always at night.",
    categories: ["hero", "portfolio", "3d", "personal"],
    lib: ["lib/toon-hero/use-toon-head.ts"],
    needs: ["@fujin/cursor-kit", "@fujin/split-text", "@fujin/rotating-text", "@fujin/shiny-text", "@fujin/decrypted-text", "@fujin/orbit-button", "@fujin/magnetic-button"],
    fujin: {
      summary:
        "Two columns: copy, two buttons and count-up stats on the left; on the right a WebGL2 canvas ray-marching a toy head (signed-distance head, ears, hair and bun, eyes, neck, hoodie and two chrome hoops) with key, rim and studio-box lighting and anti-aliased edges. The head turns toward the cursor anywhere in the hero, the eyes track further, hoops swing on the turn, it blinks, bobs and squashes on press. A huge outlined name sits behind; tool chips and a spinning badge float at their own depths. The section scopes the dark theme to itself.",
      whenToUse: [
        "A personal site or portfolio for a 3D, character, toy or motion artist.",
        "A studio landing page where a mascot in real 3D carries the brand.",
      ],
      whenNotToUse: [
        "Pages that must look the same everywhere: the head needs WebGL2, and falls back to a plain gradient orb without it.",
        "Light, airy brands: the section is always dark (it adds the `dark` class to itself).",
        "Several on one page: each runs its own ray-marcher every frame while on screen.",
      ],
      anatomy: `<ToonHero
  name="MILO"                                  // the outlined word behind
  eyebrow="…" title={…} description="…"
  actions={<Button>…</Button>}                 // defaults to two
  tools={["Blender", "ZBrush", "Unreal Engine", "Substance"]}
  stats={[{ value: 40, suffix: "+", label: "characters shipped" }]}
  badge="Open for freelance · 2027 · "
  animated                                     // false: still, with a gradient orb
/>`,
      props: [
        { owner: "ToonHero", name: "name", type: "string", default: "\"MILO\"", description: "The outlined word behind the head; its first letter starts the wordmark top left." },
        { owner: "ToonHero", name: "title", type: "ReactNode", description: "Replaces the default headline (letters rising in, then a rotating word)." },
        { owner: "ToonHero", name: "words", type: "string[]", description: "The rotating last word of the default headline." },
        { owner: "ToonHero", name: "eyebrow / description", type: "string", description: "The eyebrow decrypts into place; the description rises in word by word." },
        { owner: "ToonHero", name: "actions", type: "ReactNode", description: "Replaces the two default buttons." },
        { owner: "ToonHero", name: "tools", type: "string[]", description: "Up to four chips floating round the head." },
        { owner: "ToonHero", name: "stats", type: "{ value; suffix?; label }[]", description: "Count up when seen. `[]` hides the row." },
        { owner: "ToonHero", name: "badge", type: "string", description: "Text round the spinning badge. About 28 characters fills the circle." },
        { owner: "ToonHero", name: "animated", type: "boolean", default: "true", description: "Off: no 3D head (a gradient orb instead), parallax or count-ups." },
        { owner: "useToonHead", name: "color / hair / metal / rim / cloth", type: "string", description: "The head's colours, any CSS colour or token. Defaults mix `--chart-4`, `--destructive` and `--muted-foreground`." },
      ],
      examples: [
        {
          title: "Your own name and tools",
          code: `<ToonHero
  name="NOOR"
  eyebrow="Noor Haddad · toy designer"
  title="Soft toys, sharp ideas."
  tools={["Maya", "Mudbox", "KeyShot"]}
  badge="Booking spring 2027 · "
/>`,
        },
      ],
      pitfalls: [
        "The head is drawn by a fragment shader at up to 1.5× pixel ratio. It is fine on laptops; on weak GPUs keep the stage at its default max width (28rem).",
        "The section adds `dark` to itself so its tokens are the dark theme's. If your theme defines dark tokens on a different selector, set the colours on the section yourself.",
        "Pressing the head squashes it. That's decoration only: don't hang behaviour on it, it has no keyboard equivalent.",
      ],
      a11y: [
        "The 3D head, name, chips and badge are `aria-hidden`; the copy, buttons, availability and stats are real content.",
        "Touch only steers the head on a tap; a finger dragging over the hero is scrolling.",
      ],
      related: ["motion-scene", "cursor-kit", "felt-hero"],
      tokens: ["--chart-4", "--destructive", "--chart-1", "--success", "--muted-foreground", "--foreground"],
    },
  }),
  sectionItem({
    name: "jelly-hero",
    title: "Jelly Hero",
    description:
      "A candy-bright hero with five see-through jellies, ray-marched live on the GPU: a gummy cube, a fluted pudding, a ring, a bean and a gumball. They lean toward the cursor and wobble back, jiggle when it rushes past, and squash and bounce when poked. Each is a flavour: a poke washes the hero in its colour from the click, its name lands huge behind the copy, and the glows, headline word and jelly button take it on.",
    categories: ["hero", "marketing", "3d", "playful"],
    lib: ["lib/jelly-hero/use-jelly-field.ts", "lib/jelly-hero/use-jelly-wash.ts"],
    needs: ["@fujin/cursor-kit", "@fujin/split-text", "@fujin/shiny-text", "@fujin/jelly-button", "@fujin/magnetic-button"],
    fujin: {
      summary:
        "A short eyebrow and a two-line, tongue-in-cheek headline (\"We fixed nothing. / It just wobbles now.\") centred over a transparent WebGL2 canvas that ray-marches five jellies round the edges (bounding-sphere culled, so empty pixels are cheap). Each is shaded as gelatin: absorption by thickness along the refracted ray (thin edges pale, middles deep), light pooling in the lower rim, fresnel softbox reflections, two crisp highlights and a tinted shadow beneath. Soft-body springs per jelly: lean toward the cursor, jiggle from cursor speed, stretch on hover, squash on press, pop in on load. A poke also washes the section background in that jelly's colour, a circle growing from the click (`useJellyWash`, Web Animations on `clip-path`), swaps in its flavour name huge and tone on tone at the bottom (`useSwapIn`), and sets `--jelly-tone`, which the glows, the headline's second line (it also wobbles on each poke, `useJiggle`), the eyebrow dot and the jelly button follow. A fine grain sits over the warm cream base. The primary button is a `jelly-button`. Colours mix `--destructive`, `--success`, `--warning` and `--info`.",
      whenToUse: [
        "Playful consumer products, creative tools, kids' or food brands, motion and UI kits.",
        "A hero that should invite people to touch it before they read.",
      ],
      whenNotToUse: [
        "Serious, regulated or enterprise products: the candy look sets a playful tone.",
        "Pages that already run another WebGL scene on screen: each ray-marches every frame while visible.",
        "Dense copy: the jellies need the edges of the section free; keep the copy to two short lines, centred.",
      ],
      anatomy: `<JellyHero
  eyebrow="…" title={…}                    // two lines by default
  description="…" hint="…"                 // none by default
  actions={<JellyButton>…</JellyButton>}   // defaults to two
  colors={[cube, pudding, ring, bean, ball]}
  flavors={["Strawberry", "Lime", …]} word="Jelly"
  wash onPoke={(index) => …}               // the hero takes on the poked flavour
  animated                                 // false: flat drops, no motion
/>`,
      props: [
        { owner: "JellyHero", name: "title", type: "ReactNode", description: "Replaces the default two-line headline (letters rising in; the second line takes the flavour and wobbles on a poke)." },
        { owner: "JellyHero", name: "eyebrow", type: "ReactNode", default: "\"Squish · poke a jelly\"", description: "The shining pill above the headline." },
        { owner: "JellyHero", name: "description", type: "string", description: "A line under the headline, rising in word by word. None by default." },
        { owner: "JellyHero", name: "actions", type: "ReactNode", description: "Replaces the jelly button and the outline button." },
        { owner: "JellyHero", name: "hint", type: "ReactNode", description: "A small line under the buttons. None by default." },
        { owner: "JellyHero", name: "colors", type: "string[]", description: "Five CSS colours, in order: cube, pudding, ring, bean, ball." },
        { owner: "JellyHero", name: "flavors", type: "string[]", default: "[\"Strawberry\", \"Lime\", \"Blueberry\", \"Orange\", \"Grape\"]", description: "One name per jelly; the poked one shows huge behind the copy." },
        { owner: "JellyHero", name: "word", type: "string", default: "\"Jelly\"", description: "The big word before any jelly is poked." },
        { owner: "JellyHero", name: "wash", type: "boolean", default: "true", description: "Poking a jelly washes the background in its colour from the poke and switches the flavour. Off: pokes only squash." },
        { owner: "JellyHero", name: "onPoke", type: "(index: number) => void", description: "Called when a jelly is poked: 0 cube, 1 pudding, 2 ring, 3 bean, 4 ball." },
        { owner: "JellyHero", name: "animated", type: "boolean", default: "true", description: "Off: no 3D jellies (flat glossy drops from md up), entrance or text motion." },
        { owner: "useJellyField", name: "intensity / speed", type: "number", default: "1", description: "How strongly they react to the cursor, and how fast they turn and bob on their own." },
      ],
      examples: [
        {
          title: "Your own copy and colours",
          code: `<JellyHero
  eyebrow="Gummi · design tokens that bounce"
  title={<>Enterprise grade.<br />Kindergarten energy.</>}
  colors={["#ff5f8f", "#9be15d", "#4f8bff", "#ff9a3c", "#a26bff"]}
/>`,
        },
      ],
      pitfalls: [
        "The jellies need WebGL2. Without it (or with `animated={false}`) flat glossy drops stand in from `md` up, and the copy works as usual.",
        "They sit round the edges at fixed spots of the canvas. Long titles or extra content in the middle can run under them; keep the copy block within `max-w-3xl`.",
        "The ray-marcher runs at up to 1.5× pixel ratio over the whole section. Fine on laptops; on very weak GPUs pass `animated={false}`.",
        "Poking a jelly (and its colour wash) is decoration only: it has no keyboard equivalent, so never hang behaviour that matters on `onPoke`.",
      ],
      a11y: [
        "The jellies and the candy light are `aria-hidden`; the copy and buttons are real content.",
        "Touch squashes a jelly only on a tap; a finger dragging over the hero is scrolling.",
      ],
      related: ["jelly-button", "toon-hero", "cursor-kit"],
      tokens: ["--destructive", "--success", "--warning", "--info", "--background", "--muted-foreground"],
    },
  }),
  sectionItem({
    name: "value-cards",
    title: "Value Cards",
    description:
      "A SaaS value section in a bento grid: four cards, each with a small live chart that animates in when seen (bars grow, rings fill, a graph draws with data flowing, a shield draws its check), numbers that count up, and a spotlight border glow that follows the cursor.",
    categories: ["marketing", "saas", "features", "bento"],
    fujin: {
      summary:
        "A centred heading block over a 3-column bento (`md`): speed (bar chart, spans two), time (two rings), one source (node graph with flowing packets), security (drawn shield and a check list, spans two). Cards rise in turn when seen; their numbers count up; every card has a cursor spotlight on its fill and border driven by CSS variables from `motion-scene`'s `data-glow`.",
      whenToUse: [
        "The \"why us\" section of a product landing page, right after the hero.",
        "Four short, quantified benefits for busy readers.",
      ],
      whenNotToUse: [
        "More or fewer than four points: the charts are drawn for these four slots. Use a plain feature grid instead.",
        "Numbers you can't back up: the cards make them the loudest thing on the page.",
      ],
      anatomy: `<ValueCards
  eyebrow="…" title="…" description="…"
  cards={[
    { value: 3, suffix: "×", title: "faster onboarding", description: "…" },  // bars
    { value: 6, suffix: " h", title: "saved weekly" },                        // rings
    {},                                                                       // graph (default copy)
    { value: 99.9, decimals: 1, suffix: "%" },                                // shield
  ]}
  checks={["SSO and SCIM", "Audit log"]}
/>`,
      props: [
        { owner: "ValueCards", name: "eyebrow / title / description", type: "ReactNode", description: "The heading block." },
        { owner: "ValueCards", name: "cards", type: "Partial<{ value; decimals?; suffix?; title; description }>[]", description: "Copy for the four cards in order; each merges over its default." },
        { owner: "ValueCards", name: "checks", type: "string[]", description: "Points listed on the security card." },
        { owner: "ValueCards", name: "animated", type: "boolean", default: "true", description: "Off: no glow, reveals or count-ups." },
      ],
      examples: [
        {
          title: "Your own numbers",
          code: `<ValueCards
  eyebrow="Why finance teams pick Ledgerly"
  title="Close the books in days, not weeks."
  cards={[
    { value: 3, suffix: "×", title: "faster month-end close" },
    { value: 14, suffix: " h", title: "saved per accountant, monthly" },
  ]}
/>`,
        },
      ],
      pitfalls: [
        "The spotlight's lit border uses `mask-composite: exclude`; very old browsers show the soft fill only.",
        "The charts are illustrations, not data: they don't change with `cards`. Keep the numbers in the same spirit as the picture.",
      ],
      a11y: ["Card headings are `h3`s under the section's `h2`; the charts are `aria-hidden` and the numbers are real text."],
      related: ["motion-scene", "terrain-hero"],
      tokens: ["--chart-1", "--chart-4", "--success", "--card", "--border", "--muted-foreground"],
    },
  }),
]
