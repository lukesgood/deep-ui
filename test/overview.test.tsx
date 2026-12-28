/** The overview template. The same eleven items are drawn four times on one screen: as a
 *  percentage, in a sentence, as a bar and as cards. The way that goes wrong is one of
 *  the four being typed in by hand, so most of this compares them with each other.
 */
import { afterEach, beforeEach, expect, test } from "vitest"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"

import { Overview } from "../templates/overview"
import { installBrowserStubs } from "./cases"

afterEach(cleanup)
beforeEach(installBrowserStubs)

const slot = (name: string) => document.querySelector(`[data-slot="${name}"]`) as HTMLElement
const cards = () => [...document.querySelectorAll<HTMLElement>("[data-item]")]
const search = (value: string) =>
  fireEvent.change(screen.getByRole("searchbox"), { target: { value } })

/** The legend as `{ "On track": 3, ... }`. */
function legend() {
  return Object.fromEntries(
    within(slot("segment-bar-legend"))
      .getAllByRole("listitem")
      .map((li) => {
        const [, label, count] = li.textContent!.match(/^(.*?)\s*(\d+)$/)!
        return [label, Number(count)]
      })
  )
}

test("one main, one h1, and navigation that can be told apart", () => {
  render(<Overview />)
  expect(screen.getAllByRole("main")).toHaveLength(1)
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
  const names = screen.getAllByRole("navigation").map((n) => n.getAttribute("aria-label"))
  expect(names).toHaveLength(2)
  expect(new Set(names).size).toBe(names.length)
})

test("the rail and the tab bar lead to the same places", () => {
  render(<Overview />)
  const [rail, bar] = screen.getAllByRole("navigation").map((nav) =>
    within(nav).getAllByRole("button").map((item) => [item.textContent, item.getAttribute("aria-current")])
  )
  expect(rail.length).toBeGreaterThan(0)
  expect(bar).toEqual(rail)
  expect(rail.filter(([, current]) => current === "page")).toHaveLength(1)
})

test("the bar and the cards count the same items", () => {
  render(<Overview />)
  const counts = legend()
  expect(Object.values(counts).reduce((a, b) => a + b)).toBe(cards().length)
  // State by state, and by the word on the card: a card that only changed colour would
  // not be counted here, which is the point.
  for (const [label, count] of Object.entries(counts)) {
    expect(cards().filter((card) => within(card).queryByText(label))).toHaveLength(count)
  }
})

test("the figure is the average of the cards", () => {
  render(<Overview />)
  const ready = screen.getAllByRole("meter").map((m) => Number(m.getAttribute("aria-valuenow")))
  expect(ready).toHaveLength(cards().length)
  const average = Math.round(ready.reduce((a, b) => a + b) / ready.length)
  expect(slot("stage-figure").textContent).toMatch(new RegExp(`: ${average}%$`))
})

test("the sentence counts the late items, and names one of them", () => {
  render(<Overview />)
  const sentence = slot("stage-summary").querySelector("p")!.textContent!
  expect(sentence).toContain(`${legend().Late} of ${cards().length} items`)
  const late = cards()
    .filter((card) => within(card).queryByText("Late"))
    .map((card) => within(card).getByRole("heading").textContent!)
  expect(late.some((title) => sentence.includes(title))).toBe(true)
})

test("searching says how many are left", () => {
  render(<Overview />)
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } })
  expect(screen.getByRole("status").textContent).toContain("0")
})

test("a state can be searched for by its name, and the stage keeps counting everything", () => {
  render(<Overview />)
  const before = legend()
  search("  LATE ")
  expect(cards()).toHaveLength(before.Late)
  expect(screen.getByRole("status").textContent).toContain(String(before.Late))
  // A group with nothing left goes, heading and all.
  for (const region of within(screen.getByRole("main")).getAllByRole("region")) {
    expect(within(region).getAllByRole("listitem").length).toBeGreaterThan(0)
  }
  expect(legend()).toEqual(before)
})

test("a search that finds nothing offers the way back, and keeps the keyboard's place", () => {
  render(<Overview />)
  const all = cards().length
  search("zzz")
  expect(cards()).toHaveLength(0)

  const clear = screen.getByRole("button", { name: "Clear search" })
  clear.focus()
  fireEvent.click(clear)
  expect(cards()).toHaveLength(all)
  // The button removes itself, and focus on a removed element falls back to the top of
  // the page.
  expect(document.activeElement).toBe(screen.getByRole("searchbox"))
})
