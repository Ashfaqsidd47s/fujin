import type { Store, StoreImage } from "@/ecommerce/data/types"

const img = (
  id: string,
  width: number,
  height: number,
  color: string,
  credit: string,
  alt: string
): StoreImage => ({
  src: `https://images.unsplash.com/${id}`,
  alt,
  width,
  height,
  color,
  credit,
})

export const food: Store = {
  id: "food",
  name: "Ochre & Oat",
  tagline: "Single-origin coffee and the pantry around it",
  products: [
    {
      id: "food-huila-pink-bourbon",
      handle: "huila-pink-bourbon",
      title: "Huila Pink Bourbon",
      vendor: "Ochre & Oat Roastery",
      type: "Coffee",
      price: 24,
      images: [
        img(
          "photo-1695245503558-5cdb37f49092",
          5906,
          3937,
          "#f3f3f3",
          "withmahdy",
          "Unlabelled kraft coffee bag with a folded tin-tie top on a white table against a tan wall"
        ),
        img(
          "photo-1693606780204-f70b72652fb0",
          6000,
          4000,
          "#d97340",
          "withmahdy",
          "The same kraft coffee bag standing on a rust-red patterned rug in hard sunlight"
        ),
        img(
          "photo-1694763768576-0c7c3af6a4d8",
          3456,
          4320,
          "#260c0c",
          "withmahdy",
          "Close-up of light-roasted coffee beans inside an open bag, lit warm amber"
        ),
      ],
      options: [
        {
          name: "Size",
          values: [{ label: "250 g" }, { label: "1 kg" }],
        },
        {
          name: "Grind",
          values: [
            { label: "Whole bean" },
            { label: "Filter" },
            { label: "Espresso" },
          ],
        },
      ],
      badges: ["bestseller"],
      rating: { average: 4.8, count: 412 },
      blurb:
        "Pink grapefruit, rosehip and raw cane sugar from San Agustín, Huila.",
      description:
        "Grown at 1,750 metres by the Ortega family in San Agustín and washed after a 36-hour dry ferment. We roast it light to keep the grapefruit acidity and the long, tea-like finish. Best four to twenty days after the roast date printed on the bag.",
      features: [
        "Pink Bourbon variety, washed process",
        "Light roast for filter and AeroPress",
        "Roasted to order every Tuesday and Friday",
        "Compostable bag with a one-way valve",
      ],
      inventory: 148,
    },
    {
      id: "food-hearth-espresso",
      handle: "hearth-espresso-blend",
      title: "Hearth Espresso Blend",
      vendor: "Ochre & Oat Roastery",
      type: "Coffee",
      price: 21,
      images: [
        img(
          "photo-1712402832925-d41c446883d3",
          3240,
          2160,
          "#f3d9d9",
          "normals",
          "Plain brown coffee pouch beside a brown takeaway cup on a blush pink backdrop"
        ),
        img(
          "photo-1609050471053-8636409f9f5b",
          5464,
          8192,
          "#8c8c73",
          "nate_dumlao",
          "Thick caramel-coloured espresso streaming from a bottomless portafilter into a white cup"
        ),
        img(
          "photo-1693415458464-a4a46d49cc91",
          3369,
          4211,
          "#f3f3f3",
          "withmahdy",
          "Chrome portafilter locked into an espresso machine with the last drops falling onto the drip tray"
        ),
      ],
      options: [
        {
          name: "Size",
          values: [{ label: "250 g" }, { label: "1 kg" }],
        },
        {
          name: "Grind",
          values: [
            { label: "Whole bean" },
            { label: "Espresso" },
            { label: "Moka pot" },
          ],
        },
      ],
      badges: ["bestseller"],
      rating: { average: 4.7, count: 968 },
      blurb: "Milk chocolate, toasted hazelnut and a little dried cherry.",
      description:
        "A year-round blend of natural Cerrado Mineiro from Brazil and washed Gedeb from Ethiopia, roasted medium so it holds up in milk without turning bitter. It pulls sweet and syrupy at 1:2 in 28 seconds.",
      features: [
        "60% Brazil natural, 40% Ethiopia washed",
        "Medium roast built for milk drinks",
        "Dial-in recipe printed on every bag",
        "Roast date, never a best-before",
      ],
      inventory: 236,
    },
    {
      id: "food-uji-ceremonial-matcha",
      handle: "uji-ceremonial-matcha",
      title: "Uji Ceremonial Matcha",
      vendor: "Ochre & Oat Tea",
      type: "Matcha",
      price: 38,
      images: [
        img(
          "photo-1784894670159-0108343ae97a",
          6397,
          4265,
          "#8c5926",
          "color0911",
          "Bright green matcha powder in a dark stoneware bowl on a slatted bamboo tray beside a whisk"
        ),
        img(
          "photo-1784894688161-ccac5119803d",
          6383,
          4255,
          "#a67340",
          "color0911",
          "Overhead view of a celadon bowl of matcha on a bamboo tray with a scoop, on indigo wave-pattern cloth"
        ),
        img(
          "photo-1784894670219-6cff1d1b3068",
          6297,
          4198,
          "#260c0c",
          "color0911",
          "Bamboo whisk resting in a stoneware bowl of matcha powder with a bamboo scoop alongside"
        ),
      ],
      options: [
        {
          name: "Size",
          values: [
            { label: "30 g tin" },
            { label: "100 g pouch", available: false },
          ],
        },
      ],
      badges: ["new"],
      rating: { average: 4.9, count: 86 },
      blurb: "First-flush tencha from Uji, stone-ground the week it ships.",
      description:
        "Shade-grown for four weeks before the first May harvest, then stone-milled in small batches in Uji, Kyoto. It whisks to a dense, glossy foam with a sweet, brothy umami and almost no bitterness. Keep it sealed and refrigerated once opened.",
      features: [
        "Single-cultivar Okumidori, first flush",
        "Stone-milled to under 10 microns",
        "Nitrogen-flushed tin, use within 6 weeks of opening",
        "For usucha, koicha or a lightly sweetened latte",
      ],
      inventory: 54,
    },
    {
      id: "food-dark-milk-bar",
      handle: "dark-milk-55-bar",
      title: "Dark Milk 55% Bar",
      vendor: "Ochre & Oat Pantry",
      type: "Chocolate",
      price: 9,
      images: [
        img(
          "photo-1614088685112-0a760b71a3c8",
          3333,
          5000,
          "#f3f3f3",
          "tetiana_bykovets",
          "Snapped squares of milk chocolate scattered with cacao beans and nibs on a pale stone surface"
        ),
        img(
          "photo-1638194645412-1d0b4c53ffed",
          3333,
          5000,
          "#f3f3f3",
          "tetiana_bykovets",
          "A whole chocolate bar laid between piles of roasted cacao beans and cacao nibs"
        ),
        img(
          "photo-1633782330753-a346e5303840",
          4000,
          6000,
          "#a68c8c",
          "tetiana_bykovets",
          "Close-up of glossy chocolate bars with crisp square segments"
        ),
      ],
      options: [
        {
          name: "Size",
          values: [{ label: "70 g bar" }, { label: "Box of 6" }],
        },
      ],
      badges: ["limited"],
      rating: { average: 4.8, count: 203 },
      blurb: "Tumaco cacao, whole milk and nothing else worth mentioning.",
      description:
        "Made in small runs with fine-flavour cacao from Tumaco on Colombia's Pacific coast, conched for 72 hours with whole milk powder and unrefined cane sugar. It tastes of malt, caramel and a bright note of red fruit. This harvest runs to 2,400 bars.",
      features: [
        "55% cacao, single-origin Colombia",
        "Four ingredients, no soy lecithin",
        "Numbered batch on every wrapper",
        "Home-compostable inner wrap",
      ],
      inventory: 38,
    },
    {
      id: "food-early-harvest-olive-oil",
      handle: "early-harvest-olive-oil",
      title: "Early Harvest Olive Oil",
      vendor: "Ochre & Oat Pantry",
      type: "Olive Oil",
      price: 32,
      images: [
        img(
          "photo-1474979266404-7eaacbcd87c5",
          2848,
          3952,
          "#40260c",
          "robertina",
          "Corked glass cruet of golden olive oil with olive sprigs and fresh olives on a dark table"
        ),
        img(
          "photo-1621958180509-74e9a29b3758",
          3656,
          5495,
          "#d9d9d9",
          "onthesearchforpineapples",
          "A slow thread of golden-green olive oil pooling on a pale surface"
        ),
      ],
      options: [
        {
          name: "Size",
          values: [{ label: "500 ml" }, { label: "1 l", available: false }],
        },
      ],
      badges: ["low-stock"],
      rating: { average: 4.9, count: 147 },
      blurb: "Green Koroneiki olives from Messinia, pressed within four hours.",
      description:
        "Picked green in the last week of October and cold-extracted the same day at a family mill outside Kalamata. Expect cut grass, green tomato leaf and a peppery catch at the back of the throat. Use it raw, over beans, bread and bitter leaves.",
      features: [
        "Single-estate Koroneiki, harvest 2026",
        "Acidity under 0.2%",
        "High polyphenol, peppery finish",
        "UV-blocking glass, refill tins available",
      ],
      inventory: 6,
    },
    {
      id: "food-raw-wildflower-honey",
      handle: "raw-wildflower-honey",
      title: "Raw Wildflower Honey",
      vendor: "Ochre & Oat Pantry",
      type: "Honey",
      price: 18,
      compareAtPrice: 22,
      images: [
        img(
          "photo-1471943311424-646960669fbc",
          2848,
          4272,
          "#260c0c",
          "robertina",
          "Glass jar of clear amber honey beside a mandarin and dried flowers on a dark wooden table"
        ),
        img(
          "photo-1558642452-9d2a7deb7f62",
          5184,
          3456,
          "#402626",
          "arwinneil",
          "Hand lifting a wooden honey dipper above an open jar of dark honey"
        ),
        img(
          "photo-1654515722385-c684c5331c04",
          3341,
          5011,
          "#595959",
          "withmahdy",
          "Honey falling in a ribbon from a wooden dipper into a small wooden bowl"
        ),
      ],
      options: [
        {
          name: "Size",
          values: [{ label: "250 g" }, { label: "500 g" }],
        },
      ],
      badges: ["sale"],
      rating: { average: 4.7, count: 321 },
      blurb: "Unheated summer honey from hives above the Douro valley.",
      description:
        "Spun cold from late-summer combs of heather, chestnut and wild thyme, and strained once through linen. It is darker and less sweet than most honeys, with a malty, faintly bitter finish. It will crystallise in the cold; warm the jar gently to loosen it.",
      features: [
        "Raw and unpasteurised",
        "Single apiary, harvest year on the lid",
        "Glass jar with a metal lid",
        "Good with blue cheese, yoghurt and black tea",
      ],
      inventory: 92,
    },
    {
      id: "food-buckwheat-granola",
      handle: "toasted-buckwheat-granola",
      title: "Toasted Buckwheat Granola",
      vendor: "Ochre & Oat Pantry",
      type: "Granola",
      price: 14,
      images: [
        img(
          "photo-1668723969144-1a3aee809384",
          4024,
          6048,
          "#d9d9c0",
          "sollangeb",
          "Tall glass jar packed with clustered granola on a linen cloth"
        ),
        img(
          "photo-1668723969147-ec60e25b250d",
          4024,
          6048,
          "#c0c0a6",
          "sollangeb",
          "Glass jar tipped on its side with granola clusters spilling across pale linen"
        ),
        img(
          "photo-1668723968333-28fff638eecd",
          6048,
          4024,
          "#d9d9d9",
          "sollangeb",
          "Wide view of a toppled jar of granola with golden clusters scattered in front"
        ),
      ],
      options: [
        {
          name: "Size",
          values: [{ label: "350 g" }, { label: "700 g" }],
        },
      ],
      badges: ["new"],
      rating: { average: 4.6, count: 58 },
      blurb:
        "Big clusters of oats, buckwheat and hazelnut, baked with olive oil.",
      description:
        "Jumbo oats and toasted buckwheat bound with our own olive oil and a little maple, then baked low and slow so the clusters stay intact in milk. Hazelnuts, pumpkin seeds and a pinch of flaky salt keep it savoury enough for every morning.",
      features: [
        "Baked in small batches in Bristol",
        "6 g sugar per 50 g serving",
        "No palm oil, no dried-fruit filler",
        "Resealable compostable pouch",
      ],
      inventory: 174,
    },
    {
      id: "food-ceramic-cone-dripper",
      handle: "ceramic-cone-dripper",
      title: "Ceramic Cone Dripper 02",
      vendor: "Ochre & Oat Brew",
      type: "Brewer",
      price: 34,
      compareAtPrice: 42,
      images: [
        img(
          "photo-1610874150308-a1e6f8c905d9",
          5977,
          8965,
          "#8c8c8c",
          "southwes",
          "White ceramic cone dripper with a paper filter on a glass server, steam rising, against white tiles"
        ),
        img(
          "photo-1759259639356-7c6e74eed1ec",
          4082,
          6123,
          "#260c0c",
          "nadiavalko",
          "Gooseneck kettle pouring hot water over coffee grounds in a white cone dripper"
        ),
        img(
          "photo-1638202539979-5b90600aacb2",
          6240,
          4160,
          "#c0c0c0",
          "szymon_satora",
          "White cone dripper on a glass server sitting on a black brewing scale against a pale wall"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [
            { label: "Porcelain white", color: "#f1f0ec", imageIndex: 0 },
            { label: "Matte charcoal", color: "#2e2c2a", available: false },
          ],
        },
        {
          name: "Set",
          values: [{ label: "Dripper only" }, { label: "With 600 ml server" }],
        },
      ],
      badges: ["sale"],
      rating: { average: 4.8, count: 274 },
      blurb: "A 60-degree porcelain cone for two cups of clean, bright filter.",
      description:
        "Thrown in Arita porcelain, which holds heat far longer than plastic, with spiral ribs that keep the filter off the wall so the bed drains evenly. It takes standard size 02 cone papers and brews one to four cups.",
      features: [
        "Arita porcelain, dishwasher safe",
        "Single large outlet for control over flow",
        "Fits size 02 cone filters",
        "Pre-heat with the kettle before brewing",
      ],
      inventory: 63,
    },
    {
      id: "food-speckled-stoneware-mug",
      handle: "speckled-stoneware-mug",
      title: "Speckled Stoneware Mug",
      vendor: "Ochre & Oat Brew",
      type: "Mug",
      price: 28,
      images: [
        img(
          "photo-1495100497150-fe209c585f50",
          4718,
          3145,
          "#d9d9d9",
          "anniespratt",
          "Grey speckled stoneware mug with a loop handle on a worn wooden table against a white wall"
        ),
        img(
          "photo-1523367118146-091f762cd8ea",
          4000,
          3000,
          "#262626",
          "tomcrewceramics",
          "A batch of white speckled stoneware cups lined up on a white bench against a charcoal backdrop"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [
            { label: "Ash", color: "#c9c5bd", imageIndex: 0 },
            { label: "Chalk", color: "#eceae4", imageIndex: 1 },
          ],
        },
      ],
      badges: ["sold-out"],
      rating: { average: 4.9, count: 132 },
      blurb:
        "A 300 ml mug thrown by hand in Stoke, glazed in iron-flecked white.",
      description:
        "Each mug is wheel-thrown, trimmed and glazed by a two-person studio in Stoke-on-Trent, so no two carry the same speckle. The walls are thick enough to keep a flat white hot and the handle fits three fingers. The next firing ships in January.",
      features: [
        "300 ml, holds a flat white with room for milk",
        "High-fired stoneware, dishwasher and microwave safe",
        "Unglazed foot ring, never scratches a table",
        "Made in Stoke-on-Trent",
      ],
      inventory: 0,
    },
    {
      id: "food-smoked-juniper-black-tea",
      handle: "smoked-juniper-black-tea",
      title: "Smoked Juniper Black Tea",
      vendor: "Ochre & Oat Tea",
      type: "Tea",
      price: 16,
      images: [
        img(
          "photo-1632088691096-ba95dd63a647",
          4160,
          6240,
          "#262626",
          "cherenkevich",
          "Hands holding an open steel tin of loose black tea flecked with petals and herbs"
        ),
        img(
          "photo-1632088691218-ecffa4383660",
          4160,
          6240,
          "#262626",
          "cherenkevich",
          "Open tin of loose-leaf tea with juniper berries, its lid held up behind it"
        ),
      ],
      options: [
        {
          name: "Size",
          values: [{ label: "80 g tin" }, { label: "200 g refill" }],
        },
      ],
      badges: ["new"],
      rating: { average: 4.5, count: 41 },
      blurb: "Yunnan black tea, juniper, rose and a breath of pine smoke.",
      description:
        "Whole-leaf Dian Hong from Yunnan blended with crushed juniper, rose petals and a small share of pine-smoked Lapsang. It brews dark and sweet with a cooling, resinous finish that stands up to milk. Steep 4 g at 95°C for three minutes.",
      features: [
        "Whole-leaf black tea, no dust or fannings",
        "Around 25 cups per tin",
        "Natural botanicals, no added flavouring",
        "Refill pouch fits the tin exactly",
      ],
      inventory: 118,
    },
  ],
  collections: [
    {
      handle: "coffee",
      title: "Coffee",
      blurb: "Single origins and the house espresso, roasted twice a week.",
      image: img(
        "photo-1758221052634-33f352d1318b",
        3247,
        4870,
        "#594026",
        "mindandcoffee",
        "Hot water poured into a paper drip bag hooked over a glass cup, lit warm"
      ),
      count: 14,
    },
    {
      handle: "tea-and-matcha",
      title: "Tea & Matcha",
      blurb: "Whole-leaf teas and first-flush matcha from Uji.",
      image: img(
        "photo-1589698272390-0501a07619bb",
        2991,
        1994,
        "#0c400c",
        "payoonnoi",
        "Bamboo whisk lifting from bright green, finely foamed matcha"
      ),
      count: 9,
    },
    {
      handle: "brew-gear",
      title: "Brew Gear",
      blurb:
        "Drippers, servers and cups that make the coffee easier to get right.",
      image: img(
        "photo-1620051787220-50768889e32c",
        3846,
        4807,
        "#c0c0c0",
        "lukeporter",
        "Hand pouring coffee from a glass server into a dark stoneware cup on a white table"
      ),
      count: 11,
    },
    {
      handle: "pantry",
      title: "Pantry",
      blurb: "Oil, honey, preserves and granola from small producers we visit.",
      image: img(
        "photo-1757489345191-07ea9f17a0a1",
        5272,
        3515,
        "#73738c",
        "foodistika",
        "Two clip-top jars of apricot jam with fresh apricots and a spoon on a bamboo board"
      ),
      count: 18,
    },
    {
      handle: "chocolate",
      title: "Chocolate",
      blurb: "Bean-to-bar from single farms, in small numbered runs.",
      image: img(
        "photo-1633273169950-4265bcc1cefc",
        3333,
        5000,
        "#260c0c",
        "tetiana_bykovets",
        "Rows of unwrapped milk chocolate bars laid diagonally across a white surface"
      ),
      count: 7,
    },
  ],
  heroes: [
    img(
      "photo-1591745742384-ee81ec590924",
      5922,
      3948,
      "#404026",
      "thomascpark",
      "Steaming sage-green enamel mug beside a paperback on a sill in soft window light"
    ),
    img(
      "photo-1630783098843-956335ee5275",
      7202,
      4804,
      "#c0d9d9",
      "nickharsell",
      "Mustard ceramic cup of black coffee on a pale table edge with open space around it"
    ),
    img(
      "photo-1781460877110-6988cbaf0eb0",
      4698,
      3243,
      "#260c0c",
      "bgoodpic",
      "Steam curling from a two-tone stoneware mug in a slanting beam of morning sun"
    ),
    img(
      "photo-1690983330528-3d020d7db30b",
      6720,
      4480,
      "#8c5926",
      "sergeykotenev",
      "Burlap sack of roasted coffee beans with a wooden scoop against a textured ochre wall"
    ),
    img(
      "photo-1762686852371-763b689910b2",
      5616,
      3744,
      "#404026",
      "projetocafegatomourisco",
      "Rows of coffee shrubs on a hillside farm under a hazy sky with mountains beyond"
    ),
  ],
  lifestyle: [
    img(
      "photo-1758221054731-744af4bf4d68",
      3885,
      5827,
      "#40260c",
      "mindandcoffee",
      "Dark filter coffee poured from a glass server into an unglazed clay cup in warm light"
    ),
    img(
      "photo-1495862433577-132cf20d7902",
      4480,
      6720,
      "#402626",
      "nate_dumlao",
      "Barista pouring coffee from a small steel jug into a white cup on a reclaimed wood counter"
    ),
    img(
      "photo-1775434657007-549ae5d21bd4",
      6000,
      4000,
      "#0c260c",
      "felipeosoriogarcia",
      "Picker's hands holding freshly harvested red and yellow coffee cherries among the branches"
    ),
    img(
      "photo-1772228616071-aa344913b93e",
      5184,
      3456,
      "#264026",
      "candesjaramillo",
      "Farmer holding a green bucket full of ripe coffee cherries at harvest"
    ),
    img(
      "photo-1635956541209-cae00c9481a8",
      5950,
      3967,
      "#262626",
      "sixteenmilesout",
      "Overhead view of three cups of black coffee on saucers with a linen napkin on a dark wood table"
    ),
    img(
      "photo-1582768772255-7fb8066357ce",
      3796,
      5496,
      "#d9c0c0",
      "gtk1x",
      "Coffee poured from a glass server into a speckled handleless cup held in an open palm"
    ),
  ],
}
