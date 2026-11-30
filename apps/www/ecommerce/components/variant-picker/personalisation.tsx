"use client"

import * as React from "react"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { ImageIcon, UploadIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Checkbox } from "@/registry/fujin/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/fujin/ui/field"
import { Input } from "@/registry/fujin/ui/input"

import { AddToBagButton, ChangingText, PickerLayout } from "./picker-layout"

const product = stores.beauty.products[6]!
const PERSONALISATION_PRICE = 6
const MAX_CHARACTERS = 32
const MAX_BYTES = 5 * 1024 * 1024
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"]

/* Label stock: the paper the message is printed on, and the ink that suits it. */
const labelStocks = [
  { label: "Ivory", paper: "#efe8da", ink: "#2b2620" },
  { label: "Ink", paper: "#23262b", ink: "#efe8da" },
  { label: "Terracotta", paper: "#b4623f", ink: "#fbf3ea" },
]

// Letters in any language, numbers, spaces and the punctuation the label
// printer has: no emoji or symbols it would print as blanks.
const PRINTABLE = /^[\p{L}\p{N} .,'’&!?\-:()]*$/u

function messageError(message: string) {
  if (!message.trim())
    return "Write the message for the label, or untick personalisation."
  const length = [...message].length
  if (length > MAX_CHARACTERS) {
    return `Keep it to ${MAX_CHARACTERS} characters; this is ${length - MAX_CHARACTERS} over.`
  }
  if (!PRINTABLE.test(message)) {
    return "The label printer takes letters, numbers and simple punctuation only."
  }
  return null
}

function formatBytes(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function checkFile(file: File) {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    const kind = file.name.split(".").pop()?.toUpperCase() ?? "That file"
    return `${kind} files cannot be printed. Choose a JPG, PNG or WebP photo.`
  }
  if (file.size > MAX_BYTES) {
    return `That photo is ${formatBytes(file.size)}. Choose one under 5 MB.`
  }
  return null
}

type Photo = { url: string; name: string; size: number }

/* The candle with its label and lid drawn from what has been entered. */
function LivePreview({
  message,
  stock,
  photo,
  enabled,
}: {
  message: string
  stock: (typeof labelStocks)[number]
  photo: Photo | null
  enabled: boolean
}) {
  return (
    <div
      data-slot="variant-picker-preview"
      className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted md:aspect-[4/5]"
    >
      <StoreImage
        image={product.images[0]!}
        ratio={4 / 5}
        priority
        sizes="(min-width: 1024px) 460px, (min-width: 768px) 45vw, 100vw"
      />
      <AnimatePresence initial={false}>
        {enabled ? (
          <motion.div
            key="label"
            aria-hidden
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: duration.base, ease: ease.out }}
            className="absolute inset-x-4 bottom-4 flex items-center gap-3 md:inset-x-6 md:bottom-6"
          >
            <div
              data-slot="variant-picker-label-preview"
              className="flex min-h-20 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-sm px-4 py-2.5 text-center shadow-lg transition-colors duration-250 md:min-h-24 md:py-3"
              style={{ backgroundColor: stock.paper, color: stock.ink }}
            >
              <span className="text-[0.6rem] tracking-[0.3em] uppercase opacity-70">
                Solenne
              </span>
              <span
                className={cn(
                  "w-full font-serif text-lg leading-snug break-words md:text-xl",
                  !message.trim() && "opacity-40"
                )}
              >
                {message.trim() || "Your message"}
              </span>
              <span className="text-[0.6rem] tracking-[0.2em] uppercase opacity-70">
                Bergamot · 200 g
              </span>
            </div>
            <div className="flex shrink-0 flex-col items-center gap-1">
              <div
                className="flex size-16 items-center justify-center overflow-hidden rounded-full border-2 bg-background/90 shadow-lg md:size-20"
                style={{ borderColor: stock.paper }}
              >
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- a local object URL from the shopper's own file.
                  <img
                    src={photo.url}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <ImageIcon className="size-5 text-muted-foreground" />
                )}
              </div>
              <span className="rounded-full bg-black/55 px-2 py-0.5 text-[0.65rem] text-white">
                Lid
              </span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

function Personalisation() {
  const [enabled, setEnabled] = React.useState(true)
  const [message, setMessage] = React.useState("")
  const [touched, setTouched] = React.useState(false)
  const [stockName, setStockName] = React.useState("Ivory")
  const [photo, setPhoto] = React.useState<Photo | null>(null)
  const [fileError, setFileError] = React.useState<string | null>(null)
  const [dragging, setDragging] = React.useState(false)
  const messageRef = React.useRef<HTMLInputElement>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)
  const stockId = React.useId()
  const countId = React.useId()

  const stock =
    labelStocks.find((candidate) => candidate.label === stockName) ??
    labelStocks[0]!
  const length = [...message].length
  const remaining = MAX_CHARACTERS - length
  const error = messageError(message)
  // Show the error once the shopper has left the field or tried to buy, or
  // straight away for a problem they can see while typing (too long).
  const showError = enabled && error !== null && (touched || remaining < 0)

  // Free the previous photo's memory when it is replaced or removed.
  React.useEffect(() => {
    if (!photo) return
    return () => URL.revokeObjectURL(photo.url)
  }, [photo])

  const takeFile = (file: File | undefined) => {
    if (!file) return
    const problem = checkFile(file)
    setFileError(problem)
    if (problem) return
    setPhoto({
      url: URL.createObjectURL(file),
      name: file.name,
      size: file.size,
    })
  }

  const price = product.price + (enabled ? PERSONALISATION_PRICE : 0)

  return (
    <PickerLayout
      media={
        <LivePreview
          message={message}
          stock={stock}
          photo={photo}
          enabled={enabled}
        />
      }
    >
      <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
        {product.vendor}
      </p>
      <h1 className="mt-2 font-serif text-3xl leading-tight md:text-4xl">
        {product.title}
      </h1>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Price price={price} className="text-lg" />
        <Rating
          value={product.rating.average}
          count={product.rating.count}
          className="text-xs"
        />
      </div>

      <div data-slot="variant-picker" className="mt-6 flex flex-col">
        <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm">
          <Checkbox
            checked={enabled}
            onCheckedChange={(checked) => setEnabled(checked === true)}
          />
          <span className="flex-1">
            Personalise the label and lid
            <span className="block text-xs text-muted-foreground">
              Printed and poured to order, ships in 3 days
            </span>
          </span>
          <span className="text-muted-foreground tabular-nums">
            +${PERSONALISATION_PRICE}
          </span>
        </label>

        {/* Collapsing keeps what was entered; ticking the box again brings
            it all back. */}
        <AnimatePresence initial={false}>
          {enabled ? (
            <motion.div
              key="fields"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: duration.slow, ease: ease.inOut }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-6 px-0.5 pt-6 pb-1">
                <Field invalid={showError} data-slot="variant-picker-option">
                  <FieldLabel>Message for the label</FieldLabel>
                  <div className="relative">
                    <Input
                      ref={messageRef}
                      value={message}
                      placeholder="For Ines, with love"
                      autoComplete="off"
                      aria-describedby={countId}
                      className="h-11 pr-16"
                      onChange={(event) => setMessage(event.target.value)}
                      onBlur={() => setTouched(true)}
                    />
                    <span
                      id={countId}
                      data-slot="variant-picker-count"
                      className={cn(
                        "pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs tabular-nums",
                        remaining < 0
                          ? "font-medium text-destructive"
                          : "text-muted-foreground"
                      )}
                    >
                      <span className="sr-only">Characters used: </span>
                      {length}/{MAX_CHARACTERS}
                    </span>
                  </div>
                  {/* Spoken only near the limit, not on every keystroke. */}
                  <span aria-live="polite" className="sr-only">
                    {remaining <= 5 && remaining >= 0
                      ? `${remaining} characters left`
                      : remaining < 0
                        ? `${-remaining} characters over`
                        : ""}
                  </span>
                  <FieldError match={showError}>{error}</FieldError>
                  <FieldDescription>
                    Up to {MAX_CHARACTERS} characters, printed in our serif.
                  </FieldDescription>
                </Field>

                <div
                  data-slot="variant-picker-option"
                  className="flex flex-col gap-3"
                >
                  <p id={stockId} className="text-sm">
                    <span className="font-medium">Label colour: </span>
                    <ChangingText
                      value={stockName}
                      className="text-muted-foreground"
                    />
                  </p>
                  <RadioGroup
                    aria-labelledby={stockId}
                    value={stockName}
                    onValueChange={(value) => setStockName(value as string)}
                    className="flex flex-wrap gap-2"
                  >
                    {labelStocks.map((candidate) => (
                      <Radio.Root
                        key={candidate.label}
                        value={candidate.label}
                        aria-label={candidate.label}
                        data-slot="variant-picker-swatch"
                        className="relative inline-flex size-11 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {candidate.label === stockName ? (
                          <motion.span
                            layoutId="stock-marker"
                            transition={spring.snappy}
                            aria-hidden
                            className="absolute inset-0 rounded-full border-2 border-foreground"
                          />
                        ) : null}
                        <span
                          aria-hidden
                          className="size-8 rounded-full ring-1 ring-foreground/15 ring-inset"
                          style={{ backgroundColor: candidate.paper }}
                        />
                      </Radio.Root>
                    ))}
                  </RadioGroup>
                </div>

                <div
                  data-slot="variant-picker-option"
                  className="flex flex-col gap-2"
                >
                  <p className="text-sm font-medium">
                    Photo for the lid{" "}
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </p>
                  {photo ? (
                    <div
                      data-slot="variant-picker-upload-file"
                      className="flex items-center gap-3 rounded-lg border p-2 pr-1"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- a local object URL from the shopper's own file. */}
                      <img
                        src={photo.url}
                        alt=""
                        className="size-11 shrink-0 rounded-md object-cover"
                      />
                      <span className="flex min-w-0 flex-1 flex-col text-sm">
                        <span className="truncate">{photo.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatBytes(photo.size)}, ready to print
                        </span>
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${photo.name}`}
                        className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => {
                          setPhoto(null)
                          setFileError(null)
                          // Focus would otherwise drop to the page.
                          requestAnimationFrame(() => fileRef.current?.focus())
                        }}
                      >
                        <XIcon aria-hidden className="size-4" />
                      </button>
                    </div>
                  ) : (
                    <label
                      data-slot="variant-picker-upload"
                      data-dragging={dragging ? "" : undefined}
                      className={cn(
                        "flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed px-4 py-5 text-center text-sm transition-colors duration-150 focus-within:ring-2 focus-within:ring-ring hover:bg-accent/50",
                        dragging && "border-foreground bg-accent",
                        fileError && "border-destructive"
                      )}
                      onDragOver={(event) => {
                        event.preventDefault()
                        setDragging(true)
                      }}
                      onDragLeave={() => setDragging(false)}
                      onDrop={(event) => {
                        event.preventDefault()
                        setDragging(false)
                        takeFile(event.dataTransfer.files[0])
                      }}
                    >
                      <UploadIcon
                        aria-hidden
                        className="size-5 text-muted-foreground"
                      />
                      <span>
                        <span className="font-medium underline underline-offset-4">
                          Choose a photo
                        </span>{" "}
                        or drop it here
                      </span>
                      <span className="text-xs text-muted-foreground">
                        JPG, PNG or WebP, up to 5 MB
                      </span>
                      <input
                        ref={fileRef}
                        type="file"
                        accept={ACCEPTED_TYPES.join(",")}
                        aria-invalid={fileError ? true : undefined}
                        aria-describedby={
                          fileError ? `${stockId}-file-error` : undefined
                        }
                        className="sr-only"
                        onChange={(event) => {
                          takeFile(event.target.files?.[0])
                          // Lets the same file be chosen again after removing it.
                          event.target.value = ""
                        }}
                      />
                    </label>
                  )}
                  {fileError ? (
                    <p
                      id={`${stockId}-file-error`}
                      role="alert"
                      className="text-sm font-medium text-destructive"
                    >
                      {fileError}
                    </p>
                  ) : null}
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="mt-6 flex flex-col gap-3">
          <AddToBagButton
            summary={
              enabled
                ? `${product.title}, ${stockName} label reading "${message.trim()}"${photo ? ", photo lid" : ""}`
                : product.title
            }
            onAdd={() => {
              if (!enabled || !error) return true
              setTouched(true)
              messageRef.current?.focus()
              return false
            }}
          />
        </div>
      </div>
    </PickerLayout>
  )
}

export default function Preview() {
  return (
    <>
      <Personalisation />
      <PreviewHint className="mb-8">
        Type a message to see the label change. Try a photo over 5 MB or a PDF
        to see the upload checks.
      </PreviewHint>
    </>
  )
}
