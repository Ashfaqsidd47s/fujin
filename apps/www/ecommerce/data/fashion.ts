import type { Store, StoreImage } from "@/ecommerce/data/types"

function photo(
  id: string,
  width: number,
  height: number,
  color: string,
  credit: string,
  alt: string
): StoreImage {
  return {
    src: `https://images.unsplash.com/${id}`,
    alt,
    width,
    height,
    color,
    credit,
  }
}

export const fashion: Store = {
  id: "fashion",
  name: "Linnet & Oake",
  tagline: "Considered clothing, cut to be worn for years.",
  products: [
    {
      id: "lo-hale-wrap-coat",
      handle: "hale-belted-wrap-coat",
      title: "Hale Belted Wrap Coat",
      vendor: "Linnet & Oake",
      type: "Outerwear",
      price: 640,
      images: [
        photo(
          "photo-1677444576864-b32424694189",
          4000,
          6000,
          "#f3f3f3",
          "Filip Štefičar",
          "Woman in a camel belted wrap coat and black roll-neck on a snowy roadside, gloved hands at the collar"
        ),
        photo(
          "photo-1677444576926-89e71e3051e2",
          3581,
          5372,
          "#d9d9d9",
          "Filip Štefičar",
          "Close view of the camel wrap coat's wide notch lapels and tied belt, worn over a black roll-neck"
        ),
        photo(
          "photo-1677444577063-533052f7fc15",
          4000,
          6000,
          "#f3f3f3",
          "Filip Štefičar",
          "Full-length view of the camel wrap coat worn open over dark trousers and black ankle boots on an empty road"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [{ label: "Camel", color: "#b8875a", imageIndex: 0 }],
        },
        {
          name: "Size",
          values: [
            { label: "XS" },
            { label: "S" },
            { label: "M" },
            { label: "L", available: false },
            { label: "XL" },
          ],
        },
      ],
      badges: ["bestseller"],
      rating: { average: 4.8, count: 212 },
      blurb: "Double-faced wool and cashmere, cut long with a tie belt.",
      description:
        "Cut from a double-faced Italian wool and cashmere cloth, so there is no lining to add weight and every edge is hand-finished. The shoulder is dropped slightly to sit over knitwear, and the belt threads through inside loops for a clean line when worn open.",
      features: [
        "80% virgin wool, 20% cashmere, woven in Biella",
        "Unlined double-faced construction with hand-felled seams",
        "Detachable tie belt and deep welt pockets",
        "Falls to mid-calf on a 5'8\" frame",
      ],
      inventory: 34,
    },
    {
      id: "lo-arlo-overcoat",
      handle: "arlo-single-breasted-overcoat",
      title: "Arlo Single-Breasted Overcoat",
      vendor: "Linnet & Oake",
      type: "Outerwear",
      price: 720,
      images: [
        photo(
          "photo-1619603364904-c0498317e145",
          4000,
          6000,
          "#c0a6a6",
          "Taras Chernus",
          "Man in a sand single-breasted overcoat over a cinnamon roll-neck, standing against a warm plaster wall"
        ),
        photo(
          "photo-1619603364937-8d7af41ef206",
          4000,
          6000,
          "#d9c0c0",
          "Taras Chernus",
          "Man in the sand overcoat with his hands in its pockets, looking aside against a beige backdrop"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [{ label: "Sand", color: "#c19a7b", imageIndex: 0 }],
        },
        {
          name: "Size",
          values: [
            { label: "46" },
            { label: "48" },
            { label: "50" },
            { label: "52", available: false },
            { label: "54" },
          ],
        },
      ],
      badges: ["new"],
      rating: { average: 4.7, count: 64 },
      blurb: "A three-button overcoat in brushed wool melton.",
      description:
        "A straight, three-button overcoat in a dense brushed melton that holds its shape through a full winter. The canvas front is half-floating for a soft roll at the lapel, and the cupro lining is cut generously across the back so it layers over tailoring.",
      features: [
        "100% wool melton, 680 g/m²",
        "Half-canvas front and cupro twill lining",
        "Horn buttons and a single back vent",
        "Sits just below the knee",
      ],
      inventory: 18,
    },
    {
      id: "lo-lumen-mohair-crewneck",
      handle: "lumen-mohair-crewneck",
      title: "Lumen Mohair Crewneck",
      vendor: "Linnet & Oake",
      type: "Knitwear",
      price: 260,
      images: [
        photo(
          "photo-1773747310674-b42a55d72003",
          3456,
          5184,
          "#a68c73",
          "Yuliia Pakhomova",
          "Ivory open-knit mohair jumper on a hanger beside a sheer embroidered curtain"
        ),
        photo(
          "photo-1773747310819-ae0ca63f5385",
          5184,
          3456,
          "#c0a68c",
          "Yuliia Pakhomova",
          "The ivory mohair jumper hanging in afternoon light beside a framed print and a trailing plant"
        ),
        photo(
          "photo-1773747310659-9b331019c5c2",
          5184,
          3456,
          "#a68c73",
          "Yuliia Pakhomova",
          "Close-up of the airy mohair stitch catching low sun at the shoulder"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [
            { label: "Ivory", color: "#efe6d6", imageIndex: 0 },
            { label: "Oat", color: "#d6c2a3" },
          ],
        },
        {
          name: "Size",
          values: [
            { label: "XS" },
            { label: "S" },
            { label: "M" },
            { label: "L" },
            { label: "XL", available: false },
          ],
        },
      ],
      badges: ["new"],
      rating: { average: 4.6, count: 41 },
      blurb: "Hand-framed kid mohair, light enough to see through.",
      description:
        "Knitted on hand-operated frames from kid mohair spun around a fine silk core, which keeps the halo soft and stops it shedding. The open gauge makes it warm without bulk; wear it over a slip or a fitted tee.",
      features: [
        "72% kid mohair, 28% silk",
        "Hand-framed open gauge with fully fashioned shoulders",
        "Relaxed body with long, gathered cuffs",
        "Dry clean or hand wash cold and dry flat",
      ],
      inventory: 27,
    },
    {
      id: "lo-corso-knitted-polo",
      handle: "corso-knitted-polo",
      title: "Corso Knitted Polo",
      vendor: "Linnet & Oake",
      type: "Shirts & tees",
      price: 165,
      compareAtPrice: 220,
      images: [
        photo(
          "photo-1788500304864-724658f3e260",
          6000,
          4000,
          "#8c7373",
          "Luiz Rogério Nunes",
          "Man in a chalk-white textured knit polo seated on a bouclé chair in a grey studio"
        ),
        photo(
          "photo-1788500304837-5c4d87012261",
          6000,
          4000,
          "#595959",
          "Luiz Rogério Nunes",
          "Seated man in the chalk knit polo and stone shorts, forearms on his knees, in soft studio light"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [{ label: "Chalk", color: "#f1ede4", imageIndex: 0 }],
        },
        {
          name: "Size",
          values: [
            { label: "S" },
            { label: "M" },
            { label: "L" },
            { label: "XL", available: false },
          ],
        },
      ],
      badges: ["sale"],
      rating: { average: 4.5, count: 88 },
      blurb: "A waffle-knit cotton polo with a soft, open collar.",
      description:
        "Knitted in a fine waffle stitch from long-staple Egyptian cotton, so it breathes like a shirt and drapes like knitwear. The collar is knitted in one piece and has no placket, which keeps the neckline flat when worn open.",
      features: [
        "100% Giza cotton, 14-gauge waffle stitch",
        "One-piece knitted collar, no buttons",
        "Ribbed hem and cuffs that hold their shape",
        "Machine wash cold on a wool cycle",
      ],
      inventory: 52,
    },
    {
      id: "lo-marin-linen-shirt",
      handle: "marin-linen-shirt",
      title: "Marin Linen Shirt",
      vendor: "Linnet & Oake",
      type: "Shirts & tees",
      price: 185,
      images: [
        photo(
          "photo-1776633734832-ca4ad72e203a",
          3712,
          5568,
          "#a6a6c0",
          "Margo Evardson",
          "Woman in an oversized white band-collar linen shirt leaning against a sunlit white wall"
        ),
        photo(
          "photo-1776633733518-d81137214dc9",
          3536,
          5536,
          "#8c8c73",
          "Margo Evardson",
          "Woman buttoning the oversized white linen shirt against a grey rendered wall"
        ),
        photo(
          "photo-1783113298894-eeb3b71315d9",
          3464,
          5196,
          "#737373",
          "Margo Evardson",
          "The white linen shirt worn loose with sleeves pushed up, among palms in late sun"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [{ label: "White", color: "#f7f6f2", imageIndex: 0 }],
        },
        {
          name: "Size",
          values: [
            { label: "XS" },
            { label: "S", available: false },
            { label: "M" },
            { label: "L" },
          ],
        },
      ],
      badges: ["bestseller"],
      rating: { average: 4.9, count: 347 },
      blurb: "Washed Irish linen, cut long with a band collar.",
      description:
        "Woven in Northern Ireland from flax grown in Normandy, then garment-washed so it arrives soft and keeps softening. The body is cut long and loose with a dropped shoulder, and the band collar sits flat whether buttoned or open.",
      features: [
        "100% linen, 165 g/m²",
        "Garment-washed for a soft, lived-in hand",
        "Band collar, mother-of-pearl buttons",
        "Curved hem, long enough to wear as a cover-up",
      ],
      inventory: 96,
    },
    {
      id: "lo-reed-straight-jean",
      handle: "reed-straight-jean",
      title: "Reed Straight Jean",
      vendor: "Linnet & Oake",
      type: "Denim",
      price: 210,
      images: [
        photo(
          "photo-1754555009601-498e9873197e",
          1920,
          2880,
          "#f3f3f3",
          "Pesce Huang",
          "Indigo straight-leg jeans hanging from a wooden hanger against a pale grey wall"
        ),
        photo(
          "photo-1754555009669-e3e2e549ac20",
          1920,
          2880,
          "#d9d9d9",
          "Pesce Huang",
          "The indigo jeans draped over a light wooden chair"
        ),
        photo(
          "photo-1754555009599-9f0d848748e7",
          1920,
          2880,
          "#0c2640",
          "Pesce Huang",
          "Close-up of the shank button, coin pocket and copper topstitching on the indigo denim"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [{ label: "Rinse indigo", color: "#2f4a63", imageIndex: 0 }],
        },
        {
          name: "Waist",
          values: [
            { label: "26" },
            { label: "27" },
            { label: "28" },
            { label: "29" },
            { label: "30", available: false },
            { label: "32" },
          ],
        },
      ],
      badges: ["low-stock"],
      rating: { average: 4.6, count: 129 },
      blurb: "Japanese selvedge denim in a straight, mid-rise cut.",
      description:
        "Cut from 13.5 oz selvedge woven on vintage shuttle looms in Okayama and given a single rinse, so the indigo fades with your wear rather than a factory's. A mid rise and straight leg sit easily over boots or sneakers.",
      features: [
        "100% cotton selvedge denim, 13.5 oz",
        "Rinsed once, unsanforised shrink allowance built in",
        "Button fly with a riveted coin pocket",
        '32" inseam, hemmed to order in store',
      ],
      inventory: 6,
    },
    {
      id: "lo-sora-linen-smock-dress",
      handle: "sora-linen-smock-dress",
      title: "Sora Linen Smock Dress",
      vendor: "Linnet & Oake Atelier",
      type: "Dresses",
      price: 345,
      images: [
        photo(
          "photo-1764298493197-a1c1cce57800",
          3471,
          5207,
          "#c0c0c0",
          "byhome work",
          "Back view of a woman in a long natural linen smock dress with gathered sleeves and a straw hat, against board-marked concrete"
        ),
        photo(
          "photo-1764299315386-e55df915e783",
          4355,
          3674,
          "#8c8c8c",
          "byhome work",
          "Woman in the linen smock dress, straw hat and leather crossbody bag walking down pale concrete stairs"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [{ label: "Natural", color: "#e4dccd", imageIndex: 0 }],
        },
        {
          name: "Size",
          values: [
            { label: "XS–S" },
            { label: "M–L" },
            { label: "XL", available: false },
          ],
        },
      ],
      badges: ["preorder"],
      rating: { average: 4.8, count: 23 },
      blurb: "Heavy washed linen, gathered at the yoke. Ships in March.",
      description:
        "Made in our atelier in small runs from a heavy, stone-washed linen that holds the volume of the gathered yoke and balloon sleeves. It falls straight to the ankle with side-seam pockets, and is cut to be worn loose or belted.",
      features: [
        "100% linen, 240 g/m², stone-washed",
        "Gathered yoke and balloon sleeves with button cuffs",
        "Side-seam pockets",
        "Pre-order: ships from the atelier in March",
      ],
      inventory: 25,
    },
    {
      id: "lo-fen-suede-sneaker",
      handle: "fen-suede-court-sneaker",
      title: "Fen Suede Court Sneaker",
      vendor: "Linnet & Oake",
      type: "Footwear",
      price: 230,
      images: [
        photo(
          "photo-1743100619209-0f3695fa4c92",
          4000,
          6000,
          "#d9d9d9",
          "Thomas-Olivier Guimond",
          "Hand holding a pair of stone suede low-top sneakers with cream laces and gum soles against a white wall"
        ),
        photo(
          "photo-1743100619742-f64e39f209db",
          4000,
          6000,
          "#d9d9d9",
          "Thomas-Olivier Guimond",
          "The stone suede sneakers held by the collars, showing the striped midsole and gum outsole"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [{ label: "Stone", color: "#d8d0c0", imageIndex: 0 }],
        },
        {
          name: "Size",
          values: [
            { label: "EU 37" },
            { label: "EU 38" },
            { label: "EU 39", available: false },
            { label: "EU 40" },
            { label: "EU 41" },
            { label: "EU 42" },
            { label: "EU 43" },
            { label: "EU 44", available: false },
          ],
        },
      ],
      badges: ["new"],
      rating: { average: 4.4, count: 57 },
      blurb: "Brushed suede on a stitched gum cupsole.",
      description:
        "Brushed calf suede from a tannery in Tuscany, built on a cupsole that is stitched as well as cemented so it can be resoled. Wide cotton laces and a padded leather lining make it comfortable from the first wear.",
      features: [
        "Calf suede upper with leather lining",
        "Stitched natural-rubber cupsole, resoleable",
        "Wide waxed-cotton laces",
        "Runs true to size; half sizes take the size up",
      ],
      inventory: 41,
    },
    {
      id: "lo-holt-chelsea-boot",
      handle: "holt-leather-chelsea-boot",
      title: "Holt Leather Chelsea Boot",
      vendor: "Linnet & Oake",
      type: "Footwear",
      price: 395,
      compareAtPrice: 480,
      images: [
        photo(
          "photo-1777987601677-3059be0e1388",
          3840,
          5121,
          "#737373",
          "Husien Bisky",
          "Pair of chestnut leather Chelsea boots with brown elastic gussets suspended against a grey backdrop"
        ),
        photo(
          "photo-1777987601423-f350ac29b3e9",
          3840,
          5120,
          "#595959",
          "Husien Bisky",
          "The chestnut Chelsea boots resting on a slab of polished olive wood"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [{ label: "Chestnut", color: "#5a3524", imageIndex: 0 }],
        },
        {
          name: "Size",
          values: [
            { label: "EU 40" },
            { label: "EU 41" },
            { label: "EU 42" },
            { label: "EU 43", available: false },
            { label: "EU 44" },
            { label: "EU 45" },
          ],
        },
      ],
      badges: ["sale"],
      rating: { average: 4.7, count: 156 },
      blurb: "Hand-burnished calf on a Goodyear-welted sole.",
      description:
        "Hand-burnished calf leather, lasted and Goodyear-welted in a family workshop near Alicante. The leather sole carries a rubber insert at the heel for grip, and the elastic gussets are set deep so the boot pulls on without loosening over time.",
      features: [
        "Full-grain calf, hand-burnished to a chestnut finish",
        "Goodyear-welted leather sole with rubber heel insert",
        "Leather-lined with a cushioned footbed",
        "Fits slightly large; consider half a size down",
      ],
      inventory: 22,
    },
    {
      id: "lo-vela-top-handle-bag",
      handle: "vela-top-handle-bag",
      title: "Vela Top-Handle Bag",
      vendor: "Oake Leather",
      type: "Bags",
      price: 480,
      images: [
        photo(
          "photo-1774702535778-37a779bc5b35",
          4016,
          6016,
          "#f3f3f3",
          "Kirke Kiki",
          "Cognac pebbled-leather top-handle bag with gold buckles and side straps, set on white linen"
        ),
        photo(
          "photo-1774702535821-771213a40dff",
          4016,
          6016,
          "#f3f3f3",
          "Kirke Kiki",
          "The cognac top-handle bag from a raised angle, showing its rolled handles and gold strap hardware"
        ),
        photo(
          "photo-1774702535799-4d08aec80b96",
          6016,
          4016,
          "#f3f3f3",
          "Kirke Kiki",
          "Close-up of the bag's gold zip and pull tab against the pebbled cognac leather"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [{ label: "Cognac", color: "#a0582e", imageIndex: 0 }],
        },
      ],
      badges: ["limited"],
      rating: { average: 4.8, count: 74 },
      blurb: "Pebbled calf with solid brass hardware.",
      description:
        "Cut from vegetable-tanned pebbled calf and stitched by hand at the handles, which are rolled around a cord core so they keep their round shape. Solid brass buckles cinch the sides, and the zip-top opens onto a red suede-lined interior with a slip pocket.",
      features: [
        "Vegetable-tanned pebbled calf leather",
        "Solid brass hardware, gold finish",
        "Hand-rolled handles with 11 cm drop",
        "Suede lining with zip and slip pockets",
        "32 × 24 × 15 cm",
      ],
      inventory: 12,
    },
    {
      id: "lo-tessa-vermeil-set",
      handle: "tessa-vermeil-set",
      title: "Tessa Vermeil Set",
      vendor: "Oake Fine Jewellery",
      type: "Jewellery",
      price: 195,
      images: [
        photo(
          "photo-1682823544433-aae34df4e3da",
          5464,
          8192,
          "#c08c59",
          "Nataliia Hordiiuk",
          "Gold vermeil chains, huggie hoops and rings arranged on broken plaster blocks against a tan backdrop"
        ),
        photo(
          "photo-1682823544362-b751e260e33c",
          5464,
          8192,
          "#a67359",
          "Nataliia Hordiiuk",
          "Gold rings and hoops stacked on plaster fragments, with a fine chain draped across the tan surface"
        ),
        photo(
          "photo-1682823542622-1c6a336a6244",
          5301,
          7948,
          "#c08c59",
          "Nataliia Hordiiuk",
          "The gold chain necklaces and huggie hoops displayed on plaster pieces in warm side light"
        ),
      ],
      options: [
        {
          name: "Finish",
          values: [
            { label: "Gold vermeil", color: "#c9a24a", imageIndex: 0 },
            { label: "Sterling silver", color: "#c7c9cc", available: false },
          ],
        },
      ],
      badges: ["new"],
      rating: { average: 4.6, count: 38 },
      blurb: "A fine chain, huggie hoops and two stacking rings.",
      description:
        "Five pieces made to be worn together or apart: a 45 cm cable chain, a pair of pavé huggie hoops and two stacking rings. Each is cast in recycled sterling silver and plated with 2.5 microns of 18k gold, three times the usual vermeil standard.",
      features: [
        "Recycled 925 sterling silver base",
        "18k gold vermeil, 2.5 micron plating",
        "Nickel-free and hypoallergenic",
        "Arrives in a linen pouch with polishing cloth",
      ],
      inventory: 64,
    },
    {
      id: "lo-lido-sunglasses",
      handle: "lido-acetate-sunglasses",
      title: "Lido Acetate Sunglasses",
      vendor: "Linnet & Oake",
      type: "Accessories",
      price: 210,
      images: [
        photo(
          "photo-1760446032400-506ec8963e6a",
          4989,
          4000,
          "#d9d9d9",
          "ZEELOOL Glasses",
          "Dark tortoiseshell square sunglasses with brown lenses resting on a travertine slab"
        ),
        photo(
          "photo-1623413487006-54669f337144",
          4000,
          6000,
          "#f3f3f3",
          "Samuel Bryngelsson",
          "Man in honey-tinted square sunglasses and an ecru overshirt against a pale backdrop"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [
            { label: "Tortoise", color: "#4a2e1f", imageIndex: 0 },
            { label: "Honey", color: "#c7a27a", imageIndex: 1 },
          ],
        },
      ],
      badges: ["sold-out"],
      rating: { average: 4.5, count: 92 },
      blurb: "Hand-polished Mazzucchelli acetate, polarised lenses.",
      description:
        "A softly squared frame cut from Mazzucchelli acetate and tumbled for three days before hand polishing, which gives the tortoiseshell its depth. Polarised mineral-glass lenses block all UVA and UVB, and five-barrel hinges keep the arms firm.",
      features: [
        "Italian cellulose acetate, hand-polished",
        "Polarised mineral-glass lenses, category 3",
        "Five-barrel hinges with metal core temples",
        "Lens 52 mm, bridge 19 mm, temple 145 mm",
      ],
      inventory: 0,
    },
  ],
  collections: [
    {
      handle: "new-arrivals",
      title: "New arrivals",
      blurb: "Autumn pieces, landing weekly.",
      image: photo(
        "photo-1788500304966-2c60274a5de7",
        4000,
        6000,
        "#735940",
        "Luiz Rogério Nunes",
        "Three knitted tops in oat, ecru and chocolate hanging from a white screen in a sunlit studio"
      ),
      count: 24,
    },
    {
      handle: "outerwear",
      title: "Outerwear",
      blurb: "Wool coats built for a decade of winters.",
      image: photo(
        "photo-1770644935626-f61d233f4827",
        3712,
        4640,
        "#c0c0c0",
        "Margo Evardson",
        "Woman in an oatmeal wool cocoon coat over black, standing by a grey sea"
      ),
      count: 18,
    },
    {
      handle: "knitwear",
      title: "Knitwear",
      blurb: "Mohair, merino and cashmere, fully fashioned.",
      image: photo(
        "photo-1760013529817-f50db943ffe2",
        5152,
        7728,
        "#735940",
        "Katya Azimova",
        "Stack of folded jumpers in camel, chocolate, grey and cream on a round wooden stool"
      ),
      count: 22,
    },
    {
      handle: "footwear",
      title: "Footwear",
      blurb: "Welted leather and suede, made to be resoled.",
      image: photo(
        "photo-1777987601447-266e128de448",
        3840,
        5760,
        "#8c8c8c",
        "Husien Bisky",
        "Chestnut leather penny loafers balanced on a black bar stool against a grey wall"
      ),
      count: 14,
    },
    {
      handle: "bags",
      title: "Bags",
      blurb: "Vegetable-tanned leather, stitched by hand.",
      image: photo(
        "photo-1654707636750-ab67a11b21b7",
        4016,
        5020,
        "#c0a68c",
        "Ivan Kazlouskij",
        "Dark brown leather tote on a black side table beside an open magazine and a small white vase"
      ),
      count: 9,
    },
    {
      handle: "accessories",
      title: "Accessories",
      blurb: "Vermeil, acetate and the small finishing touches.",
      image: photo(
        "photo-1655255114527-d0a834d9a774",
        4000,
        6000,
        "#d9d9d9",
        "Jocelyn Morales",
        "Gold teardrop hoop earrings and a fine snake chain on a white surface"
      ),
      count: 31,
    },
  ],
  heroes: [
    photo(
      "photo-1743751747067-49d618650353",
      8192,
      5464,
      "#f3f3f3",
      "lena ruffinatto",
      "Two models in oatmeal knits and wrapped layers posed on a seamless white studio floor"
    ),
    photo(
      "photo-1762810664585-9e25b74bcdcd",
      6000,
      4000,
      "#c0c0c0",
      "Luigi Ritchie",
      "Two people in ecru shirts and stone trousers sitting on red rock in the desert at dusk"
    ),
    photo(
      "photo-1680044024940-f318709a98cb",
      4000,
      2667,
      "#c0c0c0",
      "Javier González Fotógrafo",
      "Woman in a cream trouser suit standing at the edge of a still lake, seen from behind"
    ),
    photo(
      "photo-1718985340908-acb45cd4da84",
      5906,
      3937,
      "#c0c0c0",
      "Laura Peruchi",
      "Woman in a loose linen shirt looking out over a calm bay with moored boats"
    ),
    photo(
      "photo-1593432889392-09097dc1a1ad",
      4000,
      2667,
      "#f3f3f3",
      "Christina Moroz",
      "Man in a white waistcoat and trousers standing on pale sand dunes, two trees on the ridge behind"
    ),
    photo(
      "photo-1594831576947-9c3a3991cf84",
      5902,
      4815,
      "#f3f3f3",
      "Arman Sandhu",
      "Woman in a cream trench coat reclining on a boulder by the water in low evening sun"
    ),
  ],
  lifestyle: [
    photo(
      "photo-1744707850576-7e31b3ce5021",
      3240,
      4050,
      "#f3f3f3",
      "Mina Rad",
      "Woman in a camel coat with a checked wool scarf, tan leather tote, brown knee boots and dark sunglasses in a white studio"
    ),
    photo(
      "photo-1790933286244-9974c10d4a0f",
      4215,
      6323,
      "#737373",
      "Julio Martin",
      "Woman in a cream cable-knit jumper, mustard silk scarf, dark trousers and a brown leather shoulder bag on a city pavement"
    ),
    photo(
      "photo-1764298493462-071f7e39b02c",
      3732,
      5598,
      "#c0c0c0",
      "byhome work",
      "Woman in a long olive wool coat, rust pleated skirt, brown cap and leather boots against a concrete wall"
    ),
    photo(
      "photo-1788500304960-ea146cc872a8",
      4000,
      6000,
      "#c0a68c",
      "Luiz Rogério Nunes",
      "Man in a sand camp-collar shirt, brown shorts and leather slip-ons seated in a sunlit studio"
    ),
    photo(
      "photo-1743764252813-386dedce1a8d",
      3600,
      5400,
      "#a68c8c",
      "morgane leisser",
      "Model in profile wearing a cropped stone jacket and wide pleated trousers before a weathered wall"
    ),
    photo(
      "photo-1777915423816-0a7ca479342e",
      3856,
      4820,
      "#260c0c",
      "Samanta Sokolova",
      "Close crop of pale washed jeans, white horsebit loafers and a long taupe wool blazer on dark paving"
    ),
    photo(
      "photo-1764298493184-e4ecf0a8ac22",
      2832,
      4240,
      "#f3f3f3",
      "byhome work",
      "Seamstress in a cream top and rust skirt hand-stitching a garment at a window table"
    ),
    photo(
      "photo-1764298493231-59ae059cdc7e",
      4160,
      6240,
      "#c0c0c0",
      "byhome work",
      "Cutter bent over a pattern table in a bright atelier lined with thread spools"
    ),
  ],
}
