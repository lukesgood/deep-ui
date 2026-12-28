import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"

/** The head of a page, on the navy stage (`.dp-stage` in tokens.css): a title with its
 *  actions, and under them one large figure beside a sentence or a `SegmentBar`. The
 *  second row is optional; without it this is a low bar.
 *
 *  It has no rounded corners, so that it runs into an `AppFrame` without a seam. As a
 *  summary box inside a page, give it `render={<div />}` and a radius: a page has one
 *  `header`, and the title of a box is an `h2`. */
function Stage({ className, render, ...props }: useRender.ComponentProps<"header">) {
  return useRender({
    defaultTagName: "header",
    props: mergeProps<"header">(
      {
        className: cn(
          "dp-stage flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-5 md:gap-x-8 md:gap-y-2 md:px-6 md:py-6",
          // The figure and the summary start a new line. A flex row cannot be told to
          // break, so an empty full-width item sits between the two rows. Narrow screens
          // do without it: there the figure and the summary are full width themselves.
          // It is `display` that depends on them, because any `before:` class already
          // sets `content`, and a break with nothing after it still costs a row gap.
          "md:before:order-1 md:before:hidden md:before:w-full md:has-data-[slot=stage-figure]:before:block md:has-data-[slot=stage-summary]:before:block",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "stage",
    },
  })
}

function StageTitle({ className, render, ...props }: useRender.ComponentProps<"h1">) {
  return useRender({
    defaultTagName: "h1",
    props: mergeProps<"h1">(
      {
        className: cn(
          // The basis is what sends the actions to a line of their own once the title
          // would be left with less than this.
          "min-w-0 grow basis-40 font-heading text-xl font-semibold wrap-break-word text-foreground",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "stage-title",
    },
  })
}

function StageActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="stage-actions"
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    />
  )
}

/** The one number the page is about. On screen the title says what it measures; out of
 *  context, "59%" says nothing, so `label` is required and read out in front of it. */
function StageFigure({
  value,
  unit,
  label,
  className,
  ...props
}: React.ComponentProps<"p"> & {
  value: React.ReactNode
  unit?: string
  label: string
}) {
  return (
    <p
      data-slot="stage-figure"
      className={cn("dp-num order-2 w-full text-6xl font-semibold md:w-auto md:text-8xl", className)}
      {...props}
    >
      <span className="sr-only">{`${label}: `}</span>
      {value}
      {unit && <span className="text-3xl text-primary md:text-5xl">{unit}</span>}
    </p>
  )
}

function StageSummary({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="stage-summary"
      className={cn(
        "order-2 flex w-full min-w-0 flex-col gap-3 text-sm md:w-auto md:grow md:basis-64",
        className
      )}
      {...props}
    />
  )
}

export { Stage, StageActions, StageFigure, StageSummary, StageTitle }
