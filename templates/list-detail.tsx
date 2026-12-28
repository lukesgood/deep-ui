"use client"

import * as React from "react"
import {
  Building2, CalendarDays, ChartNoAxesColumn, CircleCheck, CircleDot, ClipboardCheck,
  ClockAlert, Gauge, House, Inbox, KeyRound, LifeBuoy, Package, PackageSearch, Plus,
  Receipt, Settings2, Truck, Wrench, type LucideIcon,
} from "lucide-react"

import { AppFrameMain, AppWorkspace } from "@/components/ui/app-frame"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/error-box"
import { Field, FieldControl, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  ListDetail, ListDetailItem, ListDetailList, ListDetailPane,
} from "@/components/ui/list-detail"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuBadge, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar"
import {
  Stage, StageActions, StageFigure, StageSummary, StageTitle,
} from "@/components/ui/stage"
import { Textarea } from "@/components/ui/textarea"
import { useConfirm } from "@/lib/confirm"
import { cn } from "@/lib/utils"

/** A list of requests beside the one that is open, in an app with too many sections for
 *  a rail.
 *
 *  **Nothing typed is lost without a question.** Every way of leaving a request goes
 *  through `choose`: another request, the way back on a phone, or nothing at all. It asks
 *  only when the note differs from the saved one, because a question that comes every time
 *  is soon answered without reading it.
 *
 *  It covers what this file can do and no more. "New request" does nothing yet: once it
 *  leaves the open request, send it through `choose`, or ask on the same condition. The
 *  menu, the browser's own back button and closing the tab leave the screen as well, and
 *  those are for your router's blocker and for `beforeunload`, again with `isDirty`.
 *
 *  **The draft lives above the pane.** On a phone going back removes the pane, and a draft
 *  held inside it would be gone before anyone could ask.
 *
 *  **`SidebarProvider` is the frame.** It takes the place of `AppFrame` and paints the
 *  navy. There is no `SidebarInset`: `AppWorkspace` is the page's `main` already.
 *
 *  Needs `ConfirmProvider` above it.
 */

type Section = { label: string; icon: LucideIcon; current?: boolean }

/** Buttons below, because this file has no other pages to go to. In an app, give each of
 *  these an address and pass your router's link to `SidebarMenuButton` as `render`. */
const SECTIONS: { label: string; items: Section[] }[] = [
  {
    label: "Repairs",
    items: [
      { label: "Requests", icon: Inbox, current: true },
      { label: "Calendar", icon: CalendarDays },
      { label: "Inspections", icon: ClipboardCheck },
    ],
  },
  {
    label: "Buildings",
    items: [
      { label: "Homes", icon: House },
      { label: "Shared spaces", icon: Building2 },
      { label: "Keys", icon: KeyRound },
      { label: "Meters", icon: Gauge },
    ],
  },
  {
    label: "Supplies",
    items: [
      { label: "Parts", icon: Package },
      { label: "Suppliers", icon: Truck },
      { label: "Invoices", icon: Receipt },
      { label: "Reports", icon: ChartNoAxesColumn },
    ],
  },
]

const MORE: Section[] = [
  { label: "Settings", icon: Settings2 },
  { label: "Help", icon: LifeBuoy },
]

type State = "overdue" | "waiting" | "booked" | "new" | "fixed"

const PLAIN = "text-muted-foreground"

/** A word and an icon before a colour, and only the two that hold a repair up are tinted. */
const STATES: Record<State, { label: string; icon: LucideIcon; badge: string }> = {
  overdue: {
    label: "Overdue", icon: ClockAlert,
    badge: "border-[var(--dp-bad)]/30 bg-[var(--dp-bad)]/10 text-[var(--dp-bad-text)]",
  },
  waiting: {
    label: "Waiting for a part", icon: PackageSearch,
    badge: "border-[var(--dp-warn)]/30 bg-[var(--dp-warn)]/10 text-[var(--dp-warn-text)]",
  },
  booked: { label: "Visit booked", icon: CalendarDays, badge: `${PLAIN} [&>svg]:text-[var(--dp-good)]` },
  new: { label: "New", icon: CircleDot, badge: `${PLAIN} [&>svg]:text-[var(--dp-accent)]` },
  fixed: { label: "Fixed", icon: CircleCheck, badge: `${PLAIN} [&>svg]:text-[var(--dp-done)]` },
}

