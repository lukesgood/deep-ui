import { afterEach, expect, test } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"

import { SegmentBar, type SegmentTone } from "@/components/ui/segment-bar"
import { StringsProvider } from "@/lib/strings"

afterEach(cleanup)

const blocks = () => [...document.querySelectorAll('[data-slot="segment-bar-block"]')] as HTMLElement[]
const seg = (count: number, tone: SegmentTone = "good", label = "On track") => ({ tone, label, count })

test("up to maxBlocks, one item is one block", () => {
  render(<SegmentBar segments={[seg(29), seg(1, "bad", "Late")]} />)
  expect(blocks()).toHaveLength(30)
  expect(blocks().at(-1)!.dataset.tone).toBe("bad")
})

test("past maxBlocks, one state is one proportional block", () => {
  render(<SegmentBar segments={[seg(30), seg(1, "bad", "Late")]} />)
  expect(blocks().map((b) => [b.dataset.tone, b.style.flexGrow])).toEqual([["good", "30"], ["bad", "1"]])
})

test("a limit that is not a number falls back to the usual one", () => {
  for (const maxBlocks of [NaN, Infinity, -Infinity]) {
    const { unmount } = render(<SegmentBar maxBlocks={maxBlocks} segments={[seg(5000), seg(1, "bad", "Late")]} />)
    expect(blocks(), String(maxBlocks)).toHaveLength(2)
    unmount()
    const few = render(<SegmentBar maxBlocks={maxBlocks} segments={[seg(30)]} />)
    expect(blocks(), String(maxBlocks)).toHaveLength(30)
    few.unmount()
  }
})

/** Written out rather than read from the component. A tone that borrows its neighbour's
 *  colour still has the right name in the legend, and only the picture is wrong. */
test("each tone is painted with its own token, on the bar and in the legend", () => {
  const TOKENS: Record<SegmentTone, string> = {
    done: "--dp-done", good: "--dp-good", active: "--dp-accent", warn: "--dp-warn", bad: "--dp-bad", idle: "--dp-idle",
  }
  const tones = Object.keys(TOKENS) as SegmentTone[]
  render(<SegmentBar segments={tones.map((tone) => seg(1, tone, tone))} />)
  const marks = screen.getAllByRole("listitem").map((li) => li.querySelector('[aria-hidden="true"]')!)
  for (const [i, tone] of tones.entries()) {
    expect([...blocks()[i].classList], tone).toContain(`bg-[var(${TOKENS[tone]})]`)
    expect([...marks[i].classList], tone).toContain(`bg-[var(${TOKENS[tone]})]`)
  }
})

test("the legend says every state and its count in words", () => {
  render(<SegmentBar segments={[seg(3), seg(2, "bad", "Late")]} />)
  expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["On track 3", "Late 2"])
  expect(document.querySelector('[data-slot="segment-bar-track"]')!.getAttribute("aria-hidden")).toBe("true")
})

test("an empty state is left out of both", () => {
  render(<SegmentBar segments={[seg(3), seg(0, "bad", "Late")]} />)
  expect(blocks()).toHaveLength(3)
  expect(screen.queryByText(/Late/)).toBeNull()
})

test("nothing at all is one idle block and a sentence", () => {
  render(<SegmentBar segments={[]} />)
  expect(blocks().map((b) => b.dataset.tone)).toEqual(["idle"])
  expect(document.querySelector('[data-slot="segment-bar-empty"]')!.textContent).toBe("Nothing yet")
})

test("the empty sentence follows the prop, then the provider", () => {
  render(
    <StringsProvider strings={{ "segmentBar.empty": "From the provider" }}>
      <SegmentBar segments={[]} />
      <SegmentBar segments={[]} emptyLabel="From the prop" />
    </StringsProvider>
  )
  expect(screen.getByText("From the provider")).toBeTruthy()
  expect(screen.getByText("From the prop")).toBeTruthy()
})

test("a count that is not a count is treated as none", () => {
  render(<SegmentBar segments={[seg(NaN), seg(Infinity, "good", "Endless"), seg(-4, "warn", "At risk"), seg(2.9, "bad", "Late")]} />)
  expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Late 2"])
  expect(blocks()).toHaveLength(2)
})
