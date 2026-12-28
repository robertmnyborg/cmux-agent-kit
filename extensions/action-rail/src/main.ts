// action-rail: the workspace list, showing what each Claude session needs from you.
// Port of ../../sidebars/action-rail.js (cmux 0.65) to the cmux 2.0 extension SDK.
import {
  agents, Button, Circle, cmux, computed, Divider, effect, HStack, Image, Icon, Rectangle,
  Reorderable, sidebar, signal, Spacer, Text, TextField, untrack, VStack, workspaces, ZStack, type View, type Workspace,
} from "cmux-extension-sdk"
import { BLOCKED, DONE, MARK_OF_ICON, MODEL, SPINOFF, WORKING } from "./marks"

type State = "needs" | "turn" | "working" | "stale" | "idle"
// Change the state colors here, then rebuild with `cmux ext dev --once`.
const ACT: Record<State, { color: string; loud: boolean }> = {
  needs: { color: "#FF453A", loud: true },
  turn: { color: "#FF9F0A", loud: true },
  working: { color: "#0A84FF", loud: false },
  stale: { color: "#8E8E93", loud: false },
  idle: { color: "#8E8E93", loud: false },
}
const SELECTED = "#77778852"
const STALE_MS = 30 * 60_000

type Session = {
  key: string; wsId: string; wsName: string; tabId: string; terminal: string
  name: string; model: string; mark: string; spinoff: boolean; state: State; at: number
}
type Entry = { kind: "folder" | "ws"; id: string; ref: string; group: string | null }

const fail = (what: string) => (e: unknown) =>
  void cmux.toast({ title: what, message: e instanceof Error ? e.message : String(e), tone: "danger" })
const oneLine = (s: string, n: number) => {
  const t = s.replace(/\s+/g, " ").trim()
  return t.length > n ? t.slice(0, n - 1) + "…" : t
}
const picture = (src: string) => Image(src).frame({ width: 12, height: 12 })
const big = (src: string) => Image(src).frame({ width: 14, height: 14 })
const unmark = (s: string) => s.replace(/[\u{1F504}\u{1F6A8}\u2733]/gu, "").trim()

// What a finished session said last: the final paragraph above Claude's "✻ ... done" line.
function lastWords(screen: string): string {
  const lines = screen.split("\n").map((l) => l.replace(/^[\s┃⎿▼▶◢⏺]+/u, "").trimEnd())
  let end = -1
  lines.forEach((l, i) => { if (/^✻ .* for /.test(l)) end = i })
  if (end < 0) return ""
  while (end > 0 && !lines[end - 1]) end--
  let start = end
  while (start > 0 && lines[start - 1]) start--
  return oneLine(lines.slice(start, end).join(" "), 220)
}

