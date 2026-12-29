import { useEffect, useState } from "react"

import { AssistantShell } from "../../../templates/assistant-shell"
import { DataTable } from "../../../templates/data-table"
import { ListDetailTemplate } from "../../../templates/list-detail"
import { Overview } from "../../../templates/overview"
import { Profile } from "../../../templates/profile"
import { Settings } from "../../../templates/settings"
import { SignIn } from "../../../templates/sign-in"

/** Whole screens, as opposed to the gallery's parts. They live in `templates/` at
 *  the repo root and import the primitives through the same `@/*` alias an app would,
 *  so what you see here is what you would get by copying the file. */
export const TEMPLATES = [
  { id: "overview", title: "Overview", render: Overview,
    note: "How it is going, what to do first, and the things themselves." },
  { id: "list-detail", title: "List and detail", render: ListDetailTemplate,
    note: "A list beside the thing you opened. One at a time on a phone." },
  { id: "sign-in", title: "Sign in", render: SignIn,
    note: "A passkey first, then a password or a link by mail." },
  { id: "profile", title: "Your account", render: Profile,
    note: "The account screen." },
  { id: "settings", title: "Settings", render: Settings,
    note: "Choices in groups, and a save bar that waits for a change." },
  { id: "data-table", title: "Data table", render: DataTable,
    note: "Rows with a filter, a sort and pages." },
  { id: "assistant-shell", title: "Assistant shell", render: AssistantShell,
    note: "An app with the assistant docked on its right." },
] as const

/** `#/t/<id>` swaps the whole page for a template. The prefix keeps it clear of the
 *  plain `#section` anchors the gallery already uses for scrolling. */
export function useTemplateRoute() {
  const read = () => {
    const match = window.location.hash.match(/^#\/t\/([\w-]+)$/)
    return TEMPLATES.find((t) => t.id === match?.[1]) ?? null
  }
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onChange = () => setRoute(read)
    window.addEventListener("hashchange", onChange)
    return () => window.removeEventListener("hashchange", onChange)
  }, [])
  return route
}
