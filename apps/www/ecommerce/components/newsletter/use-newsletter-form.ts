"use client"

import * as React from "react"

/*
 * Behaviour shared by every newsletter variant: validation, a typo hint
 * for common email domains, the simulated request and the success state.
 * No markup lives here.
 */

export type NewsletterStatus = "idle" | "submitting" | "success"

/** Deliberately loose: the confirmation email is the real check. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateEmail(value: string) {
  const email = value.trim()
  if (!email) return "Enter your email address."
  if (!EMAIL_PATTERN.test(email))
    return "Enter an address like name@example.com."
  return null
}

const DOMAIN_TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "hotmial.com": "hotmail.com",
  "hotmail.co": "hotmail.com",
  "outlok.com": "outlook.com",
  "outlook.co": "outlook.com",
  "yaho.com": "yahoo.com",
  "yahoo.co": "yahoo.com",
  "icloud.co": "icloud.com",
  "iclod.com": "icloud.com",
}

/** "ana@gmial.com" -> "ana@gmail.com"; null when nothing looks wrong. */
export function suggestEmail(value: string) {
  const email = value.trim()
  const at = email.lastIndexOf("@")
  if (at < 1) return null
  const fix = DOMAIN_TYPOS[email.slice(at + 1).toLowerCase()]
  return fix ? `${email.slice(0, at + 1)}${fix}` : null
}

/** How long the pretend request takes. Long enough to see the busy state. */
const REQUEST_MS = 1100

export function useNewsletterForm() {
  const [email, setEmail] = React.useState("")
  // Errors show only after the first submit, then update as the shopper
  // types, so a fixed address clears at once and nothing nags before.
  const [attempted, setAttempted] = React.useState(false)
  // The typo hint waits until the shopper leaves the field.
  const [blurred, setBlurred] = React.useState(false)
  const [status, setStatus] = React.useState<NewsletterStatus>("idle")
  const inputRef = React.useRef<HTMLInputElement>(null)
  const timer = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const error = attempted ? validateEmail(email) : null
  const suggestion =
    (blurred || attempted) && !error ? suggestEmail(email) : null

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status !== "idle") return
    setAttempted(true)
    if (validateEmail(email)) {
      // Focus the field: its error is wired to it, so it is read out.
      inputRef.current?.focus()
      return
    }
    setStatus("submitting")
    timer.current = window.setTimeout(() => setStatus("success"), REQUEST_MS)
  }

  return {
    email,
    error,
    suggestion,
    status,
    inputRef,
    inputProps: {
      ref: inputRef,
      value: email,
      onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
        setEmail(event.currentTarget.value),
      onBlur: () => setBlurred(true),
      name: "email",
      type: "email",
      inputMode: "email" as const,
      autoComplete: "email",
      autoCapitalize: "none",
      autoCorrect: "off",
      spellCheck: false,
      // The request is in flight: the value must not change under it, but
      // it stays readable and focusable (unlike `disabled`).
      readOnly: status === "submitting",
      "aria-required": true,
    },
    submit,
    acceptSuggestion: () => {
      if (suggestion) setEmail(suggestion)
      inputRef.current?.focus()
    },
    /** Back to the form with the address still filled in, and focused. */
    reset: () => {
      setStatus("idle")
      setAttempted(false)
      // Wait for the form to become visible again before focusing it.
      requestAnimationFrame(() => inputRef.current?.focus())
    },
  }
}