export const renderSidebar = sidebar(() => {
  const spaces = workspaces()
  const agentList = agents()
  const groups = cmux.live<Cmux.WorkspaceGroupSnapshot[]>("workspace_group.list", {}, { events: ["workspace.changed"] })
  const screens = cmux.live<Cmux.ScreenSnapshot[]>("screen.list", {}, { events: ["screen.changed", "workspace.changed"] })
  const panes = cmux.live<Cmux.PaneSnapshot[]>("pane.list", {}, { events: ["pane.changed"] })
  const tabs = cmux.live<Cmux.TabSnapshot[]>("tab.list", {}, { events: ["tab.changed"] })
  const notes = cmux.live<Cmux.NotificationSnapshot[]>("notification.list", {}, {
    events: ["agent.changed", "tab.changed", "window_record.changed"],
  })
  const windows = cmux.live<Cmux.WindowRecordSnapshot[]>("window_record.list", {}, { events: ["window_record.changed"] })

  const [editing, setEditing] = signal<string | null>(null)
  const [reordering, setReordering] = signal(false)
  const [words, setWords] = signal<Record<string, { at: number; text: string }>>({})

  const list = computed(() => (spaces() ?? []).filter((w) => (w.extra as Record<string, unknown> | undefined)?.kind !== "home")
    .slice().sort((a, b) => (a.sidebar_position ?? a.index) - (b.sidebar_position ?? b.index)))
  const byId = computed(() => new Map(list().map((w) => [w.id, w])))
  const folder = (id: string) => (groups() ?? []).find((g) => g.id === id)

  // The front window names its workspace by key, not by id.
  const selected = computed(() => {
    const open = (windows() ?? []).map((w) => w.record as unknown as { open?: boolean; order?: number; workspace_key?: string })
      .filter((r) => r.open).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))[0]
    const key = open?.workspace_key
    return ((key && list().find((w) => (w.extra as Record<string, unknown> | undefined)?.key === key)) || list().find((w) => w.focused))?.id
  })

  // Every Claude (or agy) session, by workspace, in tab order.
  const sessions = computed(() => {
    const agentAt = new Map((agentList() ?? []).map((a) => [a.terminal_id, a]))
    const unread = new Set((notes() ?? []).filter((n) => n.unread && n.terminal_id).map((n) => n.terminal_id))
    const wsOfScreen = new Map((screens() ?? []).map((s) => [s.id, s.workspace_id]))
    const wsOfPane = new Map((panes() ?? []).map((p) => [p.id, wsOfScreen.get(p.screen_id)]))
    const out = new Map<string, Session[]>()
    for (const t of (tabs() ?? []).slice().sort((a, b) => a.index - b.index)) {
      const wsId = wsOfPane.get(t.pane_id)
      const terminal = String(t.content_id)
      const agent = agentAt.get(terminal)
      const ws = wsId ? byId().get(wsId) : undefined
      if (!ws || !agent) continue
      const at = Number(agent.updated_at_ms)
      const state: State = agent.state === "blocked" ? "needs"
        : agent.state === "working" ? (Date.now() - at > STALE_MS ? "stale" : "working")
        : agent.state === "done" || unread.has(terminal) ? "turn" : "idle"
      const raw = unmark(t.name && t.name !== "~" ? t.name : ws.name)
      const mark = MARK_OF_ICON[String(t.extra?.icon)] ?? /^(MAIN(?=:)|\u{1F9F5}|\u2705)/u.exec(raw)?.[0] ?? ""
      const row: Session = {
        key: t.id, wsId: ws.id, wsName: ws.name, tabId: t.id, terminal, state, at,
        model: String((agent.extra as Record<string, unknown> | undefined)?.agent ?? ""),
        spinoff: mark !== "" && mark !== "MAIN", mark,
        name: raw.replace(/^(MAIN:|\u{1F9F5}|\u2705)\s*/u, ""),
      }
      out.set(ws.id, [...(out.get(ws.id) ?? []), row])
    }
    return out
  })
  const waiting = computed(() => [...sessions().values()].flat().filter((s) => ACT[s.state].loud)
    .sort((a, b) => (a.state === b.state ? a.at - b.at : a.state === "needs" ? -1 : 1)))

  // Read a finished session's screen once per turn, for its last paragraph. A blocked session has no
  // "done" line for this turn, so its screen would give the previous turn's words.
  effect(() => {
    for (const s of waiting()) {
      if (s.state !== "turn") continue
      if (untrack(words)[s.terminal]?.at === s.at) continue
      setWords((w) => ({ ...w, [s.terminal]: { at: s.at, text: "" } }))
      cmux.terminal.screen.read({ terminal: s.terminal, unwrap: true }).then(
        (r) => setWords((w) => ({ ...w, [s.terminal]: w[s.terminal]?.at === s.at ? { at: s.at, text: lastWords(r.text) } : w[s.terminal]! })),
        fail(`Could not read ${s.name}`),
      )
    }
  })

  // Sessions, then spin-offs. Shells don't count.
  const count = (ids: string[]) => {
    const all = ids.flatMap((id) => sessions().get(id) ?? [])
    const kids = all.filter((s) => s.spinoff).length
    return { main: all.length - kids, kids }
  }
  const counts = (ids: string[], none: string): View => {
    const { main, kids } = count(ids)
    const label = (text: string) => Text(text).font(11).color("tertiary").lineLimit(1).fixedSize()
    if (!kids) return label(main ? String(main) : none)
    return HStack({ spacing: 3 }, [...(main ? [label(`${main} ·`)] : []), picture(SPINOFF), label(String(kids))])
  }

  // The import gave each folder an empty workspace of the same name; its header stands for it.
  const isFolderShell = (w: Workspace, g: Cmux.WorkspaceGroupSnapshot) => w.name === g.name && !sessions().get(w.id)?.length

  const entries = computed<Entry[]>(() => {
    const out: Entry[] = []
    const seen = new Set<string>()
    for (const w of list()) {
      const g = w.group_id ? folder(w.group_id) : undefined
      if (g && !seen.has(g.id)) {
        seen.add(g.id)
        out.push({ kind: "folder", id: `h:${g.id}`, ref: g.id, group: g.id })
      }
      if (g && isFolderShell(w, g)) continue
      if (!g?.collapsed) out.push({ kind: "ws", id: w.id, ref: w.id, group: g?.id ?? null })
    }
    return out
  })

  // cmux.workspace.focus and cmux.tab.focus move only the service's focus, the default for clients with no window
  // (state-ownership.md 3): they answer "ok" and the window stays. These app actions move the window. tab.focus takes
  // its tab as a target, which an extension cannot send, so a tab opens by its cmux link; a workspace link does not
  // move the window.
  const show = (action: string, args: Record<string, string>, what: string) => cmux.actions.run(action, args).catch(fail(what))
  const openWs = (id: string) => show("goToWorkspace", { workspace: id }, "Could not open the workspace")
  const openSession = (s: Session) => show("link.open", { url: `cmux-nightly://tab/${s.tabId}` }, `Could not open ${s.name}`)
  const markRead = (s: Session) => cmux.notification.clear({ terminal_id: s.terminal })
    .then(() => notes.refresh()).catch(fail("Could not mark it read"))
  const updateFolder = (id: string, change: { name?: string; collapsed?: boolean; pinned?: boolean }) =>
    cmux.workspace_group.update({ workspace_group: id, ...change }).then(() => groups.refresh()).catch(fail("Could not change the folder"))

  // Drop: the row joins the folder of the row above it, right after that row. `index` counts the
  // drawn rows without the dragged one; cmux wants a place in its one list of every workspace.
  const move = async (id: string, index: number) => {
    if (id.startsWith("h:")) return
    const rest = entries().filter((e) => e.id !== id)
    const above = rest[index - 1]
    const group = above?.group ?? null
    const order = (await cmux.workspace.placement.list({})).filter((p) => p.workspace.workspace_id !== id)
    // Pinned workspaces stay on top, so a drop among them means the first place below.
    const pinned = (ws: string | undefined) => !!(byId().get(ws ?? "")?.extra as Record<string, unknown> | undefined)?.pinned
    // Under a folder's header: the place of the folder's first workspace.
    const first = above?.kind === "folder" ? list().find((w) => w.group_id === above.ref && w.id !== id)?.id : undefined
    const at = (ws: string | undefined) => order.findIndex((p) => p.workspace.workspace_id === ws)
    const next = !above || (pinned(above.kind === "ws" ? above.ref : first) && !pinned(id)) ? 0
      : above.kind === "ws" ? at(above.ref) + 1 : Math.max(at(first), 0)
    await cmux.workspace.place({ workspace: id, group, index: next })
  }
  const drop = (id: string, index: number) => move(id, index).catch(fail("Could not move the workspace"))

  const line = () => Rectangle().fill("#BBBBC399").frame({ height: 1, maxWidth: "infinity" })
  const editor = (value: () => string, save: (t: string) => void): View =>
    HStack([TextField(value, {
      autofocus: true,
      onSubmit: (t) => { if (t.trim()) save(t.trim()); setEditing(null) },
      onCancel: () => setEditing(null),
    })]).padding({ leading: 8, trailing: 8, top: 6, bottom: 6 }).background(SELECTED).cornerRadius(8)

  // In cmux 2.0 a Text keeps any click that lands on it (manaflow-ai/cmux#80588), so a clear layer on top
  // takes the click. It must match its row exactly: cmux does not check bounds, so a larger layer takes
  // clicks meant for the next row, and a padded one misses its own.
  // A text that changes is built anew (`() => Text(...)`): a fixed-height row does not lay out again for new text.
  const clickable = (height: () => number, content: View, hover: () => string, tap: () => unknown, menu: () => View[]): View =>
    ZStack([
      content.frame(() => ({ height: height() })),
      VStack([]).frame(() => ({ height: height() })).cornerRadius(6).hoverBackground(hover).cursor("pointer").onTap(tap).contextMenu(menu),
    ]).frame(() => ({ height: height() })).cornerRadius(6)

  // cmux keeps views in the order they arrived and hit-tests them in that order, so a row added between others
  // leaves dead rows. A list is built anew, in order, whenever its keys change; otherwise its rows stay.
  const inOrder = <T,>(items: () => T[], key: (item: T) => string, spacing: number, draw: (item: () => T) => View): View => {
    const keys = computed(() => JSON.stringify(items().map(key)))
    return VStack([() => {
      keys()
      return untrack(() => VStack({ spacing, alignment: "leading" }, items().map((first) => {
        const id = key(first)
        return draw(() => items().find((i) => key(i) === id) ?? first)
      })))
    }])
  }

  // A session reads left to right: model, then how it is doing and what kind it is, then its name.
  const model = (s: Session) => (MODEL[s.model] ? Image(MODEL[s.model]!).frame({ width: 14, height: 14 }) : null)
  const progress = (s: Session): View | null => s.state === "needs" ? big(BLOCKED) : s.state === "working" ? big(WORKING)
    : s.state === "turn" ? Circle().fill(ACT.turn.color).frame({ width: 9, height: 9 }) : null

  const sessionRow = (s: () => Session): View => {
    const look = () => ACT[s().state]
    const message = () => (s().state === "turn" ? oneLine(words()[s().terminal]?.text ?? "", 84) : "")
    const lines = () => Math.ceil(message().length / 28)
    return clickable(() => 24 + (lines() ? lines() * 14 + 4 : 0), VStack({ spacing: 2, alignment: "leading" }, [
      HStack({ spacing: 6 }, [
        // Without a fixed size a long name squeezes the arrow to nothing.
        () => (s().spinoff ? Text("↳").font(11).color("tertiary").fixedSize().layoutPriority(2) : null),
        () => model(s()),
        () => progress(s()),
        () => (s().mark === "MAIN" ? Text("MAIN").font(9).color("tertiary").fixedSize()
          : s().mark ? big(s().mark === "\u2705" ? DONE : SPINOFF) : null),
        () => Text(s().name).font(12).weight(() => (look().loud ? "semibold" : "regular"))
          .color(() => (look().loud ? "primary" : "secondary")).lineLimit(1).truncation("tail").layoutPriority(1),
        Spacer(),
      ]),
      () => (message() ? Text(message()).font(11).color("secondary").padding({ leading: 20 }) : null),
    ]).padding(() => ({ leading: s().spinoff ? 16 : 6, trailing: 6, top: 4, bottom: 4 })),
    () => (look().loud ? look().color + "33" : "#77778833"), () => openSession(s()),
    () => [Button("Open session", () => openSession(s())), Button("Mark read", () => markRead(s()))])
      .background(() => (look().loud ? look().color + "1f" : null))
  }

  const workspaceMenu = (w: Workspace): View[] => [
    Button("Rename", () => setEditing(w.id)),
    Button(reordering() ? "Done reordering" : "Reorder by dragging", () => setReordering(!reordering())),
    ...(groups() ?? []).filter((g) => g.id !== w.group_id).map((g) =>
      Button(`Move to ${g.name}`, () => cmux.workspace.place({ workspace: w.id, group: g.id }).catch(fail("Could not move the workspace")))),
    ...(w.group_id ? [Button("Move out of folder", () =>
      cmux.workspace.place({ workspace: w.id, group: null }).catch(fail("Could not move the workspace")))] : []),
  ]

  const workspaceRow = (e: Entry): View => {
    const w = () => byId().get(e.ref)
    const isOpen = () => selected() === e.ref
    const all = () => sessions().get(e.ref) ?? []
    const loud = () => all().filter((s) => ACT[s.state].loud).length
    // Quiet sessions show only in the workspace you are in.
    const shown = () => all().filter((s) => isOpen() || ACT[s.state].loud || s.state === "working")
    return VStack({ spacing: 3, alignment: "leading" }, [
      clickable(() => 24, HStack({ spacing: 6 }, [
        () => Text(w()?.name ?? "").font(13).weight("semibold").lineLimit(1).truncation("tail")
          .color(() => (isOpen() ? "primary" : "secondary")).layoutPriority(1),
        () => counts([e.ref], "").layoutPriority(2),
        Spacer(),
        () => (loud() ? Text(() => String(loud())).font(10).bold().color("#FFFFFF")
          .paddingHorizontal(5).paddingVertical(1).background("#FF9F0A").cornerRadius(7).fixedSize().layoutPriority(2) : null),
      ]), () => "#77778824", () => openWs(e.ref), () => { const now = w(); return now ? workspaceMenu(now) : [] }),
      e.group ? null : line(),
      inOrder(shown, (s) => s.key, 3, sessionRow),
    ])
      .padding({ leading: e.group ? 22 : 8, trailing: 8, top: 3, bottom: 3 }).cornerRadius(8)
      .background(() => (isOpen() ? SELECTED : null)).frame({ maxWidth: "infinity" })
  }

  const folderRow = (e: Entry): View => {
    const g = () => folder(e.ref)
    const members = () => list().filter((w) => w.group_id === e.ref).map((w) => w.id)
    const toggle = () => updateFolder(e.ref, { collapsed: !g()?.collapsed })
    const loud = () => members().flatMap((id) => sessions().get(id) ?? []).filter((s) => ACT[s.state].loud).length
    return VStack({ spacing: 2 }, [
      clickable(() => 26, HStack({ spacing: 6 }, [
        Icon(() => (g()?.collapsed ? "chevron.right" : "chevron.down")).font(10).weight("semibold").color("tertiary").frame({ width: 14, height: 16 }),
        () => Text(g()?.name ?? "").font(13).bold().color("primary").lineLimit(1).truncation("tail"),
        () => counts(members(), "0"),
        Spacer(),
        () => (g()?.collapsed && loud() ? Text(() => String(loud())).font(10).bold().color("#FFFFFF")
          .paddingHorizontal(5).paddingVertical(1).background("#FF9F0A").cornerRadius(7).fixedSize().layoutPriority(2) : null),
      ]).padding({ leading: 8, trailing: 8 }), () => "#7777882b", toggle, () => [
        Button("Rename folder", () => setEditing(e.id)),
        Button(g()?.collapsed ? "Expand" : "Collapse", toggle),
        ...list().filter((w) => w.group_id === e.ref && w.name === g()?.name).map((w) => Button("Open the folder's own shell", () => openWs(w.id))),
        Divider(),
        Button("Remove folder, keep its workspaces", () =>
          cmux.workspace_group.delete({ workspace_group: e.ref }).then(() => groups.refresh()).catch(fail("Could not remove the folder"))),
      ]),
      line(),
    ]).padding({ top: 10 }).frame({ maxWidth: "infinity" }).fixed()
  }

  // Redraw a row only when it changes kind or folder, or its name is being edited: a row replaced mid-press loses the click.
  const row = (item: () => Entry): View => {
    const shape = computed(() => JSON.stringify([item(), editing() === item().id]))
    return VStack([() => {
      const [e, naming] = JSON.parse(shape()) as [Entry, boolean]
      if (!naming) return e.kind === "folder" ? folderRow(e) : workspaceRow(e)
      return e.kind === "folder"
        ? editor(() => folder(e.ref)?.name ?? "", (name) => updateFolder(e.ref, { name }))
        : editor(() => byId().get(e.ref)?.name ?? "", (name) =>
          cmux.workspace.rename({ workspace: e.ref, name }).catch(fail("Could not rename the workspace")))
    }])
  }

  const legend = (look: View, label: string) =>
    HStack({ spacing: 4 }, [look, Text(label).font(9).color("tertiary")])

  return VStack({ spacing: 4, alignment: "leading" }, [
    Text(() => (waiting().length ? `WAITING ON YOU · ${waiting().length}` : "Nothing waiting on you"))
      .font(10).weight("semibold").color(() => (waiting().length ? "#FF9F0A" : "tertiary")).padding({ leading: 10, top: 4 }),
    HStack({ spacing: 8 }, [
      legend(picture(BLOCKED), "input"), legend(Circle().fill(ACT.turn.color).frame({ width: 8, height: 8 }), "your turn"), legend(picture(WORKING), "working"), Spacer(),
    ]).paddingHorizontal(10),
    inOrder(waiting, (s) => s.key, 4, (s) =>
      clickable(() => 20, HStack({ spacing: 6 }, [
        () => model(s()),
        () => progress(s()),
        () => Text(s().name).font(11).weight("semibold").lineLimit(1).truncation("tail").layoutPriority(1),
        () => Text(s().wsName).font(10).color("tertiary").lineLimit(1).truncation("tail"),
        Spacer(),
      ]).paddingHorizontal(10), () => "#77778833", () => openSession(s()),
      () => [Button("Open session", () => openSession(s())), Button("Mark read", () => markRead(s()))])),
    Divider(),
    VStack([
      () => (spaces.error() ? Text(() => `Can't read workspaces: ${spaces.error()?.message ?? ""}`).font(11).color("danger") : null),
      () => (reordering() ? Button("Done reordering", () => setReordering(false)) : null),
    ]),
    // cmux loses most clicks on rows that can be dragged (manaflow-ai/cmux#85672), so dragging is a mode.
    VStack([() => (reordering()
      ? Reorderable({ items: entries, key: (e) => e.id, spacing: 2, onMove: drop }, row)
      : inOrder(entries, (e) => e.id, 2, row))]),
  ])
})
