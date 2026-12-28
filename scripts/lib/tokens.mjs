/**
 * Reads the palettes out of src/styles/tokens.css — the real values, not a copy.
 *
 * Shared by the two palette checkers, `check-contrast.mjs` and `check-palette.mjs`,
 * so they cannot disagree about what a token's value is. A second parser would be a
 * second place for "which block did that come from" to go wrong.
 *
 * It answers the question the browser answers: given a state — dark, an accent, more
 * contrast, paper, inside a stage — which declaration wins, and what does its `var()`
 * come to? It follows only the shapes this stylesheet uses for colour:
 *
 *   selectors  `:root`, `.dark`, `:not(.dark)`, `[data-dp-accent="indigo"]`, any of
 *              those joined into one compound, `.dp-stage` alone, and comma lists
 *   at-rules   `@media (prefers-contrast: more)` and `@media print`, any number of each
 *
 * A colour token, or a variable one reads, set anywhere else — another selector, another
 * query, a `@layer`, a nested rule — throws. Skipping it would measure a palette the
 * browser does not show.
 * A rule that sets no colour token may have any shape; it is not read.
 *
 * Nothing here decides pass or fail. A token whose value it cannot read comes back
 * as `{ unparsed }`, and it is the checker's job to treat that as a failure.
 */

import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

export const TOKENS = fileURLToPath(new URL("../../src/styles/tokens.css", import.meta.url))

/* ── colour ───────────────────────────────────────────────────────────────── */

/** #rgb / #rrggbb / rgb(r g b) / rgb(r g b / a) -> [r, g, b, a]. */
export function parseColor(raw) {
  const v = raw.trim()
  let m = v.match(/^#([0-9a-f]{3})$/i)
  if (m) return [...[...m[1]].map((c) => parseInt(c + c, 16)), 1]
  m = v.match(/^#([0-9a-f]{6})$/i)
  if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)).concat(1)
  m = v.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[/,]\s*([\d.]+%?))?\s*\)$/i)
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4])
    return [+m[1], +m[2], +m[3], a]
  }
  return null
}

/** Composite a possibly-translucent colour onto an opaque one. */
export function over(fg, bg) {
  const a = fg[3]
  return [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a)).concat(1)
}

export const hex = (c) =>
  "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")

const channel = (c) => {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

const luminance = ([r, g, b]) =>
  0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)

/** WCAG 2.1 contrast ratio. Both colours are composited onto `ground` first, so
 *  a translucent border is measured as it is actually seen. */
export function contrast(fg, bg, ground = bg) {
  const a = luminance(over(fg, ground))
  const b = luminance(over(bg, ground))
  const [hi, lo] = a > b ? [a, b] : [b, a]
  return (hi + 0.05) / (lo + 0.05)
}

/* ── parsing ──────────────────────────────────────────────────────────────── */

/**
 * @typedef {number[]} Color `[r, g, b, a]`, channels 0–255 and alpha 0–1.
 * @typedef {{ dark?: boolean, accent?: "indigo", more?: boolean, print?: boolean, stage?: boolean }} State
 * @typedef {{ name: string, value: string, important: boolean }} Declaration
 * @typedef {{ prelude: string, declarations: Declaration[], children: Block[] }} Block
 * @typedef {{ root: boolean, dark: boolean, accent?: string, stage: boolean }} Element
 * @typedef {{ media: ("more" | "print")[], selectors: string[][], declarations: Declaration[] }} Rule
 * @typedef {{ value: string | null, source: string }} Computed `value` is null when the
 *   declaration came to nothing: a missing name or a cycle. `source` is what was written.
 */

/** Names that must hold a colour, so an unreadable value is worth reporting. */
const COLOR_NAME =
  /^--(dp-)?(background|foreground|card|popover|primary|secondary|muted|accent|destructive|border|input|ring|sidebar|chart|good|warn|bad|managed|aqua|done|idle|stage)/

/** Comments out, strings kept: this file's prose is full of braces and apostrophes,
 *  and a string may hold what looks like a comment. */
const stripComments = (/** @type {string} */ css) =>
  css.replace(/"(?:\\[^]|[^"\\])*"|'(?:\\[^]|[^'\\])*'|\/\*[^]*?(?:\*\/|$)/g, (m) =>
    m.startsWith("/*") ? " " : m
  )

/** @type {Record<string, string>} */
const CLOSER = { "(": ")", "[": "]", "{": "}", '"': '"', "'": "'" }

/** The index just past the group or string that opens at `start`.
 *  @param {string} text @param {number} start @returns {number} */
