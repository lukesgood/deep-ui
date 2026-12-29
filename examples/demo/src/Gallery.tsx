import * as React from "react"
import { createPortal } from "react-dom"
import {
  ArrowUpRight, Bold, Check, ChevronDown, CircleAlert, Copy, Database, Inbox,
  Italic, List, MoreHorizontal, Pencil, RefreshCw, Trash2, TriangleAlert, Underline,
} from "lucide-react"

import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  AppFrame, AppFrameMain, AppRail, AppRailItem, AppTabBar, AppTabBarItem, AppWorkspace,
} from "@/components/ui/app-frame"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { CheckboxGroup } from "@/components/ui/checkbox-group"
import { Citation, Citations } from "@/components/ui/citations"
import {
  Composer, ComposerInput, ComposerSubmit,
} from "@/components/ui/composer"
import {
  Conversation, ConversationActions, ConversationMessage, ConversationPending,
} from "@/components/ui/conversation"
import {
  Collapsible, CollapsibleContent, CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList,
} from "@/components/ui/combobox"
import {
  ContextMenu, ContextMenuContent, ContextMenuGroup, ContextMenuItem,
  ContextMenuLabel, ContextMenuSeparator, ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { EmptyState, ErrorBox } from "@/components/ui/error-box"
import {
  Field, FieldControl, FieldDescription, FieldError, FieldLabel, Fieldset,
  FieldsetLegend, Form,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  ListDetail, ListDetailItem, ListDetailList, ListDetailPane,
} from "@/components/ui/list-detail"
import { Markdown } from "@/components/ui/markdown"
import { Menubar } from "@/components/ui/menubar"
import { Meter, MeterLabel, MeterTrack, MeterValue } from "@/components/ui/meter"
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink,
  NavigationMenuList, NavigationMenuTrigger, NavigationMenuViewport,
} from "@/components/ui/navigation-menu"
import { NumberField, NumberFieldGroup } from "@/components/ui/number-field"
import { OtpField } from "@/components/ui/otp-field"
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink,
  PaginationNext, PaginationPrevious,
} from "@/components/ui/pagination"
import { PasswordInput } from "@/components/ui/password-input"
import {
  Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger,
} from "@/components/ui/popover"
import {
  Progress, ProgressLabel, ProgressTrack, ProgressValue,
} from "@/components/ui/progress"
import {
  PreviewCard, PreviewCardContent, PreviewCardTrigger,
} from "@/components/ui/preview-card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ScrollArea } from "@/components/ui/scroll-area"
import { SegmentBar } from "@/components/ui/segment-bar"
import { Slider, SliderLabel, SliderTrack, SliderValue } from "@/components/ui/slider"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Stage, StageActions, StageFigure, StageSummary, StageTitle,
} from "@/components/ui/stage"
import { Stat, StatHint, StatLabel, StatValue } from "@/components/ui/stat"
import { Switch } from "@/components/ui/switch"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup } from "@/components/ui/toggle-group"
import {
  Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator,
} from "@/components/ui/toolbar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useConfirm } from "@/lib/confirm"
import { useToast } from "@/lib/toast"

/* ───────────────────────────── page furniture ───────────────────────────── */

/** `source` is not written by hand and is not a prop anybody passes. The Vite plugin
 *  in `vite-plugin-panel-source.mjs` reads the JSX children of every `<Panel>` out of
 *  this file at build time and passes them in — so the snippet under an example is the
 *  same characters that produced it, and cannot drift from it. */
function Panel({ title, note, children, source, className = "" }: {
  title: string
  note?: string
  children: React.ReactNode
  source?: string
  className?: string
}) {
  return (
    // `min-w-0`, or one long word in a panel makes the whole page scroll sideways.
    <Card className={`min-w-0 ${className}`}>
      <CardHeader className="gap-1 p-4">
        <CardTitle className="text-sm">{title}</CardTitle>
        {note && <CardDescription className="text-xs">{note}</CardDescription>}
      </CardHeader>
      <CardContent className="p-4 pt-0">{children}</CardContent>
      {source && <PanelSource source={source} title={title} />}
    </Card>
  )
}

/** The example's own source, folded away until asked for. Collapsed by default: the
 *  gallery's first job is to show the components working, and forty open code blocks
 *  would bury that. */
function PanelSource({ source, title }: { source: string; title: string }) {
  const [copied, setCopied] = React.useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(source)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard access can be refused, and a button that silently does nothing is
      // its own bug — leave the state alone so the label keeps saying "Copy".
    }
  }

  return (
    <Collapsible>
      <div className="flex items-center justify-between border-t px-4 py-1.5">
        <CollapsibleTrigger
          render={<Button variant="ghost" size="sm" className="-ms-2 h-6 gap-1 px-2 text-xs font-normal text-muted-foreground [&[data-panel-open]>svg]:rotate-180" />}
        >
          <ChevronDown className="size-3 transition-transform" />
          Code
        </CollapsibleTrigger>
        <Button
          variant="ghost"
          size="sm"
          className="-me-2 h-6 gap-1 px-2 text-xs font-normal text-muted-foreground"
          onClick={copy}
          aria-label={`Copy the ${title} example`}
        >
          {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <CollapsibleContent>
        {/* The block scrolls on its own rather than pushing the page sideways. */}
        <pre className="overflow-x-auto border-t bg-muted/40 px-4 py-3 text-2xs leading-relaxed">
          <code className="font-mono">{source}</code>
        </pre>
      </CollapsibleContent>
    </Collapsible>
  )
}

const Grid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid items-start gap-4 md:grid-cols-2">{children}</div>
)

/** Reads the live computed value of a CSS variable, and re-reads it when the theme
 *  class or the accent flips — so every swatch on the page shows the value actually in effect. */
function useTokenValues(names: readonly string[]) {
  const [values, setValues] = React.useState<Record<string, string>>({})
  React.useEffect(() => {
    const read = () => {
      const style = getComputedStyle(document.documentElement)
      setValues(
        Object.fromEntries(names.map((n) => [n, style.getPropertyValue(n).trim()]))
      )
    }
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-dp-accent"],
    })
    return () => observer.disconnect()
  }, [names])
  return values
}

type TokenList = readonly (readonly [string, string])[]

