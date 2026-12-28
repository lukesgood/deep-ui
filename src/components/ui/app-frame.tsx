import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"

/** The shell of an app with a handful of sections: navy around a work area, with the
 *  menu as a rail on wide screens and as a bottom bar on narrow ones. Past eight or so
 *  sections use `Sidebar tone="stage"`, whose provider takes the place of `AppFrame`.
 *
 *  It paints itself with the stage's colour and is deliberately not a `.dp-stage`.
 *  That class changes what every token inside it means and nothing changes them back,
 *  so the work area would come out navy. The menus and `Stage` each carry it instead. */
function AppFrame({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="app-frame"
      className={cn(
        // The bottom inset is the tab bar's height, and zero when there is none.
        "flex min-h-svh w-full flex-col bg-[var(--dp-stage)] pb-[var(--dp-bottom-inset)] md:flex-row",
        className
      )}
      {...props}
    />
  )
}

/** The page scrolls, not the work area, so the rail stays by being sticky. It scrolls
 *  by itself only when its items are taller than the screen. */
function AppRail({
  label,
  className,
  ...props
}: React.ComponentProps<"nav"> & { label: string }) {
  return (
    <nav
      aria-label={label}
      data-slot="app-rail"
      className={cn(
        "dp-stage sticky top-0 hidden h-svh w-23 shrink-0 flex-col gap-1 overflow-y-auto p-2 md:flex",
        // A classic scrollbar would take a fifth of this width, in the page's grey.
        "[scrollbar-color:var(--input)_transparent] [scrollbar-width:thin]",
        className
      )}
      {...props}
    />
  )
}

type NavItemProps = useRender.ComponentProps<"a"> & {
  /** Decorative: the item is named by its text. */
  icon: React.ReactNode
  badge?: React.ReactNode
  current?: boolean
}

function NavItem({
  slot,
  icon,
  badge,
  current,
  className,
  children,
  render,
  ...props
}: NavItemProps & { slot: string }) {
  // `badge={count > 0 && count}` arrives as `false`. A zero is still a count.
  const hasBadge = badge != null && badge !== false && badge !== ""

  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        "aria-current": current ? "page" : undefined,
        className: cn(
          "group/nav-item relative flex flex-col items-center justify-center gap-1 text-xs text-sidebar-foreground outline-hidden transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
          // Inset, because the rail clips whatever its items draw outside themselves.
          "focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-inset",
          // Off the attribute and not the prop, so a router link that marks itself as
          // current looks it too.
          "aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-semibold aria-[current=page]:text-sidebar-accent-foreground",
          className
        ),
        children: (
          <>
            <span
              aria-hidden="true"
              className="group-aria-[current=page]/nav-item:text-sidebar-primary [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-5"
            >
              {icon}
            </span>
            <span className="max-w-full">{children}</span>
            {hasBadge && (
              <>
                {/* Keeps the name "Inbox 7" rather than "Inbox7"; a flex row does not draw it. */}
                {" "}
                <span className="dp-num absolute start-1/2 top-1 ms-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground">
                  {badge}
                </span>
              </>
            )}
          </>
        ),
      },
      props
    ),
    render,
    state: {
      slot,
    },
  })
}

function AppRailItem({ className, ...props }: NavItemProps) {
  return (
    <NavItem
      slot="app-rail-item"
      className={cn("min-h-14 shrink-0 rounded-xl px-1 py-2 text-center wrap-break-word", className)}
      {...props}
    />
  )
}

function AppFrameMain({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="app-frame-main"
      // `min-w-0`, or a wide table inside would push the whole frame sideways.
      className={cn("flex min-w-0 flex-1 flex-col", className)}
      {...props}
    />
  )
}

/** The page's `main`, so there is one of these and no `SidebarInset` next to it. The
 *  border is for dark mode, where the navy and the surface are nearly equally dark. */
function AppWorkspace({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="app-workspace"
      className={cn(
        "flex-1 rounded-t-3xl border-t bg-card p-4 text-card-foreground md:me-3 md:mb-3 md:rounded-3xl md:border md:p-6",
        className
      )}
      {...props}
    />
  )
}

/** The menu on a narrow screen, for up to five items. Its height is repeated in
 *  tokens.css as `--dp-bottom-inset`, which is how the frame and the toasts know to
 *  stay clear of it: change the two together. */
function AppTabBar({
  label,
  className,
  ...props
}: React.ComponentProps<"nav"> & { label: string }) {
  return (
    <nav
      aria-label={label}
      data-slot="app-tab-bar"
      className={cn(
        "dp-stage fixed inset-x-0 bottom-0 z-[var(--dp-z-sticky)] flex h-[calc(4rem+env(safe-area-inset-bottom,0px))] border-t pb-[env(safe-area-inset-bottom,0px)] md:hidden",
        className
      )}
      {...props}
    />
  )
}

function AppTabBarItem({ className, ...props }: NavItemProps) {
  return (
    <NavItem
      slot="app-tab-bar-item"
      // One line each, or the longest label would decide the height of the bar.
      className={cn("min-w-0 flex-1 px-1 *:truncate", className)}
      {...props}
    />
  )
}

export {
  AppFrame,
  AppFrameMain,
  AppRail,
  AppRailItem,
  AppTabBar,
  AppTabBarItem,
  AppWorkspace,
}
