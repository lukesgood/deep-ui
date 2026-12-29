import { useEffect, useState } from "react"
import {
  ArrowLeft, ArrowRight, Blocks, ClipboardList, Database, Layers, LayoutTemplate, MessageSquare,
  Moon, Palette, PanelTop, Radio, Sun, SwatchBook, Table2, Type,
} from "lucide-react"

import { AppFrameMain, AppWorkspace } from "@/components/ui/app-frame"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger,
} from "@/components/ui/sidebar"
import {
  Stage, StageActions, StageFigure, StageSummary, StageTitle,
} from "@/components/ui/stage"
import { TooltipProvider } from "@/components/ui/tooltip"
import { ToastProvider } from "@/lib/toast"
import { ConfirmProvider } from "@/lib/confirm"

import { SECTIONS } from "./Gallery"
import { TEMPLATES, useTemplateRoute } from "./Templates"

/** The screens come first on the page, so they are first in its menu. */
const ANCHORS = [
  { id: "templates", title: "Whole screens" },
  ...SECTIONS.map(({ id, title }) => ({ id, title })),
]

const ICONS = {
  Palette, Type, Layers, Blocks, Table2, Radio, Database, ClipboardList, MessageSquare,
  PanelTop,
} as const

/** Counted, because a number typed in here is wrong the day a file is added. */
const PRIMITIVES = Object.keys(import.meta.glob("../../../src/components/ui/*.tsx")).length

/** The template ships no theme switcher on purpose — dark mode is just a `.dark`
 *  class on an ancestor. This is the four lines an app needs to drive it. */
function useTheme() {
  const [dark, setDark] = useState(
    () => window.matchMedia("(prefers-color-scheme: dark)").matches
  )
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
  }, [dark])
  return [dark, () => setDark((d) => !d)] as const
}

/** The accent is an attribute on `<html>`, where `.dark` is too. Without it, aqua. The
 *  gallery opens in indigo; a copy of the template is aqua until it asks for this. */
function useAccent() {
  const [indigo, setIndigo] = useState(true)
  useEffect(() => {
    if (indigo) document.documentElement.dataset.dpAccent = "indigo"
    else delete document.documentElement.dataset.dpAccent
  }, [indigo])
  return [indigo, () => setIndigo((i) => !i)] as const
}

/** The two switches at the end of both headers. */
function Appearance({ dark, onThemeToggle, indigo, onAccentToggle }: {
  dark: boolean
  onThemeToggle: () => void
  indigo: boolean
  onAccentToggle: () => void
}) {
  return (
    <div className="ml-auto flex items-center gap-1">
      <Button variant="ghost" size="icon-sm" onClick={onAccentToggle}
        aria-label={indigo ? "Switch to aqua accent" : "Switch to indigo accent"}>
        <SwatchBook />
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={onThemeToggle}
        aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}>
        {dark ? <Sun /> : <Moon />}
      </Button>
    </div>
  )
}

