"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { ArrowLeftIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useIsMobile } from "@/hooks/use-mobile"
import { useString } from "@/lib/strings"
import { cn } from "@/lib/utils"

type ListDetailContextValue = {
  selected: string | null
  isMobile: boolean
  onSelectedChange: (next: string | null) => void
  /** Notes what the reader just asked for, so that focus follows it if it happens. */
  noteRequest: (next: string | null) => void
  listRef: React.RefCallback<HTMLElement>
  paneRef: React.RefCallback<HTMLElement>
  registerItem: (value: string, element: HTMLElement) => () => void
}

const ListDetailContext = React.createContext<ListDetailContextValue | null>(null)

function useListDetail() {
  const context = React.useContext(ListDetailContext)
  if (!context) {
    throw new Error("The ListDetail parts must be used within a ListDetail.")
  }
  return context
}

/** By role, and by the portal Base UI renders into: the box around the options of a
 *  `Select` takes the focus too, and it has no role that says what it is. */
const PORTAL = "[data-base-ui-portal]"
const POPUP = `${PORTAL}, dialog, [role=dialog], [role=alertdialog], [role=menu], [role=listbox]`

/** The popup an element is in, if it is one in front of `region`. A dialog that has the
 *  whole list and detail inside it is their page. */
function popupOver(region: Element | null, element: Element | null) {
  const popup = element?.closest(POPUP)
  return popup && !popup.contains(region) ? popup : null
}

/** Looks for proof that a popup is closing, and takes one without any to be open: not
 *  every popup says that it is, the list inside a `Select` for one. */
function isOpen(popup: Element) {
  if (!popup.isConnected) return false
  // A portal says nothing itself; the popup directly inside it does.
  if (popup.matches(PORTAL)) return ![...popup.children].some((child) => child.matches("[data-closed]"))
  return !popup.closest("[data-closed], dialog:not([open])")
}

/** Calls `move` once the reader is out of `popups`, the ones they went into: at once if
 *  all are closed or closing. Taking the focus out of an open dialog would leave them
 *  typing into a page they cannot see. Returns a way to call it off. */
function afterPopups(popups: ReadonlySet<Element>, move: () => void) {
  const inside = () => [...popups].some(isOpen)
  if (!inside()) {
    move()
    return undefined
  }
  const observer = new MutationObserver(() => {
    if (inside()) return
    observer.disconnect()
    const focused = document.activeElement
    // Unless the reader has gone back to the page in the meantime.
    if (!focused || focused === document.body || [...popups].some((p) => p.contains(focused))) move()
  })
  // `childList` is for a popup that is taken away without closing first.
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributeFilter: ["data-closed", "open"],
  })
  return () => observer.disconnect()
}

/** A list beside the detail of one of its items. On a narrow screen there is room for
 *  one of them, so the detail takes the list's place and brings a way back.
 *
 *  The app holds the selection. Choosing an item only asks, through
 *  `onSelectedChange`, and nothing on the screen changes until `selected` does. That is
 *  what lets an app with an unsaved draft say no, or ask first and answer later.
 *
 *  `useIsMobile()` is the only thing that decides between the two layouts. Tailwind's
 *  `md:` is in rem and the hook is in px, so for a reader with a larger default font
 *  the two would part, and a layout built from both would show half of each.
 *
 *  Keep it mounted while the selection changes, also when the selection is an address:
 *  a new one does not know that the reader has just come from the list. */
