import type { Store, StoreImage } from "@/ecommerce/data/types"

/*
 * Hollin & Ash: fictional furniture, lighting and homeware. Every photograph
 * is a free Unsplash image, chosen for one palette of chalk walls, oak,
 * linen, bouclé and raw clay in daylight.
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

export const home: Store = {
  id: "home",
  name: "Hollin & Ash",
  tagline: "Furniture and objects for quiet, lived-in rooms.",
  products: [
    {
      id: "home-arlo-boucle-lounge-chair",
      handle: "arlo-boucle-lounge-chair",
      title: "Arlo Bouclé Lounge Chair",
      vendor: "Hollin & Ash",
      type: "Lounge Chair",
      price: 1290,
      options: [
        {
          name: "Fabric",
          values: [
            { label: "Ivory Bouclé", color: "#ece6dc", imageIndex: 0 },
            { label: "Oat Bouclé", color: "#d8cbb4" },
            { label: "Charcoal Bouclé", color: "#4a4744", available: false },
          ],
        },
      ],
      badges: ["bestseller"],
      rating: { average: 4.8, count: 214 },
      blurb: "A deep-seated bouclé chair on splayed solid oak legs.",
      description:
        "A compact lounge chair with a high, gently winged back, upholstered in a heavy wool-blend bouclé over a beech frame. The seat is pocket-sprung with a feather-wrapped cushion, and the tapered legs are turned from solid oak.",
      features: [
        "W 72 × D 78 × H 86 cm; seat height 44 cm",
        "Wool-blend bouclé, 85,000 Martindale",
        "Pocket-sprung seat with feather wrap",
        "Solid oak legs in a natural oil finish",
        "Matching ottoman available",
      ],
      inventory: 24,
      images: [
        img(
          "photo-1695457264710-304756bfc89c",
          "Ivory bouclé lounge chair with oak legs beside a round bouclé ottoman in a pale plaster room with an arched niche",
          4000,
          6000,
          "#a6a6a6",
          "Olena Bohovyk"
        ),
        img(
          "photo-1695457264728-ed616015c6b2",
          "The ivory bouclé chair beside its ottoman, now topped with a woven basket of dried eucalyptus",
          4000,
          6000,
          "#a6a6a6",
          "Olena Bohovyk"
        ),
        img(
          "photo-1695457264650-c0bd2202fb5e",
          "Wider view of the bouclé chair and ottoman with dried eucalyptus under a tall plaster archway",
          3705,
          5557,
          "#a6a6a6",
          "Olena Bohovyk"
        ),
      ],
    },
    {
      id: "home-merino-throw",
      handle: "merino-throw",
      title: "Merino Throw",
      vendor: "Hollin & Ash",
      type: "Throw",
      price: 185,
      options: [
        {
          name: "Colour",
          values: [
            { label: "Olive", color: "#5f6337", imageIndex: 0 },
            { label: "Ivory", color: "#efe9dc", imageIndex: 2 },
          ],
        },
      ],
      badges: ["new"],
      rating: { average: 4.7, count: 63 },
      blurb: "A soft, fringed merino throw woven in Portugal.",
      description:
        "Woven from fine merino wool on a traditional shuttle loom in northern Portugal, then washed for a soft, slightly lofty hand. Generous enough to wrap a chair, small enough to fold over the end of a sofa.",
      features: [
        "130 × 180 cm with 6 cm knotted fringe",
        "100% merino wool, 520 g",
        "Shuttle-woven in Portugal",
        "Dry clean or cool hand wash",
      ],
      inventory: 140,
      images: [
        img(
          "photo-1634148737510-727f137375e0",
          "Olive wool throw draped over a cream bouclé armchair beside a green glass vase of dried wheat in a white studio",
          3702,
          5553,
          "#d9d9d9",
          "Olena Bohovyk"
        ),
        img(
          "photo-1634148740767-a0f5d1421059",
          "The olive throw on the cream armchair in raking afternoon light, a vase of dried wheat at its side",
          4000,
          6000,
          "#737373",
          "Olena Bohovyk"
        ),
        img(
          "photo-1757969704802-4d0050f038d7",
          "Ivory fringed throw folded over the arm of a linen tub chair on a blush shaggy rug",
          2500,
          2800,
          "#d9d9d9",
          "Costa Live"
        ),
      ],
    },
    {
      id: "home-paper-clay-vessels",
      handle: "paper-clay-vessels",
      title: "Paper-Clay Vessels, Set of Three",
      vendor: "Hollin & Ash",
      type: "Vases",
      price: 210,
      options: [
        {
          name: "Finish",
          values: [
            { label: "Raw Clay", color: "#e4d8c3" },
            { label: "Stone", color: "#c9c2b3" },
          ],
        },
      ],
      badges: ["new"],
      rating: { average: 4.9, count: 38 },
      blurb: "Three hand-built vessels with a soft, papery surface.",
      description:
        "Each vessel is pinched and coiled by hand from paper clay, then left with the marks of the maker rather than sanded smooth. The set of three is made to be grouped, and no two sets are quite the same.",
      features: [
        "Heights 18, 22 and 26 cm",
        "Hand-built paper clay, matte unglazed exterior",
        "Decorative only; for dried stems",
        "Made in small batches in Lviv",
      ],
      inventory: 42,
      images: [
        img(
          "photo-1631125915902-d8abe9225ff2",
          "Three hand-built cream clay vessels of different heights grouped on a concrete plinth against a warm grey wall",
          4160,
          6240,
          "#8c8c73",
          "Yana Hurska"
        ),
        img(
          "photo-1631125915973-e0d155a14e4e",
          "Closer view of the three clay vessels showing their pinched rims, lug handles and soft papery surface",
          4160,
          6240,
          "#a6a68c",
          "Yana Hurska"
        ),
        img(
          "photo-1631125915361-b749fdeea230",
          "A single cream clay vessel standing alone on a polished concrete floor in a tall plaster alcove",
          4160,
          6240,
          "#737359",
          "Yana Hurska"
        ),
      ],
    },
    {
      id: "home-turned-oak-planter",
      handle: "turned-oak-planter",
      title: "Turned Oak Planter",
      vendor: "Hollin & Ash",
      type: "Planter",
      price: 68,
      options: [
        {
          name: "Size",
          values: [
            { label: "Small, Ø 10 cm" },
            { label: "Medium, Ø 14 cm" },
            { label: "Large, Ø 18 cm", available: false },
          ],
        },
      ],
      badges: ["low-stock"],
      rating: { average: 4.6, count: 91 },
      blurb: "Lathe-turned from a single block of oak, with a glass liner.",
      description:
        "Turned from one block of European oak so the grain wraps the whole form, then finished in a hard-wearing hardwax oil. A removable glass liner keeps water off the wood, so it suits both potted plants and cut stems.",
      features: [
        "Solid European oak, hardwax-oil finish",
        "Removable glass liner",
        "Felt pad underneath protects surfaces",
        "Each piece shows its own grain",
      ],
      inventory: 5,
      images: [
        img(
          "photo-1582131503261-fca1d1c0589f",
          "Tall turned oak planter holding a leafy green plant beside a short oak pot with a succulent on a white table",
          4000,
          6000,
          "#d9d9d9",
          "Linh Le"
        ),
        img(
          "photo-1584589167171-541ce45f1eea",
          "Two rounded turned oak vessels holding single bird of paradise leaves on a white table",
          4000,
          6000,
          "#f3f3f3",
          "Linh Le"
        ),
      ],
    },
    {
      id: "home-speckled-dinner-plate",
      handle: "speckled-dinner-plate",
      title: "Speckled Stoneware Dinner Plate",
      vendor: "Hollin & Ash",
      type: "Tableware",
      price: 34,
      compareAtPrice: 42,
      options: [
        {
          name: "Glaze",
          values: [
            { label: "Oat", color: "#e8e2d2", imageIndex: 0 },
            { label: "Sage Speckle", color: "#dfe2d6", imageIndex: 1 },
          ],
        },
        {
          name: "Size",
          values: [{ label: "Single" }, { label: "Set of four" }],
        },
      ],
      badges: ["sale"],
      rating: { average: 4.7, count: 176 },
      blurb: "A wheel-thrown stoneware plate with a raw, speckled rim.",
      description:
        "Thrown on the wheel from iron-flecked stoneware and dipped in a soft satin glaze, leaving the rim raw so the clay shows through. Fired to 1,280 °C, so it is strong enough for everyday use and the dishwasher.",
      features: [
        "Ø 27 cm, wheel-thrown stoneware",
        "Satin glaze with an unglazed rim",
        "Dishwasher, microwave and oven safe",
        "Slight variation in every piece",
      ],
      inventory: 260,
      images: [
        img(
          "photo-1633856858940-42229cb53dd3",
          "Close view of an oat-glazed stoneware plate edge resting against a crumpled natural linen napkin",
          3840,
          5760,
          "#c0c0a6",
          "Kasia Sikorska"
        ),
        img(
          "photo-1632996547902-064471618ef0",
          "Pale speckled stoneware plate with a few dried flower stems laid across it on natural linen",
          3840,
          5760,
          "#a6a6a6",
          "Kasia Sikorska"
        ),
      ],
    },
    {
      id: "home-column-table-lamp",
      handle: "column-table-lamp",
      title: "Column Table Lamp",
      vendor: "Hollin & Ash",
      type: "Lighting",
      price: 165,
      compareAtPrice: 210,
      options: [
        {
          name: "Shade",
          values: [
            { label: "Natural Linen", color: "#cfc6b6" },
            { label: "Charcoal Linen", color: "#4b4945" },
          ],
        },
      ],
      badges: ["sale"],
      rating: { average: 4.5, count: 108 },
      blurb: "A tall linen drum on a slim polished-steel stem.",
      description:
        "A tall cylinder of slubby linen on a slender polished-steel stem and weighted round base, giving a soft, even glow for a sideboard or bedside. A dimmer sits in-line on the woven cable.",
      features: [
        "H 46 cm, shade Ø 15 cm",
        "Slub linen shade, polished-steel stem",
        "In-line dimmer on a 2 m woven cable",
        "E14 fitting; warm LED bulb included",
      ],
      inventory: 76,
      images: [
        img(
          "photo-1669234845776-e7b5d505647a",
          "Lit linen column lamp on a dark sideboard beside a carved wooden dough bowl, in front of a textured plaster artwork",
          6240,
          4160,
          "#8c8c8c",
          "Rosemary Media"
        ),
        img(
          "photo-1669234845051-12fff71e7fe2",
          "The linen column lamp glowing against warm walnut panelling",
          5878,
          4160,
          "#40260c",
          "Rosemary Media"
        ),
      ],
    },
    {
      id: "home-pebble-oak-mirror",
      handle: "pebble-oak-mirror",
      title: "Pebble Oak Mirror",
      vendor: "Hollin & Ash",
      type: "Mirror",
      price: 395,
      options: [
        {
          name: "Size",
          values: [{ label: "70 × 90 cm" }, { label: "90 × 115 cm" }],
        },
      ],
      badges: ["preorder"],
      rating: { average: 4.6, count: 47 },
      blurb: "An organic wall mirror in a steam-bent oak frame.",
      description:
        "An irregular, pebble-shaped mirror held in a thin frame of steam-bent smoked oak. It hangs in either orientation from a concealed French cleat. Pre-orders ship in the second week of February.",
      features: [
        "Smoked oak frame, 2 cm deep",
        "5 mm copper-free silvered glass",
        "Hangs landscape or portrait on a French cleat",
        "Ships from 10 February",
      ],
      inventory: 30,
      images: [
        img(
          "photo-1631701601945-414a32dbef47",
          "Pebble-shaped oak-framed mirror above a grey sofa with cushions, a black task lamp and a tall banana plant",
          6944,
          5556,
          "#c0c0c0",
          "Spacejoy"
        ),
        img(
          "photo-1631701807321-e634bd961802",
          "Wider view of the living room with the pebble mirror over the sofa, two oak lounge chairs and a hide rug",
          6944,
          5556,
          "#f3f3f3",
          "Spacejoy"
        ),
      ],
    },
    {
      id: "home-haven-sofa",
      handle: "haven-sofa",
      title: "Haven Three-Seat Sofa",
      vendor: "Hollin & Ash",
      type: "Sofa",
      price: 2450,
      options: [
        {
          name: "Fabric",
          values: [
            { label: "Chalk Linen", color: "#ebe7df", imageIndex: 0 },
            { label: "Oatmeal Linen", color: "#d6cbb8" },
            { label: "Sage Linen", color: "#a8b09b", available: false },
          ],
        },
      ],
      badges: ["bestseller"],
      rating: { average: 4.8, count: 329 },
      blurb: "A low, deep three-seater in washed linen with loose covers.",
      description:
        "A low-armed sofa with a deep seat and feather-and-fibre cushions, dressed in fully removable washed linen covers. The kiln-dried hardwood frame carries a ten-year guarantee.",
      features: [
        "W 214 × D 96 × H 78 cm; seat depth 62 cm",
        "Removable, washable linen covers",
        "Feather-and-fibre seat and back cushions",
        "Kiln-dried hardwood frame, 10-year guarantee",
      ],
      inventory: 18,
      images: [
        img(
          "photo-1634547588713-edd93045b9f1",
          "Chalk linen three-seat sofa with cushions between two ceramic table lamps, a round black coffee table and an olive tree",
          7111,
          3750,
          "#d9d9d9",
          "Spacejoy"
        ),
        img(
          "photo-1634547532213-a4b8d7ff8927",
          "The linen sofa seen from the side, with two black leather lounge chairs and tan leather ottomans",
          7111,
          3750,
          "#c0c0c0",
          "Spacejoy"
        ),
      ],
    },
    {
      id: "home-reclaimed-elm-coffee-table",
      handle: "reclaimed-elm-coffee-table",
      title: "Reclaimed Elm Coffee Table",
      vendor: "Hollin & Ash",
      type: "Coffee Table",
      price: 1150,
      options: [
        {
          name: "Size",
          values: [{ label: "100 × 60 cm" }, { label: "120 × 70 cm" }],
        },
      ],
      badges: ["new"],
      rating: { average: 4.7, count: 22 },
      blurb: "A solid block table built from reclaimed, limewashed elm.",
      description:
        "Built as a solid block from reclaimed elm beams, then limewashed so the saw marks, checks and old nail holes stay visible. Heavy and low, it anchors a seating group without needing a rug beneath it.",
      features: [
        "H 38 cm; 100 × 60 or 120 × 70 cm",
        "Reclaimed elm, limewash and hardwax oil",
        "Felt-lined base to protect floors",
        "Each table is unique",
      ],
      inventory: 12,
      images: [
        img(
          "photo-1633505899118-4ca6bd143043",
          "Limewashed reclaimed-wood block coffee table between two white sofas, with a knitted pouf and an olive tree in a bright room",
          8000,
          4500,
          "#d9d9d9",
          "Spacejoy"
        ),
        img(
          "photo-1634547476021-c1155c01616c",
          "The block coffee table in the same room seen from the side, with oak and linen armchairs and a ceramic table lamp",
          6667,
          3750,
          "#d9d9d9",
          "Spacejoy"
        ),
      ],
    },
    {
      id: "home-round-jute-rug",
      handle: "round-jute-rug",
      title: "Round Jute Rug",
      vendor: "Hollin & Ash",
      type: "Rug",
      price: 240,
      options: [
        {
          name: "Size",
          values: [{ label: "Ø 150 cm" }, { label: "Ø 200 cm" }],
        },
      ],
      badges: ["sold-out"],
      rating: { average: 4.4, count: 154 },
      blurb: "A hand-braided jute rug in a warm natural tone.",
      description:
        "Braided by hand from thick jute cord and stitched into a flat spiral, so it lies flat from the day it arrives. Hard-wearing underfoot and at home under a reading chair or a small table.",
      features: [
        "100% natural jute, hand-braided",
        "Flat spiral weave, 1 cm pile height",
        "Use with a non-slip underlay",
        "Restocking in March",
      ],
      inventory: 0,
      images: [
        img(
          "photo-1762280237553-e58441808e0c",
          "Round braided jute rug under a checked armchair and a small wooden stool beside a copper-toned kitchen cabinet",
          6000,
          4000,
          "#f3d9d9",
          "Samuell Morgenstern"
        ),
        img(
          "photo-1759722667581-16853f1ddcd0",
          "Two round jute rugs in front of a pale loveseat with an oak side table in a bright white room",
          5935,
          6295,
          "#f3f3f3",
          "Costa Live"
        ),
      ],
    },
  ],
  collections: [
    {
      handle: "seating",
      title: "Seating",
      blurb: "Sofas and chairs built to be lived in.",
      count: 2,
      image: img(
        "photo-1609081144289-eacc3108cd03",
        "Bright living room with a white sectional sofa, leather sling chairs and a patterned rug under a black ceiling lamp",
        4480,
        6720,
        "#d9d9d9",
        "Jakob Owens"
      ),
    },
    {
      handle: "lighting",
      title: "Lighting",
      blurb: "Lamps that soften a room at dusk.",
      count: 1,
      image: img(
        "photo-1751564360676-0482a3f32941",
        "Textured plaster table lamp with a wide conical shade beside linen-bound books and dried berries",
        4091,
        5414,
        "#c0a68c",
        "Caroline Badran"
      ),
    },
    {
      handle: "ceramics",
      title: "Ceramics",
      blurb: "Hand-built and wheel-thrown pieces.",
      count: 1,
      image: img(
        "photo-1597696929736-6d13bed8e6a8",
        "A long row of ceramic vases in sand, cream and terracotta tones on a pale wooden surface",
        5881,
        3921,
        "#d9d9d9",
        "Chloe Bolton"
      ),
    },
    {
      handle: "table",
      title: "Table",
      blurb: "Stoneware and linen for every day.",
      count: 1,
      image: img(
        "photo-1571987530791-58e3e7744d99",
        "Overhead view of a cream stoneware plate, two wooden bowls and brass measuring spoons on white linen",
        5833,
        3889,
        "#f3f3f3",
        "Callum Shaw"
      ),
    },
    {
      handle: "textiles",
      title: "Textiles",
      blurb: "Throws, cushions and rugs in natural fibres.",
      count: 2,
      image: img(
        "photo-1674475760738-8c7af859f821",
        "Chunky cream knit throw spread over a pale grey sofa with striped and patterned cushions",
        6960,
        4640,
        "#c0c0c0",
        "Bearaby"
      ),
    },
  ],
  heroes: [
    img(
      "photo-1629292116668-921112f088db",
      "Long, calm living space with oak-panelled walls, a pale grey sofa and floor-to-ceiling windows onto trees",
      4000,
      2667,
      "#594040",
      "Takafumi Yamashita"
    ),
    img(
      "photo-1632120669818-ed5498030e32",
      "Sunlit living room with a linen sofa, two tan leather armchairs and a round coffee table under wide black-framed windows",
      8532,
      4800,
      "#f3f3f3",
      "Spacejoy"
    ),
    img(
      "photo-1632829882891-5047ccc421bc",
      "White living room with a linen sofa, a ceramic lamp on a side table and two framed abstracts on a wide plain wall",
      8533,
      4800,
      "#d9d9d9",
      "Spacejoy"
    ),
    img(
      "photo-1633505650701-6104c4fc72c2",
      "Bright bedroom with an upholstered bed, an oak bench at its foot and a rattan pendant below a high white ceiling",
      8889,
      5000,
      "#d9d9d9",
      "Spacejoy"
    ),
    img(
      "photo-1631510390389-c1e4fb20ff31",
      "Light-filled living room with an oak sideboard, a round white coffee table, a bouclé chair and sheer curtains",
      5688,
      4166,
      "#f3f3f3",
      "Spacejoy"
    ),
  ],
  lifestyle: [
    img(
      "photo-1631701880095-373fb5f9a5f8",
      "Living room with two oak lounge chairs, a glass coffee table, a walnut sideboard, a black floor lamp and large plants",
      6944,
      5556,
      "#d9d9d9",
      "Spacejoy"
    ),
    img(
      "photo-1633505412556-82c0921e8f4a",
      "Dining room with an oak table and black chairs, a round wall mirror, a rattan sideboard and a tripod floor lamp",
      7111,
      4444,
      "#c0c0c0",
      "Spacejoy"
    ),
    img(
      "photo-1583847268964-b28dc8f51f92",
      "Living room with a grey sofa and knitted throw, two turned wood side tables, a knit pouf and a round woven rug",
      4000,
      6000,
      "#c0c0c0",
      "Minh Pham"
    ),
    img(
      "photo-1615529182904-14819c35db37",
      "Sage-walled living room with a grey sofa, a pair of woven pendant lights, a leather pouf and a faded vintage rug",
      4096,
      4096,
      "#595940",
      "Spacejoy"
    ),
    img(
      "photo-1761330439252-325f2091e88d",
      "Corner of a pale sofa with a knitted throw beside a large chalky white floor vase",
      3721,
      5473,
      "#c0c0c0",
      "Caroline Badran"
    ),
    img(
      "photo-1633000116322-d7f5cb7d3ebb",
      "White ceramic vase holding two bunny-tail grass stems on soft folded linen against a white wall",
      3671,
      4730,
      "#d9d9d9",
      "Kasia Sikorska"
    ),
  ],
}
