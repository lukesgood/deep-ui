import * as React from "react"
import { renderToString } from "react-dom/server"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"

import { ListDetail, ListDetailItem, ListDetailList, ListDetailPane } from "@/components/ui/list-detail"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ConfirmProvider, useConfirm } from "@/lib/confirm"

/** Unlike the stubs in the other files this one also tells whoever is listening, so a
 *  test can turn the phone on its side with the component already on the screen. */
let mobile = false
const listeners = new Set<() => void>()

function setViewport(isMobile: boolean) {
  mobile = isMobile
  listeners.forEach((notify) => notify())
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: mobile,
    media: query,
    onchange: null,
    addEventListener: (_: string, notify: () => void) => listeners.add(notify),
    removeEventListener: (_: string, notify: () => void) => listeners.delete(notify),
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }))
})

afterEach(() => {
  cleanup()
  listeners.clear()
})

/** Holds the selection the way an app would. With `onSelectedChange` it is an app that
 *  only listens, and `selected` is then the test's to change. */
function Example({
  initial = null,
  selected: controlled,
  onSelectedChange,
  removeOnBack = false,
  empty,
}: {
  initial?: string | null
  selected?: string | null
  onSelectedChange?: (next: string | null) => void
  removeOnBack?: boolean
  empty?: React.ReactNode
}) {
  const [own, setOwn] = React.useState(initial)
  const [removed, setRemoved] = React.useState(false)
  const selected = controlled === undefined ? own : controlled

  return (
    <>
      <input aria-label="Search the site" />
      <ListDetail
        selected={selected}
        onSelectedChange={
          onSelectedChange ??
          ((next) => {
            setOwn(next)
            if (next === null && removeOnBack) setRemoved(true)
          })
        }
      >
        <ListDetailList label="Items">
          <ListDetailItem value="a">Alpha</ListDetailItem>
          {!removed && <ListDetailItem value="b">Beta</ListDetailItem>}
        </ListDetailList>
        <ListDetailPane label="Details" empty={empty}>
          <textarea aria-label="Note" />
        </ListDetailPane>
      </ListDetail>
    </>
  )
}

const button = (name: string) => screen.getByRole("button", { name })
const region = (name: string) => screen.getByRole("region", { name })

/* ── choosing ─────────────────────────────────────────────────────────────── */

test("choosing is the app's decision", () => {
  setViewport(false)
  const ask = vi.fn()
  render(<Example selected="a" onSelectedChange={ask} />)
  fireEvent.click(button("Beta"))
  expect(ask).toHaveBeenCalledWith("b")
  expect(button("Alpha").getAttribute("aria-current")).toBe("true")
  expect(button("Beta").hasAttribute("aria-current")).toBe(false)
})

test("going back to the open item before the app has answered is still a choice", () => {
  setViewport(false)
  const ask = vi.fn()
  render(<Example selected="a" onSelectedChange={ask} />)
  fireEvent.click(button("Beta"))
  fireEvent.click(button("Alpha"))
  expect(ask.mock.calls).toEqual([["b"], ["a"]])
})

test("a click that came to nothing on a wide screen moves no focus later", () => {
  setViewport(false)
  const props = { onSelectedChange: () => {} }
  for (const [name, later] of [["Alpha", "a"], ["Beta", "b"]]) {
    const { rerender, unmount } = render(<Example selected="a" {...props} />)
    const search = screen.getByLabelText("Search the site")
    fireEvent.click(button(name))
    search.focus()
    act(() => setViewport(true))
    rerender(<Example selected={null} {...props} />)
    expect(document.activeElement).toBe(search)
    rerender(<Example selected={later} {...props} />)
    expect(document.activeElement).toBe(search)
    unmount()
    setViewport(false)
  }
})

test("a link item navigates by itself", () => {
  setViewport(false)
  const ask = vi.fn()
  render(
    <ListDetail selected={null} onSelectedChange={ask}>
      <ListDetailList label="Items">
        <ListDetailItem value="a" render={<a href="#a" />}>Alpha</ListDetailItem>
      </ListDetailList>
    </ListDetail>
  )
  const link = screen.getByRole("link", { name: "Alpha" })
  expect(fireEvent.click(link)).toBe(true)
  expect(ask).not.toHaveBeenCalled()
  expect(link.hasAttribute("type")).toBe(false)
})

