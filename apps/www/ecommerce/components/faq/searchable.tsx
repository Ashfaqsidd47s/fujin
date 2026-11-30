"use client"

import * as React from "react"
import { MailIcon, MessageCircleIcon, SearchIcon, XIcon } from "lucide-react"
import { motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/fujin/ui/accordion"
import { Field, FieldLabel } from "@/registry/fujin/ui/field"
import { Input } from "@/registry/fujin/ui/input"

import { DemoHeader } from "./demo-header"
import { techFaq, type FaqCategory, type FaqItem } from "./faq-data"
import { searchFaq, splitMatches, tokenize } from "./search-faq"

const store = stores.tech

const popular = ["Battery", "Pairing", "Warranty", "Returns", "Cushions"]

/** Answers opened automatically for a search, so the matches show. */
const AUTO_OPEN_LIMIT = 3

const stayOnPage = (event: React.MouseEvent) => event.preventDefault()

/** Marks every typed word, so the shopper sees why an answer matched. */
function Highlight({ text, tokens }: { text: string; tokens: string[] }) {
  return (
    <>
      {splitMatches(text, tokens).map((part, index) =>
        part.match ? (
          <mark
            key={index}
            data-slot="faq-match"
            className="rounded-[3px] bg-foreground/10 text-foreground ring-2 ring-foreground/10"
          >
            {part.text}
          </mark>
        ) : (
          <React.Fragment key={index}>{part.text}</React.Fragment>
        )
      )}
    </>
  )
}

function QuestionRow({
  item,
  tokens,
  topic,
}: {
  item: FaqItem
  tokens: string[]
  topic?: string
}) {
  return (
    <AccordionItem value={item.id} data-slot="faq-item">
      <AccordionTrigger className="py-4 text-base font-normal [&>svg]:mt-0.5">
        <span className="flex min-w-0 flex-col gap-1">
          {topic ? (
            <span className="text-xs text-muted-foreground">
              <Highlight text={topic} tokens={tokens} />
            </span>
          ) : null}
          <span>
            <Highlight text={item.question} tokens={tokens} />
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="flex max-w-prose flex-col gap-3 pr-6 pb-5 text-[15px] leading-relaxed text-muted-foreground">
        {item.answer.map((paragraph) => (
          <p key={paragraph}>
            <Highlight text={paragraph} tokens={tokens} />
          </p>
        ))}
      </AccordionContent>
    </AccordionItem>
  )
}

function ContactCard({ query }: { query: string }) {
  return (
    <div
      data-slot="faq-contact"
      className="flex flex-col gap-5 rounded-xl border p-5 md:p-6"
    >
      <div className="flex flex-col gap-1.5">
        <p className="font-medium">Ask the support team</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Real people, in our Oslo office, 8 am to 8 pm every day. We will start
          from your question
          {query ? (
            <>
              {" "}
              about “
              <span className="wrap-anywhere text-foreground">{query}</span>”
            </>
          ) : null}
          , so you will not have to type it twice.
        </p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <a
          href="#"
          onClick={stayOnPage}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <MessageCircleIcon aria-hidden className="size-4" />
          Start a chat
        </a>
        <a
          href="#"
          onClick={stayOnPage}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border px-5 text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <MailIcon aria-hidden className="size-4" />
          Email support
        </a>
      </div>
    </div>
  )
}

/*
 * Without a query, every answer is browsable by topic. With one, the list
 * narrows to the answers containing every typed word, highlights them, and
 * opens the first few whose answer (rather than question) matched, so the
 * highlight is on screen. Nothing the shopper opened by hand is overridden
 * until they change the query.
 */
function SearchableFaq({ categories }: { categories: FaqCategory[] }) {
  const [query, setQuery] = React.useState("")
  const [opened, setOpened] = React.useState({
    query: "",
    value: [] as string[],
  })
  const [announcement, setAnnouncement] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)

  const term = query.trim()
  const tokens = React.useMemo(() => tokenize(term), [term])
  const matches = React.useMemo(
    () => searchFaq(categories, term),
    [categories, term]
  )
  const searching = tokens.length > 0
  const total = categories.reduce((sum, c) => sum + c.items.length, 0)

  const autoOpen = matches
    .filter((match) => match.inAnswer)
    .slice(0, AUTO_OPEN_LIMIT)
    .map((match) => match.item.id)
  const open = opened.query === term ? opened.value : autoOpen

  // Announce the count once typing pauses, not on every keystroke.
  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setAnnouncement(
        !searching
          ? ""
          : matches.length === 0
            ? `No answers for ${term}`
            : `${matches.length} ${matches.length === 1 ? "answer" : "answers"} for ${term}`
      )
    }, 600)
    return () => window.clearTimeout(timer)
  }, [searching, matches.length, term])

  const search = (value: string) => {
    setQuery(value)
    inputRef.current?.focus()
  }

  return (
    <section data-slot="faq" aria-labelledby="faq-heading">
      <div className="border-b bg-muted/40">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 md:px-8 md:py-14">
          <div className="flex flex-col gap-2">
            <h2
              id="faq-heading"
              className="text-3xl font-medium tracking-tight md:text-4xl"
            >
              How can we help?
            </h2>
            <p className="text-sm text-muted-foreground md:text-base">
              {total} answers on pairing, charging, orders and repairs.
            </p>
          </div>

          <form
            role="search"
            aria-label="Help answers"
            onSubmit={(event) => event.preventDefault()}
            className="flex flex-col gap-4"
          >
            <Field className="gap-2.5">
              <FieldLabel>Search our answers</FieldLabel>
              <div className="relative">
                <SearchIcon
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.currentTarget.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape" && query) {
                      event.preventDefault()
                      setQuery("")
                    }
                  }}
                  placeholder="Try “battery” or “change address”"
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="search"
                  className="h-12 rounded-full bg-background pr-12 pl-12 text-base shadow-none md:text-base dark:bg-background [&::-webkit-search-cancel-button]:appearance-none"
                />
                {query ? (
                  <button
                    type="button"
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={() => search("")}
                  >
                    <XIcon aria-hidden className="size-4" />
                  </button>
                ) : null}
              </div>
            </Field>
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm text-muted-foreground">
                Popular:
              </span>
              {popular.map((word) => (
                <button
                  key={word}
                  type="button"
                  data-current={
                    term.toLowerCase() === word.toLowerCase() || undefined
                  }
                  className="inline-flex h-8 cursor-pointer items-center rounded-full border bg-background px-3 text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-current:border-foreground data-current:bg-foreground data-current:text-background"
                  onClick={() => search(word)}
                >
                  {word}
                </button>
              ))}
            </div>
          </form>
        </div>
      </div>

      <p role="status" className="sr-only">
        {announcement}
      </p>

      <div className="mx-auto w-full max-w-3xl px-4 py-8 md:px-8 md:py-10">
        {!searching ? (
          <div className="flex flex-col gap-10">
            {categories.map((category) => (
              <div key={category.id} className="flex flex-col gap-3">
                <h3 className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  {category.name}
                </h3>
                <Accordion multiple className="border-y">
                  {category.items.map((item) => (
                    <QuestionRow key={item.id} item={item} tokens={[]} />
                  ))}
                </Accordion>
              </div>
            ))}
          </div>
        ) : matches.length > 0 ? (
          <div className="flex flex-col gap-3">
            <p
              aria-hidden
              data-slot="faq-result-count"
              className="text-sm text-muted-foreground"
            >
              {matches.length} {matches.length === 1 ? "answer" : "answers"} for
              “<span className="wrap-anywhere text-foreground">{term}</span>”
            </p>
            <Accordion
              multiple
              value={open}
              onValueChange={(value) =>
                setOpened({ query: term, value: value as string[] })
              }
              className="border-y"
            >
              {matches.map((match) => (
                <QuestionRow
                  key={match.item.id}
                  item={match.item}
                  tokens={tokens}
                  topic={match.category.name}
                />
              ))}
            </Accordion>
          </div>
        ) : (
          <motion.div
            key="empty"
            data-slot="faq-empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: duration.base, ease: ease.out }}
            className="flex flex-col gap-6"
          >
            <div className="flex flex-col gap-2">
              <p className="text-lg font-medium">
                No answers mention “
                <span className="wrap-anywhere">{term}</span>”
              </p>
              <p className="text-sm text-muted-foreground">
                Try fewer or simpler words, or one of the popular searches
                above.
              </p>
            </div>
            <ContactCard query={term} />
          </motion.div>
        )}

        {searching && matches.length === 0 ? null : (
          <p
            className={cn(
              "mt-10 text-sm text-muted-foreground",
              searching && "mt-8"
            )}
          >
            Not what you were looking for?{" "}
            <a
              href="#"
              onClick={stayOnPage}
              className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              Chat with support
            </a>
            , 8 am to 8 pm every day.
          </p>
        )}
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <>
      <DemoHeader
        storeName={store.name}
        links={["Audio", "Desk", "Power", "Watch", "Support"]}
        wordmarkClassName="font-sans text-lg font-semibold tracking-[0.2em] uppercase md:text-lg"
      />
      <PreviewHint className="mx-4 my-6 md:mx-auto">
        Search for “battery”, then for something we have no answer to, such as
        “gift wrap”.
      </PreviewHint>
      <SearchableFaq categories={techFaq} />
    </>
  )
}
