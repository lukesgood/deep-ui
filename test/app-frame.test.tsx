import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"

import {
  AppFrame,
  AppFrameMain,
  AppRail,
  AppRailItem,
  AppTabBar,
  AppTabBarItem,
  AppWorkspace,
} from "@/components/ui/app-frame"
import { Stage, StageTitle } from "@/components/ui/stage"
import { ToastProvider, useToast } from "@/lib/toast"

afterEach(cleanup)

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
})

/** Both menus are in the document at once and CSS shows one of them. There is no
 *  stylesheet here, so every query says which menu it means. */
function Example() {
  return (
    <AppFrame>
      <AppRail label="Main">
        <AppRailItem href="#goals" icon={<svg><title>Target</title></svg>} current>Goals</AppRailItem>
        <AppRailItem href="#inbox" icon={<svg><title>Tray</title></svg>} badge={7}>Inbox</AppRailItem>
      </AppRail>
      <AppFrameMain>
        <Stage><StageTitle>Goals</StageTitle></Stage>
        <AppWorkspace>Work</AppWorkspace>
      </AppFrameMain>
      <AppTabBar label="Main, compact">
        <AppTabBarItem href="#goals" icon={<svg />} current>Goals</AppTabBarItem>
        <AppTabBarItem href="#inbox" icon={<svg />} badge={7}>Inbox</AppTabBarItem>
      </AppTabBar>
    </AppFrame>
  )
}

test("the current item says so, and only that one", () => {
  render(<Example />)
  for (const name of ["Main", "Main, compact"]) {
    const nav = screen.getByRole("navigation", { name })
    expect(within(nav).getByRole("link", { name: "Goals" }).getAttribute("aria-current")).toBe("page")
    expect(within(nav).getByRole("link", { name: /Inbox\s*7/ }).hasAttribute("aria-current")).toBe(false)
  }
})

test("an item is named by its text and badge, not by its icon", () => {
  render(<Example />)
  const rail = screen.getByRole("navigation", { name: "Main" })
  // Exact on purpose: "Tray" would show up here, and so would "Inbox7" run together.
  expect(within(rail).getByRole("link", { name: "Inbox 7" })).toBeTruthy()
})

test("an empty badge draws nothing, and a zero is still a number", () => {
  render(
    <>
      <AppRailItem href="#a" icon={<svg />} badge={false}>None</AppRailItem>
      <AppRailItem href="#b" icon={<svg />} badge={0}>Zero</AppRailItem>
    </>
  )
  // `badge={count > 0 && count}` hands over `false`; an empty dot must not be left behind.
  expect(screen.getByRole("link", { name: "None" }).children).toHaveLength(2)
  expect(screen.getByRole("link", { name: "Zero 0" })).toBeTruthy()
})

test("the frame is navy without making its workspace a stage", () => {
  render(<Example />)
  expect(document.querySelector('[data-slot="app-frame"]')!.className).toContain("var(--dp-stage)")
  expect(screen.getByRole("main").closest(".dp-stage")).toBeNull()
  expect(screen.getByRole("navigation", { name: "Main" }).classList.contains("dp-stage")).toBe(true)
  expect(screen.getByRole("navigation", { name: "Main, compact" }).classList.contains("dp-stage")).toBe(true)
})

test("an item takes the app's own link", () => {
  render(<AppRailItem icon={<svg />} render={<a href="/goals" data-router="" />}>Goals</AppRailItem>)
  const link = screen.getByRole("link", { name: "Goals" })
  expect(link.hasAttribute("data-router")).toBe(true)
  expect(link.getAttribute("data-slot")).toBe("app-rail-item")
})

/** The whole class, with its fallback: without one an older `tokens.css` makes the offset
 *  invalid, and the toast ends up off the screen. */
test("a toast makes room for whatever is pinned to the bottom", () => {
  render(<ToastProvider><p /></ToastProvider>)
  const viewport = document.querySelector('[data-slot="toast-viewport"]')!
  expect([...viewport.classList]).toContain("bottom-[calc(1rem+var(--dp-bottom-inset,0px))]")
})

test("an info toast keeps a colour where there is no accent token yet", () => {
  function Raise() {
    const { toast } = useToast()
    return <button onClick={() => toast("Queued", "info")}>Raise</button>
  }
  render(<ToastProvider><Raise /></ToastProvider>)
  fireEvent.click(screen.getByRole("button", { name: "Raise" }))
  const style = document.querySelector('[data-slot="toast"] svg')!.getAttribute("style")!
  expect(style.replace(/\s/g, "")).toContain("var(--dp-accent,var(--dp-aqua))")
})
