/** The list-detail template. Most of this is about the note: leaving a request takes the
 *  field with it, so every way of leaving has to ask while something in it is not saved,
 *  and none may ask when nothing would be lost.
 */
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"

import { ListDetailTemplate } from "../templates/list-detail"
import { Providers, installBrowserStubs } from "./cases"

afterEach(cleanup)
beforeEach(installBrowserStubs)

/** After `installBrowserStubs`, whose `matchMedia` answers no to everything. */
function onPhone() {
  vi.stubGlobal("matchMedia", (media: string) => ({
    matches: true, media, onchange: null,
    addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
    dispatchEvent: () => false,
  }))
}

const show = () => render(<Providers><ListDetailTemplate /></Providers>)
const list = () => screen.getByRole("region", { name: "Requests" })
const requests = () => within(list()).getAllByRole("button")
const note = () => screen.getByLabelText("Note") as HTMLTextAreaElement
const type = (value: string) => fireEvent.change(note(), { target: { value } })
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }))

test("one main, even with a sidebar", () => {
  show()
  expect(screen.getAllByRole("main")).toHaveLength(1)
})

test("an unsaved note is asked about before it is lost", async () => {
  show()
  const [first, second] = requests()
  fireEvent.click(first)
  type("draft")
  fireEvent.click(second)
  fireEvent.click(await screen.findByRole("button", { name: "Keep editing" }))
  expect(note().value).toBe("draft")
  expect(first.getAttribute("aria-current")).toBe("true")
  fireEvent.click(second)
  fireEvent.click(await screen.findByRole("button", { name: "Discard" }))
  await waitFor(() => expect(second.getAttribute("aria-current")).toBe("true"))
  expect(note().value).toBe("")
})

test("a saved note moves on without asking", async () => {
  show()
  const [first, second] = requests()
  fireEvent.click(first)
  type("kept")
  press("Save")
  fireEvent.click(second)
  await waitFor(() => expect(second.getAttribute("aria-current")).toBe("true"))
  expect(screen.queryByRole("dialog")).toBeNull()
  fireEvent.click(first)
  await waitFor(() => expect(note().value).toBe("kept"))
})

test("a discarded note is gone, and what was saved before it is not", async () => {
  show()
  const [first, second] = requests()
  fireEvent.click(first)
  type("kept")
  press("Save")
  type("kept, and more")
  fireEvent.click(second)
  fireEvent.click(await screen.findByRole("button", { name: "Discard" }))
  await waitFor(() => expect(second.getAttribute("aria-current")).toBe("true"))
  fireEvent.click(first)
  await waitFor(() => expect(first.getAttribute("aria-current")).toBe("true"))
  expect(note().value).toBe("kept")
})

test("nothing is asked when nothing would be lost", async () => {
  show()
  const [first, second] = requests()
  fireEvent.click(first)
  type("typed")
  // The one already open is not a way of leaving it.
  await act(async () => fireEvent.click(first))
  expect(screen.queryByRole("dialog")).toBeNull()
  expect(note().value).toBe("typed")
  // Typed and taken out again.
  type("")
  await act(async () => fireEvent.click(second))
  expect(screen.queryByRole("dialog")).toBeNull()
  expect(second.getAttribute("aria-current")).toBe("true")
})

test("the question says what would be lost, and about which request", async () => {
  show()
  const [first, second] = requests()
  fireEvent.click(first)
  const title = within(screen.getByRole("main")).getByRole("heading", { level: 2 }).textContent
  type("draft")
  fireEvent.click(second)
  const dialog = await screen.findByRole("dialog")
  expect(within(dialog).getByRole("heading").textContent).toBe("Discard your unsaved note?")
  expect(within(dialog).getByText(`What you typed about “${title}” will be gone.`)).toBeTruthy()
})

test("the note says whether it is saved, and Save stays within reach afterwards", () => {
  show()
  fireEvent.click(requests()[0])
  const status = () => within(screen.getByRole("main")).getByRole("status").textContent
  const save = screen.getByRole("button", { name: "Save" })
  expect(status()).toBe("")
  expect(save.getAttribute("aria-disabled")).toBe("true")
  type("draft")
  expect(status()).toBe("Not saved yet")
  expect(save.getAttribute("aria-disabled")).not.toBe("true")
  save.focus()
  fireEvent.click(save)
  expect(status()).toBe("Saved")
  // A button that is really disabled drops the focus it has.
  expect(save.getAttribute("aria-disabled")).toBe("true")
  expect(document.activeElement).toBe(save)
})

