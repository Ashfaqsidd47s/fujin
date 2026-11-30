import type { Store, StoreImage } from "@/ecommerce/data/types"

/*
 * Solenne: fictional amber-glass skin and body care. Every photograph is a
 * free Unsplash image, chosen for one warm palette of amber glass, sand
 * stone, linen and low sun.
 */

const img = (
  id: string,
  alt: string,
  width: number,
  height: number,
  color: string,
  credit: string
): StoreImage => ({
  src: `https://images.unsplash.com/${id}`,
  alt,
  width,
  height,
  color,
  credit,
})

export const beauty: Store = {
  id: "beauty",
  name: "Solenne",
  tagline: "Amber-glass skin care for the slow hours.",
  products: [
    {
      id: "beauty-golden-hour-face-oil",
      handle: "golden-hour-face-oil",
      title: "Golden Hour Face Oil",
      vendor: "Solenne",
      type: "Face Oil",
      price: 68,
      options: [
        {
          name: "Size",
          values: [{ label: "30 ml" }, { label: "50 ml" }],
        },
      ],
      badges: ["bestseller"],
      rating: { average: 4.8, count: 412 },
      blurb: "Sea buckthorn and squalane in a fast, satin-dry face oil.",
      description:
        "A light blend of olive squalane, cold-pressed sea buckthorn and rosehip seed oil that sinks in within a minute and leaves skin soft rather than slick. Three drops warmed between the palms is enough for face and neck, morning or night.",
      features: [
        "Olive squalane, sea buckthorn and rosehip seed oil",
        "Absorbs in under a minute with a satin finish",
        "Unscented; colour comes from the sea buckthorn",
        "Ultraviolet-filtering amber glass with glass pipette",
      ],
      inventory: 148,
      images: [
        img(
          "photo-1793100123538-396050d9f5c1",
          "Amber glass dropper bottle on a rough travertine block, with smooth white pebbles and a slatted shadow across a warm cream wall",
          4160,
          6240,
          "#d9c08c",
          "Nataliya Melnychuk"
        ),
        img(
          "photo-1793100123514-0396f06a0474",
          "The same amber dropper bottle on travertine with pebbles, a large palm-leaf shadow falling across the wall behind it",
          4066,
          6099,
          "#d9c08c",
          "Nataliya Melnychuk"
        ),
        img(
          "photo-1793100123550-1f5d5138df9a",
          "Amber dropper bottle lying on its side beside a travertine stone and scattered dried lavender in warm light",
          3528,
          5292,
          "#f3d9a6",
          "Nataliya Melnychuk"
        ),
      ],
    },
    {
      id: "beauty-night-renewal-serum",
      handle: "night-renewal-serum",
      title: "Night Renewal Serum",
      vendor: "Solenne",
      type: "Serum",
      price: 74,
      compareAtPrice: 88,
      options: [
        {
          name: "Size",
          values: [{ label: "30 ml" }, { label: "50 ml", available: false }],
        },
      ],
      badges: ["sale"],
      rating: { average: 4.6, count: 287 },
      blurb: "Bakuchiol and peptides for skin that looks rested by morning.",
      description:
        "A water-light evening serum built on 1% bakuchiol, a plant alternative to retinol, with a copper peptide complex and niacinamide. It is gentle enough for nightly use from the first week and layers under any cream.",
      features: [
        "1% bakuchiol with copper tripeptide and 4% niacinamide",
        "Suitable for nightly use from day one",
        "Fragrance-free and pH balanced at 5.5",
        "30 ml lasts around ten weeks of nightly use",
      ],
      inventory: 64,
      images: [
        img(
          "photo-1793539267097-b89df3a3298a",
          "Glass pipette lifted out of an amber serum bottle, a drop of clear serum pooled on the warm-toned surface below",
          2220,
          3330,
          "#d9a673",
          "Nataliya Melnychuk"
        ),
        img(
          "photo-1793539267222-3763ab75c7b4",
          "Two amber serum bottles, one standing open and one lying down, with a glass pipette resting in a small pool of serum",
          2321,
          3482,
          "#d9a673",
          "Nataliya Melnychuk"
        ),
        img(
          "photo-1793539267230-fb7484cb5806",
          "Glass pipette held above an open amber serum bottle, more bottles softly out of focus in golden light",
          2589,
          3884,
          "#f3d9a6",
          "Nataliya Melnychuk"
        ),
      ],
    },
    {
      id: "beauty-amber-body-oil",
      handle: "amber-body-oil",
      title: "Amber Body Oil",
      vendor: "Solenne",
      type: "Body Oil",
      price: 58,
      options: [
        {
          name: "Size",
          values: [{ label: "100 ml" }, { label: "200 ml" }],
        },
        {
          name: "Scent",
          values: [
            { label: "Amber & Tonka", color: "#9a5b2e" },
            { label: "Unscented", color: "#efe4cf" },
          ],
        },
      ],
      badges: ["new"],
      rating: { average: 4.7, count: 58 },
      blurb: "Jojoba and apricot kernel oil for skin straight out of the bath.",
      description:
        "A dry-touch body oil of jojoba, apricot kernel and camellia seed oil, best pressed onto damp skin after bathing. The scented version carries a low, warm note of amber resin and tonka bean that sits close to the skin.",
      features: [
        "Jojoba, apricot kernel and camellia seed oils",
        "Dry-touch finish; dresses in five minutes",
        "Natural amber and tonka accord or unscented",
        "Refillable amber glass with glass pipette",
      ],
      inventory: 120,
      images: [
        img(
          "photo-1608571424634-58ae03e6edcf",
          "Amber glass dropper bottle on a turned wooden pedestal, palm-frond shadows across a pale grey wall",
          4640,
          6960,
          "#a6a6a6",
          "Kadarius Seegars"
        ),
        img(
          "photo-1608571702534-475517f598fa",
          "Amber dropper bottle beside a two-tone ceramic vase on a ledge, leaf shadows falling across the wall",
          6960,
          4640,
          "#8c8c73",
          "Kadarius Seegars"
        ),
        img(
          "photo-1608571702600-5a5419d31475",
          "Amber dropper bottle standing alone on a white marble counter against a soft grey wall",
          6960,
          4640,
          "#8c8c8c",
          "Kadarius Seegars"
        ),
      ],
    },
    {
      id: "beauty-neroli-toning-mist",
      handle: "neroli-toning-mist",
      title: "Neroli Toning Mist",
      vendor: "Solenne",
      type: "Toner",
      price: 42,
      options: [
        {
          name: "Size",
          values: [{ label: "100 ml" }, { label: "200 ml" }],
        },
      ],
      badges: ["new"],
      rating: { average: 4.5, count: 96 },
      blurb: "Orange blossom water and glycerin in a fine, even mist.",
      description:
        "Steam-distilled orange blossom water with vegetable glycerin and a little panthenol, bottled with a fine-mist sprayer that covers the face in two passes. Use after cleansing, before serum, or over make-up through the afternoon.",
      features: [
        "Steam-distilled orange blossom water base",
        "Glycerin and panthenol; alcohol-free",
        "Fine-mist sprayer for even coverage",
        "Amber glass bottle, recyclable sprayer",
      ],
      inventory: 88,
      images: [
        img(
          "photo-1794159574145-ae32afe2d2d6",
          "Amber glass spray bottle with a black sprayer on a dark marble bathroom counter beside a brass tap",
          3431,
          5328,
          "#260c0c",
          "Anna Khromova"
        ),
        img(
          "photo-1672062519512-ef6821193510",
          "Amber glass spray bottle in front of a stack of rolled white cotton towels",
          3456,
          5184,
          "#26260c",
          "Denley Photography"
        ),
      ],
    },
    {
      id: "beauty-evening-ritual-set",
      handle: "evening-ritual-set",
      title: "The Evening Ritual Set",
      vendor: "Solenne",
      type: "Gift Set",
      price: 148,
      options: [],
      badges: ["limited"],
      rating: { average: 4.9, count: 73 },
      blurb: "Mist, serum and night cream, boxed for the season.",
      description:
        "Full-size Neroli Toning Mist and Night Renewal Serum with a 50 ml jar of Rich Night Cream, packed in a recycled-board box with a linen wash cloth. Made in one run of 1,200 sets for the winter season.",
      features: [
        "Full-size mist, serum and night cream",
        "Worth 180 if bought separately",
        "Linen wash cloth and recycled-board gift box",
        "Limited run of 1,200 numbered sets",
      ],
      inventory: 210,
      images: [
        img(
          "photo-1672062519525-5c04bfaefea3",
          "Amber spray bottle, amber dropper bottle and a dark amber jar lined up on a wooden shelf against a pale stone wall",
          5119,
          3412,
          "#c0c0c0",
          "Denley Photography"
        ),
        img(
          "photo-1672062519474-1a4407fdf387",
          "Amber dropper bottle standing in front of rolled white cotton towels",
          3367,
          5052,
          "#26260c",
          "Denley Photography"
        ),
        img(
          "photo-1672062519629-abe610383152",
          "A thin stream of serum falling from a glass pipette into an open palm over a green stone surface",
          3456,
          5184,
          "#8c8c59",
          "Denley Photography"
        ),
      ],
    },
    {
      id: "beauty-cedar-hand-wash",
      handle: "cedar-hand-wash",
      title: "Cedar Hand Wash",
      vendor: "Solenne",
      type: "Hand Wash",
      price: 32,
      options: [
        {
          name: "Scent",
          values: [
            { label: "Cedar & Vetiver", color: "#6b4a2b" },
            { label: "Neroli", color: "#e3a857" },
            { label: "Fig Leaf", color: "#7d8a5a", available: false },
          ],
        },
        {
          name: "Size",
          values: [{ label: "300 ml" }, { label: "500 ml refill" }],
        },
      ],
      badges: ["low-stock"],
      rating: { average: 4.7, count: 341 },
      blurb: "A soft-lathering wash that leaves hands clean, not tight.",
      description:
        "Coconut-derived cleansers with aloe leaf juice and a little glycerin, so hands come away clean without the dry, tight feeling after the tenth wash of the day. Cedarwood and vetiver keep the scent quiet and woody.",
      features: [
        "Coconut-derived cleansers with aloe leaf juice",
        "Cedarwood and vetiver essential oils",
        "Amber glass pump bottle; 500 ml refill pouch",
        "Biodegradable formula, safe for septic systems",
      ],
      inventory: 6,
      images: [
        img(
          "photo-1725940889761-35d90aead72d",
          "Amber glass pump bottle of hand wash on a white bathroom counter beside a folded white towel",
          3209,
          4813,
          "#c0c0c0",
          "Priscilla Du Preez"
        ),
        img(
          "photo-1763485956366-8cca552c85c6",
          "Amber pump bottle at the edge of a white basin with a black tap, a waffle-weave towel hanging on the wood-panelled wall",
          5947,
          3965,
          "#8c7359",
          "Peter Muniz"
        ),
      ],
    },
    {
      id: "beauty-bergamot-candle",
      handle: "bergamot-candle",
      title: "Bergamot Candle",
      vendor: "Solenne",
      type: "Candle",
      price: 46,
      options: [
        {
          name: "Scent",
          values: [
            { label: "Bergamot", color: "#c98f4a" },
            { label: "Smoked Amber", color: "#7a3e1d" },
            { label: "Fig & Cedar", color: "#5e5a3a" },
          ],
        },
      ],
      badges: ["bestseller"],
      rating: { average: 4.8, count: 526 },
      blurb: "Bergamot, black tea and cedar in a tinted glass jar.",
      description:
        "A rapeseed and coconut wax blend poured into tinted amber glass with a cotton wick, scented with Calabrian bergamot over black tea and Atlas cedar. Each 200 g candle burns for up to 32 hours.",
      features: [
        "Rapeseed and coconut wax with a cotton wick",
        "Bergamot, black tea and Atlas cedar",
        "Up to 32 hours from 200 g",
        "Hand-poured in small batches",
      ],
      inventory: 230,
      images: [
        img(
          "photo-1636714573130-bbb1d4b19cc1",
          "Tinted amber glass candle on a white textured cloth with ivory pillar candles and a dark glass tumbler, brown curtain behind",
          2722,
          3629,
          "#40260c",
          "Mary Skrynnikova"
        ),
        img(
          "photo-1636714560735-9f84a7c06d16",
          "Close view of the amber glass candle with pillar candles and a dark tumbler on a white cloth-covered table",
          3712,
          2784,
          "#40260c",
          "Mary Skrynnikova"
        ),
        img(
          "photo-1636714598948-16135ca1825c",
          "Small amber candle and pillar candles at the foot of a glass vase of dried pampas grass on a side table",
          2784,
          3712,
          "#26260c",
          "Mary Skrynnikova"
        ),
      ],
    },
    {
      id: "beauty-tinted-lip-balm",
      handle: "tinted-lip-balm",
      title: "Lip Balm",
      vendor: "Solenne",
      type: "Lip Care",
      price: 18,
      compareAtPrice: 22,
      options: [
        {
          name: "Shade",
          values: [
            { label: "Bare", color: "#d9a95b", imageIndex: 0 },
            { label: "Rose Clay", color: "#a86a6f", imageIndex: 1 },
          ],
        },
      ],
      badges: ["sale"],
      rating: { average: 4.4, count: 189 },
      blurb: "Beeswax, shea and castor oil in a pocket tin.",
      description:
        "A firm balm of beeswax, shea butter and castor oil that melts at the touch of a fingertip and leaves a soft sheen. Bare is clear gold; Rose Clay carries a sheer wash of iron-oxide colour.",
      features: [
        "Beeswax, shea butter and castor oil",
        "Sheer iron-oxide tint in Rose Clay",
        "15 g aluminium tin, fully recyclable",
        "Lightly flavoured with sweet orange oil",
      ],
      inventory: 310,
      images: [
        img(
          "photo-1619798049549-a23f03c1e8d1",
          "Open aluminium tin of golden lip balm held in one hand while a fingertip of the other reaches for it",
          4000,
          5000,
          "#f3f3f3",
          "Sara Scarpa"
        ),
        img(
          "photo-1629940446125-253a8d87c121",
          "Open tin of rose-tinted lip balm held in an open palm against a dusty pink dress",
          3746,
          4985,
          "#734040",
          "lo lindo"
        ),
      ],
    },
    {
      id: "beauty-rich-night-cream",
      handle: "rich-night-cream",
      title: "Rich Night Cream",
      vendor: "Solenne",
      type: "Moisturiser",
      price: 64,
      options: [
        {
          name: "Size",
          values: [{ label: "50 ml" }, { label: "100 ml" }],
        },
      ],
      badges: ["new"],
      rating: { average: 4.6, count: 41 },
      blurb: "A whipped shea and ceramide cream for dry and winter skin.",
      description:
        "Shea butter and a ceramide complex whipped with oat lipids into a dense cream that melts on contact. It is made for the last step at night and for dry patches on cold mornings, and it sits in an amber jar with an oak lid.",
      features: [
        "Shea butter, ceramide complex and oat lipids",
        "Fragrance-free; tested on sensitive skin",
        "Amber glass jar with a solid oak lid",
        "Refills sold in compostable pouches",
      ],
      inventory: 95,
      images: [
        img(
          "photo-1612630711787-ee1db6be22ea",
          "Amber glass jar with a pale oak lid on a white round table beside a tiny glass vial and a cotton macramé hanging",
          3872,
          2592,
          "#c0c0c0",
          "Moon Moons"
        ),
        img(
          "photo-1612630711966-6cf62079234e",
          "Closer view of the amber jar with oak lid on a white shelf, small glass bottles reflected in a mirror behind",
          3872,
          2592,
          "#d9d9d9",
          "Moon Moons"
        ),
        img(
          "photo-1671575192248-5d8e42f18a9c",
          "Overhead view of an open amber jar filled with thick ivory cream on a grey stone surface",
          3603,
          3603,
          "#c0c0c0",
          "Giorgio Trovato"
        ),
      ],
    },
    {
      id: "beauty-kaolin-clay-mask",
      handle: "kaolin-clay-mask",
      title: "Kaolin Clay Mask",
      vendor: "Solenne",
      type: "Mask",
      price: 48,
      options: [
        {
          name: "Size",
          values: [{ label: "60 ml" }, { label: "120 ml", available: false }],
        },
      ],
      badges: ["sold-out"],
      rating: { average: 4.5, count: 132 },
      blurb: "White kaolin and colloidal oat for a ten-minute clean.",
      description:
        "A soft cream mask of white kaolin and colloidal oat that lifts oil without leaving skin taut. Smooth a thin layer over clean skin, leave for ten minutes and rinse with warm water; once or twice a week is enough.",
      features: [
        "White kaolin with colloidal oat and aloe",
        "Rinses clean in warm water",
        "Gentle enough for weekly use on combination skin",
        "Back in stock in January",
      ],
      inventory: 0,
      images: [
        img(
          "photo-1655717676040-26209d5b9884",
          "Brown glass jar with a black lid and blank white label on an oak board, with dried grasses and pistachio shells on cream linen",
          6574,
          4383,
          "#d9d9c0",
          "Andrzej Gdula"
        ),
        img(
          "photo-1655105511734-eee90084f698",
          "Brown glass jar with a blank white label standing in a turned wooden bowl with burgundy dried leaves",
          6278,
          4185,
          "#f3f3f3",
          "Andrzej Gdula"
        ),
      ],
    },
  ],
  collections: [
    {
      handle: "oils-and-serums",
      title: "Oils & Serums",
      blurb: "Concentrated treatments in amber glass.",
      count: 3,
      image: img(
        "photo-1793539267097-48798960eed1",
        "A single drop falling from a glass pipette into the neck of an amber bottle against a warm golden background",
        2592,
        3240,
        "#f3d9a6",
        "Nataliya Melnychuk"
      ),
    },
    {
      handle: "body",
      title: "Body",
      blurb: "Oils and creams for skin after the bath.",
      count: 2,
      image: img(
        "photo-1710580889701-9fa8f2cd5927",
        "Macro view of warm, sunlit skin showing fine texture and soft downy hair",
        3888,
        2592,
        "#c08c59",
        "Engin Akyurt"
      ),
    },
    {
      handle: "bath-and-hand",
      title: "Bath & Hand",
      blurb: "Everyday washes for the basin.",
      count: 2,
      image: img(
        "photo-1775642547173-559e304822f9",
        "Hands lathering under a running tap at a white basin lined with small bottles, lit by a candle",
        7008,
        4672,
        "#73260c",
        "Christian Agbede"
      ),
    },
    {
      handle: "home-fragrance",
      title: "Home Fragrance",
      blurb: "Candles and diffusers in tinted glass.",
      count: 1,
      image: img(
        "photo-1636714507452-48716cfa1818",
        "Amber glass reed diffuser beside ivory pillar candles, a curl of smoke rising in low orange light",
        2784,
        3712,
        "#8c5926",
        "Mary Skrynnikova"
      ),
    },
    {
      handle: "masks-and-treatments",
      title: "Masks & Treatments",
      blurb: "Weekly care for a reset.",
      count: 2,
      image: img(
        "photo-1748543668709-793b38a2810d",
        "Overlapping discs of golden oil, white cream and clear gel on a pale peach background",
        6528,
        5076,
        "#f3d9c0",
        "ibnu ihza"
      ),
    },
  ],
  heroes: [
    img(
      "photo-1748543668643-1ada33167539",
      "Swatches of golden oil, white cream and pale green gel at the top-right edge of a wide, empty peach background",
      7616,
      4352,
      "#f3d9c0",
      "ibnu ihza"
    ),
    img(
      "photo-1748543668641-0ca10d211f8d",
      "Three round swatches of golden oil, white cream and clear serum in a row across a soft peach background",
      7616,
      4352,
      "#f3d9c0",
      "ibnu ihza"
    ),
    img(
      "photo-1781344116880-029945a42b75",
      "Amber dropper bottle with a blank label on a concrete plinth, centred against a plain warm grey wall",
      3000,
      2000,
      "#c0c0a6",
      "Avtar Singh"
    ),
    img(
      "photo-1775642545871-ba7503fec638",
      "Hands folding a white towel at a basin in a candlelit bathroom, warm light against a dark wall",
      7008,
      4672,
      "#26260c",
      "Christian Agbede"
    ),
    img(
      "photo-1748543669178-efd3de4e64e0",
      "Swatches of clear gel and golden oil with glossy green leaves on the right, wide empty peach space to the left",
      5376,
      3072,
      "#f3d9c0",
      "ibnu ihza"
    ),
  ],
  lifestyle: [
    img(
      "photo-1585945037805-5fd82c2e60b1",
      "A single thick smear of white cream with a soft shadow on a beige surface",
      2532,
      2694,
      "#d9c0a6",
      "Kelsey Curtis"
    ),
    img(
      "photo-1748543668687-624e058c367c",
      "Two overlapping discs of clear and golden serum with tiny bubbles on a peach background",
      6528,
      5076,
      "#f3d9c0",
      "ibnu ihza"
    ),
    img(
      "photo-1693004923522-806dafe5a1a0",
      "Woman with eyes closed smoothing a dab of white cream onto her cheek with her fingertips",
      4160,
      6240,
      "#734026",
      "Leighann Blackwood"
    ),
    img(
      "photo-1672062519683-b1812a949afc",
      "Glass pipette releasing a drop of oil into an open palm above a grey stone surface",
      3456,
      5184,
      "#8ca6a6",
      "Denley Photography"
    ),
    img(
      "photo-1551184451-76b762941ad6",
      "Close portrait of a woman's face crossed by a narrow band of warm evening sunlight",
      3128,
      4693,
      "#8c5940",
      "Kamila Maciejewska"
    ),
    img(
      "photo-1793100123511-755a0499b1fb",
      "Amber bottle beside a smooth white pebble on travertine, with sprigs of dried lavender in warm light",
      3827,
      5741,
      "#f3d9c0",
      "Nataliya Melnychuk"
    ),
  ],
}

/*
 * No honest before/after pair was found: the candidate application shots
 * are differently framed, and staging a pair from unrelated photos would
 * misrepresent a result.
 */
export const beautyBeforeAfter: {
  before: StoreImage
  after: StoreImage
} | null = null
