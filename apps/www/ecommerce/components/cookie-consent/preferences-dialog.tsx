"use client"

import * as React from "react"
import { XIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/fujin/ui/accordion"
import { Button } from "@/registry/fujin/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/registry/fujin/ui/dialog"
import { Switch } from "@/registry/fujin/ui/switch"

import {
  acceptAll,
  categories,
  necessaryOnly,
  type Category,
  type Consent,
} from "./consent"
import {
  linkClassName,
  PreviewControl,
  previewButtonClassName,
  SavedNote,
  StorePage,
  stayOnPage,
  useConsentDemo,
} from "./shared"

const store = stores.beauty
const heroImage = store.heroes[3] ?? store.heroes[0]!
const products = store.products.slice(4, 8)

function CategoryRow({
  category,
  checked,
  onCheckedChange,
}: {
  category: Category
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  const nameId = `cookie-dialog-${category.id}`

  return (
    <AccordionItem value={category.id}>
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <AccordionTrigger className="hover:no-underline">
            <span className="flex flex-col gap-1">
              <span id={nameId} className="font-medium">
                {category.name}
              </span>
              <span className="text-xs leading-relaxed font-normal text-pretty text-muted-foreground">
                {category.summary}
              </span>
            </span>
          </AccordionTrigger>
        </div>
        {/* One width for every row, so the chevrons line up. */}
        <div className="flex w-28 shrink-0 items-center justify-end gap-2 pt-4">
          {category.locked ? (
            <span className="text-xs text-muted-foreground">Always on</span>
          ) : null}
          <Switch
            aria-labelledby={nameId}
            checked={checked}
            disabled={category.locked}
            onCheckedChange={onCheckedChange}
          />
        </div>
      </div>
      <AccordionContent>
        <table className="w-full text-left text-xs">
          <caption className="sr-only">
            Cookies in the {category.name.toLowerCase()} group
          </caption>
          <thead className="text-muted-foreground">
            <tr>
              <th scope="col" className="py-1.5 pr-3 font-medium">
                Cookie
              </th>
              <th scope="col" className="py-1.5 pr-3 font-medium">
                What it does
              </th>
              <th scope="col" className="py-1.5 font-medium whitespace-nowrap">
                Lasts
              </th>
            </tr>
          </thead>
          <tbody>
            {category.cookies.map((cookie) => (
              <tr key={cookie.name} className="border-t align-top">
                <td className="py-2 pr-3 font-mono">{cookie.name}</td>
                <td className="py-2 pr-3 text-pretty">{cookie.purpose}</td>
                <td className="py-2 whitespace-nowrap">{cookie.lasts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </AccordionContent>
    </AccordionItem>
  )
}

function PreferencesDialogBody({
  initial,
  onSave,
}: {
  initial: Consent
  onSave: (consent: Consent) => void
}) {
  const [consent, setConsent] = React.useState(initial)

  return (
    <>
      <div className="flex flex-col gap-2 border-b px-6 pt-6 pr-14 pb-5">
        <DialogTitle className="font-serif text-2xl leading-tight font-normal">
          Your privacy at {store.name}
        </DialogTitle>
        <DialogDescription className="leading-relaxed text-pretty">
          Necessary cookies keep the store working and are always on. Everything
          else stays off until you switch it on. Closing this keeps necessary
          cookies only.{" "}
          <a href="#" onClick={stayOnPage} className={linkClassName}>
            Cookie policy
          </a>
        </DialogDescription>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6">
        <Accordion multiple>
          {categories.map((category) => (
            <CategoryRow
              key={category.id}
              category={category}
              checked={consent[category.id]}
              onCheckedChange={(checked) =>
                setConsent((current) => ({
                  ...current,
                  [category.id]: checked,
                }))
              }
            />
          ))}
        </Accordion>
      </div>

      {/* Reject and accept match; saving a mix is the quieter third option. */}
      <div className="grid grid-cols-2 gap-2 border-t p-4 sm:grid-cols-3 sm:px-6">
        <Button className="h-11 sm:h-10" onClick={() => onSave(necessaryOnly)}>
          Reject all
        </Button>
        <Button className="h-11 sm:h-10" onClick={() => onSave(acceptAll)}>
          Accept all
        </Button>
        <Button
          variant="outline"
          className="col-span-2 h-11 sm:col-span-1 sm:h-10"
          onClick={() => onSave(consent)}
        >
          Save choices
        </Button>
      </div>
    </>
  )
}

export default function Preview() {
  const demo = useConsentDemo()
  const firstVisitRef = React.useRef<HTMLButtonElement>(null)

  return (
    <StorePage
      store={store}
      links={["Face", "Body", "Bath & Hand", "Gift sets", "Rituals"]}
      hero={{
        image: heroImage,
        eyebrow: "The evening ritual",
        title: "Slow down before you sleep",
        text: "A cleansing oil, a night cream and a candle that smells of cedar. Made in small batches in amber glass.",
      }}
      products={products}
      onCookieSettings={(button) => demo.show(button, "manage")}
      control={
        <PreviewControl
          note={
            <>
              Stores that must ask before anything runs show this on the first
              visit. <SavedNote saved={demo.saved} />
            </>
          }
        >
          <button
            ref={firstVisitRef}
            type="button"
            className={previewButtonClassName}
            onClick={() => demo.show(firstVisitRef.current, "first")}
          >
            Show as a first visit
          </button>
        </PreviewControl>
      }
    >
      <Dialog
        open={demo.open}
        onOpenChange={(open) => {
          if (!open) demo.dismiss()
        }}
        // A stray click on the page must not count as an answer.
        disablePointerDismissal
      >
        <DialogContent
          showCloseButton={false}
          data-slot="cookie-consent-dialog"
          className={
            "flex max-h-[min(40rem,calc(100dvh-2rem))] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl " +
            "ease-out-quint data-[ending-style]:ease-in-quart duration-250 data-[ending-style]:scale-[0.96] data-[ending-style]:duration-150 data-[starting-style]:scale-[0.96]"
          }
        >
          <PreferencesDialogBody
            key={JSON.stringify(demo.initial)}
            initial={demo.initial}
            onSave={demo.save}
          />
          <DialogClose
            aria-label="Close, keeping necessary cookies only"
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="absolute top-4 right-4 text-muted-foreground"
              />
            }
          >
            <XIcon aria-hidden />
          </DialogClose>
        </DialogContent>
      </Dialog>
      <p role="status" className="sr-only">
        {demo.announcement}
      </p>
    </StorePage>
  )
}
