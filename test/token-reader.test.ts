// @vitest-environment node
// Same reason as palette.test.ts: a file read and string work, no DOM, and happy-dom's
// own URL cannot resolve the file: URL the reader locates tokens.css with.
import { readFileSync } from "node:fs"

import { describe, expect, test } from "vitest"

import { contrast, hex, readStages, readThemes, resolveTokens, TOKENS } from "../scripts/lib/tokens.mjs"

/** The reader behind `check:contrast` and `check:palette`. When it disagrees with the
 *  browser about which declaration wins, both checks measure a palette nobody sees and
 *  report it green. */

type Tokens = ReturnType<typeof resolveTokens>

const hexOf = (t: Tokens, name: string) => hex(t[name])

const real = readFileSync(TOKENS, "utf8")
const at = (state: Parameters<typeof resolveTokens>[1]) => resolveTokens(real, state)

test("reading the real stylesheet gives the four palettes it always gave, then each under indigo", () => {
  expect(readThemes().map(([n]) => n)).toEqual([
    "light", "dark", "light, prefers-contrast: more", "dark, prefers-contrast: more",
    "light, indigo", "dark, indigo",
    "light, indigo, prefers-contrast: more", "dark, indigo, prefers-contrast: more",
  ])
  const [[, light], [, dark]] = readThemes()
  expect(hexOf(light, "--primary")).toBe("#066c7d")
  expect(hexOf(dark, "--primary")).toBe("#22c3d6")
})

test("indigo keeps its hands off everything dark leaves alone", () => {
  const dark = at({ dark: true }), both = at({ dark: true, accent: "indigo" })
  for (const n of ["--muted-foreground", "--border", "--input", "--sidebar-border"])
    expect(both[n], n).toEqual(dark[n])
  expect(hex(both["--primary"])).toBe("#929bff")
  expect(hex(both["--background"])).toBe("#0a0f20")
})

test("prefers-contrast still wins under an accent", () => {
  for (const dark of [false, true])
    for (const n of ["--muted-foreground", "--border", "--input", "--sidebar-border"])
      expect(at({ dark, accent: "indigo", more: true })[n], n).toEqual(at({ dark, more: true })[n])
})

/** Every token the print block sets on the root, read from the file so that a token
 *  added there is covered without anyone remembering to add it here. */
