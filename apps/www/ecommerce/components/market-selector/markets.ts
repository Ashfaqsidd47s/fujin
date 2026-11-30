/*
 * Demo markets for the market-selector previews. A real store reads these
 * from its localization settings (Shopify Markets); the shape is the same:
 * a country, the currency it is priced in, and the languages it is offered
 * in. Conversion rates are fixed demo values, not live rates.
 */

export type Language = {
  code: string
  /** The language's name in English. */
  label: string
  /** The language's name in itself, shown with a matching `lang` attribute. */
  native: string
}

export type Region =
  "Europe" | "Americas" | "Asia Pacific" | "Middle East & Africa"

export type Market = {
  /** ISO 3166 country code. */
  code: string
  country: string
  /** ISO 4217 currency code. */
  currency: string
  symbol: string
  region: Region
  /** Demo rate from USD. */
  rate: number
  /** Converted prices are rounded to a multiple of this, as stores do. */
  roundTo: number
  /** Language codes offered in this market. The first is the default. */
  languages: string[]
}

export const languages: Record<string, Language> = {
  en: { code: "en", label: "English", native: "English" },
  de: { code: "de", label: "German", native: "Deutsch" },
  fr: { code: "fr", label: "French", native: "Français" },
  it: { code: "it", label: "Italian", native: "Italiano" },
  es: { code: "es", label: "Spanish", native: "Español" },
  nl: { code: "nl", label: "Dutch", native: "Nederlands" },
  ja: { code: "ja", label: "Japanese", native: "日本語" },
}

export const regions: Region[] = [
  "Europe",
  "Americas",
  "Asia Pacific",
  "Middle East & Africa",
]