test("every part keeps the caller's onClick, ref and className", () => {
  setViewport(false)
  const part = () => ({ onClick: vi.fn(), ref: React.createRef<never>(), className: "mine" })
  const parts = { root: part(), list: part(), item: part(), link: part(), pane: part() }
  const ask = vi.fn()
  render(
    <ListDetail selected={null} onSelectedChange={ask} {...parts.root}>
      <ListDetailList label="Items" {...parts.list}>
        <ListDetailItem value="a" {...parts.item}>Alpha</ListDetailItem>
        <ListDetailItem value="b" render={<a href="#b" />} {...parts.link}>Beta</ListDetailItem>
      </ListDetailList>
      <ListDetailPane label="Details" {...parts.pane} />
    </ListDetail>
  )
  for (const [name, { onClick, ref, className }] of Object.entries(parts)) {
    const element = ref.current as HTMLElement | null
    expect(element, name).toBeInstanceOf(HTMLElement)
    expect(element!.classList.contains(className), name).toBe(true)
    onClick.mockClear()
    fireEvent.click(element!)
    expect(onClick, name).toHaveBeenCalledTimes(1)
  }
  expect(ask).toHaveBeenCalledTimes(1)
})

/* ── wide ─────────────────────────────────────────────────────────────────── */

test("on a wide screen focus stays on the item", () => {
  setViewport(false)
  render(<Example />)
  const beta = button("Beta")
  beta.focus()
  fireEvent.click(beta)
  expect(document.activeElement).toBe(beta)
  expect(beta.getAttribute("aria-current")).toBe("true")
  expect(screen.queryByRole("button", { name: "Back to the list" })).toBeNull()
})

/** Class names, because no stylesheet is loaded here. What they add up to, in both
 *  directions and in forced colours, has to be looked at in a browser. */
test("the chosen item keeps its fill under the pointer, and has a mark that is no fill", () => {
  setViewport(false)
  render(<Example initial="b" />)
  const classes = [...button("Beta").classList]
  expect(classes).toContain("hover:bg-muted")
  expect(classes).toContain("data-active:hover:bg-accent")
  // A border and not a background, which forced colours take away. Only on the chosen one:
  // they also give a transparent border a colour.
  expect(classes).toEqual(expect.arrayContaining(["data-active:before:border-2", "data-active:before:border-primary"]))
  expect(classes).toContain("data-active:before:start-0")
  expect(classes.filter((c) => c.includes("before:") && !c.startsWith("data-active:"))).toEqual([])
})

test("with nothing chosen, a wide screen says so", () => {
  setViewport(false)
  render(<Example empty="Choose an item" />)
  expect(screen.getByText("Choose an item")).toBeTruthy()
  expect(screen.queryByLabelText("Note")).toBeNull()
})

/* ── narrow ───────────────────────────────────────────────────────────────── */

test("on a narrow screen focus follows the reader in and back out", () => {
  setViewport(true)
  render(<Example />)
  expect(screen.queryByRole("region", { name: "Details" })).toBeNull()
  fireEvent.click(button("Beta"))
  expect(document.activeElement).toBe(region("Details"))
  expect(screen.queryByRole("region", { name: "Items" })).toBeNull()
  fireEvent.click(button("Back to the list"))
  expect(document.activeElement).toBe(button("Beta"))
})

test("and does so in StrictMode, which attaches everything twice", () => {
  setViewport(true)
  render(<React.StrictMode><Example /></React.StrictMode>)
  fireEvent.click(button("Beta"))
  expect(document.activeElement).toBe(region("Details"))
  fireEvent.click(button("Back to the list"))
  expect(document.activeElement).toBe(button("Beta"))
})

test("going back to an item that is gone lands on the list", () => {
  setViewport(true)
  render(<Example removeOnBack />)
  fireEvent.click(button("Beta"))
  fireEvent.click(button("Back to the list"))
  expect(document.activeElement).toBe(region("Items"))
})

