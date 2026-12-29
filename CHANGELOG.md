# Changelog

Notable changes to Deep. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

Because this is a copy-in template rather than a published package, **the changelog is
the only upgrade path**. Nobody can `npm update` a copy they took last month — they
read this file and apply what matters to them. So entries here say what to change in
your own copy, not just what moved in this repo.

## [Unreleased]

Only the gallery and the README's pictures. Nothing under `src/` or `templates/` changed.

**In your copy:** nothing.

### Changed

- The gallery opens on the navy stage in the indigo accent, with the whole screens first.
  The accent a copy starts with is still aqua.
- The README opens with a whole screen, and its pictures show the gallery as it is now.

### Fixed

- The gallery scrolled sideways on a phone, and its menu stopped following the page after
  a visit to a template.

## [0.2.0] — 2026-12-28

A second accent, a navy stage for navigation and headings, five components, two templates,
and everything else since 0.1.0. The accent and the stage are opt-in: an app that uses
neither changes only where another entry below says so, the chart colours above all.

**In your copy:** the accent and the stage need `styles/tokens.css`, `lib/toast.tsx`,
`lib/strings.tsx` and `components/ui/sidebar.tsx` again. Take the tokens first: the sidebar's
stage is drawn from them. `components/ui/combobox.tsx` has a layout fix, and
`components/ui/select.tsx` now says in a comment what `items` is for. The new component
files are optional, one by one. Other files changed since 0.1.0 too, most of them for
translation and RTL, and the entries below name what each change needs;
`git diff v0.1.0 v0.2.0 -- src` shows all of it.

### Fixed

- **The README's install steps gave an unstyled app.** They installed Tailwind's PostCSS
  plugin and never said to turn it on, and the `cp` commands counted on folders a new app
  does not have.
  **In your copy:** nothing, if your app has its styles.
