import * as React from "react"

import { cn } from "@/lib/utils"

/** One number with its name, to sit inside a `dl` the caller writes, so that several
 *  read as one list of terms and values. No border and nothing to press: put it in a
 *  card or on a stage as the page needs. */
function Stat({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="stat" className={cn("flex flex-col gap-1", className)} {...props} />
}

function StatLabel({ className, ...props }: React.ComponentProps<"dt">) {
  return <dt data-slot="stat-label" className={cn("text-xs text-muted-foreground", className)} {...props} />
}

/** The `-text` steps, not the status colours themselves: those are made for shapes
 *  and are too light to read on a card. */
const VALUE_TONE = {
  default: "text-foreground",
  good: "text-[var(--dp-good-text)]",
  warn: "text-[var(--dp-warn-text)]",
  bad: "text-[var(--dp-bad-text)]",
}

function StatValue({
  tone = "default",
  className,
  ...props
}: React.ComponentProps<"dd"> & { tone?: keyof typeof VALUE_TONE }) {
  return (
    <dd
      data-slot="stat-value"
      className={cn("dp-num text-2xl font-semibold", VALUE_TONE[tone], className)}
      {...props}
    />
  )
}

function StatHint({ className, ...props }: React.ComponentProps<"dd">) {
  return <dd data-slot="stat-hint" className={cn("text-xs text-muted-foreground", className)} {...props} />
}

export { Stat, StatHint, StatLabel, StatValue }
