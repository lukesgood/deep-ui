# Deep

[![The overview template: its heading, one large number and the menu on a navy stage, the work on a light surface beside it](docs/gallery-stage.jpg)](https://lukesgood.github.io/deep-ui/)

**Layered depth, one aqua current by default.** Neutrals are slate hue-biased toward the aqua accent
rather than left at a default grey, elevation is carried by a two-stop shadow plus a faint
top hairline, and a single gradient does all the emphasis work. An app can swap the aqua for
indigo with one attribute, and put its navigation and headings on a navy [stage](#the-stage).

Theme tokens plus 54 UI primitives, packaged as a **copy-in source template** you can drop
into any React app. MIT licensed — copy it, edit it, ship it.

Currently **v0.2.0**. Since you copy the source rather than install it, a version is not
something you can bump — it is a point you can name. Take a copy at a tag, and
[CHANGELOG.md](./CHANGELOG.md) tells you what to change in your own files to catch up.

There is no build step and nothing to `npm install` from a registry. You copy `src/` into
your project, install the peer dependencies, and own the code from then on. That is the
same model shadcn/ui uses, and it is deliberate: these components are meant to be edited.

Originally extracted from [DataPond](https://github.com/lukesgood/datapond) and since
taken further — see [Differences from DataPond's copy](#differences-from-dataponds-copy).
The `dp` in `--dp-*` and `.dp-*` is this system's name, not that one's.

**[See the gallery →](https://lukesgood.github.io/deep-ui/)**

| | |
|---|---|
| ![The gallery, light theme](docs/gallery-light.jpg) | ![The gallery, dark theme](docs/gallery-dark.jpg) |
| ![Form controls](docs/gallery-forms.jpg) | ![An assistant panel](docs/gallery-assistant.jpg) |

The first two are the same page — the theme is one class on `<html>`. The picture at the top
is a whole screen from [`templates/`](#templates), on [the stage](#the-stage).

All of them wear the indigo accent. A copy starts in aqua, and `data-dp-accent="indigo"` on
`<html>` is what changes it. The stage has its own bright aqua in both.

---

## See it

The gallery renders every token and every primitive on one page:
**[lukesgood.github.io/deep-ui](https://lukesgood.github.io/deep-ui/)**.

It lives in `examples/demo` and imports the template through the `@/*` alias pointed at
`../../src`, so nothing is copied — what the page shows is the source in this repo, and it
cannot drift from it.

Every panel has a **Code** button, and that snippet cannot drift either. It is not written
anywhere: a Vite plugin reads the JSX children of each panel out of the gallery source at
build time, so the code under an example is the same characters that produced the thing
above it. Nobody maintains 40 snippets by hand, which is the only reason they stay true.

```bash
npm install     # workspace install, covers the template and the demo
npm run demo    # http://localhost:5173
```

---

## What's in here

```
src/
  styles/tokens.css       the whole theme: light/dark vars, @theme mapping, .dp-* utilities
  components/ui/*.tsx     54 primitives (shadcn "base-nova" style, built on @base-ui/react)
  lib/utils.ts            cn()
  lib/markdown.ts         the Markdown parser that components/ui/markdown.tsx renders
  lib/toast.tsx           ToastProvider + useToast()
  lib/confirm.tsx         ConfirmProvider + useConfirm()  (promise-based window.confirm)
  hooks/use-mobile.ts     useIsMobile()
  hooks/use-stick-to-bottom.ts   follows a streaming log, but only while invited
templates/                whole screens, also copy-in — see Templates below
examples/demo/            the gallery above — not part of what you copy
```

`src/` mirrors the directory layout the files expect to land in, so every internal import
(`@/components/ui/button`, `@/lib/utils`, `@/hooks/use-mobile`) resolves unchanged once
copied. Don't rearrange the folders unless you're prepared to rewrite those paths.

**No framework coupling.** Nothing here imports from Next.js. It runs the same under
Vite, React Router, Remix, or Next.

---

## Install

### 1. Dependencies

```bash
npm install @base-ui/react class-variance-authority clsx tailwind-merge \
            lucide-react tw-animate-css shadcn
npm install -D tailwindcss @tailwindcss/postcss
```

Tailwind runs as a PostCSS plugin, and installing it does not turn it on. Vite and Next both
read `postcss.config.mjs` from the root of the app, next to `package.json`:

```js
export default { plugins: { "@tailwindcss/postcss": {} } }
```

Skip this if your app runs Tailwind v4 already, as one from `create-next-app` does when you
ask it for Tailwind. In one that does not, nothing fails without the file: the app builds,
and shows unstyled text.

Requires **React 19** and **Tailwind CSS v4**. (`shadcn` is a runtime dependency here, not
just a CLI — `tokens.css` imports its stylesheet.)

### 2. Copy the source

From the root of a Vite app, with this repo cloned beside it:

```bash
mkdir -p src/components src/lib src/hooks
cp -r ../deep-ui/src/components/ui      src/components/
cp -r ../deep-ui/src/lib/*              src/lib/
cp -r ../deep-ui/src/hooks/*            src/hooks/
cp    ../deep-ui/src/styles/tokens.css  src/
```

The `mkdir` matters: without the folders the first `cp` empties `ui/` into `components/`,
and the next two fail.

In Next, `tokens.css` goes next to `globals.css` instead, in `src/app/`. If your app has no
`src/` folder, drop `src/` from every target.

Adjust to taste — the only hard requirement is that your `@/*` alias points at whatever
root now contains `components/`, `lib/`, and `hooks/`.

### 3. Wire the alias

`create-next-app` has done this for you. In a Vite app, add `paths` to the
`compilerOptions` in `tsconfig.app.json`:

```json
{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }
```

No `baseUrl`. It is deprecated as of TypeScript 6 and errors outright, and `paths` has
not needed it for years — it resolves relative to the `tsconfig.json` it is written in.

Vite needs the same alias, in `vite.config.ts`:

```ts
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
})
```

### 4. Import the tokens

In your entry stylesheet — `src/index.css` in Vite, `globals.css` in Next — **after**
Tailwind:

```css
@import "tailwindcss";
@import "./tokens.css";
```

In a new app, replace what the scaffold put there. Its rules are in no layer, so they win
over every Tailwind class.

### 5. Mount the providers

`Tooltip`, `Toast`, and `Confirm` each need a provider above them. In Vite that is around
`<App />` in `src/main.tsx`, in Next around `{children}` in the root layout:

```tsx
import { TooltipProvider } from "@/components/ui/tooltip"
import { ToastProvider } from "@/lib/toast"
import { ConfirmProvider } from "@/lib/confirm"

<ToastProvider>
  <ConfirmProvider>
    <TooltipProvider>{children}</TooltipProvider>
  </ConfirmProvider>
</ToastProvider>
```

### 6. Dark mode

Driven by a `.dark` class on an ancestor (`@custom-variant dark (&:is(.dark *))`). Toggle
`document.documentElement.classList.toggle("dark")` — the template ships no theme switcher.

With the default accent that ancestor may be any element. With the indigo one it has to be
`<html>`, because the attribute that picks the accent is there and one selector matches the
two together. See [Accents](#accents).

---

## Tokens

### Standard shadcn tokens

`--background` `--foreground` `--card` `--popover` `--primary` `--secondary` `--muted`
`--accent` `--destructive` `--border` `--input` `--ring` `--radius`, the `--sidebar-*`
family, and `--chart-1` … `--chart-5`. Use them through Tailwind utilities as usual:
`bg-background`, `text-muted-foreground`, `border-border`.

The accent is aqua by default — `#066c7d` light, `#22c3d6` dark — and
[Accents](#accents) has the other one. `--radius` is `0.7rem`, and the
`--radius-sm…4xl` scale is derived from it, so changing that one value rescales everything.

Type comes from Tailwind's scale plus one step: **`text-2xs`** (11px), because dense UI —
code blocks, citation markers, table furniture — kept reaching below Tailwind's 12px floor
and landing on arbitrary values instead.

The light accent is a deeper aqua than the chart ramp's `#0995ad`, and that is deliberate:
`--primary` carries white text on the filled button and is itself used as link text, so it
has to clear 4.5:1. A chart fill is non-text and only owes 3:1, so `--chart-1` stays a
touch brighter. See [Accessibility](#accessibility).

`--chart-1` … `--chart-5` are spaced apart in hue — at least 54 degrees in the light
theme, at least 50 in dark. Categorical series are told apart by hue, not lightness — an
earlier ramp had two teals three degrees apart, which is one series as far as a reader is
concerned.

Hue spacing is necessary and not sufficient. It says nothing about what a colour-blind
reader sees, and green beside orange — `--chart-4` beside `--chart-5` — is the textbook
deutan confusion. So the ramp is also checked for colour-blind separation:
`npm run check:palette` simulates protan, deutan and tritan vision and measures
neighbouring series in OKLab, holding every pair at ΔE 8 or better (6–8 warns) under
every simulation. See [Accessibility](#accessibility).

### Deep extras

These are **not** Tailwind theme colors — reach them with arbitrary-value syntax,
`text-[var(--dp-good-text)]` or `bg-[var(--dp-good)]/10`.

| Token | Purpose |
|---|---|
| `--dp-gradient` | the signature current — logo, active rails, key emphasis |
| `--dp-accent` | whichever accent is in force, as a raw value |
| `--dp-aqua` | the aqua, which stays aqua under every accent |
| `--dp-good` / `--dp-warn` / `--dp-bad` | the status triad, **solid step** — fills, borders, icons |
| `--dp-good-text` / `--dp-warn-text` / `--dp-bad-text` | the status triad, **text step** — words |
| `--dp-done` / `--dp-idle` | finished, and not started — shapes only, there is no text step |
| `--dp-managed` | provider-managed resources (vs. self-hosted) |
| `--dp-stage` / `--dp-stage-raised` | the navy ground of the stage, and a fill on it |
| `--dp-bottom-inset` | how much of the window's bottom edge an `AppTabBar` covers; zero without one |
| `--dp-shadow` / `--dp-shadow-lg` | two-stop elevation |
| `--dp-hairline` | the faint top highlight on a raised surface |

**Why the status colors come in two steps.** A dot, a border or an icon is non-text
content, so WCAG asks 3:1 of it and the vivid value is the right one. A sentence needs
4.5:1, and on a light ground no vivid amber or emerald gets there — so the `-text` step is
deliberately darker. Reach for the solid step when you are painting a shape and the `-text`
step when you are writing a word. In the dark theme the solid step already clears 4.5:1, so
the two are the same value and the distinction costs you nothing.

```tsx
<span className="size-2 rounded-full bg-[var(--dp-warn)]" />
<span className="text-[var(--dp-warn-text)]">Degraded</span>
```

### Accents

Aqua is the default. For indigo, put an attribute on `<html>`:

```html
<html data-dp-accent="indigo">
<html data-dp-accent="indigo" class="dark">
```

It changes the accent, `#4f46e5` light and `#929bff` dark, and the neutrals, which lean
toward it the way the default ones lean toward aqua. Status colours, the chart ramp and
`--dp-gradient` are the same under both. Without the attribute nothing changes.

The accent is only supported with the attribute and `.dark` both on `<html>`. A `.dark`
further down the page still works for an app that stays on aqua.

Write `--dp-accent` where you mean the accent. `--dp-aqua` names a colour and keeps it.

### The stage

`.dp-stage` is a navy ground for navigation and page headings. Inside it the tokens keep
their names and take values that work on navy, so a `Button`, a `Badge`, an `Input`, a
`Select` or `Tabs` stands on it without a prop. The stage is the same under both accents,
and a little darker in the dark theme.

```tsx
<div className="dp-stage p-6">
  <Button>Run now</Button>
</div>
```

You rarely write the class yourself: `Stage`, `AppRail`, `AppTabBar` and
`<Sidebar tone="stage">` carry it. Four rules come with it:

- **No light surface inside.** Nothing turns the tokens back, so a `Card` in there is navy
  too. Keep the work area beside the stage. `AppFrame` does that by painting itself with
  `bg-[var(--dp-stage)]` instead of taking the class.
- **No charts inside.** The ramp is not measured on navy.
- **Popups opened from it use the page's own colours.** Menus, selects and dialogs render
  into `<body>`, which is outside the stage. That is intended.
- **Give the surface next to it a border.** In the dark theme the two are nearly equally
  dark. `AppWorkspace` has one.

A `dark:` class follows the page and not the stage: in the light theme it does not apply
there, navy or not. If you write a component for both grounds, use tokens.

Each state has one colour family, on a card and on the stage alike. These are the tones of
`SegmentBar`:

| Tone | Token | Meaning | Family |
|---|---|---|---|
| `done` | `--dp-done` | finished | blue |
| `good` | `--dp-good` | on track | green |
| `active` | `--dp-accent` | in progress, neither good nor bad | the accent |
| `warn` | `--dp-warn` | needs attention | amber |
| `bad` | `--dp-bad` | late, or failed | red |
| `idle` | `--dp-idle` | not started | blue-grey |

Do not put `active` and `done` in the same bar: under aqua the two are close enough to be
mistaken for each other. And never let the colour say it alone. `SegmentBar` always draws a
legend with the name and the count.

### Utility classes

| Class | Effect |
|---|---|
| `.dp-gradient` | the gradient as a background |
| `.dp-gradient-text` | the gradient clipped to text |
| `.dp-surface` | elevation shadow + top hairline — already applied by `<Card>` |
| `.dp-elevated` | the heavier shadow, for modals and popovers |
| `.dp-stage` | the navy ground, and the tokens that go with it — see [above](#the-stage) |
| `.dp-num` | `font-variant-numeric: tabular-nums`, for figures in tables |

A `shake` keyframe is also defined, for invalid-input feedback:
`className={invalid ? "[animation:shake_0.5s_ease-in-out]" : ""}`.

### Layers

Stacking order is a scale like any other. Every overlay used to sit at `z-50`, which meant
the order they stacked in was whatever order they reached the DOM — the visible symptom
being a toast raised from inside a dialog going *behind* it, hiding the confirmation of
the thing you just did.

Tailwind v4 has no z-index theme namespace, so reach these with arbitrary-value syntax:
`z-[var(--dp-z-modal)]`.

| Token | | |
|---|---|---|
| `--dp-z-raised` | 10 | fixed page chrome — the app sidebar |
| `--dp-z-sticky` | 30 | sticky headers, the bottom tab bar, and the sidebar's drag rail |
| `--dp-z-backdrop` | 40 | the dim behind a modal |
| `--dp-z-modal` | 50 | dialog, alert dialog, sheet |
| `--dp-z-popover` | 60 | dropdown, select — must open above a modal |
| `--dp-z-tooltip` | 70 | sits above whatever it describes, anywhere |
| `--dp-z-toast` | 80 | confirms what you just did; nothing covers it |

The ladder is deliberately sparse. If you need a step between two of these, what you
probably want is a local stacking context, not a new rung.

### Motion

There is no motion token scale, on purpose — Tailwind's own is enough, and a parallel set
of names would be ceremony. The convention: `duration-100` for a state change,
`duration-150` by default, `duration-200` for something entering or leaving the page.

What the system does add is the part Tailwind leaves to you. A reader who has asked their
OS for less movement gets it, across all three sources of motion at once — Tailwind's
transition utilities, `tw-animate-css`'s enter/exit animations, and the `shake` keyframe:

```css
@media (prefers-reduced-motion: reduce) { /* in tokens.css */ }
```

### More contrast, and paper

Two more environments the reader can be in, both of which the tokens answer.

**`prefers-contrast: more`** is somebody telling their OS they want more separation. It
costs nothing to honour, so it is honoured — but only where it buys something. Three
tokens move and the rest stay: `--muted-foreground` goes to AAA (7:1), `--border` to the
3:1 that identifies a control, `--input` past it. Under aqua only their lightness changes.
Indigo takes the same three values, so there they lose their lean toward indigo as well. On
the stage only the borders move, since the rest is already past those targets. Raising
*everything* would flatten the difference between a heading and a hint, and that difference
is information too.

These are measured, not asserted — `check:contrast` merges the override onto each theme
the way the browser does and runs the full suite again, which doubles the pair count.

**Print.** A data app gets printed: somebody wants the table on paper, or a PDF of it for
somebody who will not log in. Left alone, the sidebar prints as a grey column down the
page, a table that scrolls sideways prints only the columns that happened to be in view,
and the light theme spends toner on a near-white background. So:

- the palette flips to black on white, in both themes and under both accents, and the stage
  prints as dark ink on white
- a dark page takes the light theme's fills, status colours and chart ramp. What a component
  sets with a `dark:` class stays, such as the grey inside a text field
- sidebar, app rail, tab bar, toasts and every overlay are `display: none` — a dialog on
  paper is a screenshot of a moment, not a document
- scrolling containers (`table-container`, the scroll-area viewport, the conversation log)
  print whole
- shadows drop, and rows, cards and headings do not break across a page

Both blocks live in `tokens.css`, so a copied tree gets them without doing anything. If
your app has its own chrome to leave off the page, add it to the print block's exclusion
list.

`npm run check:selectors` exists because of this section. A rule that names a `data-slot`
no component emits never matches and never errors; the only symptom is a bad printout,
months later, on somebody else's paper. The check catches it at the point of writing.

### Fonts

Set `--dp-font-sans`, `--dp-font-mono`, or `--dp-font-heading` to override; each falls back
to a system stack, so the template looks right before you wire up any webfont.

```tsx
// Next.js example
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
<html className={inter.variable} style={{ "--dp-font-sans": "var(--font-inter)" }}>
```

---

## Components

`accordion` · `alert` · `alert-dialog` · `app-frame` · `avatar` · `badge` · `breadcrumb` ·
`button` · `card` · `checkbox` · `checkbox-group` · `citations` · `collapsible` ·
`combobox` · `composer` · `context-menu` · `conversation` · `dialog` · `dropdown-menu` ·
`error-box` · `field` · `input` · `label` · `list-detail` · `markdown` · `menubar` ·
`meter` · `navigation-menu` · `number-field` · `otp-field` · `pagination` ·
`password-input` · `popover` · `preview-card` · `progress` · `radio-group` ·
`scroll-area` · `segment-bar` · `select` · `separator` · `sheet` · `sidebar` ·
`skeleton` · `slider` · `stage` · `stat` · `switch` · `table` · `tabs` · `textarea` ·
`toggle` · `toggle-group` · `toolbar` · `tooltip`

### App shells

There are two, and the number of destinations decides between them.

**Up to eight or so: `AppFrame`.** Navy around a work area, with an `AppRail` from Tailwind's
`md` (768px) up and an `AppTabBar` below it. Render both; CSS shows one. The tab bar holds
five.

```tsx
<AppFrame>
  <AppRail label="Main">
    <AppRailItem href="/" icon={<House />} current>Overview</AppRailItem>
  </AppRail>
  <AppFrameMain>
    <Stage><StageTitle>Overview</StageTitle></Stage>
    <AppWorkspace>…</AppWorkspace>
  </AppFrameMain>
  <AppTabBar label="Main, bottom bar">
    <AppTabBarItem href="/" icon={<House />} current>Overview</AppTabBarItem>
  </AppTabBar>
</AppFrame>
```

**Nine or more: the `Sidebar`.** `SidebarProvider` takes the place of `AppFrame`, and on a
phone the menu opens from a `SidebarTrigger` instead of a tab bar.

```tsx
<SidebarProvider className="bg-[var(--dp-stage)]">
  <Sidebar tone="stage">…</Sidebar>
  <AppFrameMain>
    <Stage><SidebarTrigger className="md:hidden" />…</Stage>
    <AppWorkspace>…</AppWorkspace>
  </AppFrameMain>
</SidebarProvider>
```

- **`SidebarInset` and `AppWorkspace` are never used together.** Both are the page's
  `<main>`, and a page has one.
- **`tone="stage"` is not supported with `variant="inset"`**, which paints the frame around
  the page in the sidebar's page colour.
- **While an `AppTabBar` is on a narrow screen, `--dp-bottom-inset` is its height.** The
  frame and the toasts add it to their own spacing. Anything else you pin to the bottom has
  to add it too.

### Page heads and numbers

- **`stage`** — the head of a page: `StageTitle` and `StageActions`, and under them an
  optional `StageFigure` beside a `StageSummary`. The figure's `label` is required and only
  read out, because "59%" on its own says nothing. For a summary box inside a page give
  `Stage` `render={<div />}` and a radius, and `StageTitle` `render={<h2 />}`.
- **`segment-bar`** — how many things are in each state. Up to `maxBlocks` items (30) one
  block is one item; past that each state is one block as wide as its share. Nothing in it
  can be pressed.
- **`stat`** — one number with its name, inside a `dl` that you write.

### A list beside its detail

`list-detail` shows both side by side, and on a narrow screen one in place of the other
with a way back. The app holds the selection: choosing an item only asks, through
`onSelectedChange`, so an app can refuse while a draft is unsaved.

```tsx
<ListDetail selected={selected} onSelectedChange={setSelected}>
  <ListDetailList label="Requests">
    <ListDetailItem value="12">Water under the sink</ListDetailItem>
  </ListDetailList>
  <ListDetailPane label="Request" empty="Choose one from the list.">
    {selected && <RequestForm key={selected} id={selected} />}
  </ListDetailPane>
</ListDetail>
```

Four things to know before you use it:

- **On a narrow screen, closing the detail unmounts it, and what was typed in it is lost.**
  Keeping a draft is the app's job: hold it above the pane, or refuse the change.
- **Put `key={selected}` on the contents.** They keep their place in the tree from one item
  to the next, so without a key a field shows the draft written for A under B.
- **Whatever you pass to `render` counts as a link.** The item then leaves the click alone
  and does not call `onSelectedChange`; your app reads `selected` from the address. The way
  back still calls `onSelectedChange(null)`.
- **Keep `ListDetail` mounted while the address changes.** If each address mounts a new one,
  it does not know that the reader has just come from the list, and focus does not follow.

### Authentication

There is no login *page* — that is a template, not a primitive, and it is three of these
composed. What the set does provide is the two controls people get wrong:

- **`password-input`** — a password box with a reveal toggle. The toggle is a
  `type="button"` so it does not submit the form, its label changes with the state and
  `aria-pressed` reports it, and `aria-controls` ties it to the input. Paste is never
  blocked: blocking it breaks password managers and pushes people towards passwords they
  can remember. Pass `autoComplete="new-password"` on sign-up and reset forms, or the
  manager offers the old one.
- **`otp-field`** — the 2FA code. One value underneath several boxes, so a pasted code
  fills all of them, Backspace walks backwards, and SMS autofill reaches it. A row of
  `<input maxlength="1">` gets none of that.

Everything else a sign-in screen needs is already here: `Field` for the label/error
wiring, `Input`, `Button`, `Checkbox` for "remember me", `Card` for the shell.

### Translating what the components say

Every word a component says on its own — `"Dismiss notification"`, `"Toggle Sidebar"`,
`"Go to the previous page"` — comes from `lib/strings.tsx` rather than the component
file. Most of them are `aria-label`s, which is the reason it matters: an untranslated
visible label is obvious the first time anyone looks at the screen, and an untranslated
`aria-label` is invisible to everyone except the person relying on it.

```tsx
import { StringsProvider } from "@/lib/strings"

const ko = {
  "toast.dismiss": "알림 닫기",
  "sidebar.toggle": "사이드바 열고 닫기",
  "pagination.previous": "이전",
}

<StringsProvider strings={ko}>{children}</StringsProvider>
```

Nothing is required, and nothing is all-or-nothing. A component takes its own prop if
you passed one, the provider's value if there is one, and English otherwise — so a
partial dictionary leaves the rest in English rather than blanking it, and an app that
never renders the provider behaves exactly as it did before this existed.

Keys are flat (`"toast.dismiss"`, not `{ toast: { dismiss } }`) so overriding one string
is `{ ...defaults, ...yours }` rather than a deep merge, which is a thing to get wrong.
`npm run check:tokens` fails on a new literal `aria-label` in `src/`, so the next
component cannot quietly reintroduce one.

`templates/` is exempt: a template is example code, and its words are meant to be
rewritten rather than translated.

### Script and direction

Two things the components do so an app does not have to remember to:

**Line breaking follows the language, when the page declares one.** Korean breaks
between 어절, not between arbitrary characters — without `word-break: keep-all` a
Korean sentence wraps mid-word, which reads as a typo rather than a line break.
Japanese and Chinese get the strict rules for small kana and punctuation. Both are
scoped by `:lang()`, so nothing reaches a language that does not want it, and both
depend on your page setting `lang` — which it should anyway.

The font stack ends in CJK faces for the same reason: `system-ui` resolves to Segoe UI
on Windows, which has no Hangul or kana at all.

**Dates are the browser's to format.** `templates/profile.tsx` uses
`Intl.DateTimeFormat` and `Intl.RelativeTimeFormat` rather than strings: "12 Mar 2026"
is wrong in most of the world before anyone translates a word, and "3 days ago" is not
"3일 전" with the words swapped. Each renders inside a `<time datetime>` so the instant
survives the formatting.

**Text the components did not write carries `dir="auto"`.** `Markdown` (per block, so
one answer can hold an English paragraph and an Arabic one), `ConversationMessage`,
`ErrorBox`'s message, and a `Citation`'s title and location. All four render content
from somewhere else — a model, a server, an ingested document — and the browser can
work out the direction from the first strong character where a hardcoded `dir` cannot.

Labels use `leading-tight` rather than `leading-none`: a line-height of exactly 1 leaves
no room for the marks Thai, Vietnamese and Devanagari put above and below the line, and
clips them.

**RTL lays out.** Padding, margins, borders and text alignment use logical properties
(`ps-`, `border-s`, `text-start`), and trailing-edge affordances — a select's tick, a
dialog's close, a sidebar's action — sit at `end-*` rather than `right-*`. What stays
physical stays physical on purpose: `left-1/2` paired with `-translate-x-1/2` is
centring, not direction, and `Sheet`'s and `Sidebar`'s `side="left" | "right"` mean what
they say.

For anything that *slides*, CSS has no logical transform, so `--dp-flip` carries the
sign: `translate-x-[calc(8px*var(--dp-flip))]` moves toward the end of the line in
whichever direction the line runs.

`Switch` was the exception and is no longer: its thumb is *positioned* with
`inset-inline-start` rather than translated. A transform has no logical form, so the
thumb travelled rightward in both directions and overshot its track under `dir="rtl"`;
an inset resolves against the writing direction with no sign to get wrong, and animates
just as well.

### Assistant panels

`markdown.tsx` was always half of an assistant panel — it renders the subset a model
emits, and `citations` turns `[1]` into a marker. `conversation`, `composer` and
`citations` are the other half. There is no panel *shell*: dock it with
`<Sidebar side="right">` or float it with `<Sheet>`, both of which already exist.

```tsx
<Conversation label="Assistant conversation">
  {turns.map((t) => (
    <ConversationMessage key={t.id} from={t.from}>
      {t.from === "assistant"
        ? <Markdown text={t.text} citations citationHref={(n) => `#citation-${n}`} />
        : t.text}
    </ConversationMessage>
  ))}
  {busy && <ConversationPending />}
</Conversation>

<Composer busy={busy} onSend={send}>
  <ComposerInput value={draft} onChange={…} aria-label="Message" />
  <ComposerSubmit onStop={stop} />
</Composer>
```

Three decisions in there worth knowing:

- **The log follows the stream only while you left it at the bottom.** Scroll up to
  re-read something and it stops following; a jump-to-latest button appears instead.
  Yanking someone back down on every token is worse than not following at all.
- **Enter sends, Shift+Enter breaks the line — except mid-composition.** In Korean,
  Japanese and Chinese input the first Enter commits the IME candidate, so binding it
  unconditionally truncates the sentence mid-word.
- **Citations are shown, never linked out.** `citationHref` builds a *same-page* anchor
  to the matching `<Citation>`, so it works with JavaScript off and `:target` does the
  highlight. The prose and any URLs in it come from ingested documents, which is the same
  reason `lib/markdown.ts` refuses to build anchors at all.

Two more are worth calling out:

- **`sidebar.tsx`** (748 lines) is the largest piece — a full collapsible app shell with
  rail, mobile sheet fallback, keyboard shortcut, and cookie-persisted state. It depends on
  `button`, `input`, `separator`, `sheet`, `skeleton`, `tooltip`, and `useIsMobile`.
- **`markdown.tsx`** renders the Markdown subset an LLM actually emits. Parsing lives in
  `lib/markdown.ts` so it can be tested alone, and it never interprets HTML — the parser
  emits a closed set of node types, so there is no path from model output to markup.

`error-box.tsx` provides `<ErrorBox>` and `<EmptyState>`, the two surfaces that otherwise
get reinvented ad hoc on every page.

---

## Templates

`src/` gives you parts; `templates/` gives you seven whole screens to start from. They
are copy-in the same way, and they import the primitives through the same `@/*` alias, so
what you see in the gallery is what you get from the file.

| | |
|---|---|
| [`overview`](templates/overview.tsx) | The first screen of an app: a rail and a tab bar, a figure on the stage, and the items under it in three columns |
| [`list-detail`](templates/list-detail.tsx) | A list beside the request that is open, a long menu on the stage, and a question before an unsaved note is lost |
| [`sign-in`](templates/sign-in.tsx) | Passkey, password and a sign-in link, with a second factor — one card, five steps |
| [`profile`](templates/profile.tsx) | Identity, passkeys, active sessions, and the end of the road |
| [`settings`](templates/settings.tsx) | Tabs, grouped fields, and a save bar that appears only once something changed |
| [`data-table`](templates/data-table.tsx) | A table with the three controls a table always grows: filter, sort, pages |
| [`assistant-shell`](templates/assistant-shell.tsx) | An app shell with the assistant docked on the right |

Each is a starting point, not a component — copy it and change everything. What is worth
keeping is the wiring, which is invisible when right and expensive when wrong. Some things
they demonstrate that are easy to get backwards:

**Show people their passkeys and their sessions.** `profile` lists both, because they
are what someone came to the account screen to change after losing a laptop, and most
products bury them. The two details that make those lists usable: the current session says
so — "end anything you do not recognise" is a guess otherwise — and removing your *last*
passkey warns differently from removing a spare.

**Passkeys need one thing from the markup.** `autoComplete="username webauthn"` on the
email field is what lets the browser offer a saved passkey from the field itself; without
that token, a `mediation: "conditional"` request shows nothing at all. The button beside
it covers the usernameless case.

**A step change has to move focus.** `sign-in` swaps one card between five states. Doing
that without moving focus leaves a keyboard or screen-reader user standing on a button
that no longer exists, hearing nothing — so each step takes focus on its own heading.

**A filter has to say what it did.** `data-table` is the composition people reach for
first, and it goes wrong in the same four places every time. The sort lives on a
`<th onClick>` that cannot be focused; the filter rewrites the table below it without
announcing anything; twenty row menus are all called "Actions"; the pages are
`<a href="#">` that go nowhere. Each is invisible in a screenshot and obvious to the
person it breaks for. The template does the other version of all four, and
`test/data-table.test.tsx` holds each one in place.

**Count everything from one array.** In `overview` the percentage, the sentence, the bar and
the cards all come from the same list. Type any of them in by hand and the day they
disagree, nobody can tell which one is right.

**Ask before a draft is lost, and only then.** In `list-detail` every way of leaving a
request inside the screen goes through one function, which asks only if the note differs
from the saved one. The menu, the browser's back button and closing the tab are not
covered: those belong to your router and to `beforeunload`.

**Let the browser validate, and supply only the wording.** `type="email" required` already
knows what a malformed address is. A custom `validate` alongside it looks like it works
and does not — native validation fails first, so the custom one never runs and the reader
gets the browser's *"Constraints not satisfied"*. One `<FieldError match="...">` per case
is the fix.

**A responsive panel has to branch in JavaScript, not CSS.** `assistant-shell` picks
between a docked `<aside>` and a `<Sheet>` with `useIsMobile()`. Hiding the Sheet with
`lg:hidden` instead leaves it *open* on desktop, so its backdrop dims and blurs the whole
page behind a panel nobody can see.

If you copy `templates/`, make sure your Tailwind setup scans it — a class used only in
there is otherwise tree-shaken and the screen renders unstyled.

---

## What it costs

Measured, not estimated — `npm run size` rebuilds these, and `npm run size -- --all`
does it per primitive. Minified, excluding the react + react-dom floor every app pays
anyway. Gzip is roughly a third of each; the ratios are what the decision turns on.

| | |
|---|---|
| `clsx`, `cva`, one Lucide icon | **~0.5–2 kB each** — noise |
| a Base UI control with no popup | **~14 kB** |
| **`tailwind-merge`** | **~79 kB**, paid once |
| **a Base UI popup** — its positioning engine | **~193 kB**, paid once |

The two large numbers are what matter, and both are paid once rather than per
component. `cn()` pulls `tailwind-merge`, so it lands the moment you copy any styled
primitive. The popup tier lands with the first of `dialog`, `sheet`, `popover`,
`tooltip`, `dropdown-menu`, `context-menu`, `select`, `combobox`, `navigation-menu`,
`menubar` or `preview-card` — a second one adds about 70 kB, not another 193.

So the useful shape is three tiers, not fifty-four numbers: **markdown** and
**error-box** cost about 12 kB and nothing else; anything styled adds `tailwind-merge`
once; anything that floats adds the positioning engine once.

If 79 kB for a class-merging helper is not a trade you want, `cn()` is six lines in
`lib/utils.ts` and `twMerge` is the only part you would be replacing. Every component
imports it, so it is one edit in one file.

---

## Accessibility

**What the palette guarantees.** Every foreground/background pair the tokens can produce
was measured, in every theme, against all four surfaces (`--card`, `--background`,
`--muted`, `--sidebar`) and against each colour's own 10% tint — the combination a tinted
button or an inline error actually renders:

- text tokens clear **4.5:1** (WCAG 2.1 AA, normal text)
- the solid status step, the chart ramp and the focus ring clear **3:1** (AA non-text)

Eight palettes are measured, not two: light and dark, under the default accent and under
indigo, and each of those again as the browser computes it under `prefers-contrast: more`.
A conditional palette that quietly regressed would otherwise be the least likely thing in
the system to be noticed. The inside of the navy stage is measured as four more, on its own
two grounds and without the chart ramp, which does not belong there.

That is 1248 pairs, and they all pass. Several light-theme values are darker than a stock
shadcn palette for exactly this reason.

This is not a claim you have to take on trust, and it is not a claim that rots:

```bash
npm run check:contrast                # summary
npm run check:contrast -- --verbose   # every pair, with its ratio
```

The checker reads the real values out of `tokens.css`, and it **fails on any token it
cannot parse** rather than skipping it — a checker that quietly ignores what it does not
understand reports green for the wrong reason. CI runs it on every push.

`--input` is in that set: a field's edge is the only thing that says where the field is,
so WCAG 1.4.11 covers it and it clears 3:1. `--border` is not, and is deliberately left
soft — it draws structure between sections rather than identifying a control, which is
outside what 1.4.11 asks for.

**The chart ramp is measured for colour-blind readers too.** Contrast says a series can be
seen; it does not say two series can be told apart. `check:palette` simulates protanopia,
deuteranopia and tritanopia (Machado et al. 2009, at full severity) over the same eight
palettes, and asks of the ramp in its slot order:

- neighbouring series stay **ΔE 8** apart in OKLab under every simulation — 6 to 8 is a
  warning, acceptable only where the chart also labels its series directly
- neighbouring series stay **ΔE 15** apart with normal vision
- every series sits inside a lightness band for its ground (OKLCH L 0.43–0.77 on light,
  0.48–0.67 on dark) with chroma of at least 0.1

Every pair rather than just neighbours, and how close each series comes to a status
colour, are reported with `--verbose` as information, not gates.

```bash
npm run check:palette                 # summary
npm run check:palette -- --verbose    # every measurement, every pair, nearest status colour
```

**What it does not guarantee.** The components are keyboard-operable and labelled, toasts
announce (errors as `role="alert"`, the rest as `role="status"`), and
`prefers-reduced-motion` and `prefers-contrast: more` are both honoured, but **none of
this has been through a screen-reader audit.** Treat the components as a good starting point, not a compliance claim.

### What an audit still has to cover

A script can measure contrast and a test can assert that an attribute is present. Neither
tells you what a screen reader actually *says* — whether an announcement arrives once or
forty times, whether focus lands somewhere sensible, whether the order things are read in
matches the order they appear.

**Four findings did not need one, and are fixed.** They were visible in the source, which
is worth saying: the parts of an audit a script can reach should be done before anyone
spends an afternoon with a screen reader on them.

| | |
|---|---|
| Tooltip content was never announced | The trigger got no `aria-describedby`, and the popup had neither an `id` nor `role="tooltip"`. Now wired, and only while open — a description pointing at an unmounted element is its own small lie. |
| Markdown headings were not headings | `#` rendered as a styled `<p>`. Now real `<h3>`–`<h6>`, starting at `baseHeadingLevel` (default 3) because a model's `#` is a heading *inside* the answer, not the page's `<h1>`. |
| Skeleton was exposed as empty content | Now `aria-hidden`. Say the wait is happening with `aria-busy` on the region the skeletons stand in for. |
| Table headers carried no `scope` | `TableHead` now defaults to `scope="col"`; pass `scope="row"` on headers that label a row. |

One thing checked while fixing those, because it would have made the tooltip gap severe:
a sidebar collapsed to icons keeps its buttons' names. The label is clipped by `overflow`,
not removed from the accessibility tree.

**Four of these are now held by tests**, because half of this list turns out to be facts
about the DOM rather than facts about what a reader says out loud. "Does Escape return
focus to the trigger" is answerable without a screen reader; "does a streaming answer
announce once or forty times" is not. `test/keyboard.test.tsx` takes the answerable half,
and `npm run verify:tests` breaks each behaviour in turn to confirm those tests would
actually notice.

| | held by a test | still needs a person |
|---|---|---|
| **Focus** | Tab stays inside an open Dialog; Dialog, AlertDialog and Sheet all return focus to the trigger; Combobox moves `aria-activedescendant` without moving focus off the input; on a narrow screen `ListDetail` takes focus to the detail and back to the item | whether the place focus lands *reads* sensibly; the sidebar's mobile Sheet |
| **State** | Accordion and Collapsible `aria-expanded`; Toggle `aria-pressed`; ToggleGroup as one tab stop with arrow keys inside; Tabs selection, and that arrowing does not activate | whether the panel is announced on switch; the sidebar's own collapsed state |
| **Naming** | every control in every primitive has a non-empty accessible name, computed the way a browser computes it; `OtpField`'s boxes are told apart from one another | whether each name is a *good* name — "Show options" at the moment it is read |
| **Forms** | a `Field` error reaches the control through `aria-describedby`, after the description rather than before it; `PasswordInput`'s toggle renames itself when the password shows | whether a `Fieldset` legend is announced when focus enters the group |

**Still needs a person with a screen reader.** Ordered by how badly it goes wrong when it
is wrong:

- **Live regions.** Does a streaming answer in `Conversation` announce once when it
  settles, or on every token? Does a `Toast` interrupt appropriately — errors as `alert`,
  the rest as `status` — and does a burst of three announce as three? Does
  `ConversationPending` say anything useful? (`test/live-region.test.tsx` establishes the
  DOM half: a streaming answer changes text in place and adds no nodes.)
- **Reading order.** In `templates/assistant-shell`, does the docked panel come after the
  main content or interrupt it? Does the citation list read in a sensible place relative
  to the answer that cites it?

**Coverage that would count as done.** NVDA and JAWS on Windows (Chrome and Firefox),
VoiceOver on macOS (Safari) and iOS, TalkBack on Android. A finding on one is a finding;
agreement across all four is not required to act.

Findings are welcome as issues — including "this is fine, I checked", which is worth
recording so nobody checks it twice.

The excluded tokens are listed in `scripts/check-contrast.mjs` with a reason each, so the
exclusions are as reviewable as the assertions.

---

## Differences from DataPond's copy

This started as a snapshot of [DataPond](https://github.com/lukesgood/datapond)'s own
components and is no longer one. DataPond is Apache-2.0 and remains its own project; this
is MIT and stands alone. What changed:

1. **`ErrorBox` was decoupled.** DataPond's version hardcoded an "no embedding or LLM model
   is configured" hint and a `next/link` to `/settings`. That is now an optional `hint`
   prop taking any node, which removed the template's only Next.js import. It also now
   renders in `--dp-bad` rather than `--dp-warn` — it is an error box, and it was amber.
2. **`--dp-bad` was added.** DataPond referenced `var(--dp-bad)` on its Services page but
   never defined it, so that icon rendered uncolored. Defined here in both themes.
3. **The font tokens were made non-cyclic.** The original declared
   `--font-sans: var(--font-sans)` inside `@theme inline`, which is self-referential and
   only worked by cascade accident. Source variables are now distinctly named
   (`--dp-font-*`) and carry real fallback stacks.
4. **The light palette was retuned for AA**, and the status colours split into a solid and
   a text step. See [Accessibility](#accessibility).
5. **`Skeleton` was tokenized.** It was filled with a hardcoded `bg-slate-800/50`, which is
   invisible-to-wrong in the light theme. It now uses `bg-foreground/10`, which reads
   against any surface in either theme.
6. **`Toast` was tokenized and given a11y.** It painted itself with `green-500` /
   `red-500` / `blue-500` while the status tokens sat unused, announced nothing, had an
   unlabelled close button, and leaked its timers on unmount.
7. **`Card` was moved onto the `data-slot` convention.** It was the one file still on the
   older `React.forwardRef` shadcn generation, which meant `has-data-[slot=…]` selectors
   silently missed it.

`tokens.css` also drops `@import "tailwindcss"` — your app owns that import.

---

## If it does not compile in your app

The template is checked under the same compiler options Vite's `react-ts` template turns
on — `verbatimModuleSyntax`, `noUnusedLocals`, `noUnusedParameters` — because that is
where these files are meant to end up. Four of them did not compile there before anyone
tried it, and nothing in this repo noticed: a `ReactNode` imported as a value rather
than a type fails under `verbatimModuleSyntax`, and a stray `import * as React` fails
under `noUnusedLocals`.

If you hit something like that anyway, it is a bug here rather than a configuration
problem on your side. Please file it.

## Verifying a change

The template itself is never built or published; `package.json` and `tsconfig.json` are
here so it can be type-checked and tested standalone. The demo is a real Vite app and does
build.

```bash
npm install
npm run check        # everything below, which is exactly what CI runs
```

```bash
npm run typecheck       # the template and the tests
npm run lint            # jsx-a11y and react-hooks; not a style tool
npm test                # 381 tests — every component mounts, plus the behaviour above
npm run verify:tests    # breaks the code on purpose; the tests have to notice
npm run check:tokens    # no literal colours, no raw z-index, no untranslatable labels
npm run check:portable  # src/ imports nothing a copy would not have
npm run check:contrast  # the palette, measured against tokens.css
npm run check:palette   # the chart ramp, as a colour-blind reader sees it
npm run check:selectors # rules in tokens.css that point at nothing
npm run check:docs      # the numbers in this file, against the code they describe
npm run demo:build      # builds examples/demo — catches what typecheck can't
npm run size            # what copying a component costs, rebuilt from scratch
```

CI runs the same steps on Node 20, 22 and 24, and deploys the gallery to Pages on every
push to `main`.

Every component is mounted once by `test/smoke.test.tsx`, overlays in their open state,
and the case list is checked against the directory so a new component cannot arrive
without one. That is the cheap half. The rest is aimed at the failures this repo has
actually had rather than at coverage: that every overlay opens without taking the page down with it, that a `Field`
really does associate its label, hint and error with the control, that the composer does
not send mid-IME-composition.

`test/keyboard.test.tsx` is the half of the accessibility list below that does not need a
person: that Tab stays inside an open dialog, that Escape puts focus back on the control
you opened it from, that a toolbar is one tab stop with arrow keys inside it, that a
combobox moves its highlight without moving focus off the input.

And `npm run verify:tests` asks the question one level up — *does each of those tests
fail when you remove the thing it covers?* It breaks one behaviour in `src/` at a time,
runs the single test that names it, and expects a failure. Three tests in this repo were
found to be green with the behaviour deleted; that is why this is a script and not a
paragraph of advice. See [CONTRIBUTING.md](./CONTRIBUTING.md) for what is
enforced, and [CHANGELOG.md](./CHANGELOG.md) — which, for a copy-in template, is the only
upgrade path there is.

---

## Credits

The primitives here started as [shadcn/ui](https://ui.shadcn.com) output in its
`base-nova` style and were modified — retokenized, and in a few cases rewritten. Credit
for the component structure belongs upstream; the bugs are ours.

| | |
|---|---|
| [shadcn/ui](https://github.com/shadcn-ui/ui) | MIT — the component structure these derive from |
| [Base UI](https://base-ui.com) | MIT — the unstyled primitives every component is built on |
| [Lucide](https://lucide.dev) | ISC — icons (itself a fork of [Feather](https://feathericons.com), MIT) |
| [class-variance-authority](https://cva.style) | Apache-2.0 — the variant API |
| [Tailwind CSS](https://tailwindcss.com) | MIT — required, v4 |
| [tw-animate-css](https://github.com/Wombosvideo/tw-animate-css) | MIT — the enter/exit animations |

Those are npm dependencies you install yourself, not code vendored into `src/`, so their
licenses attach to your `node_modules` rather than to this template.

---

## License

[MIT](./LICENSE) — Copyright (c) 2026 Luke.

You are copying source into your own project, so the practical reading is: keep the
copyright notice somewhere (a `NOTICES` file, a header, your third-party page), and
otherwise do what you like. No attribution in your UI is required.

The `--dp-*` tokens and `.dp-*` classes carry the system's name, but they are prefixes,
not an API — rename them in your copy if you would rather they said something else.