test("a detail opened from far down the list starts at its top", () => {
  setViewport(true)
  render(<Example />)
  const scrollIntoView = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(() => {})
  const rect = vi.spyOn(Element.prototype, "getBoundingClientRect")
  rect.mockReturnValue({ top: 80 } as DOMRect)
  fireEvent.click(button("Beta"))
  expect(scrollIntoView).not.toHaveBeenCalled()

  fireEvent.click(button("Back to the list"))
  rect.mockReturnValue({ top: -1900 } as DOMRect)
  fireEvent.click(button("Beta"))
  expect(scrollIntoView.mock.contexts).toEqual([region("Details")])
})

test("a refused choice moves nothing, and an answer that comes later still counts", () => {
  setViewport(true)
  const ask = vi.fn()
  const { rerender } = render(<Example selected={null} onSelectedChange={ask} />)
  const beta = button("Beta")
  beta.focus()
  fireEvent.click(beta)
  rerender(<Example selected={null} onSelectedChange={ask} />)
  expect(document.activeElement).toBe(beta)

  // The app was asking in a dialog, which had the focus until now.
  screen.getByLabelText("Search the site").focus()
  rerender(<Example selected="b" onSelectedChange={ask} />)
  expect(document.activeElement).toBe(region("Details"))
})

test("a refused way back keeps focus in the detail", () => {
  setViewport(true)
  const ask = vi.fn()
  render(<Example selected="b" onSelectedChange={ask} />)
  const back = button("Back to the list")
  back.focus()
  fireEvent.click(back)
  expect(ask).toHaveBeenCalledWith(null)
  expect(document.activeElement).toBe(back)
})

/** An app that asks before every move, and closes in the same breath as the answer: the
 *  focus is still in the dialog, which is on its way out. */
function Guarded({ initial = null }: { initial?: string | null }) {
  const confirm = useConfirm()
  const [selected, setSelected] = React.useState(initial)
  const [removed, setRemoved] = React.useState(false)
  const guarded = async (next: string | null, remove = false) => {
    if (!(await confirm({ title: "Sure?" }))) return
    if (remove) setRemoved(true)
    setSelected(next)
  }
  return (
    <ListDetail selected={selected} onSelectedChange={(next) => guarded(next)}>
      <ListDetailList label="Items">
        <ListDetailItem value="a">Alpha</ListDetailItem>
        {!removed && <ListDetailItem value="b">Beta</ListDetailItem>}
      </ListDetailList>
      <ListDetailPane label="Details">
        <button type="button" onClick={() => guarded(null, true)}>Delete</button>
      </ListDetailPane>
    </ListDetail>
  )
}

/** Presses a control, says yes, and waits for the dialog to be gone altogether. */
async function pressAndConfirm(name: string) {
  const control = button(name)
  control.focus()
  fireEvent.click(control)
  const yes = await screen.findByRole("button", { name: "Confirm" })
  await waitFor(() => expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true))
  yes.focus()
  fireEvent.click(yes)
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  // The dialog gives the focus back a moment after it has closed.
  await act(() => new Promise((done) => setTimeout(done, 50)))
}

for (const [mode, Wrapper] of [["", React.Fragment], [" in StrictMode", React.StrictMode]] as const) {
  test(`deleting the open item from a dialog lands on the list${mode}`, async () => {
    setViewport(true)
    render(<Wrapper><ConfirmProvider><Guarded initial="b" /></ConfirmProvider></Wrapper>)
    await pressAndConfirm("Delete")
    expect(screen.queryByRole("button", { name: "Beta" })).toBeNull()
    expect(document.activeElement).toBe(region("Items"))
  })
}

test("choosing and going back through a dialog move focus as usual", async () => {
  setViewport(true)
  render(<ConfirmProvider><Guarded /></ConfirmProvider>)
  await pressAndConfirm("Beta")
  expect(document.activeElement).toBe(region("Details"))
  await pressAndConfirm("Back to the list")
  expect(document.activeElement).toBe(button("Beta"))
})

