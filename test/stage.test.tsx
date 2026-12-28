import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"

import { Sidebar, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Stage, StageActions, StageFigure, StageSummary, StageTitle } from "@/components/ui/stage"
import { Stat, StatHint, StatLabel, StatValue } from "@/components/ui/stat"

afterEach(cleanup)

/** `Sidebar` renders one of three different trees, and `tone` has to reach the right
 *  element in each. A caller cannot do this from outside: the mobile tree never receives
 *  `className`, and on a wide screen the outer element also holds the gap that only
 *  reserves space, which would show as a navy strip while the panel slides away. */

function setViewport(isMobile: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: isMobile,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }))
}

beforeEach(() => {
  // Base UI's positioning and the sidebar both reach for these.
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
})

const slot = (n: string) => document.querySelector(`[data-slot="${n}"]`)

test("a stage sidebar paints its panel, not the gap beside it", () => {
  setViewport(false)
  render(<SidebarProvider><Sidebar tone="stage">Menu</Sidebar></SidebarProvider>)
  expect(slot("sidebar-inner")!.classList.contains("dp-stage")).toBe(true)
  // The wrapper outside the stage sets the text colour, and an inherited colour is
  // already resolved: the panel has to ask again to get the stage's own value.
  expect(slot("sidebar-inner")!.classList.contains("text-sidebar-foreground")).toBe(true)
  expect(slot("sidebar-gap")!.closest(".dp-stage")).toBeNull()
  expect(slot("sidebar-container")!.className).not.toMatch(/border-r|border-l/)
})

test("a stage sidebar keeps its tone in the mobile sheet", () => {
  setViewport(true)
  render(<SidebarProvider><Sidebar tone="stage">Menu</Sidebar><SidebarTrigger /></SidebarProvider>)
  fireEvent.click(screen.getByRole("button", { name: "Toggle Sidebar" }))
  expect(document.querySelector('[data-mobile="true"]')!.classList.contains("dp-stage")).toBe(true)
})

test("a non-collapsible stage sidebar is a stage", () => {
  setViewport(false)
  render(<SidebarProvider><Sidebar tone="stage" collapsible="none">Menu</Sidebar></SidebarProvider>)
  expect(slot("sidebar")!.classList.contains("dp-stage")).toBe(true)
})

test("a sidebar is not a stage unless asked", () => {
  setViewport(false)
  render(<SidebarProvider><Sidebar>Menu</Sidebar></SidebarProvider>)
  expect(document.querySelector(".dp-stage")).toBeNull()
  expect(slot("sidebar-container")!.className).toContain("border-r")
})

test("a stat is a term and its values, and a bad one uses the text step", () => {
  render(
    <dl>
      <Stat>
        <StatLabel>Label</StatLabel>
        <StatValue tone="bad">3</StatValue>
        <StatHint>Hint</StatHint>
      </Stat>
    </dl>
  )
  expect(slot("stat-label")!.tagName).toBe("DT")
  expect(slot("stat-value")!.tagName).toBe("DD")
  expect(slot("stat-hint")!.tagName).toBe("DD")
  // --dp-bad is for shapes; a number is read, so it takes the step made for text.
  expect(slot("stat-value")!.className).toContain("--dp-bad-text")
})

test("a figure is read as one thing, with what it measures", () => {
  render(<StageFigure label="Average progress" value={59} unit="%" />)
  expect(slot("stage-figure")!.textContent).toBe("Average progress: 59%")
})

test("a figure without a unit is only its value", () => {
  render(<StageFigure label="Open items" value={0} />)
  expect(slot("stage-figure")!.textContent).toBe("Open items: 0")
})

test("a stage inside a page is not a second header", () => {
  render(<Stage render={<div />}><StageTitle render={<h2 />}>Item</StageTitle></Stage>)
  expect(screen.queryByRole("banner")).toBeNull()
  expect(screen.getByRole("heading", { level: 2, name: "Item" })).toBeTruthy()
  expect(slot("stage")!.classList.contains("dp-stage")).toBe(true)
})

test("a stage is the page's header, and its title the page's heading", () => {
  render(
    <Stage>
      <StageTitle>Goals</StageTitle>
      <StageActions><button type="button">Add</button></StageActions>
      <StageSummary>Three days left.</StageSummary>
    </Stage>
  )
  expect(slot("stage")!.tagName).toBe("HEADER")
  expect(screen.getByRole("heading", { level: 1, name: "Goals" })).toBeTruthy()
  expect(slot("stage-actions")!.contains(screen.getByRole("button", { name: "Add" }))).toBe(true)
  expect(slot("stage-summary")!.textContent).toBe("Three days left.")
})
