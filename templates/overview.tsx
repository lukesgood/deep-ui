"use client"

import * as React from "react"
import {
  Archive, CalendarDays, CircleCheck, CircleDot, ClockAlert, Image, Inbox, LayoutDashboard,
  MessageSquare, Plus, Search, SearchX, Share2, TriangleAlert, type LucideIcon,
} from "lucide-react"

import {
  AppFrame, AppFrameMain, AppRail, AppRailItem, AppTabBar, AppTabBarItem, AppWorkspace,
} from "@/components/ui/app-frame"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/error-box"
import { Input } from "@/components/ui/input"
import { Meter, MeterTrack, MeterValue } from "@/components/ui/meter"
import { SegmentBar, type SegmentTone } from "@/components/ui/segment-bar"
import {
  Stage, StageActions, StageFigure, StageSummary, StageTitle,
} from "@/components/ui/stage"

/** The first screen of an app: how it is going, what to do about it, and the things
 *  themselves underneath.
 *
 *  The navy and the very large number are what you see. What is worth keeping is what a
 *  screenshot does not show:
 *
 *  **Everything is counted from `items`.** The percentage, the sentence, the bar and the
 *  cards are four drawings of one array. Type any of them in by hand and the day they
 *  disagree, nobody can tell which one is right.
 *
 *  **The sentence says what to do first.** A percentage tells people where they stand and
 *  nothing about what to do next, so the words beside it name the item to open, also
 *  when nothing is late.
 *
 *  **Every state is a word and an icon before it is a colour.** Only the two states that
 *  ask something of the reader are tinted, or eleven coloured labels would all shout.
 *
 *  **The search says what it did.** The cards change below it without a sound, so the
 *  count is a live region. The stage does not follow the search: it is about the whole
 *  exhibition, whatever is being looked for.
 *
 *  **One list of sections feeds both menus.** The rail and the tab bar are never on
 *  screen together, so nobody notices the day one of them is missing a section. The two
 *  have different names, because both are always in the document.
 *
 *  The tab bar holds five. With six to eight sections, give it the four used most and a
 *  "More" item that opens a `Sheet` listing the rest. Past that, use `Sidebar` with
 *  `tone="stage"` in place of the frame.
 */

/** Buttons below, because this file has no other pages to go to. In an app, give each of
 *  these an `href` and drop the `render`, or pass your router's link to it. */
const SECTIONS: { label: string; icon: LucideIcon; current?: boolean; badge?: number }[] = [
  { label: "Overview", icon: LayoutDashboard, current: true },
  { label: "Objects", icon: Archive },
  { label: "Gallery", icon: Image },
  { label: "Calendar", icon: CalendarDays },
  { label: "Messages", icon: MessageSquare, badge: 3 },
]

type State = "done" | "track" | "attention" | "late"

/** In the order the bar draws them. The cards run the other way, worst first. */
const STATES: { id: State; label: string; tone: SegmentTone; icon: LucideIcon; badge: string }[] = [
  {
    id: "done", label: "Done", tone: "done", icon: CircleCheck,
    badge: "text-muted-foreground [&>svg]:text-[var(--dp-done)]",
  },
  {
    id: "track", label: "On track", tone: "good", icon: CircleDot,
    badge: "text-muted-foreground [&>svg]:text-[var(--dp-good)]",
  },
  {
    id: "attention", label: "Needs attention", tone: "warn", icon: TriangleAlert,
    badge: "border-[var(--dp-warn)]/30 bg-[var(--dp-warn)]/10 text-[var(--dp-warn-text)]",
  },
  {
    id: "late", label: "Late", tone: "bad", icon: ClockAlert,
    badge: "border-[var(--dp-bad)]/30 bg-[var(--dp-bad)]/10 text-[var(--dp-bad-text)]",
  },
]

const GROUPS = ["Objects", "Gallery", "Visitors"] as const