type Request = {
  id: string
  title: string
  place: string
  state: State
  reported: string
  /** Only once it is fixed. */
  fixed?: string
  /** What happens next, or what was done. */
  next: string
  report: string
  access: string
}

/** Open ones first, the longest wait at the top. */
const REQUESTS: Request[] = [
  {
    id: "231", title: "Stairwell light on the third floor", place: "East stairs", state: "overdue", reported: "2027-02-17",
    next: "The visit was missed. Book a new one before anything else.",
    report: "The light between the third and fourth floors has been out for a few days. The window there is small, so the steps are hard to see after five.",
    access: "Open during the day",
  },
  {
    id: "236", title: "Bedroom radiator stays cold", place: "Flat 21", state: "waiting", reported: "2027-02-24",
    next: "The valve is on order. Lend out a heater until it arrives.",
    report: "The radiator in the small bedroom does not warm up. The others in the flat are fine, and bleeding it made no difference.",
    access: "After four on weekdays",
  },
  {
    id: "238", title: "Water under the kitchen sink", place: "Flat 12", state: "booked", reported: "2027-03-02",
    next: "A plumber is coming on Tuesday morning with a new trap.",
    report: "There is a small puddle in the cupboard every evening. It seems to come from the bend in the pipe. A bowl is catching it for now.",
    access: "Key at the office",
  },
  {
    id: "240", title: "Bike shed door does not close", place: "Courtyard", state: "booked", reported: "2027-03-04",
    next: "The hinges are being replaced on Wednesday.",
    report: "The door drops as it swings and catches on the ground. You can lift it shut, but most people leave it open.",
    access: "Open during the day",
  },
  {
    id: "241", title: "Intercom buzzes without ringing", place: "Flat 8", state: "new", reported: "2027-03-07",
    next: "Nobody has looked at this yet. Find a time that suits the flat.",
    report: "When somebody presses our bell there is a low buzz and no ring. We can still open the front door from upstairs.",
    access: "Weekday mornings",
  },
  {
    id: "229", title: "Loose tiles in the laundry room", place: "Basement", state: "fixed", reported: "2027-02-15", fixed: "2027-02-20",
    next: "Four tiles were laid again. Spare ones are in the store room.",
    report: "Some of the tiles in front of the second machine move when you step on them, and one has a sharp edge.",
    access: "Open during the day",
  },
]

/** Fixed, so that the example reads the same every day. In an app this is today. */
const TODAY = "2027-03-08"

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)

/** A number and what it counts. A repair that is done has stopped waiting, so its days
 *  mean something else and have to say so. */
function age({ reported, fixed }: Request) {
  const days = daysBetween(reported, fixed ?? TODAY)
  return { days, unit: `${days === 1 ? "day" : "days"} ${fixed ? "to fix" : "open"}` }
}

const OPEN = REQUESTS.filter((request) => request.state !== "fixed").length
const OVERDUE = REQUESTS.filter((request) => request.state === "overdue").length

// A date without a time is midnight UTC, which west of Greenwich is still the day before.
const day = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", timeZone: "UTC" })

/** Below Tailwind's `lg` the sidebar stays as icons. Beside the open one the detail would
 *  be left with a column a few words wide. */
const TIGHT_QUERY = "(width < 64rem)"

function useIsTight() {
  return React.useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(TIGHT_QUERY)
      media.addEventListener("change", onChange)
      return () => media.removeEventListener("change", onChange)
    },
    () => window.matchMedia(TIGHT_QUERY).matches,
    () => false
  )
}