test("with nothing chosen the pane says so, and each request opens under its own name", async () => {
  show()
  expect(screen.getByRole("region", { name: "Request" }).textContent).toContain("No request open")
  const items = requests()
  expect(items).toHaveLength(6)
  const names = new Set<string>()
  for (const item of items) {
    await act(async () => fireEvent.click(item))
    const title = within(screen.getByRole("main")).getByRole("heading", { level: 2 }).textContent!
    expect(item.textContent).toContain(title)
    expect(screen.getByRole("region", { name: title })).toBeTruthy()
    names.add(title)
  }
  expect(names.size).toBe(items.length)
})

test("the header and the menu count the requests that are in the list", () => {
  show()
  const fixed = requests().filter((item) => within(item).queryByText("Fixed")).length
  const overdue = requests().filter((item) => within(item).queryByText("Overdue")).length
  const open = requests().length - fixed
  expect(document.querySelector('[data-slot="stage"]')!.textContent).toContain(`${open} open, ${overdue} overdue`)
  const menu = screen.getByRole("navigation", { name: "Main" })
  const here = within(menu).getAllByRole("button").filter((b) => b.getAttribute("aria-current") === "page")
  expect(here.map((b) => b.textContent)).toEqual(["Requests"])
  expect(here[0].closest("li")!.textContent).toBe(`Requests${open} open`)
})

test("a chosen request is marked the way the component marks it, and its state stays legible", () => {
  show()
  for (const item of requests()) {
    expect([...item.classList].filter((c) => c === "data-active:font-normal" || c === "data-active:font-medium")).toEqual(["data-active:font-medium"])
    // The tint of a state over the fill of a chosen row is under 4.5:1 in the light theme.
    const badge = item.querySelector('[data-slot="badge"]')!
    expect([...badge.classList]).toContain("group-data-active/request:bg-card")
    expect(badge.closest(".group\\/request")).toBe(item)
  }
})

test("the days in the list are the days in the detail", async () => {
  show()
  for (const item of requests()) {
    await act(async () => fireEvent.click(item))
    const figure = document.querySelector('[data-slot="stage-figure"]')!.textContent!
    const [, days] = figure.match(/^(?:Waiting|Repair) time: (\d+ days? (?:open|to fix))$/)!
    expect(item.textContent).toContain(days)
    expect(days.endsWith("to fix")).toBe(within(item).queryByText("Fixed") !== null)
  }
})

test("on a phone, Back asks as well, and leaves for the list only when told to", async () => {
  onPhone()
  show()
  fireEvent.click(requests()[1])
  await waitFor(() => expect(screen.queryByRole("region", { name: "Requests" })).toBeNull())
  const title = within(screen.getByRole("main")).getByRole("heading", { level: 2 }).textContent!
  type("draft")
  press("Back to the list")
  fireEvent.click(await screen.findByRole("button", { name: "Keep editing" }))
  expect(note().value).toBe("draft")
  expect(screen.queryByRole("region", { name: "Requests" })).toBeNull()
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())

  press("Back to the list")
  fireEvent.click(await screen.findByRole("button", { name: "Discard" }))
  await waitFor(() => expect(list()).toBeTruthy())
  // Back where the reader was, once the dialog is out of the way.
  await waitFor(() => expect(document.activeElement?.textContent).toContain(title))
})

test("on a phone the menu opens from the header and closes on a choice", async () => {
  onPhone()
  show()
  expect(screen.queryByRole("navigation", { name: "Main" })).toBeNull()
  press("Toggle Sidebar")
  const menu = await screen.findByRole("navigation", { name: "Main" })
  fireEvent.click(within(menu).getByRole("button", { name: "Calendar" }))
  await waitFor(() => expect(screen.queryByRole("navigation", { name: "Main" })).toBeNull())
})

test("between a phone and a laptop the menu keeps to its icons, and to what was chosen for wider", () => {
  let tight = true
  const listeners = new Set<() => void>()
  vi.stubGlobal("matchMedia", (media: string) => ({
    matches: tight && media.includes("64rem"), media, onchange: null,
    addEventListener: (_: string, notify: () => void) => listeners.add(notify),
    removeEventListener: (_: string, notify: () => void) => listeners.delete(notify),
    addListener() {}, removeListener() {},
    dispatchEvent: () => false,
  }))
  const resize = (isTight: boolean) => act(() => {
    tight = isTight
    listeners.forEach((notify) => notify())
  })
  const toggle = () => fireEvent.keyDown(window, { key: "b", ctrlKey: true })
  const state = () => document.querySelector('[data-slot="sidebar"]')!.getAttribute("data-state")

  show()
  expect(state()).toBe("collapsed")
  toggle()
  expect(state()).toBe("collapsed")

  // Closed by hand where there is room for it, and pressed again where there is not.
  resize(false)
  expect(state()).toBe("expanded")
  toggle()
  expect(state()).toBe("collapsed")
  resize(true)
  toggle()
  resize(false)
  expect(state()).toBe("collapsed")
})