export type Item = {
  id: string
  title: string
  group: (typeof GROUPS)[number]
  team: string
  state: State
  /** Percent. */
  ready: number
  /** The day it is due, or was finished if it is done. */
  date: string
}

/** Made up. Pass your own to `Overview`, and drop the default. */
const ITEMS: Item[] = [
  { id: "101", title: "Condition checks on the atlases", group: "Objects", team: "Conservation", state: "done", ready: 100, date: "2027-02-19" },
  { id: "102", title: "Loan forms for the herbarium", group: "Objects", team: "Collections", state: "late", ready: 40, date: "2027-02-23" },
  { id: "103", title: "Book cradles", group: "Objects", team: "Workshop", state: "attention", ready: 55, date: "2027-03-10" },
  { id: "104", title: "Copy of the seed catalogue", group: "Objects", team: "Print room", state: "track", ready: 75, date: "2027-03-12" },
  { id: "105", title: "Wall labels", group: "Gallery", team: "Print room", state: "late", ready: 35, date: "2027-02-26" },
  { id: "106", title: "Route through the room", group: "Gallery", team: "Design", state: "attention", ready: 60, date: "2027-03-05" },
  { id: "107", title: "Case lighting", group: "Gallery", team: "Building", state: "attention", ready: 50, date: "2027-03-09" },
  { id: "108", title: "Paint for the north wall", group: "Gallery", team: "Building", state: "track", ready: 80, date: "2027-03-04" },
  { id: "109", title: "Audio guide", group: "Visitors", team: "Learning", state: "attention", ready: 45, date: "2027-03-08" },
  { id: "110", title: "Opening evening", group: "Visitors", team: "Events", state: "attention", ready: 40, date: "2027-03-18" },
  { id: "111", title: "Poster and leaflet", group: "Visitors", team: "Design", state: "track", ready: 70, date: "2027-03-11" },
]

const stateOf = (item: Item) => STATES.find((s) => s.id === item.state)!

/** Worst first, then soonest. ISO dates sort as text. */
const byUrgency = (a: Item, b: Item) =>
  STATES.indexOf(stateOf(b)) - STATES.indexOf(stateOf(a)) || a.date.localeCompare(b.date)

const counted = (count: number) => `${count} ${count === 1 ? "item" : "items"}`

/** Where things stand and what to open first. `sorted` is worst first. */
function advice(sorted: Item[]) {
  if (sorted.length === 0) return "Nothing to get ready yet. Add the first item."
  const next = sorted.find((item) => item.state !== "done")
  if (!next) return "Everything is done."
  const late = sorted.filter((item) => item.state === "late").length
  return late > 0
    ? `${late} of ${counted(sorted.length)} ${late === 1 ? "is" : "are"} late. Start with “${next.title}”.`
    : `Nothing is late. Next is “${next.title}”.`
}

// A date without a time is midnight UTC, which west of Greenwich is still the day before.
const day = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", timeZone: "UTC" })