test("a detail that closes behind an open dialog waits for the reader to leave it", async () => {
  setViewport(true)
  const page = (selected: string | null, dialog: "open" | "closing" | "none") => (
    <>
      <Example selected={selected} onSelectedChange={() => {}} />
      {dialog !== "none" && (
        <div role="dialog" data-closed={dialog === "closing" ? "" : undefined}><input aria-label="Name" /></div>
      )}
    </>
  )
  for (const ending of ["closing", "none"] as const) {
    const { rerender, unmount } = render(page("b", "open"))
    screen.getByLabelText("Note").focus()
    const name = screen.getByLabelText("Name")
    name.focus()
    rerender(page(null, "open"))
    expect(document.activeElement).toBe(name)
    rerender(page(null, ending))
    await waitFor(() => expect(document.activeElement).toBe(button("Beta")))
    unmount()
  }
})

test("a list open on top of a dialog does not end the wait when it closes", async () => {
  setViewport(true)
  const page = (selected: string | null, dialog: boolean, list: boolean) => (
    <>
      <Example selected={selected} onSelectedChange={() => {}} />
      <Dialog open={dialog}>
        <DialogContent>
          <DialogTitle>Move</DialogTitle>
          <Select open={list} items={{ x: "Here", y: "There" }} defaultValue="x">
            <SelectTrigger aria-label="Where"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="x">Here</SelectItem><SelectItem value="y">There</SelectItem></SelectContent>
          </Select>
        </DialogContent>
      </Dialog>
    </>
  )
  const settle = () => act(() => new Promise((done) => setTimeout(done, 100)))
  const { rerender } = render(page("b", false, false))
  screen.getByLabelText("Note").focus()
  rerender(page("b", true, false))
  await settle()
  expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true)
  rerender(page("b", true, true))
  await settle()
  // With a mouse the focus passes through the box around the options, which has no role
  // to tell that it is a popup.
  document.querySelector<HTMLElement>('[data-slot="select-content"]')!.focus()
  const option = screen.getByRole("option", { name: "There" })
  option.focus()

  // Recorded, because a modal dialog may pull the focus back before anyone looks.
  const visited: string[] = []
  const record = (event: FocusEvent) => visited.push((event.target as Element).textContent)
  document.addEventListener("focusin", record)

  rerender(page(null, true, true))
  await settle()
  expect(visited).toEqual([])
  expect(document.activeElement).toBe(option)

  // The list is gone, and the dialog it was opened from is not.
  rerender(page(null, true, false))
  await settle()
  expect(visited).not.toContain("Beta")
  document.removeEventListener("focusin", record)

  rerender(page(null, false, false))
  await settle()
  expect(document.activeElement).toBe(button("Beta"))
})

test("a dialog opened from elsewhere in the page keeps its own way back", async () => {
  setViewport(true)
  const page = (selected: string | null, isOpen: boolean) => (
    <>
      <Example selected={selected} onSelectedChange={() => {}} />
      <div role="dialog" data-closed={isOpen ? undefined : ""}><input aria-label="Name" /></div>
    </>
  )
  const { rerender } = render(page("b", true))
  screen.getByLabelText("Search the site").focus()
  const name = screen.getByLabelText("Name")
  name.focus()
  rerender(page(null, true))
  rerender(page(null, false))
  await act(() => new Promise((done) => setTimeout(done, 20)))
  expect(document.activeElement).toBe(name)
})

test("a reader who has come back to the page is not moved when the dialog closes later", async () => {
  setViewport(true)
  const page = (selected: string | null, isOpen: boolean) => (
    <>
      <Example selected={selected} onSelectedChange={() => {}} />
      <div role="dialog" data-closed={isOpen ? undefined : ""}><button type="button">Send</button></div>
    </>
  )
  // Into the dialog again before it closes, or with the focus on nothing by then.
  for (const ending of ["inside", "nowhere"]) {
    const { rerender, unmount } = render(page("b", true))
    screen.getByLabelText("Note").focus()
    const send = button("Send")
    send.focus()
    rerender(page(null, true))
    const search = screen.getByLabelText("Search the site")
    search.focus()
    if (ending === "inside") send.focus()
    else search.blur()
    const last = document.activeElement
    rerender(page(null, false))
    await act(() => new Promise((done) => setTimeout(done, 20)))
    expect(document.activeElement, ending).toBe(last)
    unmount()
  }
})