export function ListDetailTemplate() {
  const confirm = useConfirm()
  const isTight = useIsTight()
  const [sidebarOpen, setSidebarOpen] = React.useState(true)

  const [selected, setSelected] = React.useState<string | null>(null)
  const [notes, setNotes] = React.useState<Record<string, string>>({
    "238": "The stopcock is behind the panel on the left.",
  })
  const [draft, setDraft] = React.useState("")

  const request = REQUESTS.find(({ id }) => id === selected)
  const isDirty = request !== undefined && draft !== (notes[request.id] ?? "")

  async function choose(next: string | null) {
    if (next === selected) return
    if (
      isDirty &&
      !(await confirm({
        title: "Discard your unsaved note?",
        message: `What you typed about “${request.title}” will be gone.`,
        cancelText: "Keep editing",
        confirmText: "Discard",
        destructive: true,
      }))
    ) {
      return
    }
    setSelected(next)
    setDraft(next === null ? "" : (notes[next] ?? ""))
  }

  return (
    <SidebarProvider
      open={sidebarOpen && !isTight}
      // Ctrl+B still asks while there is no room, and nothing would show that it had
      // changed what the reader gets on a wider screen.
      onOpenChange={(open) => {
        if (!isTight) setSidebarOpen(open)
      }}
      className="bg-[var(--dp-stage)]"
    >
      <Sidebar tone="stage" collapsible="icon">
        <SidebarHeader>
          <div className="flex items-center gap-2 px-2 py-2.5 group-data-[collapsible=icon]:px-0.5">
            <div className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Wrench aria-hidden="true" className="size-4" />
            </div>
            <span className="truncate font-heading text-sm font-semibold text-foreground group-data-[collapsible=icon]:hidden">
              Repair desk
            </span>
          </div>
        </SidebarHeader>
        <Menu />
        {!isTight && <SidebarRail />}
      </Sidebar>

      <AppFrameMain>
        <Stage>
          <SidebarTrigger size="icon" className="-mx-2 md:hidden" />
          <StageTitle className="basis-24">Requests</StageTitle>
          <p className="text-sm text-muted-foreground max-sm:order-last max-sm:w-full">
            {OPEN} open, {OVERDUE} overdue
          </p>
          <StageActions>
            <Button><Plus /> New request</Button>
          </StageActions>
        </Stage>

        <AppWorkspace>
          <ListDetail selected={request?.id ?? null} onSelectedChange={choose} className="gap-6">
            <ListDetailList label="Requests">
              {REQUESTS.length === 0 ? (
                <EmptyState icon={CircleCheck} title="No requests" hint="New ones appear here as they are reported." />
              ) : (
                <ul className="flex flex-col gap-1">
                  {REQUESTS.map((item) => (
                    <li key={item.id}>
                      <RequestItem request={item} />
                    </li>
                  ))}
                </ul>
              )}
            </ListDetailList>

            <ListDetailPane
              label={request?.title ?? "Request"}
              empty={
                <EmptyState
                  icon={Inbox}
                  title="No request open"
                  hint="Choose one from the list to read it and leave a note."
                  className="rounded-2xl border border-dashed py-24"
                />
              }
            >
              {request && (
                <RequestDetail
                  key={request.id}
                  request={request}
                  note={draft}
                  onNoteChange={setDraft}
                  onSave={() => setNotes({ ...notes, [request.id]: draft })}
                  status={isDirty ? "Not saved yet" : request.id in notes ? "Saved" : ""}
                  canSave={isDirty}
                />
              )}
            </ListDetailPane>
          </ListDetail>
        </AppWorkspace>
      </AppFrameMain>
    </SidebarProvider>
  )
}