function skipGroup(text, start) {
  const closer = CLOSER[text[start]]
  const quoted = closer === text[start]
  for (let i = start + 1; i < text.length; ) {
    const c = text[i]
    if (c === closer) return i + 1
    if (c === "\\") i += 2
    else if (quoted) i++
    else if (c in CLOSER) i = skipGroup(text, i)
    else if (")]}".includes(c)) break
    else i++
  }
  throw new Error(`unterminated ${text.slice(start, start + 40).trim()} in tokens.css`)
}

/** Where `separator` occurs outside any group or string.
 *  @param {string} text @param {string} separator */
function splitTop(text, separator) {
  const parts = []
  let from = 0
  for (let i = 0; i < text.length; ) {
    if (text[i] === separator) {
      parts.push(text.slice(from, i))
      from = ++i
    } else if (text[i] in CLOSER) i = skipGroup(text, i)
    else i += text[i] === "\\" ? 2 : 1
  }
  return [...parts, text.slice(from)]
}

/** One block's custom properties and nested blocks. `body` excludes its own braces.
 *  @param {string} prelude @param {string} body @returns {Block} */
function parseBlock(prelude, body) {
  /** @type {Block} */
  const block = { prelude, declarations: [], children: [] }

  const statement = (/** @type {string} */ text) => {
    const m = text.match(/^\s*(--[\w-]+)\s*:([^]*)$/)
    if (!m) return // an ordinary property, `@apply`, `@import`
    const value = m[2].replace(/!\s*important\s*$/i, "")
    block.declarations.push({
      name: m[1], value: value.trim(), important: value.length !== m[2].length,
    })
  }

  let from = 0
  for (let i = 0; i < body.length; ) {
    const c = body[i]
    if (c === ";") {
      statement(body.slice(from, i))
      from = ++i
    } else if (c === "{" && !/^\s*--[\w-]+\s*:/.test(body.slice(from, i))) {
      const end = skipGroup(body, i)
      block.children.push(parseBlock(body.slice(from, i).trim(), body.slice(i + 1, end - 1)))
      from = i = end
    } else if (c in CLOSER) i = skipGroup(body, i)
    else if (")]}".includes(c)) throw new Error(`unbalanced ${c} in tokens.css`)
    else i += c === "\\" ? 2 : 1
  }
  statement(body.slice(from)) // the last declaration may drop its semicolon
  return block
}

/** The names a value reads through `var()`, fallbacks included.
 *  @param {string} value */
const varRefs = (value) =>
  [...value.matchAll(/(?<![\w-])var\(\s*(--[\w-]+)/gi)].map((m) => m[1])

/** Every name a colour depends on: the colour tokens, and whatever they reach through
 *  `var()`. A `--brand` behind `--primary` decides a colour as surely as `--primary`
 *  does, and nothing in its name says so. References are taken from every declaration,
 *  not just the winning ones, because which one wins depends on the state.
 *  @param {Block} sheet */
function colorNames(sheet) {
  /** @type {Map<string, string[]>} */
  const refs = new Map()
  const visit = (/** @type {Block} */ block) => {
    for (const { name, value } of block.declarations) {
      refs.set(name, [...(refs.get(name) ?? []), ...varRefs(value)])
    }
    block.children.forEach(visit)
  }
  visit(sheet)

  // A Set hands its loop the names added during it, so this runs to the end of the chain.
  const names = new Set([...refs.keys()].filter((name) => COLOR_NAME.test(name)))
  for (const name of names) for (const ref of refs.get(name) ?? []) names.add(ref)
  return names
}

/* ── cascade ──────────────────────────────────────────────────────────────── */

/** Each simple selector it knows, and whether an element matches. All of them carry
 *  the same specificity — a class, an attribute, a pseudo-class, and `:not()` taking
 *  its argument's — so a compound's specificity is just how many it joins.
 *  @type {Map<string, (el: Element) => boolean>} */
const SIMPLE = new Map([
  [":root", (el) => el.root],
  [".dark", (el) => el.dark],
  [":not(.dark)", (el) => !el.dark],
  ['[data-dp-accent="indigo"]', (el) => el.accent === "indigo"],
  [".dp-stage", (el) => el.stage],
])

/** The simple selectors in a compound, or null for a shape it does not know.
 *  `.dp-stage` only stands alone: the stage is a descendant of the element carrying
 *  the others, so `.dark.dp-stage` would match nothing and mean something else.
 *  @param {string} selector */
function parseSelector(selector) {
  const parts = selector.match(/:not\([^)]*\)|\[[^\]]*\]|[.:][\w-]+|[^]/g) ?? []
  const known = parts.length > 0 && parts.every((p) => SIMPLE.has(p))
  return known && (parts.length === 1 || !parts.includes(".dp-stage")) ? parts : null
}