function Swatches({ tokens }: { tokens: TokenList }) {
  const names = React.useMemo(() => tokens.map(([n]) => n), [tokens])
  const values = useTokenValues(names)
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {tokens.map(([name, note]) => (
        <li key={name} className="flex items-center gap-2.5">
          <span
            className="size-9 shrink-0 rounded-lg border"
            style={{ background: `var(${name})` }}
          />
          <span className="min-w-0">
            <code className="block wrap-break-word font-mono text-[11px]">{name}</code>
            <span className="dp-num block truncate text-[11px] text-muted-foreground">
              {values[name] || "—"}
            </span>
            <span className="block truncate text-[10px] text-muted-foreground/80">
              {note}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

/* ────────────────────────────── 1. tokens ────────────────────────────────── */

const SURFACES = [
  ["--background", "the floor"],
  ["--card", "a surface on it"],
  ["--popover", "overlays"],
  ["--muted", "recessed fills"],
  ["--secondary", "quiet buttons"],
  ["--accent", "hover / active"],
  ["--sidebar", "the sunken rail"],
  ["--border", "hairlines"],
  ["--input", "field edges"],
  ["--dp-stage", "the navy ground"],
  ["--dp-stage-raised", "a fill on it"],
] as const

const BRAND = [
  ["--primary", "the one current"],
  ["--dp-accent", "the accent in force"],
  ["--ring", "focus"],
  ["--destructive", "danger"],
  ["--foreground", "body text"],
  ["--muted-foreground", "secondary text"],
  ["--dp-managed", "provider-managed"],
  ["--dp-done", "finished"],
  ["--dp-idle", "not started"],
] as const

const CHARTS = [
  ["--chart-1", "series 1"],
  ["--chart-2", "series 2"],
  ["--chart-3", "series 3"],
  ["--chart-4", "series 4"],
  ["--chart-5", "series 5"],
] as const

const STATUS = [
  { name: "good", label: "Healthy" },
  { name: "warn", label: "Degraded" },
  { name: "bad", label: "Failed" },
] as const

function TokensSection() {
  return (
    <div className="space-y-4">
      <Grid>
        <Panel title="Surfaces" note="Neutrals are slate hue-biased toward the accent, not left at a default grey.">
          <Swatches tokens={SURFACES} />
        </Panel>
        <Panel title="Brand and text" note="One accent does all the emphasis work.">
          <Swatches tokens={BRAND} />
        </Panel>
      </Grid>
      <Panel
        title="Status, in two steps"
        note="The solid step is for fills, borders and icons (3:1). The text step is for words (4.5:1) — on a light ground no vivid amber reaches that, so it is deliberately darker. In dark mode the two coincide."
      >
        <div className="space-y-2">
          {STATUS.map((s) => (
            <div
              key={s.name}
              className="flex flex-wrap items-center gap-3 rounded-lg border p-3"
              style={{
                borderColor: `color-mix(in oklab, var(--dp-${s.name}) 30%, transparent)`,
                background: `color-mix(in oklab, var(--dp-${s.name}) 10%, transparent)`,
              }}
            >
              <span
                className="size-3 shrink-0 rounded-full"
                style={{ background: `var(--dp-${s.name})` }}
              />
              <code className="font-mono text-[11px] text-muted-foreground">
                --dp-{s.name}
              </code>
              <span className="text-sm" style={{ color: `var(--dp-${s.name}-text)` }}>
                {s.label} — this sentence uses --dp-{s.name}-text
              </span>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Chart ramp" note="Kept vivid on purpose: a chart fill is non-text, so 3:1 is the bar and the brighter aqua stays.">
        <Swatches tokens={CHARTS} />
      </Panel>
    </div>
  )
}

/* ──────────────────────────── 2. foundations ─────────────────────────────── */

const RADII = ["sm", "md", "lg", "xl", "2xl", "3xl", "4xl"] as const

const LAYERS = [
  { name: "raised", z: 10, note: "fixed page chrome — the app sidebar" },
  { name: "sticky", z: 30, note: "sticky headers, and the sidebar's drag rail" },
  { name: "backdrop", z: 40, note: "the dim behind a modal" },
  { name: "modal", z: 50, note: "dialog, alert dialog, sheet" },
  { name: "popover", z: 60, note: "dropdown, select — must open above a modal" },
  { name: "tooltip", z: 70, note: "sits above whatever it describes, anywhere" },
  { name: "toast", z: 80, note: "confirms what you just did; nothing covers it" },
] as const

function FoundationsSection() {
  return (
    <Grid>
      <Panel title="Radius scale" note="All derived from --radius (0.7rem). Change that one value and everything rescales.">
        <div className="flex flex-wrap items-end gap-3">
          {RADII.map((r) => (
            <div key={r} className="space-y-1 text-center">
              <div
                className="size-12 border bg-muted"
                style={{ borderRadius: `var(--radius-${r})` }}
              />
              <code className="font-mono text-[10px] text-muted-foreground">{r}</code>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Elevation" note="A two-stop shadow plus a faint top hairline. .dp-surface is already applied by Card.">
        <div className="flex flex-wrap gap-3">
          <div className="dp-surface grid h-20 w-32 place-items-center rounded-lg border bg-card text-xs">
            .dp-surface
          </div>
          <div className="dp-elevated grid h-20 w-32 place-items-center rounded-lg border bg-card text-xs">
            .dp-elevated
          </div>
        </div>
      </Panel>
      <Panel title="The signature current" note="One gradient, used for the logo, active rails and key emphasis — and nothing else.">
        <div className="space-y-3">
          <div className="dp-gradient h-12 rounded-lg" />
          <p className="dp-gradient-text font-heading text-2xl font-semibold">
            .dp-gradient-text
          </p>
        </div>
      </Panel>
      <Panel
        title="Stacking order"
        note="Every overlay used to sit at z-50, so what covered what came down to DOM order. Reach these with z-[var(--dp-z-modal)] — Tailwind v4 has no z-index theme namespace."
      >
        <ul className="space-y-1">
          {LAYERS.map((l) => (
            <li key={l.name} className="flex items-baseline gap-3 text-xs">
              <code className="dp-num w-8 shrink-0 text-right font-mono text-muted-foreground">
                {l.z}
              </code>
              <code className="w-32 shrink-0 font-mono">--dp-z-{l.name}</code>
              <span className="text-muted-foreground">{l.note}</span>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Numerals and fonts" note="The .dp-num class switches on tabular figures so columns of numbers line up. Fonts fall back to a system stack until you wire your own.">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="mb-1 text-[11px] text-muted-foreground">default</p>
              <p>1,408,222</p>
              <p>9,111,777</p>
            </div>
            <div>
              <p className="mb-1 text-[11px] text-muted-foreground">.dp-num</p>
              <p className="dp-num">1,408,222</p>
              <p className="dp-num">9,111,777</p>
            </div>
          </div>
          <Separator />
          <div className="space-y-0.5">
            <p className="font-heading text-base font-semibold">--dp-font-heading</p>
            <p className="text-sm">--dp-font-sans</p>
            <p className="font-mono text-xs">--dp-font-mono</p>
          </div>
        </div>
      </Panel>
    </Grid>
  )
}

/* ───────────────────────────── 3. controls ───────────────────────────────── */

const BUTTON_VARIANTS = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const
const BUTTON_SIZES = ["xs", "sm", "default", "lg"] as const
const BADGE_VARIANTS = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const

function ControlsSection() {
  const [checked, setChecked] = React.useState(true)
  const [on, setOn] = React.useState(true)
  const [region, setRegion] = React.useState<string | null>("eu-west-1")

  return (
    <div className="space-y-4">
      <Panel title="Button" note="Six variants, five sizes. The filled variant carries white on --primary, which is why that token is a deeper aqua than the chart ramp.">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {BUTTON_VARIANTS.map((v) => (
              <Button key={v} variant={v}>{v}</Button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {BUTTON_SIZES.map((s) => (
              <Button key={s} size={s} variant="outline">size {s}</Button>
            ))}
            <Button size="icon" variant="outline" aria-label="Copy"><Copy /></Button>
            <Button disabled>disabled</Button>
          </div>
        </div>
      </Panel>

      <Grid>
        <Panel title="Badge" note="Same variant vocabulary as Button, at label scale.">
          <div className="flex flex-wrap gap-2">
            {BADGE_VARIANTS.map((v) => (
              <Badge key={v} variant={v}>{v}</Badge>
            ))}
          </div>
        </Panel>

        <Panel title="Checkbox, Switch, Tooltip">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Checkbox id="cb" checked={checked} onCheckedChange={setChecked} />
              <Label htmlFor="cb">Replicate across regions</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch id="sw" checked={on} onCheckedChange={setOn} />
              <Label htmlFor="sw">Nightly compaction</Label>
            </div>
            <Tooltip>
              <TooltipTrigger render={<Button variant="outline" size="sm" />}>
                Hover me
              </TooltipTrigger>
              <TooltipContent>Tooltips need a TooltipProvider above them</TooltipContent>
            </Tooltip>
          </div>
        </Panel>

        <Panel title="Input, Label, Select">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="name">Dataset name</Label>
              <Input id="name" placeholder="events_raw" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="region">Region</Label>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger id="region" className="w-full">
                  <SelectValue placeholder="Choose a region" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="eu-west-1">eu-west-1</SelectItem>
                  <SelectItem value="us-east-1">us-east-1</SelectItem>
                  <SelectItem value="ap-northeast-2">ap-northeast-2</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Panel>

        <Panel title="Toggle, ToggleGroup, Toolbar" note="A toggle changes how something is shown right now (aria-pressed); a switch sets a value that gets saved. Groups and toolbars are one tab stop with arrow keys inside, not a tab stop per button.">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Toggle aria-label="Bold"><Bold /></Toggle>
              <Toggle variant="outline" aria-label="Italic"><Italic /></Toggle>
            </div>
            <ToggleGroup defaultValue={["bold"]} multiple>
              <Toggle value="bold" aria-label="Bold"><Bold /></Toggle>
              <Toggle value="italic" aria-label="Italic"><Italic /></Toggle>
              <Toggle value="underline" aria-label="Underline"><Underline /></Toggle>
            </ToggleGroup>
            <Toolbar>
              <ToolbarGroup>
                <ToolbarButton aria-label="Bold"><Bold /></ToolbarButton>
                <ToolbarButton aria-label="Italic"><Italic /></ToolbarButton>
              </ToolbarGroup>
              <ToolbarSeparator />
              <ToolbarGroup>
                <ToolbarButton aria-label="List"><List /></ToolbarButton>
              </ToolbarGroup>
            </Toolbar>
          </div>
        </Panel>

        <Panel title="Avatar and Progress" note="The avatar falls back on its own when the image fails; progress reports its number to assistive tech, and `value={null}` says indeterminate instead of inventing a percentage.">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Avatar>
                <AvatarImage src="https://example.invalid/nope.png" alt="" />
                <AvatarFallback>LH</AvatarFallback>
              </Avatar>
              <Avatar className="size-10">
                <AvatarFallback>DP</AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground">
                the first has a broken image URL
              </span>
            </div>
            <Progress value={62}>
              <div className="flex items-baseline justify-between">
                <ProgressLabel className="text-xs">Backfill</ProgressLabel>
                <ProgressValue />
              </div>
              <ProgressTrack />
            </Progress>
            <Progress value={null}>
              <ProgressLabel className="text-xs">Compacting</ProgressLabel>
              <ProgressTrack />
            </Progress>
          </div>
        </Panel>

        <Panel title="Textarea" note="Invalid state borrows --destructive through aria-invalid.">
          <div className="space-y-3">
            <Textarea placeholder="Describe what this pipeline does…" rows={3} />
            <Input aria-invalid defaultValue="not-a-valid-name" />
          </div>
        </Panel>
      </Grid>
    </div>
  )
}

/* ─────────────────────────────── 4. forms ────────────────────────────────── */

const TIERS = [
  { value: "free", label: "Free", hint: "1 pond, 7-day retention" },
  { value: "team", label: "Team", hint: "unlimited ponds, 90 days" },
  { value: "enterprise", label: "Enterprise", hint: "self-hosted, audit log" },
] as const

const REGIONS = [
  "eu-west-1", "eu-central-1", "us-east-1", "us-east-2", "us-west-2",
  "ap-northeast-1", "ap-northeast-2", "ap-southeast-1", "sa-east-1",
]

function FormsSection() {
  const { toast } = useToast()
  const [tier, setTier] = React.useState<unknown>("team")
  const [retention, setRetention] = React.useState<number | readonly number[]>(90)

  return (
    <Grid>
      <Panel
        title="Field"
        note="The four-part arrangement every screen was otherwise rebuilding by hand. Submit it empty — the error is announced, not just coloured."
      >
        <Form
          onSubmit={(event) => {
            event.preventDefault()
            toast("Dataset created", "success")
          }}
        >
          <Field
            name="dataset"
            validate={(value) => {
              const v = String(value ?? "")
              if (!v) return "A name is required."
              if (!/^[a-z][a-z0-9_]*$/.test(v))
                return "Lowercase letters, digits and underscores only."
              return null
            }}
            validationMode="onBlur"
          >
            <FieldLabel>Dataset name</FieldLabel>
            <FieldControl render={<Input placeholder="events_raw" />} />
            <FieldDescription>Cannot be changed after creation.</FieldDescription>
            <FieldError />
          </Field>

          <Field name="notes">
            <FieldLabel>Notes</FieldLabel>
            <FieldControl render={<Textarea rows={2} placeholder="Optional." />} />
          </Field>

          <div>
            <Button type="submit" size="sm">Create dataset</Button>
          </div>
        </Form>
      </Panel>

      <Panel title="Combobox" note="A Select you can type into — for lists long enough that scanning them is work. Always render an empty state: a popup that silently blanks reads as broken, not as no matches.">
        <Combobox items={REGIONS}>
          <ComboboxInput placeholder="Search regions…" aria-label="Region" />
          <ComboboxContent>
            <ComboboxEmpty>No region matches that.</ComboboxEmpty>
            <ComboboxList>
              {(region: string) => (
                <ComboboxItem key={region} value={region}>
                  {region}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Panel>

      <Panel title="Slider and NumberField" note="The slider's hit area is padded well past the 6px rail. The number field parses with Intl.NumberFormat, so a locale that groups with a dot does not become NaN.">
        <div className="space-y-4">
          <Slider value={retention} onValueChange={setRetention} min={1} max={365}>
            <div className="flex items-baseline justify-between">
              <SliderLabel>Retention</SliderLabel>
              <SliderValue />
            </div>
            <SliderTrack />
          </Slider>
          <div className="space-y-1.5">
            <span className="text-sm font-medium">Parallel workers</span>
            <NumberField defaultValue={4} min={1} max={64}>
              <NumberFieldGroup />
            </NumberField>
          </div>
        </div>
      </Panel>

      <Panel title="Password and one-time code" note="Reveal is a toggle button with a changing label and aria-pressed, not an icon whose meaning only sighted users infer. Paste is never blocked — blocking it breaks password managers.">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="pw">Password</Label>
            <PasswordInput id="pw" autoComplete="new-password" placeholder="At least 12 characters" />
          </div>
          {/* A Field, not a styled span: the first box takes the field's own label,
              so a label that is not a label leaves it unnamed. */}
          <Field name="code">
            <FieldLabel>Verification code</FieldLabel>
            <FieldControl render={<OtpField length={6} />} />
            <FieldDescription>
              One value underneath, so a pasted code fills every box.
            </FieldDescription>
          </Field>
        </div>
      </Panel>

      <Panel title="CheckboxGroup" note="Holds the value for a set, and drives the parent's indeterminate state from its children.">
        <CheckboxGroup defaultValue={["compaction"]}>
          {[
            { name: "compaction", label: "Nightly compaction" },
            { name: "retention", label: "Retention sweep" },
            { name: "replication", label: "Cross-region replication" },
          ].map((o) => (
            <label key={o.name} className="flex cursor-pointer items-center gap-2 text-sm">
              <Checkbox name={o.name} />
              {o.label}
            </label>
          ))}
        </CheckboxGroup>
      </Panel>

      <Panel
        title="Fieldset and RadioGroup"
        note="The legend is pointed at the group, so it is announced when focus enters rather than being a heading only sighted users get."
      >
        <Fieldset>
          <FieldsetLegend>Plan</FieldsetLegend>
          <RadioGroup value={tier} onValueChange={setTier}>
            {TIERS.map((t) => (
              <label
                key={t.value}
                className="flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 transition-colors hover:bg-muted/50 has-data-checked:border-primary has-data-checked:bg-primary/5"
              >
                <RadioGroupItem value={t.value} className="mt-0.5" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{t.label}</span>
                  <span className="block text-xs text-muted-foreground">{t.hint}</span>
                </span>
              </label>
            ))}
          </RadioGroup>
        </Fieldset>
      </Panel>
    </Grid>
  )
}

/* ─────────────────────────────── 4. data ─────────────────────────────────── */

const ROWS = [
  { name: "events_raw", rows: "1,408,222", status: "good", label: "Healthy" },
  { name: "sessions_hourly", rows: "94,318", status: "warn", label: "Degraded" },
  { name: "billing_export", rows: "12,004", status: "bad", label: "Failed" },
] as const

function DataSection() {
  return (
    <div className="space-y-4">
      <Panel title="Table" note="Figures use .dp-num, and status uses the text step of the status triad.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Dataset</TableHead>
              <TableHead className="text-right">Rows</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-8" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map((r) => (
              <TableRow key={r.name}>
                <TableCell className="font-mono text-xs">{r.name}</TableCell>
                <TableCell className="dp-num text-right">{r.rows}</TableCell>
                <TableCell>
                  <span className="flex items-center gap-1.5">
                    <span
                      className="size-2 rounded-full"
                      style={{ background: `var(--dp-${r.status})` }}
                    />
                    <span style={{ color: `var(--dp-${r.status}-text)` }}>{r.label}</span>
                  </span>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={<Button variant="ghost" size="icon-xs" aria-label="Actions" />}
                    >
                      <MoreHorizontal />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>{r.name}</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          <Pencil /> Rename
                          <DropdownMenuShortcut>⌘R</DropdownMenuShortcut>
                        </DropdownMenuItem>
                        <DropdownMenuItem variant="destructive">
                          <Trash2 /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>

      <Grid>
        <Panel title="Tabs" note="Two list variants: the filled default, and the line variant.">
          <div className="space-y-4">
            <Tabs defaultValue="schema">
              <TabsList>
                <TabsTrigger value="schema">Schema</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
              </TabsList>
              <TabsContent value="schema" className="pt-3 text-muted-foreground">
                12 columns, partitioned by <code className="font-mono">day</code>.
              </TabsContent>
              <TabsContent value="preview" className="pt-3 text-muted-foreground">
                First 100 rows.
              </TabsContent>
              <TabsContent value="history" className="pt-3 text-muted-foreground">
                42 runs in the last week.
              </TabsContent>
            </Tabs>
            <Tabs defaultValue="a">
              <TabsList variant="line">
                <TabsTrigger value="a">Line</TabsTrigger>
                <TabsTrigger value="b">Variant</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </Panel>

        <Panel title="Meter and Pagination" note="A meter is a reading that sits there; Progress is a task heading for done. They carry different ARIA roles. Pagination is a labelled nav where aria-current=page — not the highlight — says where you are.">
          <div className="space-y-4">
            <Meter value={71} max={100}>
              <div className="flex items-baseline justify-between">
                <MeterLabel className="text-xs">Storage quota</MeterLabel>
                <MeterValue />
              </div>
              <MeterTrack />
            </Meter>
            <Pagination>
              <PaginationContent>
                <PaginationItem><PaginationPrevious href="#" /></PaginationItem>
                <PaginationItem><PaginationLink href="#">1</PaginationLink></PaginationItem>
                <PaginationItem><PaginationLink href="#" isActive>2</PaginationLink></PaginationItem>
                <PaginationItem><PaginationLink href="#">3</PaginationLink></PaginationItem>
                <PaginationItem><PaginationEllipsis /></PaginationItem>
                <PaginationItem><PaginationLink href="#">9</PaginationLink></PaginationItem>
                <PaginationItem><PaginationNext href="#" /></PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </Panel>

        <Panel title="Accordion and ScrollArea" note="The scrollbar stays visible: on macOS the platform one hides until you scroll, so a pane that can scroll looks exactly like one that cannot.">
          <div className="space-y-4">
            <Accordion>
              <AccordionItem value="a">
                <AccordionTrigger>Why is this table degraded?</AccordionTrigger>
                <AccordionContent>
                  The upstream sync missed its window twice in a row.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="b">
                <AccordionTrigger>What runs at 02:00?</AccordionTrigger>
                <AccordionContent>Compaction, then the retention sweep.</AccordionContent>
              </AccordionItem>
            </Accordion>
            <ScrollArea className="h-28 rounded-lg border p-2">
              <ul className="space-y-1 text-xs text-muted-foreground">
                {Array.from({ length: 14 }, (_, i) => (
                  <li key={i} className="dp-num font-mono">
                    run_{String(2048 - i).padStart(4, "0")} · ok · 1.{i}s
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </div>
        </Panel>

        <Panel title="Collapsible, Separator, Skeleton">
          <div className="space-y-4">
            <Collapsible>
              <CollapsibleTrigger
                render={<Button variant="outline" size="sm" className="w-full justify-between" />}
              >
                Connection details <ArrowUpRight className="size-3.5" />
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-2 text-xs text-muted-foreground">
                <code className="font-mono">postgres://warehouse.internal:5432/events</code>
              </CollapsibleContent>
            </Collapsible>
            <Separator />
            <div className="space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          </div>
        </Panel>
      </Grid>
    </div>
  )
}

/* ───────────────────────────── 5. overlays ───────────────────────────────── */

function OverlaysSection() {
  const { toast } = useToast()
  const confirm = useConfirm()
  const [alertOpen, setAlertOpen] = React.useState(false)

  return (
    <Grid>
      <Panel title="Dialog and Sheet" note="Both sit on .dp-elevated, the heavier of the two shadows.">
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger render={<Button variant="outline" size="sm" />}>
              Open dialog
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create dataset</DialogTitle>
                <DialogDescription>
                  Names are lowercase, and cannot be changed later.
                </DialogDescription>
              </DialogHeader>
              <Input placeholder="events_raw" />
              <DialogFooter>
                <DialogClose render={<Button variant="outline" size="sm" />}>
                  Cancel
                </DialogClose>
                <Button size="sm">Create</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Sheet>
            <SheetTrigger render={<Button variant="outline" size="sm" />}>
              Open sheet
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Run history</SheetTitle>
                <SheetDescription>
                  The sheet is also what the sidebar collapses into on mobile.
                </SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </div>
      </Panel>

      <Panel title="Alert dialog and confirm" note="useConfirm() is the promise-based replacement for window.confirm().">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setAlertOpen(true)}>
            Alert dialog
          </Button>
          <AlertDialog open={alertOpen} onOpenChange={setAlertOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Drop billing_export?</AlertDialogTitle>
                <AlertDialogDescription>
                  12,004 rows will be deleted. This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setAlertOpen(false)}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction onClick={() => setAlertOpen(false)}>
                  Drop it
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              const ok = await confirm({
                title: "Drop billing_export?",
                message: "12,004 rows will be deleted.",
                destructive: true,
                confirmText: "Drop it",
              })
              toast(ok ? "Dataset dropped" : "Cancelled", ok ? "success" : "info")
            }}
          >
            useConfirm()
          </Button>
        </div>
      </Panel>

      <Panel title="Toast" note="Each toast is announced — errors as role=alert, the rest as role=status.">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => toast("Snapshot saved", "success")}>
            success
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast("Connection refused", "error")}>
            error
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast("Compaction queued", "info")}>
            info
          </Button>
        </div>
      </Panel>

      <Panel title="Popover" note="Titled and described, so it announces as a region with content rather than an unlabelled floating box.">
        <Popover>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>
            Retention policy
          </PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Retention</PopoverTitle>
            <PopoverDescription className="mt-1">
              Rows older than 90 days are moved to cold storage on the nightly run.
            </PopoverDescription>
          </PopoverContent>
        </Popover>
      </Panel>

      <Panel title="Context menu and Preview card" note="A right-click menu is a shortcut, never the only route — a touch or keyboard user may never open one. A preview card opens on focus as well as hover, and holds real content, unlike a tooltip.">
        <div className="space-y-3">
          <ContextMenu>
            <ContextMenuTrigger className="grid h-16 place-items-center rounded-lg border border-dashed text-xs text-muted-foreground">
              Right-click here
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuGroup>
                <ContextMenuLabel>events_raw</ContextMenuLabel>
                <ContextMenuSeparator />
                <ContextMenuItem><Copy /> Duplicate</ContextMenuItem>
                <ContextMenuItem><Pencil /> Rename</ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem variant="destructive"><Trash2 /> Delete</ContextMenuItem>
              </ContextMenuGroup>
            </ContextMenuContent>
          </ContextMenu>
          <PreviewCard>
            <PreviewCardTrigger
              render={<button type="button" className="font-mono text-sm text-primary underline underline-offset-4" />}
            >
              sessions_hourly
            </PreviewCardTrigger>
            <PreviewCardContent>
              <p className="font-mono text-xs font-medium">sessions_hourly</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Rolled up from events_raw every hour. 8 columns, partitioned by day.
              </p>
              <p className="dp-num mt-2 text-xs text-muted-foreground">94,318 rows</p>
            </PreviewCardContent>
          </PreviewCard>
        </div>
      </Panel>

      <Panel title="Navigation menu and Menubar" note="For an app shell the sidebar is almost always the better answer — a navigation menu hides its destinations behind an interaction. This is the marketing-site shape.">
        <div className="space-y-3">
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Product</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <NavigationMenuLink href="#overlays">Ponds</NavigationMenuLink>
                  <NavigationMenuLink href="#overlays">Pipelines</NavigationMenuLink>
                  <NavigationMenuLink href="#overlays">Warehouses</NavigationMenuLink>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <NavigationMenuLink href="#tokens">Tokens</NavigationMenuLink>
                  <NavigationMenuLink href="#forms">Forms</NavigationMenuLink>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
            <NavigationMenuViewport />
          </NavigationMenu>
          <Menubar>
            {["File", "Edit", "View"].map((label) => (
              <DropdownMenu key={label}>
                <DropdownMenuTrigger
                  render={<Button variant="ghost" size="sm" className="font-normal" />}
                >
                  {label}
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem>New dataset</DropdownMenuItem>
                  <DropdownMenuItem>Import…</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ))}
          </Menubar>
        </div>
      </Panel>

      <Panel title="Dropdown menu">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
            Actions <MoreHorizontal />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuGroup>
              <DropdownMenuLabel>events_raw</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Copy /> Duplicate
                <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Pencil /> Rename
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <Trash2 /> Delete
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </Panel>
    </Grid>
  )
}

/* ───────────────────────────── 6. feedback ───────────────────────────────── */

const SAMPLE = `## What changed

The **billing_export** job failed on its third retry. Two things to check:

1. the upstream \`sessions_hourly\` table is *degraded*
2. the warehouse credential expired on Tuesday

\`\`\`sql
select count(*) from billing_export where day = current_date;
\`\`\`

Links are shown as text, never as anchors [1].`

function FeedbackSection() {
  return (
    <div className="space-y-4">
      <Grid>
        <Panel title="Alert">
          <div className="space-y-3">
            <Alert>
              <CircleAlert />
              <AlertTitle>Compaction is behind</AlertTitle>
              <AlertDescription>
                The last run finished 40 minutes late.
              </AlertDescription>
              <AlertAction>
                <Button size="xs" variant="outline">Retry</Button>
              </AlertAction>
            </Alert>
            <Alert>
              <TriangleAlert />
              <AlertTitle>No warehouse credential</AlertTitle>
            </Alert>
          </div>
        </Panel>

        <Panel title="ErrorBox and EmptyState" note="The two surfaces that otherwise get reinvented on every page.">
          <div className="space-y-4">
            <ErrorBox
              msg="connect ECONNREFUSED 10.0.4.19:5432"
              hint={<>The warehouse is unreachable — check the network policy.</>}
              action={<Button size="xs" variant="outline">Retry</Button>}
            />
            <Separator />
            <EmptyState
              icon={Inbox}
              title="No datasets yet"
              hint="Connect a source and the first sync will fill this in."
              action={<Button size="sm" className="mt-1">Connect a source</Button>}
            />
          </div>
        </Panel>
      </Grid>

      <Grid>
        <Panel title="Markdown" note="A deliberately small subset — the parts a model actually emits. HTML is never interpreted, and URLs are never turned into anchors.">
          <Markdown text={SAMPLE} citations />
        </Panel>

        <Panel title="Card" note="Card is the only primitive that applies .dp-surface for you.">
          <Card>
            <CardHeader className="p-4">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Database className="size-4" /> events_raw
              </CardTitle>
              <CardDescription className="text-xs">
                Partitioned by day · 12 columns
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-sm text-muted-foreground">
              <span className="dp-num">1,408,222</span> rows, last synced 4 minutes ago.
            </CardContent>
            <CardFooter className="gap-2 p-4 pt-0">
              <Button size="sm">Open</Button>
              <Button size="sm" variant="outline">Schema</Button>
            </CardFooter>
          </Card>
        </Panel>
      </Grid>
    </div>
  )
}

/* ──────────────────────────── 7. assistant ──────────────────────────────── */

const ANSWER = `**billing_export** failed on its third retry last night. Two causes are
consistent with the logs:

1. the upstream \`sessions_hourly\` table has been *degraded* since 02:14 [1]
2. the warehouse credential expired on Tuesday [2]

The retention sweep ran anyway, so no rows were lost.

\`\`\`sql
select * from run_log where job = 'billing_export' order by started_at desc limit 3;
\`\`\``

const SOURCES = [
  { index: 1, title: "sessions_hourly — run history", location: "warehouse/run_log.parquet" },
  { index: 2, title: "Credential rotation policy", location: "docs/ops/credentials.md" },
]

type Turn = { id: number; from: "user" | "assistant"; text: string }

const OPENING: Turn[] = [
  { id: 0, from: "user", text: "Why did billing_export fail?" },
]

function AssistantSection() {
  const { toast } = useToast()
  const [turns, setTurns] = React.useState<Turn[]>(OPENING)
  const [draft, setDraft] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [streamed, setStreamed] = React.useState("")
  const timer = React.useRef<ReturnType<typeof setInterval> | null>(null)

  const stop = React.useCallback(() => {
    if (timer.current) clearInterval(timer.current)
    timer.current = null
    setBusy(false)
    setStreamed((text) => {
      if (text) setTurns((t) => [...t, { id: Date.now(), from: "assistant", text }])
      return ""
    })
  }, [])

  React.useEffect(() => () => { if (timer.current) clearInterval(timer.current) }, [])

  const send = () => {
    const text = draft.trim() || "Why did billing_export fail?"
    setDraft("")
    setTurns((t) => [...t, { id: Date.now(), from: "user", text }])
    setBusy(true)
    setStreamed("")
    let i = 0
    timer.current = setInterval(() => {
      i += 6
      if (i >= ANSWER.length) {
        if (timer.current) clearInterval(timer.current)
        timer.current = null
        setStreamed("")
        setTurns((t) => [...t, { id: Date.now() + 1, from: "assistant", text: ANSWER }])
        setBusy(false)
        return
      }
      setStreamed(ANSWER.slice(0, i))
    }, 16)
  }

  return (
    <div className="space-y-4">
      <Panel
        title="A panel, assembled from the parts"
        note="The shell is Sidebar side=&quot;right&quot; or Sheet — this is what goes inside it. Send a message: the log follows the stream, and stops following the moment you scroll up."
        className="overflow-hidden"
      >
        <div className="flex h-96 flex-col gap-2">
          <Conversation label="Assistant conversation" className="rounded-lg border">
            {turns.map((t) => (
              <ConversationMessage key={t.id} from={t.from}>
                {t.from === "assistant" ? (
                  <Markdown
                    text={t.text}
                    citations
                    citationHref={(n) => `#citation-${n}`}
                  />
                ) : (
                  t.text
                )}
                {t.from === "assistant" && (
                  <ConversationActions className="mt-1.5 -mb-0.5">
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      aria-label="Copy answer"
                      onClick={() => toast("Answer copied", "success")}
                    >
                      <Copy />
                    </Button>
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      aria-label="Regenerate answer"
                      onClick={send}
                    >
                      <RefreshCw />
                    </Button>
                  </ConversationActions>
                )}
              </ConversationMessage>
            ))}
            {busy &&
              (streamed ? (
                <ConversationMessage from="assistant">
                  <Markdown text={streamed} citations citationHref={(n) => `#citation-${n}`} />
                </ConversationMessage>
              ) : (
                <ConversationPending />
              ))}
          </Conversation>

          <Composer busy={busy} onSend={send}>
            <ComposerInput
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about a dataset…  (Enter sends, Shift+Enter for a new line)"
              aria-label="Message"
            />
            <ComposerSubmit onStop={stop} />
          </Composer>
        </div>
      </Panel>

      <Panel
        title="Citations"
        note="The other half of the [n] markers. Click one in the answer above — it is a same-page anchor, so it works with JavaScript off and :target does the highlight. Sources are shown, never linked out."
      >
        <Citations>
          {SOURCES.map((c) => (
            <Citation key={c.index} {...c} />
          ))}
        </Citations>
      </Panel>
    </div>
  )
}

/* ────────────────────────────── the stage ─────────────────────────────── */

const GROUNDS = [
  { name: "a card", className: "border" },
  { name: "the stage", className: "dp-stage" },
] as const

const PERIODS = { day: "Last day", week: "Last week", month: "Last month" }

const DESTINATIONS = [
  { label: "Runs", icon: <RefreshCw />, current: true },
  { label: "Datasets", icon: <Database /> },
  { label: "Inbox", icon: <Inbox />, badge: 2 },
]

const RUNS = [
  { id: "billing", title: "billing_export", state: "Failed on the third retry", note: "Ask for a new credential" },
  { id: "sessions", title: "sessions_hourly", state: "Finished in 4 minutes", note: "" },
  { id: "regions", title: "dim_regions", state: "Waiting for sessions_hourly", note: "" },
]

/** A small window of its own, for parts that measure the one they are in: the rail and
 *  the tab bar swap at a viewport width, the bar pins itself to the bottom edge, and
 *  `AppWorkspace` is a `main`, which this page already has. In a panel all of that would
 *  happen to the gallery. In an iframe it happens to the iframe.
 *
 *  The children stay in this page's React tree. Only their elements are in the other
 *  document, which is why it needs a copy of the stylesheet and of the theme. */
function Screen({ title, className = "", children }: {
  title: string
  className?: string
  children: React.ReactNode
}) {
  const frame = React.useRef<HTMLIFrameElement>(null)
  const [body, setBody] = React.useState<HTMLElement | null>(null)

  React.useEffect(() => {
    const from = document.documentElement
    const to = frame.current?.contentDocument?.documentElement
    if (!body || !to) return
    const follow = () => {
      to.lang = from.lang
      to.className = from.className
      if (from.dataset.dpAccent) to.dataset.dpAccent = from.dataset.dpAccent
      else delete to.dataset.dpAccent
    }
    follow()
    const observer = new MutationObserver(follow)
    observer.observe(from, { attributeFilter: ["class", "data-dp-accent", "lang"] })
    return () => observer.disconnect()
  }, [body])

  return (
    <iframe
      ref={frame}
      title={title}
      srcDoc="<!doctype html>"
      className={`rounded-lg border ${className}`}
      onLoad={(event) => {
        const inside = event.currentTarget.contentDocument
        if (!inside) return
        document.head
          .querySelectorAll("style, link[rel=stylesheet]")
          .forEach((sheet) => inside.head.append(sheet.cloneNode(true)))
        setBody(inside.body)
      }}
    >
      {body && createPortal(children, body)}
    </iframe>
  )
}

/** The same children twice, in a window wide enough for the rail and in a narrow one.
 *  Where the first has no room to be wide, the second would only repeat it. */
function Screens({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="@container flex flex-col gap-4">
      <Screen title={title} className="h-80 w-full">{children}</Screen>
      <Screen title={`${title}, on a narrow screen`} className="hidden h-96 w-80 @3xl:block">
        {children}
      </Screen>
    </div>
  )
}

function StageSection() {
  const [run, setRun] = React.useState<string | null>("billing")
  const chosen = RUNS.find((r) => r.id === run)

  return (
    <div className="space-y-4">
      <Panel
        title="The same parts on two grounds"
        note="Inside .dp-stage the tokens these parts read take values that work on navy, so nothing here was told where it stands. The chart ramp and --dp-aqua stay as they are. The stage looks the same under both accents. The select opens in the page's own colours: popups render into the body, outside the stage."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          {GROUNDS.map((ground) => (
            <div key={ground.name} className={`min-w-0 space-y-4 rounded-lg p-4 ${ground.className}`}>
              <p className="text-xs text-muted-foreground">On {ground.name}</p>
              <div className="flex flex-wrap gap-2">
                {BUTTON_VARIANTS.map((v) => (
                  <Button key={v} variant={v}>{v}</Button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {BADGE_VARIANTS.map((v) => (
                  <Badge key={v} variant={v}>{v}</Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input aria-label={`Search on ${ground.name}`} placeholder="Search runs" />
                <Select items={PERIODS} defaultValue="week">
                  <SelectTrigger aria-label={`Period on ${ground.name}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PERIODS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Input aria-label={`Name on ${ground.name}`} aria-invalid defaultValue="not-a-valid-name" />
              <div className="flex flex-wrap gap-4">
                {(["default", "line"] as const).map((variant) => (
                  <Tabs key={variant} defaultValue="runs">
                    <TabsList variant={variant} aria-label={`Views on ${ground.name}, ${variant}`}>
                      <TabsTrigger value="runs">Runs</TabsTrigger>
                      <TabsTrigger value="schema">Schema</TabsTrigger>
                    </TabsList>
                  </Tabs>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Grid>
        <Panel
          title="SegmentBar"
          note="Up to 30 items, one block is one item. Past that, each state is one block as wide as its share. The legend is always drawn, so the colours are never the only carrier."
        >
          <div className="space-y-5">
            <SegmentBar
              segments={[
                { tone: "done", label: "Done", count: 4 },
                { tone: "good", label: "On track", count: 6 },
                { tone: "warn", label: "At risk", count: 2 },
                { tone: "bad", label: "Late", count: 1 },
                { tone: "idle", label: "Not started", count: 3 },
              ]}
            />
            <SegmentBar
              segments={[
                { tone: "good", label: "Healthy", count: 412 },
                { tone: "active", label: "Running", count: 37 },
                { tone: "bad", label: "Failed", count: 2 },
              ]}
            />
            <SegmentBar segments={[]} />
          </div>
        </Panel>

        <Panel
          title="Stat"
          note="One number with its name, inside a dl you write, so several read as one list. The tones are the text steps, because a number is a word here and not a shape."
        >
          <dl className="grid grid-cols-2 gap-4">
            <Stat>
              <StatLabel>Rows loaded</StatLabel>
              <StatValue>1,408,222</StatValue>
              <StatHint>since midnight</StatHint>
            </Stat>
            <Stat>
              <StatLabel>Checks passed</StatLabel>
              <StatValue tone="good">98%</StatValue>
              <StatHint>of 214</StatHint>
            </Stat>
            <Stat>
              <StatLabel>Running late</StatLabel>
              <StatValue tone="warn">3</StatValue>
            </Stat>
            <Stat>
              <StatLabel>Failed</StatLabel>
              <StatValue tone="bad">2</StatValue>
            </Stat>
          </dl>
        </Panel>
      </Grid>

      <Panel
        title="Stage"
        note="The head of a page: a title with its actions, and under them one figure beside a sentence or a SegmentBar. Here it is a summary box inside a page, so it renders a div, has a radius, and its title is not an h1."
      >
        <Stage render={<div />} className="rounded-2xl">
          <StageTitle render={<h3 />}>Nightly load</StageTitle>
          <StageActions>
            <Button variant="outline">Schedule</Button>
            <Button>Run now</Button>
          </StageActions>
          <StageFigure label="Loaded" value={62} unit="%" />
          <StageSummary>
            <p className="text-base">Two datasets failed. Start with billing_export.</p>
            <SegmentBar
              segments={[
                { tone: "done", label: "Loaded", count: 8 },
                { tone: "bad", label: "Failed", count: 2 },
                { tone: "idle", label: "Waiting", count: 3 },
              ]}
            />
          </StageSummary>
        </Stage>
      </Panel>

      <Panel
        title="AppFrame"
        note="Navy around a work area, for up to eight or so sections. The menu is a rail from 768px and a bar at the bottom below that, so this is drawn in small windows of its own. <Screens> in the code is only that window, and not part of the template. Real items are links: give them an href, or your router's link through render."
      >
        <Screens title="AppFrame example">
          <AppFrame>
            <AppRail label="Main">
              {DESTINATIONS.map(({ label, ...item }) => (
                <AppRailItem key={label} render={<button type="button" />} {...item}>
                  {label}
                </AppRailItem>
              ))}
            </AppRail>
            <AppFrameMain>
              <Stage>
                <StageTitle>Runs</StageTitle>
              </Stage>
              <AppWorkspace>
                <p className="text-sm">The work area is the page's main, and the page scrolls, not this.</p>
              </AppWorkspace>
            </AppFrameMain>
            <AppTabBar label="Main, bottom bar">
              {DESTINATIONS.map(({ label, ...item }) => (
                <AppTabBarItem key={label} render={<button type="button" />} {...item}>
                  {label}
                </AppTabBarItem>
              ))}
            </AppTabBar>
          </AppFrame>
        </Screens>
      </Panel>

      <Panel
        title="ListDetail"
        note="The app holds the selection, so it can refuse a change. Below 768px the detail takes the list's place, and going back unmounts it: a note typed here is lost, because this example keeps no draft."
      >
        <ListDetail selected={run} onSelectedChange={setRun}>
          <ListDetailList label="Runs">
            {RUNS.map((r) => (
              <ListDetailItem key={r.id} value={r.id}>
                {r.title}
              </ListDetailItem>
            ))}
          </ListDetailList>
          <ListDetailPane label={chosen?.title ?? "Run"} empty="Choose a run to read about it.">
            {chosen && (
              <div key={chosen.id} className="space-y-3">
                <h3 className="font-semibold">{chosen.title}</h3>
                <p className="text-sm text-muted-foreground">{chosen.state}</p>
                <Textarea aria-label="Note" placeholder="Add a note" defaultValue={chosen.note} />
              </div>
            )}
          </ListDetailPane>
        </ListDetail>
      </Panel>
    </div>
  )
}

/* ───────────────────────────────── index ────────────────────────────────── */

export const SECTIONS = [
  {
    id: "tokens",
    title: "Tokens",
    icon: "Palette",
    note: "Every colour in the system, read live from the stylesheet.",
    render: TokensSection,
  },
  {
    id: "foundations",
    title: "Foundations",
    icon: "Layers",
    note: "Radius, elevation, the gradient, the stacking ladder, and the numeral and font tokens.",
    render: FoundationsSection,
  },
  {
    id: "controls",
    title: "Controls",
    icon: "Blocks",
    note: "Everything a person clicks or types into.",
    render: ControlsSection,
  },
  {
    id: "forms",
    title: "Forms",
    icon: "ClipboardList",
    note: "Label, control, hint and error, wired together instead of assembled by hand.",
    render: FormsSection,
  },
  {
    id: "data",
    title: "Data display",
    icon: "Table2",
    note: "Tables, tabs, and the loading states that go with them.",
    render: DataSection,
  },
  {
    id: "overlays",
    title: "Overlays",
    icon: "Radio",
    note: "Anything that floats above the page, plus the two provider-backed helpers.",
    render: OverlaysSection,
  },
  {
    id: "assistant",
    title: "Assistant",
    icon: "MessageSquare",
    note: "The conversation container, the prompt box, and the sources a [n] marker points at.",
    render: AssistantSection,
  },
  {
    id: "feedback",
    title: "Feedback",
    icon: "Type",
    note: "Alerts, errors, empty states, and rendered model output.",
    render: FeedbackSection,
  },
  {
    id: "stage",
    title: "Stage",
    icon: "PanelTop",
    note: "The navy ground, the parts that go on it, and the two layouts that go with them.",
    render: StageSection,
  },
] as const