function ListDetail({
  selected,
  onSelectedChange,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  selected: string | null
  onSelectedChange: (next: string | null) => void
}) {
  const isMobile = useIsMobile()

  const list = React.useRef<HTMLElement | null>(null)
  const pane = React.useRef<HTMLElement | null>(null)
  const items = React.useRef(new Map<string, HTMLElement>())
  const asked = React.useRef<{ next: string | null } | null>(null)
  /** Where the reader last was in the page itself. A dialog or a menu takes the focus,
   *  but its reader is still at the control that opened it. */
  const place = React.useRef<Element | null>(null)
  /** The popups the reader went into from there. All of them and not only the last: a
   *  list closes on top of a dialog that stays open. */
  const popups = React.useRef(new Set<Element>())
  const leftWithPlace = React.useRef<HTMLElement | null>(null)
  const callOff = React.useRef<(() => void) | undefined>(undefined)
  const before = React.useRef({ selected, isMobile })

  /** React detaches a ref while the element is still in the document, which makes this
   *  the last moment to see that the reader's place is inside it. */
  const attach = React.useCallback(
    (region: React.RefObject<HTMLElement | null>, element: HTMLElement) => {
      region.current = element
      // Not leaving after all: the same element, given another ref.
      if (leftWithPlace.current === element) leftWithPlace.current = null
      return () => {
        region.current = null
        if (element.contains(place.current)) leftWithPlace.current = element
      }
    },
    []
  )
  const listRef = React.useCallback(
    (element: HTMLElement | null) => (element ? attach(list, element) : undefined),
    [attach]
  )
  const paneRef = React.useCallback(
    (element: HTMLElement | null) => (element ? attach(pane, element) : undefined),
    [attach]
  )
  const registerItem = React.useCallback((value: string, element: HTMLElement) => {
    const known = items.current
    known.set(value, element)
    return () => {
      if (known.get(value) === element) known.delete(value)
    }
  }, [])
  const noteRequest = React.useCallback((next: string | null) => {
    asked.current = { next }
  }, [])

  /** Where the one replaces the other, focus goes along: it would otherwise be left on
   *  a control that is gone, and a screen reader would say nothing about the change.
   *
   *  Only when the reader caused it, though. Either they asked for exactly this, or their
   *  place was inside what went away: that is how the browser's own back button looks
   *  from here, and a "Delete" confirmed in a dialog. A selection that arrives with the
   *  page or from elsewhere in the app, and a phone turned on its side, move nothing.
   *
   *  A detail that closes also takes focus that is on nothing at all. One that opens
   *  does not: that is what arriving at an address looks like.
   *
   *  No dependency list, so that a region removed for another reason is forgotten. */
  React.useLayoutEffect(() => {
    const was = before.current
    const lostPlace = leftWithPlace.current !== null
    before.current = { selected, isMobile }
    leftWithPlace.current = null
    // An unanswered request stays: the app may be asking in a dialog.
    if (was.selected === selected && was.isMobile === isMobile) return

    const wasAskedFor = asked.current !== null && asked.current.next === selected
    asked.current = null
    callOff.current?.()
    callOff.current = undefined
    if (!was.isMobile || !isMobile) return

    const focused = document.activeElement
    const onNothing = selected === null && (focused === null || focused === document.body)
    if (!(wasAskedFor || lostPlace || onNothing)) return

    callOff.current = afterPopups(popups.current, () => {
      if (selected !== null) {
        const opened = pane.current
        opened?.focus()
        // The page keeps the scroll position of the list, and focus alone does not
        // bring the top of a long detail back into view.
        if (opened && opened.getBoundingClientRect().top < 0) opened.scrollIntoView()
        return
      }
      const item = was.selected === null ? undefined : items.current.get(was.selected)
      item?.focus()
      // Gone from the list, or there and not focusable.
      if (!item || document.activeElement !== item) list.current?.focus()
    })
  })

  React.useEffect(() => {
    const entered = popups.current
    const remember = () => {
      const focused = document.activeElement
      const popup = popupOver(list.current ?? pane.current, focused)
      if (popup) {
        entered.add(popup)
        return
      }
      place.current = focused
      entered.clear()
      // Back in the page by themselves, so there is nobody left to bring back.
      callOff.current?.()
      callOff.current = undefined
    }
    remember()
    document.addEventListener("focusin", remember)
    return () => {
      document.removeEventListener("focusin", remember)
      callOff.current?.()
    }
  }, [])

  const context = React.useMemo(
    () => ({ selected, isMobile, onSelectedChange, noteRequest, listRef, paneRef, registerItem }),
    [selected, isMobile, onSelectedChange, noteRequest, listRef, paneRef, registerItem]
  )

  return (
    <ListDetailContext.Provider value={context}>
      <div
        data-slot="list-detail"
        className={cn(
          "grid items-start gap-4",
          // The zero minimums keep a long unbroken word from widening its column.
          isMobile
            ? "grid-cols-[minmax(0,1fr)]"
            : "grid-cols-[minmax(300px,1fr)_minmax(0,2.2fr)]",
          className
        )}
        {...props}
      />
    </ListDetailContext.Provider>
  )
}

/** An outline set off from the edge, because the contents have no padding to keep a ring
 *  from touching the text. */
const REGION_CLASS =
  "min-w-0 scroll-mt-4 rounded-lg wrap-break-word outline-offset-4 outline-ring/50 focus-visible:outline-3"