/** Keyed without whitespace, which a media query may or may not have.
 *  @type {Map<string, "more" | "print">} */
const MEDIA = new Map([
  ["@media(prefers-contrast:more)", "more"],
  ["@mediaprint", "print"],
])

/** Every rule it can follow, in source order. The unsupported shapes are refused here,
 *  before any state is looked at, so an error cannot hide in a palette nobody asked for.
 *  @param {string} css @returns {Rule[]} */
function parseRules(css) {
  /** @type {Rule[]} */
  const rules = []
  const sheet = parseBlock("", stripComments(css))
  const colors = colorNames(sheet)

  /** @type {(block: Block) => boolean} */
  const setsColor = (block) =>
    block.declarations.some((d) => colors.has(d.name)) || block.children.some(setsColor)

  /** @param {Block} parent @param {Rule["media"]} media */
  const collect = (parent, media) => {
    for (const block of parent.children) {
      const { prelude, declarations, children } = block
      const colored = setsColor(block)

      if (prelude.startsWith("@")) {
        const query = MEDIA.get(prelude.toLowerCase().replace(/\s+/g, ""))
        if (query) collect(block, [...media, query])
        else if (colored) throw new Error(`unsupported at-rule: ${prelude}`)
        continue
      }

      const nested = children.find(setsColor)
      if (nested) {
        const kind = nested.prelude.startsWith("@") ? "at-rule" : "selector"
        throw new Error(`unsupported ${kind}: ${nested.prelude} (nested in ${prelude})`)
      }

      const selectors = []
      for (const selector of splitTop(prelude, ",").map((s) => s.trim())) {
        const parts = parseSelector(selector)
        if (parts) selectors.push(parts)
        else if (colored) throw new Error(`unsupported selector: ${selector}`)
      }
      rules.push({ media, selectors, declarations })
    }
  }

  collect(sheet, [])
  return rules
}

/** Replace each `var()` with what `lookup` gives, or its fallback; null if one has
 *  neither, which makes the whole declaration invalid.
 *  @param {string} text @param {(name: string) => string | null} lookup
 *  @returns {string | null} */
