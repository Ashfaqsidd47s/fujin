"use client"

import * as React from "react"
import { MotionConfig } from "motion/react"

import { previews } from "@/ecommerce/previews"

type BoundaryProps = { children: React.ReactNode }
type BoundaryState = { error: Error | null }

/* A broken variant shows its error in its own frame instead of a blank one. */
class PreviewBoundary extends React.Component<BoundaryProps, BoundaryState> {
  override state: BoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error }
  }

  override render() {
    if (!this.state.error) return this.props.children
    return (
      <div
        role="alert"
        className="m-6 rounded-lg border border-destructive p-4 text-sm"
      >
        <p className="font-medium text-destructive">This preview crashed.</p>
        <pre className="mt-2 font-mono text-xs whitespace-pre-wrap text-muted-foreground">
          {this.state.error.message}
        </pre>
      </div>
    )
  }
}

export function PreviewStage({
  slug,
  variant,
}: {
  slug: string
  variant: string
}) {
  const Component = previews[slug]?.[variant]

  if (!Component) {
    return (
      <p className="p-6 text-sm text-muted-foreground">
        No preview is registered for{" "}
        <code>
          {slug}/{variant}
        </code>
        .
      </p>
    )
  }

  return (
    // `reducedMotion="user"` drops transform and layout animation for people
    // who ask for less motion; opacity and colour still animate.
    <MotionConfig reducedMotion="user">
      <PreviewBoundary>
        <React.Suspense fallback={null}>
          <Component />
        </React.Suspense>
      </PreviewBoundary>
    </MotionConfig>
  )
}
