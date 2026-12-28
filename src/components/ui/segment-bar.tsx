"use client"

import * as React from "react"

import { useString } from "@/lib/strings"
import { cn } from "@/lib/utils"

export type SegmentTone = "done" | "good" | "active" | "warn" | "bad" | "idle"
export type Segment = { tone: SegmentTone; label: string; count: number }

/** One hue family per state, so a state looks the same on a card and on the stage.
 *  Do not put `active` and `done` in the same bar: in the teal accent set the two
 *  are close enough to be mistaken for each other. */
const TONE_CLASS: Record<SegmentTone, string> = {
  done: "bg-[var(--dp-done)]",
  good: "bg-[var(--dp-good)]",
  active: "bg-[var(--dp-accent)]",
  warn: "bg-[var(--dp-warn)]",
  bad: "bg-[var(--dp-bad)]",
  idle: "bg-[var(--dp-idle)]",
}

const DEFAULT_MAX_BLOCKS = 30

/** How many things are in each state, as blocks with a legend under them.
 *
 *  The legend is always drawn and the blocks are `aria-hidden`: colour alone does
 *  not reach everybody, so the words and counts carry the meaning and the bar is
 *  only its picture.
 *
 *  Up to `maxBlocks` items, one block is one item. Past that the blocks would be
 *  slivers, so each state becomes one block as wide as its share. */
function SegmentBar({
  segments,
  maxBlocks = DEFAULT_MAX_BLOCKS,
  emptyLabel,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  segments: Segment[]
  maxBlocks?: number
  emptyLabel?: string
}) {
  const empty = useString("segmentBar.empty", emptyLabel)
  // Counts usually come out of arithmetic on data: NaN or a negative must not reach
  // `Array.from` or the legend.
  const shown = segments
    .map((s) => ({ ...s, count: Number.isFinite(s.count) ? Math.max(0, Math.floor(s.count)) : 0 }))
    .filter((s) => s.count > 0)
  const total = shown.reduce((sum, s) => sum + s.count, 0)
  // No total is above NaN or Infinity, and then every item would get an element.
  const proportional = total > (Number.isFinite(maxBlocks) ? maxBlocks : DEFAULT_MAX_BLOCKS)

  const blocks: { tone: SegmentTone; grow: number }[] =
    total === 0
      ? [{ tone: "idle", grow: 1 }]
      : proportional
        ? shown.map((s) => ({ tone: s.tone, grow: s.count }))
        : shown.flatMap((s) => Array.from({ length: s.count }, () => ({ tone: s.tone, grow: 1 })))

  return (
    <div data-slot="segment-bar" className={cn("flex w-full flex-col gap-2", className)} {...props}>
      <div data-slot="segment-bar-track" aria-hidden="true" className="flex h-2 w-full gap-0.5">
        {blocks.map((block, i) => (
          <span
            key={i}
            data-slot="segment-bar-block"
            data-tone={block.tone}
            // A very small share still has to be seen, hence the floor.
            className={cn("basis-0 rounded-sm", proportional && "min-w-1.5", TONE_CLASS[block.tone])}
            style={{ flexGrow: block.grow }}
          />
        ))}
      </div>
      {total === 0 ? (
        <p data-slot="segment-bar-empty" className="text-xs text-muted-foreground">{empty}</p>
      ) : (
        <ul data-slot="segment-bar-legend" className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {shown.map((s, i) => (
            <li key={i} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-sm", TONE_CLASS[s.tone])} />
              <span>
                {s.label} <span className="dp-num font-medium text-foreground">{s.count}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export { SegmentBar }