function substitute(text, lookup) {
  const m = text.match(/(?<![\w-])var\(/i)
  if (!m || m.index === undefined) return text
  const open = m.index + m[0].length - 1
  const end = skipGroup(text, open)
  const [name, ...fallback] = splitTop(text.slice(open + 1, end - 1), ",")
  const value =
    lookup(name.trim()) ?? (fallback.length ? substitute(fallback.join(","), lookup) : null)
  const rest = substitute(text.slice(end), lookup)
  // Spaced, because substitution joins tokens and not text: `var(--a)var(--b)` must
  // not paste two halves into one hex colour.
  return value === null || rest === null ? null : `${text.slice(0, m.index)} ${value} ${rest}`
}

/** One element's computed custom properties, on top of what it inherits.
 *  @param {Rule[]} rules already filtered to the media that apply
 *  @param {Element} el @param {Map<string, Computed>} inherited */
function computeStyle(rules, el, inherited) {
  const matched = rules.flatMap(({ selectors, declarations }) => {
    const hits = selectors.filter((parts) => parts.every((p) => SIMPLE.get(p)?.(el)))
    const specificity = Math.max(...hits.map((parts) => parts.length))
    return hits.length ? declarations.map((d) => ({ ...d, specificity })) : []
  })
  // The sort is stable, so source order settles what these two leave tied.
  matched.sort((a, b) => +a.important - +b.important || a.specificity - b.specificity)
  const own = new Map(matched.map((d) => [d.name, d.value]))

  const refs = (/** @type {string} */ name) => varRefs(own.get(name) ?? "")

  // Asked of every name, rather than noticed when resolving comes back round: a name
  // that merely points at a cycle may still use its fallback, a member may not.
  const isCyclic = (/** @type {string} */ name) => {
    const seen = new Set(refs(name))
    for (const ref of seen) for (const next of refs(ref)) seen.add(next)
    return seen.has(name)
  }

  const computed = new Map(inherited)
  const done = new Set()
  /** @param {string} name @returns {string | null} */
  const resolve = (name) => {
    const source = own.get(name)
    if (source !== undefined && !done.has(name)) {
      done.add(name)
      const value = isCyclic(name) ? null : substitute(source, resolve)
      computed.set(name, { value: value === null ? null : value.trim(), source })
    }
    return computed.get(name)?.value ?? null
  }
  for (const name of own.keys()) resolve(name)
  return computed
}

/** The colour tokens an element sees in one state: `<html>`, or with `stage` a
 *  `.dp-stage` somewhere inside it.
 *
 *  The stage is computed as a second element, not as one more rule on the first. It
 *  inherits the root's finished values, so anything it declares wins however specific
 *  the root's selector was, and a `var()` the root declared keeps the root's answer.
 *
 *  @param {string} css @param {State} [state]
 *  @returns {Record<string, Color | { unparsed: string }>} */
export function resolveTokens(css, state = {}) {
  const rules = parseRules(css).filter((r) => r.media.every((m) => state[m]))
  let computed = computeStyle(
    rules,
    { root: true, dark: !!state.dark, accent: state.accent, stage: false },
    new Map()
  )
  if (state.stage) {
    computed = computeStyle(rules, { root: false, dark: false, stage: true }, computed)
  }

  /** @type {Record<string, Color | { unparsed: string }>} */
  const out = {}
  for (const [name, { value, source }] of computed) {
    // Gradients, shadows and font stacks do not parse, and have no colour name to answer
    // for, so they drop out here. A colour token holding one is reported like any other.
    const color = value === null ? null : parseColor(value)
    if (color) out[name] = color
    // Never an empty string: the checkers ask `token.unparsed`, and "" would say no.
    else if (COLOR_NAME.test(name)) out[name] = { unparsed: (value ?? source) || "(empty)" }
  }
  return out
}

/** Without its block, a palette would resolve to the one it inherits from and pass
 *  every check twice over.
 *  @param {Rule[]} rules @param {string[]} selectors */
function requireBlocks(rules, selectors) {
  for (const selector of selectors) {
    const found = rules.some(
      (r) => !r.media.length && r.selectors.some((s) => s.length === 1 && s[0] === selector)
    )
    if (!found) throw new Error(`${selector} block not found in tokens.css`)
  }
}

/** Every palette a reader can actually be shown, as `[name, tokens]` pairs: light,
 *  dark, and each one again under `prefers-contrast: more` — then all of those once
 *  more under the indigo accent.
 *
 *  A conditional palette inherits everything it does not restate, so it is measured
 *  as the base with the overrides applied — the same thing the browser computes.
 *  `@media print` is left out on purpose: it is a paper palette, and measuring it
 *  against screen rules would only produce noise.
 *
 *  @param {string} [css]
 *  @returns {[string, ReturnType<typeof resolveTokens>][]} */
export function readThemes(css = readFileSync(TOKENS, "utf8")) {
  const rules = parseRules(css)
  requireBlocks(rules, [":root", ".dark"])

  const hasMore = rules.some((r) => r.media.includes("more"))
  const hasIndigo = rules.some((r) =>
    r.selectors.some((s) => s.includes('[data-dp-accent="indigo"]'))
  )

  /** @type {(accent?: "indigo") => [string, ReturnType<typeof resolveTokens>][]} */
  const palettes = (accent) =>
    (hasMore ? [false, true] : [false]).flatMap((more) =>
      [false, true].map((dark) => {
        const name = [dark ? "dark" : "light", accent, more && "prefers-contrast: more"]
        return /** @type {[string, ReturnType<typeof resolveTokens>]} */ ([
          name.filter(Boolean).join(", "),
          resolveTokens(css, { dark, accent, more }),
        ])
      })
    )
  return [...palettes(), ...(hasIndigo ? palettes("indigo") : [])]
}

/** The same for the inside of a `.dp-stage`. Apart from `readThemes`, because a stage
 *  holds no chart and has fewer surfaces, so it is not measured by the same list. The
 *  accents are left out: the stage is the same under each, which a test holds.
 *
 *  @param {string} [css]
 *  @returns {[string, ReturnType<typeof resolveTokens>][]} */
export function readStages(css = readFileSync(TOKENS, "utf8")) {
  requireBlocks(parseRules(css), [":root", ".dark", ".dp-stage"])
  return [false, true].flatMap((more) =>
    [false, true].map((dark) => {
      const name = `stage, ${dark ? "dark" : "light"}${more ? ", prefers-contrast: more" : ""}`
      return /** @type {[string, ReturnType<typeof resolveTokens>]} */ ([
        name,
        resolveTokens(css, { dark, more, stage: true }),
      ])
    })
  )
}