/** Draws nothing on a narrow screen while something is selected. */
function ListDetailList({
  label,
  className,
  ...props
}: React.ComponentProps<"section"> & { label: string }) {
  const { selected, isMobile, listRef } = useListDetail()
  const hidden = isMobile && selected !== null

  return useRender({
    enabled: !hidden,
    defaultTagName: "section",
    ref: listRef,
    props: mergeProps<"section">(
      {
        "aria-label": label,
        // Takes the focus when the item it should return to is no longer there.
        tabIndex: -1,
        className: cn(REGION_CLASS, "flex flex-col gap-1", className),
      },
      props
    ),
    state: { slot: "list-detail-list" },
  })
}

/** The chosen item has a bar at its start edge besides its fill, which is faint by itself
 *  and all but the same as the one under the pointer. The bar is a border and not a
 *  background, because forced colours and most printers leave backgrounds out, and it is
 *  drawn over the padding, so choosing an item does not push its text along. */
const ITEM_CLASS = [
  "relative block w-full min-w-0 rounded-lg px-3 py-2 text-start text-sm outline-hidden transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
  // Said again for `hover:`, which would otherwise win while the pointer is on it.
  "data-active:bg-accent data-active:font-medium data-active:text-accent-foreground data-active:hover:bg-accent",
  "data-active:before:absolute data-active:before:inset-y-2 data-active:before:start-0 data-active:before:rounded-full data-active:before:border-2 data-active:before:border-primary",
]

/** A button that asks for its `value`. Give `render` a link and the address decides
 *  instead: the click is left alone, so opening in a new tab works as on any link, and
 *  the app reads `selected` from the address. Whatever is passed to `render` is taken
 *  to navigate by itself. */
function ListDetailItem({
  value,
  className,
  render,
  ...props
}: useRender.ComponentProps<"button"> & { value: string }) {
  const { selected, onSelectedChange, noteRequest, registerItem } = useListDetail()
  const ref = React.useCallback(
    (element: HTMLElement | null) => (element ? registerItem(value, element) : undefined),
    [registerItem, value]
  )
  const isSelected = selected === value

  const own: React.ComponentProps<"button"> = render
    ? {
        onClick: (event) => {
          // These open the link somewhere else and leave this page as it is. A
          // prevented click still counts, since that is how routers navigate.
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          noteRequest(value)
        },
      }
    : {
        type: "button",
        onClick: () => {
          noteRequest(value)
          onSelectedChange(value)
        },
      }

  return useRender({
    defaultTagName: "button",
    ref,
    props: mergeProps<"button">(
      {
        ...own,
        "aria-current": isSelected ? "true" : undefined,
        className: cn(ITEM_CLASS, className),
      },
      props
    ),
    render,
    // `active` and not `selected`: the stylesheet's `data-selected:` wants the value
    // "true", and a true state is written here as an attribute with no value.
    state: { slot: "list-detail-item", active: isSelected },
  })
}

/** The chosen item, or `empty` while there is none. It draws nothing on a narrow screen
 *  until something is chosen.
 *
 *  Going back on a narrow screen unmounts what is inside, and with it anything typed
 *  and not saved. Keeping that is the app's part: hold the draft outside the pane, or
 *  refuse the change. Crossing the breakpoint is safe, because the contents keep their
 *  place in the tree in both layouts.
 *
 *  Put `key={selected}` on the contents. They keep that same place from one item to the
 *  next as well, so without a key a field that holds its own value shows the draft
 *  written for A under B. */
function ListDetailPane({
  label,
  empty,
  className,
  children,
  ...props
}: React.ComponentProps<"section"> & { label: string; empty?: React.ReactNode }) {
  const { selected, isMobile, onSelectedChange, noteRequest, paneRef } = useListDetail()
  const back = useString("listDetail.back")
  const hidden = isMobile && selected === null

  return useRender({
    enabled: !hidden,
    defaultTagName: "section",
    ref: paneRef,
    props: mergeProps<"section">(
      {
        "aria-label": label,
        tabIndex: -1,
        className: cn(REGION_CLASS, className),
        children: (
          <>
            {isMobile && (
              <Button
                variant="ghost"
                size="sm"
                className="mb-2"
                onClick={() => {
                  noteRequest(null)
                  onSelectedChange(null)
                }}
              >
                <ArrowLeftIcon className="rtl:rotate-180" />
                {back}
              </Button>
            )}
            {selected === null ? empty : children}
          </>
        ),
      },
      props
    ),
    state: { slot: "list-detail-pane" },
  })
}

export { ListDetail, ListDetailItem, ListDetailList, ListDetailPane }