const paperTokens = [
  ...(real.match(/@media print \{\s*:root,[^{]*\{([^}]*)\}/)?.[1] ?? "").matchAll(/(--[\w-]+)\s*:/g),
].map((m) => m[1])

test("paper is paper under every accent and theme", () => {
  expect(paperTokens).toEqual(expect.arrayContaining(["--background", "--input", "--dp-stage", "--dp-stage-raised"]))
  for (const dark of [false, true]) {
    const t = at({ dark, accent: "indigo", print: true })
    expect(hex(t["--background"])).toBe("#ffffff")
    expect(hex(t["--foreground"])).toBe("#000000")
    expect(hex(t["--card-foreground"])).toBe("#000000")
    expect(hex(t["--dp-stage"])).toBe("#ffffff")
    expect(hex(t["--dp-stage-raised"])).toBe("#ffffff")
    for (const n of paperTokens) expect(t[n], n).toEqual(at({ dark, print: true })[n])
  }
})

/** The names in the first block that starts with `opening`, read from the file for the
 *  same reason as `paperTokens`. */
const declaredIn = (opening: string) => {
  const from = real.indexOf(opening)
  expect(from, opening).toBeGreaterThan(-1)
  return [...real.slice(from, real.indexOf("}", from)).matchAll(/^\s*(--[\w-]+)\s*:/gm)].map((m) => m[1])
}

test("a light page prints in its own colours, but for the ones the shared rule sets", () => {
  const PAPER: Record<string, string> = {
    "--background": "#ffffff", "--foreground": "#000000", "--card": "#ffffff", "--card-foreground": "#000000",
    "--muted-foreground": "#333333", "--border": "#999999", "--input": "#999999",
    "--dp-stage": "#ffffff", "--dp-stage-raised": "#ffffff",
  }
  expect(paperTokens.toSorted()).toEqual(Object.keys(PAPER).toSorted())
  for (const accent of [undefined, "indigo"] as const) for (const more of [false, true]) {
    const screen = at({ accent, more }), paper = at({ accent, more, print: true })
    expect(Object.keys(paper)).toEqual(Object.keys(screen))
    for (const n of Object.keys(paper)) {
      if (n in PAPER) expect(hexOf(paper, n), n).toBe(PAPER[n])
      else expect(paper[n], n).toEqual(screen[n])
    }
  }
})

/** The print block repeats the light theme's values for a dark page, since CSS cannot
 *  point at another rule's. This is what notices when one of the two moves alone, and
 *  when a token is added to .dark and forgotten on paper. */
test("a dark page prints exactly as the light one does", () => {
  for (const accent of [undefined, "indigo"] as const) {
    const light = at({ accent, print: true }), dark = at({ dark: true, accent, print: true })
    expect(Object.keys(dark).toSorted()).toEqual(Object.keys(light).toSorted())
    for (const n of Object.keys(light)) expect(dark[n], `${n}, ${accent ?? "aqua"}`).toEqual(light[n])
    // More contrast sets its own dark values, and paper has to come after those too.
    const more = at({ dark: true, accent, more: true, print: true })
    for (const n of Object.keys(light)) expect(more[n], `${n}, more`).toEqual(light[n])
  }
  // Not a colour the reader can parse, so it is compared as written.
  const gradients = [...real.matchAll(/--dp-gradient:\s*([^;]+);/g)].map((m) => m[1])
  expect(gradients).toHaveLength(3)
  expect(gradients[2]).toBe(gradients[0])
})

test("a dark page is legible on paper", () => {
  // The grounds check:contrast holds the light theme to, and for words the fills as well.
  const grounds = ["--background", "--card", "--muted", "--sidebar"]
  const fills = ["--popover", "--secondary", "--accent", "--sidebar-accent"]
  const ink = [
    "--foreground", "--card-foreground", "--popover-foreground", "--secondary-foreground", "--accent-foreground",
    "--muted-foreground", "--primary", "--destructive", "--sidebar-foreground", "--sidebar-primary",
    "--sidebar-accent-foreground", "--dp-good-text", "--dp-warn-text", "--dp-bad-text", "--dp-managed",
  ]
  // --border and --input are left out: the shared rule makes both #999999 on every page,
  // which is 2.85:1 on white, and that is how a light page has always printed.
  const shapes = [
    "--ring", "--sidebar-ring", "--dp-accent", "--dp-aqua", "--dp-good", "--dp-warn", "--dp-bad", "--dp-done",
    "--dp-idle", "--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5",
  ]
  for (const accent of [undefined, "indigo"] as const) for (const more of [false, true]) {
    const t = at({ dark: true, accent, more, print: true })
    for (const g of [...grounds, ...fills]) for (const n of ink)
      expect(contrast(t[n], t[g]), `${n} on ${g}`).toBeGreaterThanOrEqual(4.5)
    for (const g of grounds) for (const n of shapes)
      expect(contrast(t[n], t[g]), `${n} on ${g}`).toBeGreaterThanOrEqual(3)
    for (const n of ["--primary", "--sidebar-primary"])
      expect(contrast(t[`${n}-foreground`], t[n]), n).toBeGreaterThanOrEqual(4.5)
  }
})

test("the stage is the same under every accent", () => {
  const tokens = declaredIn("\n.dp-stage {")
  // What the accent moves has to be among them, or the stage would inherit it. Popups are
  // never drawn inside, so their two tokens are left to the page.
  const moved = declaredIn("\n:root:not(.dark)[data-dp-accent").filter((n) => !n.startsWith("--popover"))
  expect(tokens).toEqual(expect.arrayContaining(moved))
  for (const dark of [false, true]) for (const more of [false, true]) for (const print of [false, true]) {
    const state = { dark, more, print, stage: true }
    const aqua = at(state), indigo = at({ ...state, accent: "indigo" })
    for (const n of tokens) {
      expect(aqua[n], n).toBeDefined()
      expect(indigo[n], n).toEqual(aqua[n])
    }
  }
})

test("the bar on a chosen row shows on the row's own fill", () => {
  for (const [name, t] of readThemes())
    for (const ground of ["--accent", "--card"])
      expect(contrast(t["--primary"], t[ground]), `${name}, ${ground}`).toBeGreaterThanOrEqual(3)
})

test("the bottom inset is zero until something is pinned there", () => {
  // The first of them is the default; the others are the tab bar's, and paper's.
  const [first, ...rest] = [...real.matchAll(/([^{}]*)\{[^{}]*?--dp-bottom-inset:\s*([^;]+);/g)]
  expect(first[1].trim().endsWith(":root")).toBe(true)
  expect(first[2]).toBe("0px")
  expect(rest.length).toBeGreaterThan(0)
  for (const [, selector] of rest) expect(selector).toContain('[data-slot="app-tab-bar"]')
})

test("the stage stands on the ground its page gives it", () => {
  for (const [dark, stage, raised] of [[false, "#0a1230", "#182347"], [true, "#050817", "#121a35"]] as const) {
    const t = at({ dark, stage: true })
    for (const n of ["--background", "--card", "--sidebar"]) expect(hex(t[n]), n).toBe(stage)
    for (const n of ["--muted", "--secondary", "--accent", "--sidebar-accent"]) expect(hex(t[n]), n).toBe(raised)
  }
})

test("a printed stage is dark ink on white", () => {
  for (const dark of [false, true]) for (const accent of [undefined, "indigo"] as const) {
    const t = at({ dark, accent, print: true, stage: true })
    expect(hex(t["--dp-stage"])).toBe("#ffffff")
    expect(hex(t["--background"])).toBe("#ffffff")
    for (const n of ["--foreground", "--muted-foreground", "--primary", "--destructive",
      "--sidebar-foreground", "--dp-good-text", "--dp-warn-text", "--dp-bad-text", "--dp-managed"])
      expect(contrast(t[n], t["--background"]), n).toBeGreaterThanOrEqual(4.5)
  }
})

test("a printed stage stays legible on its own fills, and shows its shapes", () => {
  for (const dark of [false, true]) for (const more of [false, true]) {
    const t = at({ dark, more, print: true, stage: true })
    for (const n of ["--card", "--secondary", "--accent", "--primary", "--sidebar-accent", "--sidebar-primary"])
      expect(contrast(t[`${n}-foreground`], t[n]), n).toBeGreaterThanOrEqual(4.5)
    for (const n of ["--ring", "--dp-accent", "--dp-good", "--dp-warn", "--dp-bad", "--dp-done", "--dp-idle"])
      expect(contrast(t[n], t["--background"]), n).toBeGreaterThanOrEqual(3)
    // More contrast moves the same borders, and paper has to come after it.
    for (const n of ["--border", "--sidebar-border", "--input"]) expect(hex(t[n]), n).toBe("#999999")
  }
})

test("the stage has a palette of its own for each theme and each contrast", () => {
  const stages = readStages()
  expect(stages.map(([n]) => n)).toEqual([
    "stage, light", "stage, dark",
    "stage, light, prefers-contrast: more", "stage, dark, prefers-contrast: more",
  ])
  expect(stages.map(([, t]) => hex(t["--border"]))).toEqual(["#2b3764", "#2b3764", "#7f8cbb", "#7f8cbb"])
})

test("the accent token moves and --dp-aqua does not", () => {
  expect(hex(at({ accent: "indigo" })["--dp-accent"])).toBe("#4f46e5")
  expect(hex(at({ accent: "indigo" })["--dp-aqua"])).toBe("#066c7d")
})

test("a light accent without :not(.dark) leaks into dark", () => {
  const leaky = `:root { --border: #111111; } .dark { --border: #222222; }
    [data-dp-accent="indigo"] { --border: #333333; }`
  const guarded = leaky.replace("[data-dp", ":root:not(.dark)[data-dp")
  expect(hexOf(resolveTokens(leaky, { dark: true, accent: "indigo" }), "--border")).toBe("#333333")
  expect(hexOf(resolveTokens(guarded, { dark: true, accent: "indigo" }), "--border")).toBe("#222222")
})

test("a contrast override that forgets the accent selector loses to it", () => {
  const forgot = `:root { --border: #111111; }
    :root:not(.dark)[data-dp-accent="indigo"] { --border: #333333; }
    @media (prefers-contrast: more) { :root { --border: #000000; } }`
  const fixed = forgot.replace("{ :root {", `{ :root, :root:not(.dark)[data-dp-accent="indigo"] {`)
  const state = { accent: "indigo", more: true } as const
  expect(hexOf(resolveTokens(forgot, state), "--border")).toBe("#333333")
  expect(hexOf(resolveTokens(fixed, state), "--border")).toBe("#000000")
})

test("a stage follows var() to the value its page gives it", () => {
  const s = `:root { --dp-stage: #0a1230; } .dark { --dp-stage: #050817; }
    .dp-stage { --background: var(--dp-stage); }`
  expect(hexOf(resolveTokens(s, { stage: true }), "--background")).toBe("#0a1230")
  expect(hexOf(resolveTokens(s, { stage: true, dark: true }), "--background")).toBe("#050817")
})

test("every matching media block is read, not only the first", () => {
  const s = `:root { --border: #111111; --input: #111111; }
    @media (prefers-contrast: more) { :root { --border: #000000; } }
    @media (prefers-contrast: more) { :root { --input: #000000; } }`
  const t = resolveTokens(s, { more: true })
  expect([hexOf(t, "--border"), hexOf(t, "--input")]).toEqual(["#000000", "#000000"])
})

test("a colour set somewhere it cannot follow is an error, not a skip", () => {
  expect(() => resolveTokens(`.card > * { --border: #111111; }`)).toThrow("unsupported selector")
  expect(() => resolveTokens(`@media (min-width: 1px) { :root { --border: #111111; } }`)).toThrow("unsupported at-rule")
  expect(() => resolveTokens(`.dp-num { font-variant-numeric: tabular-nums; }`)).not.toThrow()
})

test("a variable that refers to itself is unparsed", () => {
  const t = resolveTokens(`:root { --border: var(--input); --input: var(--border); }`)
  expect(t["--border"]).toHaveProperty("unparsed")
})

describe("which declaration wins", () => {
  test("at equal specificity the later one, whatever the class order", () => {
    const s = `.dark { --border: #222222; } :root { --border: #111111; }`
    expect(hexOf(resolveTokens(s, { dark: true }), "--border")).toBe("#111111")
  })

  test("in a selector list, the most specific selector that matches counts", () => {
    const s = `:root, :root.dark { --border: #222222; } .dark { --border: #111111; }`
    expect(hexOf(resolveTokens(s, { dark: true }), "--border")).toBe("#222222")
  })

  test("!important beats specificity", () => {
    const s = `:root { --border: #111111 !important; } :root.dark { --border: #222222; }`
    expect(hexOf(resolveTokens(s, { dark: true }), "--border")).toBe("#111111")
  })

  test("dark keeps a root value it does not restate", () => {
    const s = `:root { --border: #111111; } .dark { --input: #222222; }`
    expect(hexOf(resolveTokens(s, { dark: true }), "--border")).toBe("#111111")
  })

  test("a media block applies only in its own state", () => {
    const s = `:root { --border: #111111; }
      @media print { :root, .dark { --border: #999999; } }
      @media (prefers-contrast: more) { :root { --border: #000000; } }`
    expect(hexOf(resolveTokens(s), "--border")).toBe("#111111")
    expect(hexOf(resolveTokens(s, { print: true }), "--border")).toBe("#999999")
    expect(hexOf(resolveTokens(s, { more: true }), "--border")).toBe("#000000")
  })
})

describe("the stage inherits, it is not another rule on the root", () => {
  test("its own value wins over a more specific, important one above it", () => {
    const s = `.dp-stage { --border: #333333; }
      :root:not(.dark)[data-dp-accent="indigo"] { --border: #111111 !important; }`
    const state = { accent: "indigo", stage: true } as const
    expect(hexOf(resolveTokens(s, state), "--border")).toBe("#333333")
  })

  test("a var() declared at the root keeps the root's answer", () => {
    const s = `:root { --background: #111111; --card: var(--background); }
      .dp-stage { --background: #333333; --popover: var(--background); }`
    const t = resolveTokens(s, { stage: true })
    expect([hexOf(t, "--card"), hexOf(t, "--popover")]).toEqual(["#111111", "#333333"])
  })

  test("without a stage, its rules touch nothing", () => {
    const s = `:root { --border: #111111; } .dp-stage { --border: #333333; }`
    expect(hexOf(resolveTokens(s), "--border")).toBe("#111111")
  })
})

describe("var()", () => {
  test("falls back only when the name has no usable value", () => {
    const s = `:root { --ring: #111111; --border: var(--ring, #222222);
      --input: var(--missing, var(--ring)); --card: var(--missing); }`
    const t = resolveTokens(s)
    expect([hexOf(t, "--border"), hexOf(t, "--input")]).toEqual(["#111111", "#111111"])
    expect(t["--card"]).toEqual({ unparsed: "var(--missing)" })
  })

  test("reaches inside a function", () => {
    const t = resolveTokens(`:root { --ink: 1 2 3; --border: rgb(var(--ink) / 0.5); }`)
    expect(t["--border"]).toEqual([1, 2, 3, 0.5])
  })

  test("a fallback does not rescue a member of a cycle, but does rescue an outsider", () => {
    const t = resolveTokens(`:root { --border: var(--input, #111111); --input: var(--border);
      --card: var(--border, #222222); }`)
    expect(t["--border"]).toHaveProperty("unparsed")
    expect(hexOf(t, "--card")).toBe("#222222")
  })
})

describe("reading the file", () => {
  test("braces, quotes and selectors in a comment are not rules", () => {
    const s = `/* it's not .dark { --border: #222222; } */
      :root { --border: /* } */ #111111; }`
    expect(hexOf(resolveTokens(s, { dark: true }), "--border")).toBe("#111111")
  })

  test("the last declaration may drop its semicolon, and a value may span lines", () => {
    const t = resolveTokens(`:root{--input:\n rgb(1 2 3\n / 0.5);--border:#111111}`)
    expect(t["--input"]).toEqual([1, 2, 3, 0.5])
    expect(hexOf(t, "--border")).toBe("#111111")
  })

  test("a block that never closes is an error", () => {
    expect(() => resolveTokens(`:root { --border: #111111;`)).toThrow("unterminated")
  })

  test("a comma excuses a font stack, not a colour", () => {
    const t = resolveTokens(`:root { --border: hsl(1, 2%, 3%); --dp-font: Inter, sans-serif; }`)
    expect(t).toEqual({ "--border": { unparsed: "hsl(1, 2%, 3%)" } })
  })

  test("an unreadable colour is reported, an empty one included", () => {
    const t = resolveTokens(`:root { --border: oklch(0.5 0.1 200); --input: ; --radius: 1rem; }`)
    expect(t["--border"]).toEqual({ unparsed: "oklch(0.5 0.1 200)" })
    // The checkers ask `value.unparsed`, so an empty string there would read as fine.
    expect(t["--input"]).toEqual({ unparsed: "(empty)" })
    expect(t).not.toHaveProperty("--radius")
  })
})

describe("shapes it does not follow", () => {
  test.each([
    [`@layer base { :root { --border: #111111; } }`, "unsupported at-rule: @layer base"],
    [`@media print, screen { :root { --border: #111111; } }`, "unsupported at-rule: @media print, screen"],
    [`.dark { @media print { --border: #111111; } }`, "unsupported at-rule: @media print"],
    [`:root { &.dark { --border: #111111; } }`, "unsupported selector: &.dark"],
    [`:root, .card { --border: #111111; }`, "unsupported selector: .card"],
    [`.dark .dp-stage { --border: #111111; }`, "unsupported selector: .dark .dp-stage"],
    [`.dark.dp-stage { --border: #111111; }`, "unsupported selector: .dark.dp-stage"],
    [`[data-dp-accent="rose"] { --border: #111111; }`, "unsupported selector: [data-dp-accent=\"rose\"]"],
  ])("%s", (css, message) => {
    // In every state: an error that waits for the right palette is a skip in the others.
    expect(() => resolveTokens(css)).toThrow(message)
  })

  // None of these names says "colour"; each is one because a colour token reads it.
  test.each([
    [
      `:root { --dp-stage: #0a1230; } .dark.dp-stage { --dp-stage: #ffffff; }
        .dp-stage { --background: var(--dp-stage); }`,
      "unsupported selector: .dark.dp-stage",
    ],
    [
      `:root { --brand: #111111; --primary: var(--brand); }
        @media (min-width: 1px) { :root { --brand: #ffffff; } }`,
      "unsupported at-rule: @media (min-width: 1px)",
    ],
    [
      `:root { --base: #111111; --brand: var(--base); --primary: var(--missing, var(--brand)); }
        .card { --base: #ffffff; }`,
      "unsupported selector: .card",
    ],
  ])("a variable that feeds a colour counts as one: %s", (css, message) => {
    expect(() => resolveTokens(css)).toThrow(message)
  })

  test("are ignored when no colour depends on them", () => {
    const s = `@import "x.css"; @theme inline { --color-border: var(--border); }
      @layer base { h1, h2 { letter-spacing: 0; } }
      :root:dir(rtl), [dir="rtl"] { --dp-flip: -1; }
      @keyframes a { 0%, 100% { opacity: 0; } }
      :root { --border: #111111; }`
    expect(resolveTokens(s)).toEqual({ "--border": [17, 17, 17, 1] })
  })

  test("a stylesheet with no dark palette is an error, not light measured twice", () => {
    expect(() => readThemes(`:root { --border: #111111; }`)).toThrow(".dark block not found")
  })

  test("a stylesheet with no stage is an error, not the page measured again", () => {
    const s = `:root { --border: #111111; } .dark { --border: #222222; }`
    expect(() => readStages(s)).toThrow(".dp-stage block not found")
  })
})