- `check:tokens` keyed its allowlists (`allowed`, `allowedIn`) with forward slashes,
  but `relative(ROOT, file)` returns backslash paths on Windows — so every
  documented exception (the select popup's `z-10`, the whole `templates/` tree)
  failed to match and reported as a violation instead. Paths are normalised to `/`
  once, where `rel` is computed, so an exception and the path it is reported under
  are the same string on every OS.
  **In your copy:** nothing; the linter never leaves this repo.
- `verify:tests` and `check:docs` (`npm run verify:tests`, `npm run check:docs`) ran
  Vitest through `execFileSync("npx", …)`, with no shell behind it. On Windows `npx`
  only exists as `npx.cmd`, which that call cannot resolve, so both threw `ENOENT`
  before a single test ran — `verify:tests` reported every injection unnoticed, and
  `check:docs` failed outright. `verify:tests` also compared its injection strings
  against `\n`-only source; a Windows checkout with `core.autocrlf` on has `\r\n`
  there instead, so a real injection site read as moved and was reported `STALE`
  regardless of the shell problem. Both scripts now resolve Vitest's own CLI entry
  from its package.json and run it with `process.execPath`, and `verify:tests`
  matches a file's actual line ending instead of assuming LF.
  **In your copy:** nothing; test tooling never leaves this repo.
- **`ComboboxInput` overflowed a narrow `Combobox`.** The input sits in a flex wrapper
  with `flex-1`, but a flex item's default `min-width` is `auto`, not `0` — it will not
  shrink past its intrinsic width, the browser's ~170px default for a text input. Give
  a `Combobox` a fixed width such as `w-40` and the input overflowed the wrapper,
  pushing the `shrink-0` trigger button out past it; at a 1920px viewport the trigger
  ended 27px past the edge, scrolling the whole page sideways.
  **In your copy:** re-copy `components/ui/combobox.tsx`.
- **A `Select`'s trigger showed the raw `value` instead of the chosen item's label.**
  Base UI's `Select.Value` never reads the label out of the `SelectItem`s rendered
  underneath it — it needs `Select.Root` to receive `items` (a `Record<string,
  ReactNode>` or an array of `{ value, label }`), or `Select.Value` to get a children
  function. Without either, `<Select value="all">` next to `<SelectItem
  value="all">All levels</SelectItem>` showed "all". Invisible whenever a value reads
  like its own label; wrong the moment it does not, which is how four filter selects
  in one app all shipped showing raw values.
  **In your copy:** pass `items` to any `Select` whose values are not already their
  own labels.
- **Four files did not compile in the place they are meant to be copied to.** Vite's
  `react-ts` template turns on `verbatimModuleSyntax` and `noUnusedLocals`; under those,
  `error-box`, `confirm` and `toast` failed on `ReactNode` imported as a value rather
  than a type, and `otp-field` on a stray `import * as React`. Found by actually
  scaffolding an app and copying `src/` into it, which nobody had done. The repo's own
  `tsconfig.json` now uses those options, so it cannot happen again.
  **In your copy:** re-copy those four files.
- `scripts/measure-size.mjs` (`npm run size`) — what copying a component actually
  costs, as a real build minus the React floor. The answer is three tiers rather than
  forty-nine numbers, and it is now in the README: `tailwind-merge` is ~79 kB paid
  once, a Base UI popup's positioning engine is ~193 kB paid once, everything else is
  noise.
- Tests for the streaming live region — the first item on the screen-reader audit list,
  taken as far as it can be without a screen reader. A streaming answer changes text in
  place and adds no nodes, which is what `aria-relevant="additions"` makes the
  difference between one announcement and forty.
- `scripts/check-portable.mjs` (`npm run check:portable`) — every import under `src/`
  must resolve inside the copied tree or to a package the README tells people to
  install. A relative path climbing out of `src/`, or a devDependency that happens to
  be present here, resolves in this repo and fails in theirs.
- The README told you to set `baseUrl`, which is deprecated as of TypeScript 6 and now
  errors. `paths` has not needed it for years.

### Changed

- **Button's dimming moved from `:disabled` to `data-disabled`.** Base UI sets
  `data-disabled` in both cases; the pseudo-class matches only the native one — so an
  `aria-disabled` button rendered at full opacity and looked enabled. The system was
  styling the worse of the two choices and leaving the better one looking broken.
  `pointer-events-none` stays on the native case: an `aria-disabled` button has to keep
  its pointer events or the tooltip explaining it cannot be hovered.
  **In your copy:** re-copy `components/ui/button.tsx`.
- **`SECURITY.md` now states the authorisation boundary**, not just the authentication
  one. There is no permission model in this repository and there should not be: a
  design system cannot enforce access control, and every product's permission
  vocabulary differs. What it can do is give you the means to *say* what the server
  decided. `templates/data-table` said "everything you have access to" above a table
  that filters nothing; it says what it actually shows now.
- **`PaginationLink` takes a `render` prop**, like the rest of the system. It still
  renders an `<a>` by default — pages with URLs should be links — but a client-side
  table has no URLs to link to, and an `<a href="#">` that calls `preventDefault`
  announces as a link and offers to open in a new tab, neither of which is true.
  `render={<button type="button" />}` is the honest version. `PaginationPrevious` and
  `PaginationNext` inherit it.
  **In your copy:** re-copy `components/ui/pagination.tsx`. Existing anchors are
  unchanged.
- **`check:tokens` exempts the `templates/` tree**, rather than four named files. An
  allowlist that only grows is not saying anything — and every new template arrived
  failing a rule it was never subject to.
- **`OtpFieldInput` now requires `index` and `length`.** They are what the position
  label is built from, and making them required is how a hand-laid-out row — the
  reason `OtpFieldInput` is exported at all — cannot quietly ship anonymous boxes.
  The type checker asks; nothing else would have.
  **In your copy:** if you lay out the boxes yourself, pass `index={i}` and `length`.
  If you let `<OtpField length={6} />` render them, nothing changes.
- **An `OtpField` needs a label of its own**, like any other input. Base UI routes the
  field's label to the *first* box and ignores `aria-label` there, which is the right
  split — arriving says what the field is, moving along says where you are — but it
  means a field with no `<FieldLabel>` leaves the first box unnamed. The gallery had
  exactly that: a styled `<span>` where a label belonged.
- **`check:contrast` measures four palettes, not two** — light, dark, and each one again
  as the browser computes it under `prefers-contrast: more`. 232 pairs became 464. It
  had also been merging every `:root` block it found regardless of the at-rule around
  it, so the print block's `.dark { --background: #ffffff }` folded into the dark theme
  and measured the whole dark palette against paper; block boundaries are brace-counted
  now rather than "the next `}` at the start of a line".
- **`check:contrast` measures eight palettes and the stage.** The four palettes are
  measured again under the indigo accent, and the inside of `.dp-stage` is four more:
  light and dark, at each contrast. 464 pairs became 1248. `check:palette` measures the
  ramp on the indigo grounds too. The parser follows the cascade now — selector lists,
  specificity, source order, `var()` — and throws on a colour set somewhere it cannot
  follow.
  **In your copy:** nothing; the checkers never leave this repo.
- **An `info` toast takes its icon colour from `--dp-accent`** instead of `--dp-aqua`, so
  it follows the accent. The colour is the same under the default one.
  **In your copy:** re-copy `lib/toast.tsx`. With an older `tokens.css` the icon stays aqua.
- **Toasts stand clear of a tab bar.** Their distance from the bottom edge adds
  `--dp-bottom-inset`, a new token that is zero until an `AppTabBar` is on the page of a
  narrow screen. Without one they do not move.
  **In your copy:** re-copy `lib/toast.tsx` and `styles/tokens.css`. With an older
  `tokens.css` the toasts show where they always did, over a tab bar if there is one. If you
  edited yours, take the "Bottom inset" block and, in the print block, the rule that sets
  the inset back to zero and the two selectors that hide the app frame's menus.
- `leading-none` on labels and titles became `leading-tight`. A line-height of exactly
  1 leaves no room for the marks Thai, Vietnamese and Devanagari put above and below
  the line, and clips them.
  **In your copy:** affects `card`, `dialog`, `field`, `label`, `slider`.
- A truncated `Citation` title or location now carries a `title` attribute — a source
  whose name nobody can read is not a citation. `PreviewCard` gained
  `max-w-(--available-width)` so it fits a narrow viewport.

### Added

- **`templates/overview.tsx`** — the first screen of an app: an `AppFrame` with its rail and
  tab bar, one figure and a `SegmentBar` on the stage, and a search over the items below.
  Everything on it is counted from one array, which you pass as `items`.
  **In your copy:** new file; take it or leave it. Of the new parts it needs
  `app-frame`, `stage` and `segment-bar`.
- **`templates/list-detail.tsx`** — a list of requests beside the open one, with a long menu
  in `<Sidebar tone="stage">`. It asks before an unsaved note is lost.
  **In your copy:** new file; take it or leave it. Of the new parts it needs
  `app-frame`, `stage`, `list-detail` and the new `sidebar`, and `ConfirmProvider` above it.
- **The gallery has a Stage section and an accent switch.** The section puts the same
  buttons, badges, fields and tabs on a card and on the stage, and shows the five new
  components. `AppFrame` is drawn in small windows of its own, so its tab bar is a real one
  and stays out of the page around it. The switch sits beside the theme switch, here and
  above every template.
  **In your copy:** nothing to do; the demo is not part of what you copy.
- **`components/ui/list-detail.tsx`** — a list beside the detail of one of its items, and
  on a narrow screen the one in place of the other, with a way back. The app holds the
  selection, so it can refuse a change while a draft is unsaved. Items are buttons, or
  links through `render`, in which case the address decides. On a narrow screen focus
  goes to the detail when it opens and to the chosen item on the way back; on a wide one
  it stays put. Going back on a narrow screen unmounts the detail: keeping an unsaved
  draft is the app's part.
  **In your copy:** new file; take it or leave it. It needs `button`,
  `hooks/use-mobile.ts` and the new `lib/strings.tsx`.
- **`components/ui/app-frame.tsx`** — the shell of an app with a handful of sections:
  navy around a work area, with the menu as a rail on wide screens and a bottom bar on
  narrow ones. Past eight or so sections, use `<Sidebar tone="stage">` instead.
  **In your copy:** new file; take it or leave it. It needs the new `styles/tokens.css`,
  for the stage and for the room it leaves above the bottom bar, and the new `lib/toast.tsx`
  if the app shows toasts, or they cover that bar.
- **`components/ui/stage.tsx`** — the head of a page on the stage: a title with its
  actions, and under them one large figure beside a sentence or a `SegmentBar`.
  **In your copy:** new file; take it or leave it. It needs the new `styles/tokens.css`.
- **`components/ui/segment-bar.tsx`** — how many things are in each state, as blocks with
  a legend that says the same in words, so that the colours are never the only carrier.
  **In your copy:** new file; take it or leave it. It needs the new `styles/tokens.css`
  and `lib/strings.tsx`.
- **`components/ui/stat.tsx`** — one number with its name, for use inside a `dl`.
  **In your copy:** new file; take it or leave it.
- **Two strings in `lib/strings.tsx`**: `listDetail.back` ("Back to the list") and
  `segmentBar.empty` ("Nothing yet").
  **In your copy:** re-copy `lib/strings.tsx`, or add the two keys to yours, and to your
  translations if you have any.
- **The stage** — `.dp-stage`, a navy ground for navigation and page headings. Inside it
  the existing tokens take values that work on navy, so a `Button`, a `Badge` or an
  `Input` stands on it unchanged. It is the same under every accent, raises its borders
  under `prefers-contrast: more`, and prints as dark ink on white. Keep charts and white
  work areas out of it. Nothing changes on a screen that does not use the class.
  **In your copy:** re-copy `styles/tokens.css`. If you edited yours, take `--dp-stage`
  and `--dp-stage-raised` in `:root`, `.dark` and the print block, and every `.dp-stage`
  rule. The base rule has to stay above the contrast and print blocks: they tie on
  specificity, so the later one wins.
- **`<Sidebar tone="stage">`** puts the sidebar on the stage in all three of its forms:
  the panel, `collapsible="none"`, and the mobile sheet, which `className` never
  reaches. Not supported together with `variant="inset"`. The default is unchanged.
  **In your copy:** re-copy `components/ui/sidebar.tsx`, after `tokens.css`.
- **An indigo accent**, with `<html data-dp-accent="indigo">`. It works with or without
  `.dark`, which has to be on `<html>` as well. Without the attribute nothing changes.
  Three tokens come with it: `--dp-accent` is whichever accent is in force, where
  `--dp-aqua` stays the one colour it names, and `--dp-done` and `--dp-idle` mark
  finished and not started. Those two are for shapes, not text.
  **In your copy:** re-copy `styles/tokens.css`. If you edited yours, take the three
  tokens in `:root` and `.dark`, the two `[data-dp-accent="indigo"]` blocks, and the
  indigo selectors added to the contrast and print blocks — without those, the accent
  outweighs both.

- **`scripts/check-palette.mjs`** (`npm run check:palette`) — the chart ramp, measured
  the way a colour-blind reader sees it. The README said the five series are at least 53
  degrees apart in hue, which is true and was never enough: hue distance says nothing
  about protan or deutan vision, and `--chart-4` beside `--chart-5` is green beside
  orange, the textbook deutan confusion. The check simulates protan, deutan and tritan
  vision (Machado et al. 2009) and holds neighbouring series ΔE 8 apart in OKLab — 6 to 8
  is a warning, legal only with direct labels — plus ΔE 15 with normal vision, a
  lightness band for each ground, and a chroma floor. **It failed on the shipped tokens:**
  slots 4 and 5 were ΔE 4.5 apart for a deutan reader in the light theme and 2.4 for a
  protan reader in the dark, where four series also sat above the 0.48–0.67 lightness
  band. Dark `--chart-5` (`#fbbd23`) was also ΔE 0.48 from `--dp-warn` (`#fbbf24`) —
  close enough that a plain data series read as a warning. The parsing moved to
  `scripts/lib/tokens.mjs`, shared with `check:contrast`, whose output is unchanged to
  the byte.

  **The ramp is retuned to pass.** Light moves one slot: `--chart-5` from `#d26d09` to
  `#a25200` (hue held, only lightness and chroma come down). Dark moves further, because
  the whole ramp sat above the band: `--chart-1` `#23bcd7` → `#00a4d1`, `--chart-2`
  `#847ef7` → `#827cf5`, `--chart-3` `#e755c2` → `#e751ba`, `--chart-4` `#80cb4d` →
  `#5ba866`, `--chart-5` `#fbbd23` → `#cc8300`. Slot order is unchanged.
  **In your copy:** paste these into `tokens.css` — light `:root`:
  `--chart-1: #0995ad; --chart-2: #5f58e4; --chart-3: #d756b7; --chart-4: #539924;
  --chart-5: #a25200;` and dark `.dark`: `--chart-1: #00a4d1; --chart-2: #827cf5;
  --chart-3: #e751ba; --chart-4: #5ba866; --chart-5: #cc8300;`. Slot order (1–5) is
  unchanged, so nothing downstream needs to move — only the six hex values above.

- **Every gallery panel now shows its own source**, under a Code button with a copy
  action. The snippet is not written anywhere: `examples/demo/vite-plugin-panel-source.ts`
  reads the JSX children of each `<Panel>` out of the gallery at build time, so the code
  under an example is the same characters that produced it. Forty snippets maintained by
  hand would be stale by the second edit. The gallery answered "what does this look
  like" and never "how do I write it", which is the question somebody copying a component
  actually has.
  **In your copy:** nothing to do; the demo is not part of what you copy.

- **ESLint** (`npm run lint`), for the two things the scripts in `scripts/` cannot see:
  `jsx-a11y` for accessibility mistakes visible in the source, and `react-hooks` for
  stale closures. No style rules and no formatter. It found one thing on the first run:
  `templates/sign-in.tsx` had `autoFocus` on the password field, contradicting the
  template's own documented rule that every step takes focus on its heading. It was
  dead rather than harmful — the heading effect wins the race, and a test now says so
  for that step too — but it was one ordering change away from silently skipping the
  step announcement.
  **In your copy:** re-copy `templates/sign-in.tsx` if you took it.

- **A control can be held back with a reason.** `<Button disabled focusableWhenDisabled>`
  keeps the button reachable and announces it as dimmed, and Base UI still refuses to
  activate it by mouse or by keyboard. Use it wherever somebody is actively trying to
  use the control — a Submit a validation gate is holding, an action they lack
  permission for, a countdown — and leave plain `disabled` for a control that is simply
  not applicable.
  **In your copy:** re-copy `components/ui/button.tsx`. Existing `disabled` is
  unchanged.

- **`templates/data-table.tsx`** — the composition people reach for first: a table
  with a filter, a sort and pages. It exists for the four places that composition goes
  wrong every time, all of which are invisible in a screenshot: the sort on a
  `<th onClick>` that cannot be focused, a filter that rewrites the table without
  saying so, twenty row menus all called "Actions", and pages that are `<a href="#">`
  going nowhere. `test/data-table.test.tsx` holds the other version of each.
  **In your copy:** new file; take it or leave it.

- **`test/accessible-name.test.tsx`** — the "Naming" line of the audit list, taken as
  far as a machine can take it: the real accessible name algorithm run over every
  primitive, failing on any control that computes to nothing. It found one thing, and
  it was the exact question the README had written down: **`OtpField` did not say which
  box you were in.** Six identical inputs, no names at all.
  **In your copy:** re-copy `components/ui/otp-field.tsx` and `lib/strings.tsx`.
- **`format()` in `src/lib/strings.tsx`** — `"Digit {position} of {length}"`. A flat
  dictionary of finished sentences cannot express a sentence with a number in the
  middle of it, and concatenating the pieces in English order is the usual way to make
  that untranslatable: Korean says "6자리 중 3번째", moving the number. Named holes, no
  template engine — a hole with no value is left as written, so a half-finished
  translation shows `{length}` rather than `undefined`.

- **`test/keyboard.test.tsx`** — twelve tests covering the half of the accessibility
  audit list that does not need a person. Tab stays inside an open dialog; Dialog,
  AlertDialog and Sheet all return focus to the trigger; a combobox moves
  `aria-activedescendant` without moving focus off the input; Accordion, Collapsible,
  Toggle and Tabs report their state; a toolbar is one tab stop with arrow keys inside;
  a `Field` error reaches the control through `aria-describedby`, *after* the
  description. Every other test in this repo renders and reads an attribute, which
  cannot catch any of this — and all of it comes from Base UI, so it can regress on a
  version bump with nothing here changing.
  **In your copy:** nothing to do; no component changed.
- **`scripts/verify-tests.mjs`** (`npm run verify:tests`) — breaks one behaviour in
  `src/` at a time and expects the test that names it to fail. Three tests in this repo
  had been green with the behaviour deleted, so the discipline is a script now instead
  of a line of advice in CONTRIBUTING. Runs in CI. Twelve injections, all caught.

- **`@media (prefers-contrast: more)`** in `tokens.css`. Three tokens move and the rest
  stay: `--muted-foreground` to AAA (7:1), `--border` to the 3:1 that identifies a
  control, `--input` past it. Under the default accent only their lightness changes. Raising
  everything would flatten the difference between a heading and a hint, which is itself
  information.
  **In your copy:** re-copy `styles/tokens.css`. Nothing changes unless the reader has
  asked their OS for more contrast.
- **`@media print`** in `tokens.css`. A data app gets printed, and left alone it prints
  badly: the sidebar becomes a grey column down the page, a sideways-scrolling table
  prints only the columns that were in view, and the light theme spends toner on a
  near-white background. Now the palette flips to black on white in both themes,
  overlays and chrome are excluded, scrolling containers print whole, shadows drop, and
  rows, cards and headings do not break across a page. A dark page takes the light theme's
  value for every other colour, or its fills would print as dark boxes under black words and
  its status words too pale to read.
  **In your copy:** re-copy `styles/tokens.css` and `lib/toast.tsx` (the toast viewport
  and each toast gained a `data-slot`, which is what the print block hides them by). If
  your app has its own chrome to keep off the page, add it to the exclusion list. If you
  changed the light theme's colours, change them in the print block's two `.dark` rules too.
- **`scripts/check-selectors.mjs`** (`npm run check:selectors`) — a rule naming a
  `data-slot` no component emits never matches and never errors. That is how the print
  block above first shipped hiding a `[data-slot="toast"]` that did not exist: the only
  symptom would have been a bad printout, months later, on somebody else's paper. The
  check runs both directions — selectors with no markup, and `.dp-*` classes nothing
  uses.

- **`src/lib/strings.tsx`** — every word the components say on their own, in one
  dictionary instead of baked into twelve component files. `<StringsProvider>` is
  optional and partial: a component takes its prop, then the provider, then English,
  so an unfinished translation leaves the rest readable rather than blank.
  **In your copy:** re-copy the twelve files listed below along with
  `lib/strings.tsx`. Nothing changes visually or behaviourally if you never render the
  provider.
  Affected: `breadcrumb`, `citations`, `combobox`, `composer`, `conversation`,
  `dialog`, `number-field`, `pagination`, `password-input`, `sheet`, `sidebar`, plus
  `lib/toast.tsx` and `lib/confirm.tsx`.
- **RTL layout.** Ninety-three physical properties became logical ones — `ps-`,
  `pe-`, `ms-`, `me-`, `border-s`, `text-start` — and trailing-edge affordances moved
  from `right-*` to `end-*`. Centring (`left-1/2` with `-translate-x-1/2`) and the
  explicit `side="left" | "right"` props on `Sheet` and `Sidebar` stay physical on
  purpose. New `--dp-flip` token carries the sign for transforms, which have no logical
  equivalent.
  **In your copy:** re-copy the component files; nothing changes in LTR.
- **`Switch`'s thumb is positioned, not translated.** `inset-inline-start` resolves
  against the writing direction, where a transform does not — the thumb used to travel
  rightward in both and overshoot its track under `dir="rtl"`.
- **Dates in `templates/profile.tsx`** use `Intl.DateTimeFormat` and
  `Intl.RelativeTimeFormat` inside `<time datetime>`, instead of English strings.
- **Script-aware line breaking**: `word-break: keep-all` for `:lang(ko)`,
  `line-break: strict` for `:lang(ja)` and `:lang(zh)`, and CJK faces at the end of the
  font stack — `system-ui` is Segoe UI on Windows, which has no Hangul or kana.
- **`dir="auto"` on text the components did not write**: `Markdown` per block,
  `ConversationMessage`, `ErrorBox`'s message, and a `Citation`'s title and location.
- `check:tokens` gained a rule that fails on a literal `aria-label`, `title` or
  `placeholder` in `src/`, so the next component cannot reintroduce one. `templates/`
  is exempt: its words are example copy.

## [0.1.0] — 2026-09-10

The first release. `0.x` on purpose: the shape is settled enough to copy and use,
and not settled enough to promise it will not move. Read the entries below as the
upgrade path from a copy taken before this tag.

### Added

- **A smoke test that mounts every component** (`test/smoke.test.tsx`), overlays in
  their open state, with the case list checked against the directory so a new
  component cannot arrive without one. This is the bug class that already bit: a
  throw during render unmounts the whole tree, and wiring a component is not the
  same act as mounting one.
- **`test/security.test.tsx`** — the two properties `SECURITY.md` claims, asserted:
  nothing in the input becomes markup, and a URL in rendered text never becomes a
  link. `check:tokens` gained a rule that fails on `dangerouslySetInnerHTML`, so the
  first is enforced as well as tested.
- **`scripts/check-docs.mjs`** (`npm run check:docs`) — the README's countable claims,
  checked against the code. Three had already drifted; it caught a fourth of mine
  minutes after being written.
- `SECURITY.md`, `CODE_OF_CONDUCT.md`, issue and pull request templates, `.editorconfig`,
  `.nvmrc`, and the demo page's description, favicon and per-theme `theme-color`.
- **`templates/profile.tsx`** — the account screen the set had no version of: identity
  with a gradient initials avatar, a passkey list with per-device dates, active sessions
  with the current one named, and account deletion. Every destructive action goes through
  `useConfirm()`.
- **A user menu in the app shell.** `assistant-shell` had no sidebar footer at all;
  it now carries the avatar/name/email row and menu that every app shell has.
- **`sign-in` gained passkey and sign-in-link routes**, and was rebuilt to look like
  the rest of the system: the gradient runs under the card as a wash rather than
  appearing only on a 40px logo tile, the heading uses `.dp-gradient-text`, and the card
  sits on `.dp-elevated`. Five steps in one card, each of which moves focus to its own
  heading.
- **`templates/`** — three whole screens, copy-in like `src/`: `sign-in`,
  `settings`, `assistant-shell`. The gallery serves them at `#/t/<id>`.
  **In your copy:** additive, and optional — nothing in `src/` depends on them.
- **Component tests** (`npm test`, now Vitest + happy-dom): every overlay opens, `Field`
  associates label/hint/error, the composer respects IME composition, the reveal toggle
  cannot submit its form, pagination announces the current page. 48 tests total.
- **The gallery is deployed** to <https://lukesgood.github.io/deep-ui/> on every push to
  `main`.
- **Fifteen more primitives**, taking the set to 49: `slider`, `number-field`,
  `checkbox-group`, `otp-field`, `password-input`, `combobox`, `toggle`, `toggle-group`,
  `toolbar`, `meter`, `context-menu`, `preview-card`, `navigation-menu`, `menubar`,
  `pagination`. All but `pagination` wrap Base UI; `pagination` has no counterpart there
  because there is no behaviour to abstract, only semantics to get right.
  **In your copy:** additive.
- **An assistant panel's missing half.** `markdown.tsx` rendered model output and
  marked citations, but nothing held a conversation, took a prompt, or showed the
  sources a `[n]` pointed at. Now `conversation` (`Conversation`,
  `ConversationMessage`, `ConversationActions`, `ConversationPending`), `composer`
  (`Composer`, `ComposerInput`, `ComposerSubmit`) and `citations` (`Citations`,
  `Citation`), plus `hooks/use-stick-to-bottom.ts`. There is no panel shell — dock it
  with `Sidebar side="right"` or float it with `Sheet`.
  **In your copy:** additive.
- Tests moved from `node --test` to Vitest, so `.tsx` components can be tested at all —
  Node's native type stripping does not transform JSX. The supported Node range widened
  to 20.19+ as a result. **In your copy:** nothing; test tooling never leaves this repo.
- `Markdown` takes an optional `citationHref`. Omit it and `[n]` renders exactly as
  before; give it one and the marker becomes a same-page anchor.
  **In your copy:** no change unless you want the links.
- **Seven primitives**, taking the set from 24 to 31. All wrap Base UI rather than
  hand-rolling behaviour:
  - **`field`** — `Field`, `FieldLabel`, `FieldControl`, `FieldDescription`, `FieldError`,
    `Fieldset`, `FieldsetLegend`, `Form`. The biggest hole in the set: there was no way to
    associate a label, a hint and an error with a control, so every screen did it by hand.
  - **`popover`**, **`radio-group`**, **`avatar`**, **`progress`**, **`scroll-area`**,
    **`accordion`**.
  **In your copy:** additive — nothing existing changed. Copy the files you want.
- **A stacking ladder**: `--dp-z-raised` (10), `-sticky` (30), `-backdrop` (40), `-modal`
  (50), `-popover` (60), `-tooltip` (70), `-toast` (80).
  **In your copy:** if you wrote your own overlay at `z-50`, it now ties with dialogs.
  Put it on a rung.
- **`prefers-reduced-motion` support**, as a blanket rule in `tokens.css`. The motion
  comes from three places at once — Tailwind transitions, `tw-animate-css` enter/exit
  animations, and the `shake` keyframe — and none of them route through a variable that
  could simply be zeroed.
  **In your copy:** picked up with `tokens.css`; drop any per-component guard you added.
- **`text-2xs`** (11px), one step below Tailwind's floor, for dense UI.
- `scripts/check-tokens.mjs` (`npm run check:tokens`) — fails on literal palette colours,
  hex literals, raw z-index and one-off type sizes in `src/`, with a documented exception
  list.
- `--dp-good-text`, `--dp-warn-text`, `--dp-bad-text` — a second step for the status
  triad, for text. The existing `--dp-*` tokens keep their meaning as the solid step
  for fills, borders and icons.
  **In your copy:** anywhere you wrote status colour on *words*, switch to the
  `-text` token. `text-[var(--dp-warn)]` → `text-[var(--dp-warn-text)]`.
- `scripts/check-contrast.mjs` (`npm run check:contrast`) — measures 224
  foreground/background pairs across both themes, straight out of `tokens.css`.
- Tests for the Markdown parser (`npm test`), run by `node --test` with no transpile
  step. Requires Node 22.18+.
- GitHub Actions CI: typecheck, tests, contrast, demo build, on Node 22 and 24.
- `examples/demo` — a Vite gallery rendering every token and primitive, importing
  `../../src` directly so it cannot drift from the source.
- `LICENSE` (MIT), `CONTRIBUTING.md`, and a Credits section naming shadcn/ui, Base UI,
  Lucide, cva, Tailwind and tw-animate-css.

### Changed

- **Renamed from DataPond to Deep.** `--dp-*` and `.dp-*` are unchanged — `dp` is now
  short for *deep*. **In your copy:** nothing to do.
- **The light palette was retuned for WCAG AA**, holding hue and saturation and moving
  only lightness. **In your copy:** these are token values, so a copy of `tokens.css`
  picks them up wholesale.
  - `--primary` `#0894ac` → `#066c7d` (white label on the filled button was 3.59:1)
  - `--destructive` `#e11d48` → `#bd183c` (text on the tinted button was 4.00:1)
  - `--dp-warn` `#e08a00` → `#c17700`, `--dp-good` `#0f9d6c` → `#0f9b6b` (icons
    below 3:1)
  - `--dp-managed` `#0e7490` → `#0d6b85`
  - `--dp-aqua`, `--ring`, `--sidebar-primary`, `--sidebar-ring` follow `--primary`
- **The chart ramp was respaced by hue** in both themes. The old ramp had two teals
  three degrees apart — one series, as far as a reader is concerned — and two of the
  five fell below 3:1 in the light theme. The five are now at least 53 degrees apart
  and all clear 3:1.
  **In your copy:** if you hardcoded a series colour anywhere instead of reading
  `--chart-n`, re-check it.
- `Card` moved from `React.forwardRef` to the `data-slot` convention the other 23
  primitives use. Its markup and classes are unchanged.
  **In your copy:** drop-in, unless you were passing `ref` in a way that depended on
  `forwardRef` specifically.
- `Toast` now paints from tokens, announces (`role="alert"` for errors, `role="status"`
  otherwise), labels its close button, and clears its timers on unmount.
- Every overlay moved off `z-50` onto the ladder: dialog, alert dialog and sheet split
  into backdrop and modal rungs; dropdown and select onto popover, so a menu opened inside
  a dialog clears it; tooltip and toast above both.
- The five one-off type sizes (`text-[10px]`, `[11px]`, `[13px]`, `[0.8rem]`) collapsed
  onto `text-2xs` / `text-xs`. `text-[0.9em]` on inline code stays — it is sized against
  its parent.
- The Markdown parser's doc comment was rewritten — it carried internal product
  narrative that meant nothing outside the original codebase.

### Fixed

- **Four accessibility defects that did not need an audit to find.**
  - `Tooltip` content is now announced: the popup carries `role="tooltip"` and an id,
    and the trigger points at it with `aria-describedby` while open. Previously the
    text reached nobody using a screen reader.
  - `Markdown` renders `#` as a real heading (`<h3>`–`<h6>`, from the new
    `baseHeadingLevel`, default 3) instead of a styled `<p>`, so a long answer can be
    navigated by structure. Visuals are unchanged.
  - `Skeleton` is `aria-hidden` — a row of grey rectangles is a picture of loading,
    not information.
  - `TableHead` defaults to `scope="col"`.
  **In your copy:** re-copy those four files. `Markdown` gains an optional prop and
  changes the element it renders for headings; nothing else moves.
- **A menu label without a group no longer takes the page down.** `DropdownMenuLabel`
  and `ContextMenuLabel` are Base UI group labels, which throw outside a group — and a
  throw during render unmounts the whole React tree. They now supply their own group
  when they have none, so the mistake is not available to make. Previously this was
  only documented in a comment.
  **In your copy:** re-copy `dropdown-menu.tsx` and `context-menu.tsx`; existing
  `<DropdownMenuGroup>` wrapping stays correct and does not nest.
- **`--input` now clears 3:1** (light `#d3e0e3` → `#628f9a`, dark alpha `0.13` → `0.335`),
  and the contrast checker asserts it rather than excusing it. A field's border is what
  identifies the field, which is what WCAG 1.4.11 is about. `--border` is unchanged: it
  draws structure, not controls.
  **In your copy:** token values, so re-copying `tokens.css` is the whole change.
- The demo's Tailwind scan covered `src/` but not `templates/`, so a class used only
  in a template was tree-shaken: the sign-in card rendered with no padding at all.
  Both trees are scanned now, and `check-tokens` lints both too.

- **`DropdownMenuLabel` crashed the whole app when used without a `DropdownMenuGroup`.**
  It is Base UI's `Menu.GroupLabel`, which throws outside a group — and a throw during
  render unmounts the entire React tree, not just the menu. Present since the original
  extraction; found by opening every menu in the gallery rather than trusting that it
  rendered.
  **In your copy:** wrap the label and its items in `<DropdownMenuGroup>`. Both
  components now say so in a comment.
- `Collapsible` was a bare re-export with no `data-slot`, the last file outside the
  convention, so `has-data-[slot=…]` selectors missed it. Its panel now animates its
  height like `Accordion` does.
- `Skeleton` was filled with a hardcoded `bg-slate-800/50`, which rendered as a dark
  block in the light theme. Now `bg-foreground/10`, which reads on any surface in
  either theme.
- `ErrorBox` rendered in `--dp-warn` (amber). It is an error box; it now uses
  `--dp-bad` with `--dp-bad-text`.
- `Toast` leaked its `setTimeout` timers when the provider unmounted, and generated
  ids with `Math.random().toString(36).substring(7)`, which can collide.
- `tokens.css` documented its own import path as `./datapond/tokens.css` while the
  README said `./tokens.css`.
- `scripts/check-contrast.mjs` read only the first `:root` block, so a stylesheet that
  opens `:root` twice would have been measured against the wrong half.

### Where this came from

Extracted from [DataPond](https://github.com/lukesgood/datapond) on 31 August 2026 as
theme tokens plus 24 primitives. That snapshot was never tagged or released, so it is
part of this release rather than a version of its own.

[0.2.0]: https://github.com/lukesgood/deep-ui/releases/tag/v0.2.0
[0.1.0]: https://github.com/lukesgood/deep-ui/releases/tag/v0.1.0
