"use client"

import { stores } from "@/ecommerce/data"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/fujin/ui/accordion"

import {
  FooterDemoPage,
  footerLinkClassName,
  FooterMarketMenus,
  NewsletterSignup,
  PaymentChips,
  stay,
  type LinkColumn,
} from "./parts"

const store = stores.food

const columns: LinkColumn[] = [
  {
    title: "Shop",
    links: [...store.collections.map((item) => item.title), "Gift cards"],
  },
  {
    title: "Brewing",
    links: ["Brew guides", "Grind chart", "Water for coffee", "Ratios"],
  },
  {
    title: "Company",
    links: ["Our growers", "Roastery visits", "Wholesale", "Careers"],
  },
  {
    title: "Help",
    links: ["Delivery", "Subscriptions", "Returns", "Contact us"],
  },
]

const social = ["Instagram", "YouTube", "Pinterest"]
const policies = [
  "Privacy policy",
  "Terms of service",
  "Shipping policy",
  "Refund policy",
  "Accessibility",
]

function LinkList({ links }: { links: string[] }) {
  return (
    <ul className="flex flex-col gap-0.5 text-sm text-muted-foreground">
      {links.map((link) => (
        <li key={link}>
          <a
            href="#"
            onClick={stay}
            className={`${footerLinkClassName} hover:text-foreground`}
          >
            {link}
          </a>
        </li>
      ))}
    </ul>
  )
}

function ColumnsNewsletterFooter() {
  return (
    <footer data-slot="footer" className="border-t bg-muted/40">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid gap-10 py-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-16">
          <div className="flex flex-col gap-6">
            <p className="font-serif text-3xl leading-tight text-balance md:text-4xl">
              Roast dates, brew guides and first access to small lots.
            </p>
            <NewsletterSignup
              label="Email address"
              successTitle="You are on the list."
              successBody="Check your inbox to confirm. The next letter goes out with Tuesday's roast."
              fine="One letter a fortnight. Unsubscribe in one click."
              className="max-w-md"
            />
          </div>

          {/* Columns from `md`; one accordion below it, so a phone gets a
              short footer with every link one tap away. */}
          <nav
            aria-label="Footer"
            data-slot="footer-columns"
            className="hidden grid-cols-4 gap-8 md:grid"
          >
            {columns.map((column) => (
              <div key={column.title} className="flex flex-col gap-3">
                <h2 className="text-sm font-medium">{column.title}</h2>
                <LinkList links={column.links} />
              </div>
            ))}
          </nav>
          <nav
            aria-label="Footer"
            data-slot="footer-accordion"
            className="-mt-4 md:hidden"
          >
            <Accordion multiple>
              {columns.map((column) => (
                <AccordionItem key={column.title} value={column.title}>
                  <AccordionTrigger className="min-h-12 items-center py-3 text-base hover:no-underline">
                    {column.title}
                  </AccordionTrigger>
                  <AccordionContent>
                    <LinkList links={column.links} />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </nav>
        </div>

        <div className="flex flex-col gap-6 border-t py-6 md:flex-row md:items-center md:justify-between">
          <FooterMarketMenus />
          <ul
            aria-label="Ochre & Oat elsewhere"
            className="flex flex-wrap gap-x-6 text-sm"
          >
            {social.map((network) => (
              <li key={network}>
                <a href="#" onClick={stay} className={footerLinkClassName}>
                  {network}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4 border-t py-6 text-xs text-muted-foreground lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-6">
            <p>© 2026 {store.name}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {policies.map((policy) => (
                <li key={policy}>
                  <a
                    href="#"
                    onClick={stay}
                    className={`${footerLinkClassName} min-h-6 hover:text-foreground`}
                  >
                    {policy}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <PaymentChips />
        </div>
      </div>
    </footer>
  )
}

export default function Preview() {
  return (
    <>
      <FooterDemoPage
        store={store}
        hint="Scroll to the footer. Sign up with any address, or submit it empty to see the error. On a phone the columns fold into an accordion."
      />
      <ColumnsNewsletterFooter />
    </>
  )
}