export const markets: Market[] = [
  // Europe
  {
    code: "AT",
    country: "Austria",
    currency: "EUR",
    symbol: "€",
    region: "Europe",
    rate: 0.92,
    roundTo: 1,
    languages: ["de", "en"],
  },
  {
    code: "BE",
    country: "Belgium",
    currency: "EUR",
    symbol: "€",
    region: "Europe",
    rate: 0.92,
    roundTo: 1,
    languages: ["nl", "fr", "en"],
  },
  {
    code: "DK",
    country: "Denmark",
    currency: "DKK",
    symbol: "kr.",
    region: "Europe",
    rate: 6.9,
    roundTo: 5,
    languages: ["en"],
  },
  {
    code: "FR",
    country: "France",
    currency: "EUR",
    symbol: "€",
    region: "Europe",
    rate: 0.92,
    roundTo: 1,
    languages: ["fr", "en"],
  },
  {
    code: "DE",
    country: "Germany",
    currency: "EUR",
    symbol: "€",
    region: "Europe",
    rate: 0.92,
    roundTo: 1,
    languages: ["de", "en"],
  },
  {
    code: "IE",
    country: "Ireland",
    currency: "EUR",
    symbol: "€",
    region: "Europe",
    rate: 0.92,
    roundTo: 1,
    languages: ["en"],
  },
  {
    code: "IT",
    country: "Italy",
    currency: "EUR",
    symbol: "€",
    region: "Europe",
    rate: 0.92,
    roundTo: 1,
    languages: ["it", "en"],
  },
  {
    code: "NL",
    country: "Netherlands",
    currency: "EUR",
    symbol: "€",
    region: "Europe",
    rate: 0.92,
    roundTo: 1,
    languages: ["nl", "en"],
  },
  {
    code: "NO",
    country: "Norway",
    currency: "NOK",
    symbol: "kr",
    region: "Europe",
    rate: 10.8,
    roundTo: 10,
    languages: ["en"],
  },
  {
    code: "ES",
    country: "Spain",
    currency: "EUR",
    symbol: "€",
    region: "Europe",
    rate: 0.92,
    roundTo: 1,
    languages: ["es", "en"],
  },
  {
    code: "SE",
    country: "Sweden",
    currency: "SEK",
    symbol: "kr",
    region: "Europe",
    rate: 10.5,
    roundTo: 10,
    languages: ["en"],
  },
  {
    code: "CH",
    country: "Switzerland",
    currency: "CHF",
    symbol: "CHF",
    region: "Europe",
    rate: 0.88,
    roundTo: 1,
    languages: ["de", "fr", "it", "en"],
  },
  {
    code: "GB",
    country: "United Kingdom",
    currency: "GBP",
    symbol: "£",
    region: "Europe",
    rate: 0.79,
    roundTo: 1,
    languages: ["en"],
  },
  // Americas
  {
    code: "CA",
    country: "Canada",
    currency: "CAD",
    symbol: "$",
    region: "Americas",
    rate: 1.37,
    roundTo: 1,
    languages: ["en", "fr"],
  },
  {
    code: "MX",
    country: "Mexico",
    currency: "MXN",
    symbol: "$",
    region: "Americas",
    rate: 17.8,
    roundTo: 10,
    languages: ["es", "en"],
  },
  {
    code: "US",
    country: "United States",
    currency: "USD",
    symbol: "$",
    region: "Americas",
    rate: 1,
    roundTo: 1,
    languages: ["en", "es"],
  },
  // Asia Pacific
  {
    code: "AU",
    country: "Australia",
    currency: "AUD",
    symbol: "$",
    region: "Asia Pacific",
    rate: 1.52,
    roundTo: 1,
    languages: ["en"],
  },
  {
    code: "HK",
    country: "Hong Kong SAR",
    currency: "HKD",
    symbol: "$",
    region: "Asia Pacific",
    rate: 7.8,
    roundTo: 10,
    languages: ["en"],
  },
  {
    code: "JP",
    country: "Japan",
    currency: "JPY",
    symbol: "¥",
    region: "Asia Pacific",
    rate: 152,
    roundTo: 100,
    languages: ["ja", "en"],
  },
  {
    code: "NZ",
    country: "New Zealand",
    currency: "NZD",
    symbol: "$",
    region: "Asia Pacific",
    rate: 1.66,
    roundTo: 1,
    languages: ["en"],
  },
  {
    code: "SG",
    country: "Singapore",
    currency: "SGD",
    symbol: "$",
    region: "Asia Pacific",
    rate: 1.35,
    roundTo: 1,
    languages: ["en"],
  },
  {
    code: "KR",
    country: "South Korea",
    currency: "KRW",
    symbol: "₩",
    region: "Asia Pacific",
    rate: 1370,
    roundTo: 1000,
    languages: ["en"],
  },
  // Middle East & Africa
  {
    code: "IL",
    country: "Israel",
    currency: "ILS",
    symbol: "₪",
    region: "Middle East & Africa",
    rate: 3.7,
    roundTo: 1,
    languages: ["en"],
  },
  {
    code: "ZA",
    country: "South Africa",
    currency: "ZAR",
    symbol: "R",
    region: "Middle East & Africa",
    rate: 18.4,
    roundTo: 10,
    languages: ["en"],
  },
  {
    code: "AE",
    country: "United Arab Emirates",
    currency: "AED",
    symbol: "د.إ",
    region: "Middle East & Africa",
    rate: 3.67,
    roundTo: 1,
    languages: ["en"],
  },
]

export const defaultMarket = getMarket("US")

export function getMarket(code: string): Market {
  const market = markets.find((item) => item.code === code)
  if (!market) throw new Error(`Unknown market ${code}`)
  return market
}

/** "EUR €", "CHF", "USD $": the currency as shoppers recognise it. */
export function currencyLabel(market: Market) {
  return market.symbol === market.currency
    ? market.currency
    : `${market.currency} ${market.symbol}`
}

/**
 * The language to keep when the market changes: the current one if the new
 * market offers it, otherwise the market's default.
 */
export function keepLanguage(market: Market, current: string) {
  return market.languages.includes(current)
    ? current
    : (market.languages[0] ?? "en")
}

/** A USD price converted and rounded the way the market would show it. */
export function convert(amountUsd: number, market: Market) {
  if (market.currency === "USD") return amountUsd
  const raw = amountUsd * market.rate
  return Math.max(
    market.roundTo,
    Math.round(raw / market.roundTo) * market.roundTo
  )
}

const formatters = new Map<string, Intl.NumberFormat>()

/**
 * Money in the market's currency and the shopper's language: "€118" in
 * English, "118 €" in German. USD in English goes through the same path as
 * `formatMoney`, so the server-rendered first paint matches the client.
 */
export function formatIn(amountUsd: number, market: Market, language = "en") {
  const value = convert(amountUsd, market)
  const locale = `${language}-${market.code}`
  const whole = Number.isInteger(value)
  const key = `${locale}|${market.currency}|${whole}`
  let formatter = formatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: market.currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    })
    formatters.set(key, formatter)
  }
  return formatter.format(value)
}
