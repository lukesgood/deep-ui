/** The overview template. The same eleven items are drawn four times on one screen: as a
 *  percentage, in a sentence, as a bar and as cards. The way that goes wrong is one of
 *  the four being typed in by hand, so most of this compares them with each other.
 */
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"

import { Overview, type Item } from "../templates/overview"
import { installBrowserStubs } from "./cases"

afterEach(cleanup)
beforeEach(installBrowserStubs)

const slot = (name: string) => document.querySelector(`[data-slot="${name}"]`) as HTMLElement
const cards = () => [...document.querySelectorAll<HTMLElement>("[data-item]")]
const search = (value: string) =>
  fireEvent.change(screen.getByRole("searchbox"), { target: { value } })

const status = () => screen.getByRole("status").textContent
const sentence = () => slot("stage-summary").querySelector("p")!.textContent
const item = (id: string, state: Item["state"], date: string): Item => ({
  id, title: `Item ${id}`, group: "Objects", team: "Design", state, ready: state === "done" ? 100 : 50, date,
})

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
  expect(sentence()).toContain(`${legend().Late} of ${cards().length} items`)
  const late = cards()
    .filter((card) => within(card).queryByText("Late"))
    .map((card) => within(card).getByRole("heading").textContent!)
  expect(late.some((title) => sentence()!.includes(title))).toBe(true)
})

test("with nothing late the sentence still names what to do next", () => {
  render(<Overview items={[item("a", "done", "2027-01-01"), item("b", "track", "2027-02-01"), item("c", "attention", "2027-03-01")]} />)
  expect(sentence()).toBe("Nothing is late. Next is “Item c”.")
  cleanup()
  render(<Overview items={[item("a", "done", "2027-01-01")]} />)
  expect(sentence()).toBe("Everything is done.")
  expect(status()).toBe("1 item")
})

test("with no items at all it says so, and offers no search to clear", () => {
  render(<Overview items={[]} />)
  const main = within(screen.getByRole("main"))
  for (const query of ["", "zzz"]) {
    search(query)
    expect(main.getByText("No items yet")).toBeTruthy()
    expect(main.queryByText("Nothing matches that")).toBeNull()
    expect(main.queryByRole("button")).toBeNull()
  }
  expect(sentence()).toBe("Nothing to get ready yet. Add the first item.")
  expect(slot("stage-figure").textContent).toMatch(/: 0%$/)
})

test("each meter says which item it is about", () => {
  render(<Overview />)
  for (const card of cards()) {
    const title = within(card).getByRole("heading").textContent!
    expect(within(card).getByRole("meter").getAttribute("aria-label")).toBe(`Readiness of ${title}`)
  }
})

test("two items may share a title", () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {})
  render(<Overview items={[item("a", "late", "2027-01-01"), { ...item("b", "late", "2027-01-02"), title: "Item a" }]} />)
  expect(cards()).toHaveLength(2)
  expect(error).not.toHaveBeenCalled()
  error.mockRestore()
})

test("searching says how many are left", () => {
  render(<Overview />)
  const all = cards().length
  expect(status()).toBe(`${all} items`)
  search("zzz")
  expect(status()).toBe(`0 of ${all} items`)
})

test("a state can be searched for by its name, and the stage keeps counting everything", () => {
  render(<Overview />)
  const before = legend()
  const all = cards().length
  search("  LATE ")
  expect(cards()).toHaveLength(before.Late)
  expect(status()).toBe(`${before.Late} of ${all} items`)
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
  // The grey of the empty state is for its words. This is a control.
  expect([...clear.classList]).toContain("text-foreground")
  clear.focus()
  fireEvent.click(clear)
  expect(cards()).toHaveLength(all)
  // The button removes itself, and focus on a removed element falls back to the top of
  // the page.
  expect(document.activeElement).toBe(screen.getByRole("searchbox"))
})