export default function App() {
  const [dark, toggleTheme] = useTheme()
  const [indigo, toggleAccent] = useAccent()
  const appearance = (
    <Appearance dark={dark} onThemeToggle={toggleTheme} indigo={indigo} onAccentToggle={toggleAccent} />
  )
  const [active, setActive] = useState(ANCHORS[0].id)
  const template = useTemplateRoute()

  // Highlight the nav entry for whatever section is nearest the top of the viewport.
  // Again after each template, because coming back draws the sections anew.
  useEffect(() => {
    if (template) return
    // The browser looked for the anchor before these sections were there to be found.
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: "-72px 0px -70% 0px" }
    )
    ANCHORS.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [template])

  // A template is a whole screen, so it gets the whole viewport rather than being
  // squeezed into a card in the gallery.
  if (template) {
    return (
      <ToastProvider>
        <ConfirmProvider>
          <TooltipProvider>
            <div className="flex min-h-svh flex-col">
              {/* A template takes the screen to be its own, so on a wide one its menu
                  starts at the very top and would lie over the way back. The bar stays
                  put there, and the menus below start under it. */}
              <div className="flex h-10 shrink-0 items-center gap-3 border-b bg-background px-3 md:sticky md:top-0 md:z-[var(--dp-z-sticky)]">
                <Button variant="ghost" size="sm" nativeButton={false} render={<a href="#templates" />}>
                  <ArrowLeft /> Gallery
                </Button>
                <span className="text-sm text-muted-foreground">{template.title}</span>
                {appearance}
              </div>
              <div className="min-h-0 flex-1 [&_[data-slot=app-rail]]:top-10 [&_[data-slot=app-rail]]:h-[calc(100svh-2.5rem)] [&_[data-slot=sidebar-container]]:top-10 [&_[data-slot=sidebar-container]]:h-auto">
                <template.render />
              </div>
            </div>
          </TooltipProvider>
        </ConfirmProvider>
      </ToastProvider>
    )
  }

  return (
    <ToastProvider>
      <ConfirmProvider>
        <TooltipProvider>
          <SidebarProvider className="bg-[var(--dp-stage)]">
            <Sidebar collapsible="icon" tone="stage">
              <SidebarHeader>
                <div className="flex items-center gap-2 px-2 py-1.5">
                  <div className="dp-gradient grid size-7 shrink-0 place-items-center rounded-lg">
                    <Database className="size-4 text-white" />
                  </div>
                  <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                    <p className="dp-gradient-text truncate text-sm font-semibold">
                      Deep
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      Design system
                    </p>
                  </div>
                </div>
              </SidebarHeader>
              <SidebarContent>
                <SidebarGroup>
                  <SidebarGroupLabel>Gallery</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      <SidebarMenuItem>
                        <SidebarMenuButton
                          isActive={active === "templates"}
                          tooltip="Whole screens"
                          render={<a href="#templates" />}
                        >
                          <LayoutTemplate />
                          <span>Whole screens</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                      {SECTIONS.map((s) => {
                        const Icon = ICONS[s.icon]
                        return (
                          <SidebarMenuItem key={s.id}>
                            <SidebarMenuButton
                              isActive={active === s.id}
                              tooltip={s.title}
                              render={<a href={`#${s.id}`} />}
                            >
                              <Icon />
                              <span>{s.title}</span>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        )
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
                <SidebarGroup>
                  <SidebarGroupLabel>Templates</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {TEMPLATES.map((t) => (
                        <SidebarMenuItem key={t.id}>
                          <SidebarMenuButton
                            tooltip={t.title}
                            render={<a href={`#/t/${t.id}`} />}
                          >
                            <LayoutTemplate />
                            <span>{t.title}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </SidebarContent>
              <SidebarFooter>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={toggleTheme}
                      tooltip={dark ? "Switch to light" : "Switch to dark"}
                    >
                      {dark ? <Sun /> : <Moon />}
                      <span>{dark ? "Light theme" : "Dark theme"}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarFooter>
              <SidebarRail />
            </Sidebar>

            <AppFrameMain>
              {/* The page is long, so the menu button and the switches stay in reach. The
                  stage under this bar is the same navy and scrolls away. */}
              <div className="dp-stage sticky top-0 z-[var(--dp-z-sticky)] flex h-12 shrink-0 items-center gap-2 px-3">
                <SidebarTrigger />
                <span className="truncate text-sm text-muted-foreground">
                  {ANCHORS.find((s) => s.id === active)?.title}
                </span>
                {appearance}
              </div>
              <Stage className="pt-1 md:pt-1">
                <StageTitle>Deep design system</StageTitle>
                <StageActions>
                  <Button variant="outline" nativeButton={false}
                    render={<a href="https://github.com/lukesgood/deep-ui" />}>
                    Source
                  </Button>
                  <Button nativeButton={false} render={<a href="#/t/overview" />}>
                    Open a screen <ArrowRight />
                  </Button>
                </StageActions>
                <StageFigure label="Primitives" value={PRIMITIVES} />
                <StageSummary>
                  <p className="text-base text-pretty md:text-lg">
                    primitives and {TEMPLATES.length} whole screens, to copy and make your own.
                  </p>
                  <p className="max-w-2xl text-muted-foreground">
                    Everything here is rendered from the source, and nothing hardcodes a
                    colour: switch the theme and the accent in the top right. This page wears
                    the indigo accent; a copy starts in aqua.
                  </p>
                </StageSummary>
              </Stage>

              <AppWorkspace className="px-5 py-8 md:p-8">
                <div className="mx-auto w-full max-w-5xl space-y-14">
                  <section id="templates" className="scroll-mt-16 space-y-5">
                    <div className="space-y-1">
                      <h2 className="font-heading text-lg font-semibold tracking-tight">
                        Whole screens
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        Each is one file in <code className="font-mono">templates/</code>. Open
                        one, then copy it.
                      </p>
                    </div>
                    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {TEMPLATES.map((t) => (
                        <li key={t.id} className="min-w-0">
                          <Card className="relative h-full gap-1 p-4 transition-colors focus-within:ring-2 focus-within:ring-ring hover:bg-accent">
                            <h3 className="flex items-center justify-between gap-3 text-sm font-semibold">
                              {/* The link covers the card, and is named by the title alone. */}
                              <a href={`#/t/${t.id}`} className="outline-none after:absolute after:inset-0">
                                {t.title}
                              </a>
                              <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-primary" />
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">{t.note}</p>
                          </Card>
                        </li>
                      ))}
                    </ul>
                  </section>
                  {SECTIONS.map((s) => (
                    <section key={s.id} id={s.id} className="scroll-mt-16 space-y-5">
                      <div className="space-y-1">
                        <h2 className="font-heading text-lg font-semibold tracking-tight">
                          {s.title}
                        </h2>
                        <p className="text-sm text-muted-foreground">{s.note}</p>
                      </div>
                      <s.render />
                    </section>
                  ))}
                  <footer className="border-t pt-6 pb-4 text-xs text-muted-foreground">
                    MIT licensed. The primitives derive from shadcn/ui and are built on
                    Base UI — see the README for full credits.
                  </footer>
                </div>
              </AppWorkspace>
            </AppFrameMain>
          </SidebarProvider>
        </TooltipProvider>
      </ConfirmProvider>
    </ToastProvider>
  )
}