test("inside a dialog of its own, focus moves as on a page", () => {
  setViewport(true)
  render(<div role="dialog"><Example /></div>)
  // Safari does not focus a button that is clicked, so the focus is still up here.
  screen.getByLabelText("Search the site").focus()
  fireEvent.click(button("Beta"))
  expect(document.activeElement).toBe(region("Details"))
  fireEvent.click(button("Back to the list"))
  expect(document.activeElement).toBe(button("Beta"))
})

test("a detail that closes with the focus on nothing puts it on the item", () => {
  setViewport(true)
  const { rerender } = render(<Example selected="b" onSelectedChange={() => {}} />)
  expect(document.activeElement).toBe(document.body)
  rerender(<Example selected={null} onSelectedChange={() => {}} />)
  expect(document.activeElement).toBe(button("Beta"))
})

/** An address that decides, as with a router: no `onSelectedChange` on the way in. */
function Routed({ selected }: { selected: string | null }) {
  return (
    <ListDetail selected={selected} onSelectedChange={() => {}}>
      <ListDetailList label="Items">
        <ListDetailItem value="a" render={<a href="#a" />}>Alpha</ListDetailItem>
      </ListDetailList>
      <ListDetailPane label="Details">Text</ListDetailPane>
    </ListDetail>
  )
}

test("focus follows a link item too, and the browser's own back button", () => {
  setViewport(true)
  const { rerender } = render(<Routed selected={null} />)
  fireEvent.click(screen.getByRole("link", { name: "Alpha" }))
  rerender(<Routed selected="a" />)
  expect(document.activeElement).toBe(region("Details"))

  // Nothing here was clicked, but the focus was inside what just went away.
  rerender(<Routed selected={null} />)
  expect(document.activeElement).toBe(screen.getByRole("link", { name: "Alpha" }))
})

test("a link opened in a new tab is not a choice made here", () => {
  setViewport(true)
  const { rerender } = render(<Routed selected={null} />)
  fireEvent.click(screen.getByRole("link", { name: "Alpha" }), { ctrlKey: true })
  rerender(<Routed selected="a" />)
  expect(document.activeElement).toBe(document.body)
})

test("a change the reader did not make leaves focus where it is", () => {
  setViewport(true)
  const ask = vi.fn()
  const { rerender } = render(<Example selected={null} onSelectedChange={ask} />)
  const search = screen.getByLabelText("Search the site")
  search.focus()
  rerender(<Example selected="b" onSelectedChange={ask} />)
  expect(document.activeElement).toBe(search)
  rerender(<Example selected={null} onSelectedChange={ask} />)
  expect(document.activeElement).toBe(search)
})

/* ── arriving, and turning the phone ──────────────────────────────────────── */

test("opening straight onto a detail does not take focus", () => {
  setViewport(true)
  render(<Example initial="b" />)
  expect(region("Details")).toBeTruthy()
  expect(document.activeElement).toBe(document.body)
})

test("nor does it when the server drew the wide layout first", () => {
  setViewport(true)
  const container = document.createElement("div")
  document.body.append(container)
  container.innerHTML = renderToString(<Example initial="b" />)
  expect(container.textContent).toContain("Beta")

  render(<Example initial="b" />, { container, hydrate: true })
  expect(screen.queryByRole("region", { name: "Items" })).toBeNull()
  expect(document.activeElement).toBe(document.body)

  // And the way back still knows which item this was.
  fireEvent.click(button("Back to the list"))
  expect(document.activeElement).toBe(button("Beta"))
})

test("crossing the breakpoint keeps what was being written", () => {
  setViewport(false)
  render(<Example initial="b" />)
  const note = screen.getByLabelText("Note") as HTMLTextAreaElement
  fireEvent.change(note, { target: { value: "draft" } })
  note.focus()
  act(() => setViewport(true))
  expect(screen.getByLabelText("Note")).toBe(note)
  expect(document.activeElement).toBe(note)
  act(() => setViewport(false))
  expect(screen.getByLabelText("Note")).toBe(note)
  expect(note.value).toBe("draft")
  expect(document.activeElement).toBe(note)
})

test("crossing the breakpoint is not a choice", () => {
  setViewport(false)
  render(<Example />)
  const beta = button("Beta")
  beta.focus()
  fireEvent.click(beta)
  act(() => setViewport(true))
  expect(document.activeElement).not.toBe(region("Details"))
})
