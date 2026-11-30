"use client"

import type * as React from "react"
import { motion, type HTMLMotionProps } from "motion/react"

import { duration, ease } from "@/ecommerce/lib/motion"

type RevealProps = HTMLMotionProps<"div"> & {
  /** Seconds to wait after the element enters the viewport. */
  delay?: number
  /** Pixels the element rises while fading in. */
  distance?: number
  children?: React.ReactNode
}

/*
 * The standard scroll reveal: rise and fade in once, when about a fifth of
 * the element is visible. It animates `opacity` and `transform` only, so it
 * never shifts layout. Under reduced motion the rise is dropped (handled by
 * the `MotionConfig` around every preview) and the element simply fades.
 */
function Reveal({ delay = 0, distance = 16, children, ...props }: RevealProps) {
  return (
    <motion.div
      data-slot="reveal"
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: duration.slower, ease: ease.out, delay }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export { Reveal, type RevealProps }