export function Overview({ items = ITEMS }: { items?: Item[] }) {
  const [query, setQuery] = React.useState("")
  const searchRef = React.useRef<HTMLInputElement>(null)

  const sorted = [...items].sort(byUrgency)
  const ready = items.length
    ? Math.round(items.reduce((sum, item) => sum + item.ready, 0) / items.length)
    : 0
  const segments = STATES.map(({ id, label, tone }) => ({
    label,
    tone,
    count: items.filter((item) => item.state === id).length,
  }))

  const q = query.trim().toLowerCase()
  const found = sorted.filter((item) =>
    [item.title, item.team, stateOf(item).label].some((text) => text.toLowerCase().includes(q))
  )

  function clearSearch() {
    setQuery("")
    // The button that called this is about to disappear, and focus would go with it.
    searchRef.current?.focus()
  }

  return (
    <AppFrame>
      <AppRail label="Main">
        {SECTIONS.map(({ label, icon: Icon, ...item }) => (
          <AppRailItem key={label} icon={<Icon />} render={<button type="button" />} {...item}>
            {label}
          </AppRailItem>
        ))}
      </AppRail>

      <AppFrameMain>
        <Stage>
          <StageTitle>Spring exhibition</StageTitle>
          <StageActions>
            {/* On a phone the word is only read out, which is what lets the title and both
                buttons share a line. */}
            <Button variant="outline" className="max-sm:w-8">
              <Share2 /> <span className="max-sm:sr-only">Share</span>
            </Button>
            <Button><Plus /> Add item</Button>
          </StageActions>
          <StageFigure label="Ready" value={ready} unit="%" />
          <StageSummary>
            <p className="text-base text-pretty md:text-lg">{advice(sorted)}</p>
            <SegmentBar segments={segments} />
          </StageSummary>
        </Stage>

        <AppWorkspace className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="relative w-full sm:max-w-80">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                ref={searchRef}
                type="search"
                aria-label="Search items"
                placeholder="Item, team or state"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="ps-8"
              />
            </div>
            <p role="status" className="text-xs text-muted-foreground">
              {q ? `${found.length} of ${counted(items.length)}` : counted(items.length)}
            </p>
          </div>

          {items.length === 0 ? (
            // Not the search's doing, so it must not be offered as the way out.
            <EmptyState
              icon={Inbox}
              title="No items yet"
              hint="Each one you add appears here, under the part of the exhibition it belongs to."
            />
          ) : found.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="Nothing matches that"
              hint="Try part of a name, a team such as “Design”, or a state such as “Late”."
              action={
                <Button variant="outline" size="sm" className="mt-2 text-foreground" onClick={clearSearch}>
                  Clear search
                </Button>
              }
            />
          ) : (
            <div className="grid gap-x-5 gap-y-7 lg:grid-cols-3">
              {GROUPS.map((group) => (
                <ItemGroup key={group} title={group} items={found.filter((i) => i.group === group)} />
              ))}
            </div>
          )}
        </AppWorkspace>
      </AppFrameMain>

      <AppTabBar label="Main, bottom bar">
        {SECTIONS.map(({ label, icon: Icon, ...item }) => (
          <AppTabBarItem key={label} icon={<Icon />} render={<button type="button" />} {...item}>
            {label}
          </AppTabBarItem>
        ))}
      </AppTabBar>
    </AppFrame>
  )
}

/** One column on a wide screen. A group the search has emptied is left out: a heading
 *  over nothing is one more thing to scroll past. */
function ItemGroup({ title, items }: { title: string; items: Item[] }) {
  const id = React.useId()
  if (items.length === 0) return null

  return (
    <section aria-labelledby={id} className="min-w-0 space-y-3">
      <h2 id={id} className="flex items-baseline gap-2 text-sm font-semibold">
        {title} <span className="dp-num font-normal text-muted-foreground">{items.length}</span>
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {items.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </ul>
    </section>
  )
}

function ItemCard({ item }: { item: Item }) {
  const { label, icon: Icon, badge } = stateOf(item)

  return (
    <li data-item="" className="min-w-0">
      <Card className="flex h-full flex-col gap-3 p-4">
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="min-w-0 text-sm font-semibold wrap-break-word">{item.title}</h3>
            <Badge variant="outline" className={badge}>
              <Icon aria-hidden="true" /> {label}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            {item.team} · {item.state === "done" ? "Finished" : "Due"}{" "}
            <time dateTime={item.date}>{day.format(new Date(item.date))}</time>
          </p>
        </div>
        <Meter aria-label={`Readiness of ${item.title}`} value={item.ready} className="mt-auto flex-row items-center gap-3">
          {/* Grey, because the badge already carries the state and a length needs no colour. */}
          <MeterTrack className="h-1 *:data-[slot=meter-indicator]:bg-muted-foreground" />
          <MeterValue className="w-9 shrink-0 text-end" />
        </Meter>
      </Card>
    </li>
  )
}