function Menu() {
  return (
    <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col">
      {/* As icons it does not scroll by default, and a low window would cut the last off. */}
      <SidebarContent className="group-data-[collapsible=icon]:overflow-y-auto">
        {SECTIONS.map(({ label, items }) => (
          <SidebarGroup key={label}>
            <SidebarGroupLabel>{label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <MenuItems items={items} />
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <MenuItems items={MORE} />
      </SidebarFooter>
    </nav>
  )
}

function MenuItems({ items }: { items: Section[] }) {
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <SidebarMenu className="gap-0.5">
      {items.map(({ label, icon: Icon, current }) => (
        <SidebarMenuItem key={label}>
          <SidebarMenuButton
            isActive={current}
            aria-current={current ? "page" : undefined}
            // For the icons alone. Where the words show it is hidden but still open, and
            // on a phone it would take the Escape meant for the menu.
            tooltip={isMobile ? undefined : label}
            // On a phone the menu lies over the page it leads to.
            onClick={() => setOpenMobile(false)}
          >
            <Icon />
            <span>{label}</span>
          </SidebarMenuButton>
          {current && (
            <SidebarMenuBadge>
              {OPEN}<span className="sr-only"> open</span>
            </SidebarMenuBadge>
          )}
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  )
}

function StateBadge({ state, className }: { state: State; className?: string }) {
  const { label, icon: Icon, badge } = STATES[state]
  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <Icon aria-hidden="true" /> {label}
    </Badge>
  )
}

/** Three lines, each with one job, so that the eye can run down any of them.
 *
 *  The `{" "}` between them does not show. It keeps the words of the button's name apart
 *  wherever that is put together from the text alone, without the layout. */
function RequestItem({ request }: { request: Request }) {
  const { days, unit } = age(request)

  return (
    <ListDetailItem value={request.id} className="group/request space-y-1 py-3">
      <span className="block font-semibold">{request.title}</span>{" "}
      <span className="block text-xs text-muted-foreground">{request.place}</span>{" "}
      <span className="flex items-center justify-between gap-2 pt-1">
        {/* On the fill of the chosen row a tinted state would fall short of 4.5:1. */}
        <StateBadge state={request.state} className="group-data-active/request:bg-card" />{" "}
        <span className="dp-num text-xs text-muted-foreground">
          {days} {unit}
        </span>
      </span>
    </ListDetailItem>
  )
}

function RequestDetail({
  request,
  note,
  onNoteChange,
  onSave,
  status,
  canSave,
}: {
  request: Request
  note: string
  onNoteChange: (note: string) => void
  onSave: () => void
  status: string
  canSave: boolean
}) {
  const { days, unit } = age(request)

  return (
    <div className="space-y-6">
      {/* A `div`, because the page has its `header` already. */}
      <Stage render={<div />} className="rounded-2xl">
        <StageTitle render={<h2 />}>{request.title}</StageTitle>
        <StateBadge state={request.state} />
        <StageFigure
          label={request.fixed ? "Repair time" : "Waiting time"}
          value={days}
          unit={` ${unit}`}
          // A step down from the head of a page, and the unit is words here, not a sign.
          className="text-5xl md:text-6xl [&>span:last-child]:text-xl"
        />
        <StageSummary>
          <p className="text-base text-pretty">{request.next}</p>
        </StageSummary>
      </Stage>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
        <Fact term="Where">{request.place}</Fact>
        <Fact term={request.fixed ? "Reported and fixed" : "Reported"}>
          <Day date={request.reported} />
          {request.fixed && <> – <Day date={request.fixed} /></>}
        </Fact>
        <Fact term="Getting in">{request.access}</Fact>
      </dl>

      <div className="space-y-1.5">
        <h3 className="text-sm font-semibold">What was reported</h3>
        <p className="max-w-prose text-sm text-pretty">{request.report}</p>
      </div>

      <Field>
        <FieldLabel>Note</FieldLabel>
        <FieldControl
          render={<Textarea className="min-h-24" />}
          value={note}
          onValueChange={onNoteChange}
        />
        <FieldDescription>Only the people who do the repairs see this.</FieldDescription>
        <div className="mt-1.5 flex items-center gap-3">
          {/* Focusable while there is nothing to save, or pressing it would drop the focus. */}
          <Button disabled={!canSave} focusableWhenDisabled onClick={onSave}>Save</Button>
          <p role="status" className="text-xs text-muted-foreground">{status}</p>
        </div>
      </Field>
    </div>
  )
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 space-y-0.5">
      <dt className="text-xs text-muted-foreground">{term}</dt>
      <dd className="text-sm font-medium">{children}</dd>
    </div>
  )
}

function Day({ date }: { date: string }) {
  return <time dateTime={date}>{day.format(new Date(date))}</time>
}
