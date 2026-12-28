// Built by cmux app pack from src/main.ts. Do not edit.
(() => {
  var __defProp = Object.defineProperty;
  var __returnValue = (v) => v;
  function __exportSetter(name, newValue) {
    this[name] = __returnValue.bind(null, newValue);
  }
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, {
        get: all[name],
        enumerable: true,
        configurable: true,
        set: __exportSetter.bind(all, name)
      });
  };
  var exports_main = {};
  __export(exports_main, {
    renderSidebar: () => renderSidebar
  });
  var events_default = {
    $comment: "The event streams an extension can subscribe to (cmux.events.on, cmux.live). An event named <family>.changed is an invalidation with no payload: the app reads again (a stream fed from outside this machine, github.changed, may say {\"live\": bool} about its push channel). The daemon delivers a stream only to an app that may call its `reads` op with its optional `readsParams` (apps/subscriptions.rs stream_readable), so that op's scope is the stream's scope; a `reads` op whose catalog scope has a <placeholder> (integration.request) names the narrowed scope in `scope`. A stream with a `body` (terminal.input) carries that payload and names its own `scope`, the one scope an app needs to hear it. tools/gen-cmux-global.ts checks each `reads` against the catalog and writes the SDKs' table (cmux-extension-sdk/api.json); cmux-tui-core's routing tests check that every stream the daemon publishes is listed here.",
    version: 1,
    events: {
      "workspace.changed": {
        docs: "A workspace was created, closed, renamed, reordered, selected or restyled.",
        reads: "workspace.list"
      },
      "screen.changed": {
        docs: "A screen (a workspace's layout) changed.",
        reads: "screen.list"
      },
      "pane.changed": {
        docs: "A pane was split, closed, resized or focused.",
        reads: "pane.list"
      },
      "system_calendar.changed": {
        docs: "An event in a calendar on this Mac was added, changed or removed, or calendar access changed (EventKit's EKEventStoreChanged, sent by the cmux Mac app). Read system_calendar.events again.",
        reads: "system_calendar.events"
      },
      "tab.changed": {
        docs: "A tab was opened, closed, moved or selected.",
        reads: "tab.list"
      },
      "terminal.changed": {
        docs: "A terminal started, ended or changed its title or folder.",
        reads: "terminal.list"
      },
      "window_record.changed": {
        docs: "An app window's record changed: the workspace and screen it shows, its selected tab per pane (selected_tabs, pane id -> tab id), its focused pane (focused_pane), its order (lower is further front) or whether it is open. The window's own selection, not the daemon's shared default: the focused tab is the front open record's selected_tabs[focused_pane]. Read window_record.list again.",
        reads: "window_record.list"
      },
      "terminal.input": {
        docs: `The person typed, pasted or sent keys into a terminal: input from a client attached to it (cmux's own window, the phone, a TUI) or from a connection that speaks for the person. Never the keys or the text: the body is {"terminal": "term_…", "count": n}, n being the inputs to that terminal since its last event. At most one event per terminal every 50 ms while the person types, none while they do not, and none for input an extension sends or an agent or script sends without attaching to the terminal (the activity stream's rule for the person's input). Needs only terminal_typing:read, its own scope, shown on the consent sheet. Read the terminal with terminal.get or terminal.list (terminal:read).`,
        reads: "terminal.list",
        scope: "terminal_typing:read",
        body: { terminal: "string", count: "integer" }
      },
      "agent.changed": {
        docs: "An agent's state changed (working, blocked, idle, done).",
        reads: "agent.list"
      },
      "media.changed": {
        docs: "What plays changed: another track, play or pause, a seek, or new artwork.",
        reads: "media.get"
      },
      "agent_chat.changed": {
        docs: "An agent chat was added, closed, renamed, read or changed state.",
        reads: "agent_chat.list"
      },
      "chat.changed": {
        docs: "A listed field of an agent chat changed (state, title, unread, pin, step, pull requests); not fired for updated_ms alone.",
        reads: "chat.list"
      },
      "settings.changed": {
        docs: "A cmux setting changed (cmux-next.json, a managed layer, Settings, the CLI or an agent). Read the keys you use again with settings.get; the event names none and carries no values.",
        reads: "settings.get"
      },
      "github.changed": {
        docs: `GitHub data the person can read changed: a pull request, a review, a check run or suite, or a commit status, on a repository a GitHub connection covers. The Cloud turns the GitHub App's verified webhook into this invalidation within seconds; read GitHub again through integration.request. The body is {} for a change, or {"live": bool} when the push channel goes up or down (signed out, offline, no GitHub connection): a new subscriber hears {"live": ...} first. While it is not live, keep a slow re-read.`,
        reads: "integration.request",
        readsParams: { provider: "github", method: "GET" },
        scope: "integration:github:read"
      },
      "app.storage.changed": {
        docs: `Another of the person's devices changed this app's synced storage (an app granted storage:synced). The body is {"keys": [...]}, the keys that changed here; read them again with cmux.storage.get or cmux.storage.keys. An app with only storage:local never hears it.`,
        reads: "app.storage.get"
      },
      "theme.changed": {
        docs: "The theme changed: the theme, app theme, theme file, theme edits, accent, hue, saturation or highlight color. Theme tones (cmux.theme) repaint on their own; read settings.get again for anything you derive from them.",
        reads: "settings.get"
      }
    }
  };
  var scopes_default = {
    apiVersion: "1.0.0",
    ops: {
      "action.list": {
        scope: "actions:run",
        class: "read"
      },
      "action.run": {
        scope: "actions:run",
        class: "mutation"
      },
      "agent_chat.list": {
        scope: "agent_chat:read",
        class: "read"
      },
      "agent_cli.list": {
        scope: "agent_cli:read",
        class: "read"
      },
      "agent.list": {
        scope: "agent:read",
        class: "read"
      },
      "agent.report": {
        scope: "agent:write",
        class: "mutation"
      },
      "agents.check_updates": {
        scope: "agents:read",
        class: "read"
      },
      "agents.cycle_variant": {
        scope: "agents:write",
        class: "mutation"
      },
      "agents.open": {
        scope: "agents:write",
        class: "mutation"
      },
      "app.pane.close": {
        scope: "none",
        class: "runtime"
      },
      "app.pane.open": {
        scope: "none",
        class: "runtime"
      },
      "app.storage.delete": {
        scope: "storage:local",
        class: "mutation",
        alsoScopes: [
          "storage:synced"
        ]
      },
      "app.storage.get": {
        scope: "storage:local",
        class: "read",
        alsoScopes: [
          "storage:synced"
        ]
      },
      "app.storage.keys": {
        scope: "storage:local",
        class: "read",
        alsoScopes: [
          "storage:synced"
        ]
      },
      "app.storage.set": {
        scope: "storage:local",
        class: "mutation",
        alsoScopes: [
          "storage:synced"
        ]
      },
      "app.view.state": {
        scope: "none",
        class: "runtime"
      },
      "appkv.delete": {
        scope: "appkv:write",
        class: "mutation"
      },
      "appkv.list": {
        scope: "appkv:read",
        class: "read"
      },
      "appkv.set": {
        scope: "appkv:write",
        class: "mutation"
      },
      "automation.audit.list": {
        scope: "automation:read",
        class: "read"
      },
      "automation.create": {
        scope: "automation:write",
        class: "mutation"
      },
      "automation.deploy": {
        scope: "automation:execute",
        class: "mutation"
      },
      "automation.get": {
        scope: "automation:read",
        class: "read"
      },
      "automation.import": {
        scope: "automation:write",
        class: "mutation"
      },
      "automation.list": {
        scope: "automation:read",
        class: "read"
      },
      "automation.run": {
        scope: "automation:execute",
        class: "mutation"
      },
      "automation.runs.list": {
        scope: "automation:read",
        class: "read"
      },
      "automation.settings.get": {
        scope: "automation:read",
        class: "read"
      },
      "automation.teleport.abort": {
        scope: "automation:write",
        class: "mutation"
      },
      "automation.teleport.begin": {
        scope: "automation:write",
        class: "mutation"
      },
      "automation.teleport.complete": {
        scope: "automation:write",
        class: "mutation"
      },
      "automation.update": {
        scope: "automation:write",
        class: "mutation"
      },
      "browser.activate": {
        scope: "browser:write",
        class: "mutation"
      },
      "browser.back": {
        scope: "browser:write",
        class: "mutation"
      },
      "browser.devices.add_custom": {
        scope: "browser:write",
        class: "mutation"
      },
      "browser.devices.list": {
        scope: "browser:read",
        class: "read"
      },
      "browser.devices.remove_custom": {
        scope: "browser:write",
        class: "mutation"
      },
      "browser.forward": {
        scope: "browser:write",
        class: "mutation"
      },
      "browser.get": {
        scope: "browser:read",
        class: "read"
      },
      "browser.input.key": {
        scope: "browser:execute",
        class: "mutation"
      },
      "browser.input.mouse": {
        scope: "browser:execute",
        class: "mutation"
      },
      "browser.input.text": {
        scope: "browser:execute",
        class: "mutation"
      },
      "browser.input.wheel": {
        scope: "browser:execute",
        class: "mutation"
      },
      "browser.list": {
        scope: "browser:read",
        class: "read"
      },
      "browser.navigate": {
        scope: "browser:write",
        class: "mutation"
      },
      "browser.profile.create": {
        scope: "browser:write",
        class: "mutation"
      },
      "browser.profile.list": {
        scope: "browser:read",
        class: "read"
      },
      "browser.profile.open": {
        scope: "browser:write",
        class: "mutation"
      },
      "browser.reload": {
        scope: "browser:write",
        class: "mutation"
      },
      "browser.tab.emulate": {
        scope: "browser:write",
        class: "mutation"
      },
      "browser.tab.emulate.clear": {
        scope: "browser:write",
        class: "mutation"
      },
      "browser.tab.set_profile": {
        scope: "browser:write",
        class: "mutation"
      },
      "caffeinate.cycle_variant": {
        scope: "caffeinate:write",
        class: "mutation"
      },
      "caffeinate.keep_awake": {
        scope: "caffeinate:write",
        class: "mutation"
      },
      "caffeinate.keep_awake_hour": {
        scope: "caffeinate:write",
        class: "mutation"
      },
      "caffeinate.list": {
        scope: "caffeinate:read",
        class: "read"
      },
      "caffeinate.show": {
        scope: "caffeinate:write",
        class: "mutation"
      },
      "caffeinate.start": {
        scope: "caffeinate:write",
        class: "mutation"
      },
      "caffeinate.stop": {
        scope: "caffeinate:write",
        class: "mutation"
      },
      "caffeinate.stop_all": {
        scope: "caffeinate:write",
        class: "mutation"
      },
      "calendar.calendars.list": {
        scope: "calendar:read",
        class: "read"
      },
      "calendar.event.create": {
        scope: "calendar:external",
        class: "mutation"
      },
      "calendar.event.respond": {
        scope: "calendar:external",
        class: "mutation"
      },
      "calendar.events.list": {
        scope: "calendar:read",
        class: "read"
      },
      "channel.create": {
        scope: "channel:write",
        class: "mutation"
      },
      "chat.list": {
        scope: "chat:read",
        class: "read"
      },
      "chat.mark_read": {
        scope: "chat:write",
        class: "mutation"
      },
      "chat.pin": {
        scope: "chat:write",
        class: "mutation"
      },
      "chief.automation.list": {
        scope: "chief:read",
        class: "read"
      },
      "chief.automation.update": {
        scope: "chief:write",
        class: "mutation"
      },
      "chief.continue": {
        scope: "chief:write",
        class: "mutation"
      },
      "chief.create": {
        scope: "chief:write",
        class: "mutation"
      },
      "chief.engine.get": {
        scope: "chief:read",
        class: "read"
      },
      "chief.engine.set": {
        scope: "chief:write",
        class: "mutation"
      },
      "chief.list": {
        scope: "chief:read",
        class: "read"
      },
      "chief.profile.adopt": {
        scope: "chief:write",
        class: "mutation"
      },
      "chief.profile.avatar.get": {
        scope: "chief:read",
        class: "read"
      },
      "chief.profile.avatar.set": {
        scope: "chief:write",
        class: "mutation"
      },
      "chief.profile.create": {
        scope: "chief:write",
        class: "mutation"
      },
      "chief.profile.delete": {
        scope: "chief:write",
        class: "mutation"
      },
      "chief.profile.get": {
        scope: "chief:read",
        class: "read"
      },
      "chief.profile.history": {
        scope: "chief:read",
        class: "read"
      },
      "chief.profile.list": {
        scope: "chief:read",
        class: "read"
      },
      "chief.profile.undo": {
        scope: "chief:write",
        class: "mutation"
      },
      "chief.profile.update": {
        scope: "chief:write",
        class: "mutation"
      },
      "chief.retry": {
        scope: "chief:write",
        class: "mutation"
      },
      "chief.stop": {
        scope: "chief:write",
        class: "mutation"
      },
      "chief.update": {
        scope: "chief:write",
        class: "mutation"
      },
      "clipboard.write": {
        scope: "clipboard:write",
        class: "mutation"
      },
      "closed.delete": {
        scope: "closed:write",
        class: "mutation"
      },
      "closed.list": {
        scope: "closed:read",
        class: "read"
      },
      "closed.reopen": {
        scope: "closed:write",
        class: "mutation"
      },
      "cloud.allotment.get": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.auth.status": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.browser.open": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.environment.list": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.environment.set": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.file.pull": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.file.push": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.file.transfer.cancel": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.file.transfer.list": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.fs.list": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.fs.mkdir": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.fs.read": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.fs.stat": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.fs.write": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.machine.board": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.machine.connect": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.machine.connect_info": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.machine.disconnect": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.machine.get": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.machine.idle_policy.set": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.machine.keep": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.machine.list": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.machine.pause": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.machine.pause_all": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.machine.rename": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.machine.start": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.machine.upgrade": {
        scope: "cloud:execute",
        class: "mutation"
      },
      "cloud.machine.watch": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.migration.start": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.migration.status": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.plan.get": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.port.forward": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.port.list": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.rescue.open": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.retention.set": {
        scope: "cloud:write",
        class: "mutation"
      },
      "cloud.shell.open": {
        scope: "cloud:execute",
        class: "mutation"
      },
      "cloud.snapshot.list": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.surge.preview": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.usage.current": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.vm.attention.emit": {
        scope: "cloud:execute",
        class: "mutation"
      },
      "cloud.vm.event.emit": {
        scope: "cloud:execute",
        class: "mutation"
      },
      "cloud.vm.machine.keep_warm": {
        scope: "cloud:execute",
        class: "mutation"
      },
      "cloud.vm.machine.request": {
        scope: "cloud:execute",
        class: "mutation"
      },
      "cloud.vm.network_policy": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.vm.receiver.lifecycle": {
        scope: "cloud:execute",
        class: "mutation"
      },
      "cloud.vm.self.get": {
        scope: "cloud:read",
        class: "read"
      },
      "cloud.vm.status.report": {
        scope: "cloud:execute",
        class: "mutation"
      },
      "codemirror.cycle_variant": {
        scope: "codemirror:write",
        class: "mutation"
      },
      "codemirror.open": {
        scope: "codemirror:write",
        class: "mutation"
      },
      "codemirror.revert": {
        scope: "codemirror:write",
        class: "mutation"
      },
      "codemirror.save": {
        scope: "codemirror:write",
        class: "mutation"
      },
      "codemirror.toggle_read_only": {
        scope: "codemirror:write",
        class: "mutation"
      },
      "coderouter.accounts.list": {
        scope: "coderouter:read",
        class: "read"
      },
      "coderouter.detect": {
        scope: "coderouter:read",
        class: "read"
      },
      "coderouter.status": {
        scope: "coderouter:read",
        class: "read"
      },
      "coderouter.usage.get": {
        scope: "coderouter:read",
        class: "read"
      },
      "column.update": {
        scope: "column:write",
        class: "mutation"
      },
      "conversation.create": {
        scope: "conversation:write",
        class: "mutation"
      },
      "conversation.draft": {
        scope: "conversation:write",
        class: "mutation"
      },
      "conversation.get": {
        scope: "conversation:read",
        class: "read"
      },
      "conversation.history": {
        scope: "conversation:read",
        class: "read"
      },
      "conversation.import": {
        scope: "conversation:write",
        class: "mutation"
      },
      "conversation.import.commit": {
        scope: "conversation:write",
        class: "mutation"
      },
      "conversation.list": {
        scope: "conversation:read",
        class: "read"
      },
      "conversation.members": {
        scope: "conversation:read",
        class: "read"
      },
      "conversation.search": {
        scope: "conversation:read",
        class: "read"
      },
      "conversation.send": {
        scope: "conversation:write",
        class: "mutation"
      },
      "conversation.settings.set": {
        scope: "conversation:write",
        class: "mutation"
      },
      "conversation.snapshot": {
        scope: "conversation:read",
        class: "read"
      },
      "conversation.thread": {
        scope: "conversation:read",
        class: "read"
      },
      "conversation.typing": {
        scope: "conversation:write",
        class: "mutation"
      },
      "diff.comments.delete": {
        scope: "diff:write",
        class: "mutation"
      },
      "diff.comments.list": {
        scope: "diff:read",
        class: "read"
      },
      "diff.comments.save": {
        scope: "diff:write",
        class: "mutation"
      },
      "diff.comments.thread": {
        scope: "diff:write",
        class: "mutation"
      },
      "diffs.cycle_variant": {
        scope: "diffs:write",
        class: "mutation"
      },
      "diffs.open_changes": {
        scope: "diffs:write",
        class: "mutation"
      },
      "diffs.open_diff": {
        scope: "diffs:write",
        class: "mutation"
      },
      "diffs.review": {
        scope: "diffs:write",
        class: "mutation"
      },
      "diffs.review_latest": {
        scope: "diffs:write",
        class: "mutation"
      },
      "diffs.toggle_layout": {
        scope: "diffs:write",
        class: "mutation"
      },
      "dm.open": {
        scope: "dm:write",
        class: "mutation"
      },
      "domain.list": {
        scope: "domain:read",
        class: "read"
      },
      "effect.shake": {
        scope: "effect:write",
        class: "mutation"
      },
      "effect.sparks": {
        scope: "effect:write",
        class: "mutation"
      },
      "feed.adopt": {
        scope: "feed:write",
        class: "mutation"
      },
      "feed.adopt.cancel": {
        scope: "feed:write",
        class: "mutation"
      },
      "feed.answer": {
        scope: "feed:write",
        class: "mutation"
      },
      "feed.archive": {
        scope: "feed:write",
        class: "mutation"
      },
      "feed.cancel": {
        scope: "feed:write",
        class: "mutation"
      },
      "feed.counts": {
        scope: "feed:read",
        class: "read"
      },
      "feed.get": {
        scope: "feed:read",
        class: "read"
      },
      "feed.kinds": {
        scope: "feed:read",
        class: "read"
      },
      "feed.list": {
        scope: "feed:read",
        class: "read"
      },
      "feed.post": {
        scope: "feed:write",
        class: "mutation"
      },
      "feed.prefs.set": {
        scope: "feed:write",
        class: "mutation"
      },
      "feed.read": {
        scope: "feed:write",
        class: "mutation"
      },
      "feed.seen": {
        scope: "feed:write",
        class: "mutation"
      },
      "feed.snooze": {
        scope: "feed:write",
        class: "mutation"
      },
      "feed.unarchive": {
        scope: "feed:write",
        class: "mutation"
      },
      "finder.add_folder": {
        scope: "finder:write",
        class: "mutation"
      },
      "finder.connect_host": {
        scope: "finder:write",
        class: "mutation"
      },
      "finder.cycle_variant": {
        scope: "finder:write",
        class: "mutation"
      },
      "finder.open": {
        scope: "finder:write",
        class: "mutation"
      },
      "git.branches": {
        scope: "git:read",
        class: "read"
      },
      "git.checkpoint.create": {
        scope: "git:write",
        class: "mutation"
      },
      "git.checkpoint.diff": {
        scope: "git:read",
        class: "read"
      },
      "git.checkpoint.get": {
        scope: "git:read",
        class: "read"
      },
      "git.checkpoint.list": {
        scope: "git:read",
        class: "read"
      },
      "git.checkpoint.pin": {
        scope: "git:write",
        class: "mutation"
      },
      "git.checkpoint.unpin": {
        scope: "git:write",
        class: "mutation"
      },
      "git.commit": {
        scope: "git:execute",
        class: "mutation"
      },
      "git.diff": {
        scope: "git:read",
        class: "read"
      },
      "git.files.list": {
        scope: "git:read",
        class: "read"
      },
      "git.files.search": {
        scope: "git:read",
        class: "read"
      },
      "git.fingerprint": {
        scope: "git:read",
        class: "read"
      },
      "git.push": {
        scope: "git:external",
        class: "mutation"
      },
      "git.review.comment": {
        scope: "git:write",
        class: "mutation"
      },
      "git.review.post": {
        scope: "git:external",
        class: "mutation"
      },
      "git.review.start": {
        scope: "git:execute",
        class: "mutation"
      },
      "git.status": {
        scope: "git:read",
        class: "read"
      },
      "git.worktree.apply": {
        scope: "git:execute",
        class: "mutation"
      },
      "git.worktree.create": {
        scope: "git:execute",
        class: "mutation"
      },
      "git.worktree.remove": {
        scope: "git:execute",
        class: "mutation"
      },
      "git.worktree.setup": {
        scope: "git:read",
        class: "read"
      },
      "git.worktree.setup.run": {
        scope: "git:execute",
        class: "mutation"
      },
      "github.issue.comment": {
        scope: "github:external",
        class: "mutation"
      },
      "group.add_workspace": {
        scope: "group:write",
        class: "mutation"
      },
      "group.archive": {
        scope: "group:write",
        class: "mutation"
      },
      "group.create": {
        scope: "group:write",
        class: "mutation"
      },
      "group.get": {
        scope: "group:read",
        class: "read"
      },
      "group.list": {
        scope: "group:read",
        class: "read"
      },
      "group.members.list": {
        scope: "group:read",
        class: "read"
      },
      "group.members.remove": {
        scope: "group:write",
        class: "mutation"
      },
      "group.members.set": {
        scope: "group:write",
        class: "mutation"
      },
      "group.rename": {
        scope: "group:write",
        class: "mutation"
      },
      "home.search": {
        scope: "home:read",
        class: "read"
      },
      "inbox_app.cycle_variant": {
        scope: "inbox_app:write",
        class: "mutation"
      },
      "inbox_app.mark_all_read": {
        scope: "inbox_app:write",
        class: "mutation"
      },
      "inbox_app.mark_done": {
        scope: "inbox_app:write",
        class: "mutation"
      },
      "inbox_app.next_item": {
        scope: "inbox_app:write",
        class: "mutation"
      },
      "inbox_app.open": {
        scope: "inbox_app:write",
        class: "mutation"
      },
      "inbox_app.open_item": {
        scope: "inbox_app:write",
        class: "mutation"
      },
      "inbox_app.previous_item": {
        scope: "inbox_app:write",
        class: "mutation"
      },
      "inbox_app.snooze": {
        scope: "inbox_app:write",
        class: "mutation"
      },
      "inbox.archive": {
        scope: "inbox:write",
        class: "mutation"
      },
      "inbox.dm_peer": {
        scope: "inbox:read",
        class: "read"
      },
      "inbox.list": {
        scope: "inbox:read",
        class: "read"
      },
      "inbox.mark_unread": {
        scope: "inbox:write",
        class: "mutation"
      },
      "inbox.mute": {
        scope: "inbox:write",
        class: "mutation"
      },
      "inbox.pin": {
        scope: "inbox:write",
        class: "mutation"
      },
      "integration.list": {
        scope: "integration:read",
        class: "read"
      },
      "integration.policy.get": {
        scope: "integration:read",
        class: "read"
      },
      "integration.request": {
        scope: "integration:<provider>",
        class: "runtime"
      },
      "integrations.connect": {
        scope: "integrations:write",
        class: "mutation"
      },
      "integrations.cycle_variant": {
        scope: "integrations:write",
        class: "mutation"
      },
      "integrations.import_api": {
        scope: "integrations:write",
        class: "mutation"
      },
      "integrations.open": {
        scope: "integrations:write",
        class: "mutation"
      },
      "invite.approve_join": {
        scope: "invite:write",
        class: "mutation"
      },
      "invite.create": {
        scope: "invite:external",
        class: "mutation"
      },
      "invite.revoke": {
        scope: "invite:write",
        class: "mutation"
      },
      "keybindings.get": {
        scope: "keybindings:read",
        class: "read"
      },
      "linear.issue.create": {
        scope: "linear:write",
        class: "mutation"
      },
      "linear.teams.list": {
        scope: "linear:read",
        class: "read"
      },
      "machine.get": {
        scope: "machine:read",
        class: "read"
      },
      "machine.list": {
        scope: "machine:read",
        class: "read"
      },
      "mail.get": {
        scope: "mail:read",
        class: "read"
      },
      "mail.modify": {
        scope: "mail:write",
        class: "mutation"
      },
      "mail.search": {
        scope: "mail:read",
        class: "read"
      },
      "mail.send": {
        scope: "mail:external",
        class: "mutation"
      },
      "mail.thread.get": {
        scope: "mail:read",
        class: "read"
      },
      "mail.threads.peek": {
        scope: "mail:read",
        class: "read"
      },
      "media.control": {
        scope: "media:control",
        class: "mutation"
      },
      "media.get": {
        scope: "media:read",
        class: "read"
      },
      "memory_app.cycle_variant": {
        scope: "memory_app:write",
        class: "mutation"
      },
      "memory_app.open": {
        scope: "memory_app:write",
        class: "mutation"
      },
      "memory_app.reload": {
        scope: "memory_app:read",
        class: "read"
      },
      "memory.search": {
        scope: "memory:read",
        class: "read"
      },
      "message.edit": {
        scope: "message:write",
        class: "mutation"
      },
      "message.retract": {
        scope: "message:write",
        class: "mutation"
      },
      "message.send": {
        scope: "message:write",
        class: "mutation"
      },
      "mux.ack": {
        scope: "mux:write",
        class: "mutation"
      },
      "mux.configure": {
        scope: "mux:write",
        class: "mutation"
      },
      "net.fetch": {
        scope: "net:<host>",
        class: "runtime"
      },
      "notes.append": {
        scope: "notes:write",
        class: "mutation"
      },
      "notes.capture": {
        scope: "notes:write",
        class: "mutation"
      },
      "notes.create": {
        scope: "notes:write",
        class: "mutation"
      },
      "notes.cycle_variant": {
        scope: "notes:write",
        class: "mutation"
      },
      "notes.export": {
        scope: "notes:write",
        class: "mutation"
      },
      "notes.import": {
        scope: "notes:write",
        class: "mutation"
      },
      "notes.list": {
        scope: "notes:read",
        class: "read"
      },
      "notes.new_note": {
        scope: "notes:write",
        class: "mutation"
      },
      "notes.open": {
        scope: "notes:write",
        class: "mutation"
      },
      "notes.read": {
        scope: "notes:read",
        class: "read"
      },
      "notes.search": {
        scope: "notes:read",
        class: "read"
      },
      "notification.ack": {
        scope: "notification:write",
        class: "mutation"
      },
      "notification.clear": {
        scope: "notification:write",
        class: "mutation"
      },
      "notification.create": {
        scope: "notification:write",
        class: "mutation"
      },
      "notification.list": {
        scope: "notification:read",
        class: "read"
      },
      "page.follow": {
        scope: "page:write",
        class: "mutation"
      },
      "page.hints": {
        scope: "page:write",
        class: "mutation"
      },
      "page.read": {
        scope: "page:read",
        class: "read"
      },
      "palette_usage.forget": {
        scope: "palette_usage:write",
        class: "mutation"
      },
      "palette_usage.get": {
        scope: "palette_usage:read",
        class: "read"
      },
      "palette_usage.hide": {
        scope: "palette_usage:write",
        class: "mutation"
      },
      "palette_usage.import": {
        scope: "palette_usage:write",
        class: "mutation"
      },
      "palette_usage.record": {
        scope: "palette_usage:write",
        class: "mutation"
      },
      "pane.create": {
        scope: "workspace:write",
        class: "mutation"
      },
      "pane.focus": {
        scope: "workspace:write",
        class: "mutation"
      },
      "pane.focus_direction": {
        scope: "workspace:write",
        class: "mutation"
      },
      "pane.get": {
        scope: "workspace:read",
        class: "read"
      },
      "pane.list": {
        scope: "workspace:read",
        class: "read"
      },
      "pane.move": {
        scope: "workspace:write",
        class: "mutation"
      },
      "pane.neighbor.get": {
        scope: "workspace:read",
        class: "read"
      },
      "pane.rename": {
        scope: "workspace:write",
        class: "mutation"
      },
      "pane.run": {
        scope: "workspace:execute",
        class: "mutation"
      },
      "pane.split": {
        scope: "workspace:write",
        class: "mutation"
      },
      "pane.split_ratio.set": {
        scope: "workspace:write",
        class: "mutation"
      },
      "pane.swap": {
        scope: "workspace:write",
        class: "mutation"
      },
      "pane.viewport_width.set": {
        scope: "workspace:write",
        class: "mutation"
      },
      "pane.zoom": {
        scope: "workspace:write",
        class: "mutation"
      },
      "participant.avatar.get": {
        scope: "participant:read",
        class: "read"
      },
      "participant.avatar.set": {
        scope: "participant:write",
        class: "mutation"
      },
      "participants.add": {
        scope: "participants:write",
        class: "mutation"
      },
      "participants.set_role": {
        scope: "participants:write",
        class: "mutation"
      },
      "participants.unban": {
        scope: "participants:write",
        class: "mutation"
      },
      "project.actions.list": {
        scope: "project:read",
        class: "read"
      },
      "project.add": {
        scope: "project:write",
        class: "mutation"
      },
      "project.list": {
        scope: "project:read",
        class: "read"
      },
      "project.observe": {
        scope: "project:write",
        class: "mutation"
      },
      "project.remove": {
        scope: "project:write",
        class: "mutation"
      },
      "project.source.update": {
        scope: "project:write",
        class: "mutation"
      },
      "project.sync": {
        scope: "project:write",
        class: "mutation"
      },
      "project.update": {
        scope: "project:write",
        class: "mutation"
      },
      "push.target.register": {
        scope: "push:write",
        class: "mutation"
      },
      "push.target.remove": {
        scope: "push:write",
        class: "mutation"
      },
      "rd.audit.list": {
        scope: "rd:read",
        class: "read"
      },
      "rd.bench": {
        scope: "rd:read",
        class: "read"
      },
      "rd.control.release": {
        scope: "rd:write",
        class: "mutation"
      },
      "rd.control.request": {
        scope: "rd:execute",
        class: "mutation"
      },
      "rd.host.disable": {
        scope: "rd:write",
        class: "mutation"
      },
      "rd.host.enable": {
        scope: "rd:write",
        class: "mutation"
      },
      "rd.host.grant": {
        scope: "rd:execute",
        class: "mutation"
      },
      "rd.host.revoke": {
        scope: "rd:write",
        class: "mutation"
      },
      "rd.host.stop_all": {
        scope: "rd:write",
        class: "mutation"
      },
      "rd.session.list": {
        scope: "rd:read",
        class: "read"
      },
      "rd.session.start": {
        scope: "rd:execute",
        class: "mutation"
      },
      "rd.session.stop": {
        scope: "rd:write",
        class: "mutation"
      },
      "rd.view.open": {
        scope: "rd:write",
        class: "mutation"
      },
      "reaction.add": {
        scope: "reaction:write",
        class: "mutation"
      },
      "reaction.remove": {
        scope: "reaction:write",
        class: "mutation"
      },
      "read_cursor.set": {
        scope: "read_cursor:write",
        class: "mutation"
      },
      "room.create": {
        scope: "room:write",
        class: "mutation"
      },
      "room.delete": {
        scope: "room:write",
        class: "mutation"
      },
      "room.follow": {
        scope: "room:write",
        class: "mutation"
      },
      "room.list": {
        scope: "room:read",
        class: "read"
      },
      "room.move": {
        scope: "room:write",
        class: "mutation"
      },
      "room.pin": {
        scope: "room:write",
        class: "mutation"
      },
      "room.unpin": {
        scope: "room:write",
        class: "mutation"
      },
      "room.update": {
        scope: "room:write",
        class: "mutation"
      },
      "run.get": {
        scope: "run:read",
        class: "read"
      },
      "run.list": {
        scope: "run:read",
        class: "read"
      },
      "saved_tab_group.delete": {
        scope: "saved_tab_group:write",
        class: "mutation"
      },
      "saved_tab_group.list": {
        scope: "saved_tab_group:read",
        class: "read"
      },
      "saved_tab_group.reopen": {
        scope: "saved_tab_group:write",
        class: "mutation"
      },
      "saved_tab_group.save": {
        scope: "saved_tab_group:write",
        class: "mutation"
      },
      "screen_group.add_screens": {
        scope: "screen_group:write",
        class: "mutation"
      },
      "screen_group.create": {
        scope: "screen_group:write",
        class: "mutation"
      },
      "screen_group.get": {
        scope: "screen_group:read",
        class: "read"
      },
      "screen_group.list": {
        scope: "screen_group:read",
        class: "read"
      },
      "screen_group.remove_screens": {
        scope: "screen_group:write",
        class: "mutation"
      },
      "screen_group.ungroup": {
        scope: "screen_group:write",
        class: "mutation"
      },
      "screen_group.update": {
        scope: "screen_group:write",
        class: "mutation"
      },
      "screen.create": {
        scope: "workspace:write",
        class: "mutation"
      },
      "screen.focus": {
        scope: "workspace:write",
        class: "mutation"
      },
      "screen.get": {
        scope: "workspace:read",
        class: "read"
      },
      "screen.layout.export": {
        scope: "workspace:read",
        class: "read"
      },
      "screen.layout.undo": {
        scope: "workspace:write",
        class: "mutation"
      },
      "screen.list": {
        scope: "workspace:read",
        class: "read"
      },
      "screen.move": {
        scope: "workspace:write",
        class: "mutation"
      },
      "screen.rename": {
        scope: "workspace:write",
        class: "mutation"
      },
      "screen.update": {
        scope: "workspace:write",
        class: "mutation"
      },
      "search_app.clear_recent": {
        scope: "search_app:write",
        class: "mutation"
      },
      "search_app.cycle_variant": {
        scope: "search_app:write",
        class: "mutation"
      },
      "search_app.search": {
        scope: "search_app:read",
        class: "read"
      },
      "server.network.confirm": {
        scope: "server:write",
        class: "mutation"
      },
      "session.get": {
        scope: "session:read",
        class: "read"
      },
      "session.journal.append": {
        scope: "session:write",
        class: "mutation"
      },
      "session.journal.checkpoint.create": {
        scope: "session:write",
        class: "mutation"
      },
      "session.journal.checkpoint.list": {
        scope: "session:read",
        class: "read"
      },
      "session.journal.hook.list": {
        scope: "session:read",
        class: "read"
      },
      "session.journal.hook.put": {
        scope: "session:execute",
        class: "mutation"
      },
      "session.journal.producer.list": {
        scope: "session:read",
        class: "read"
      },
      "session.journal.producer.put": {
        scope: "session:write",
        class: "mutation"
      },
      "session.journal.restore.preview": {
        scope: "session:read",
        class: "read"
      },
      "session.journal.segment.list": {
        scope: "session:read",
        class: "read"
      },
      "session.journal.segment.seal": {
        scope: "session:write",
        class: "mutation"
      },
      "session.list": {
        scope: "session:read",
        class: "read"
      },
      "session.ping": {
        scope: "session:read",
        class: "read"
      },
      "session.snapshot": {
        scope: "session:read",
        class: "read"
      },
      "session.terminal_defaults.update": {
        scope: "session:write",
        class: "mutation"
      },
      "session.window.title.clear": {
        scope: "session:write",
        class: "mutation"
      },
      "session.window.title.set": {
        scope: "session:write",
        class: "mutation"
      },
      "settings.get": {
        scope: "settings:read",
        class: "read"
      },
      "settings.history": {
        scope: "settings:read",
        class: "read"
      },
      "settings.list": {
        scope: "settings:read",
        class: "read"
      },
      "settings.schema": {
        scope: "settings:read",
        class: "read"
      },
      "settings.snapshot": {
        scope: "settings:read",
        class: "read"
      },
      "sidebar_layout.get": {
        scope: "sidebar_layout:read",
        class: "read"
      },
      "sidebar_layout.update": {
        scope: "sidebar_layout:write",
        class: "mutation"
      },
      "sidebar_view.ensure": {
        scope: "sidebar_view:write",
        class: "mutation"
      },
      "sidebar_view.get": {
        scope: "sidebar_view:read",
        class: "read"
      },
      "sidebar_view.input": {
        scope: "sidebar_view:write",
        class: "mutation"
      },
      "sidebar_view.reload": {
        scope: "sidebar_view:write",
        class: "mutation"
      },
      "sidebar_view.resize": {
        scope: "sidebar_view:write",
        class: "mutation"
      },
      "sidebar.adopt": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.apply": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.get": {
        scope: "sidebar:read",
        class: "read"
      },
      "sidebar.group.create": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.group.ungroup": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.group.update": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.item.add": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.item.remove": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.item.remove_ref": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.item.update": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.move": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.pin": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.reset": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.section.add": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.section.move": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.section.remove": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.section.update": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "sidebar.unpin": {
        scope: "sidebar:write",
        class: "mutation"
      },
      "signal.publish": {
        scope: "none",
        class: "mutation"
      },
      "signal.read": {
        scope: "none",
        class: "read"
      },
      "signal.sources.list": {
        scope: "none",
        class: "read"
      },
      "skills_app.cycle_variant": {
        scope: "skills_app:write",
        class: "mutation"
      },
      "skills_app.open": {
        scope: "skills_app:write",
        class: "mutation"
      },
      "skills_app.reload": {
        scope: "skills_app:read",
        class: "read"
      },
      "slack.post_as_bot": {
        scope: "slack:external",
        class: "mutation"
      },
      "stash.create": {
        scope: "stash:write",
        class: "mutation"
      },
      "stash.delete": {
        scope: "stash:write",
        class: "mutation"
      },
      "stash.import": {
        scope: "stash:write",
        class: "mutation"
      },
      "stash.list": {
        scope: "stash:read",
        class: "read"
      },
      "stash.restore": {
        scope: "stash:write",
        class: "mutation"
      },
      "system_calendar.events": {
        scope: "system_calendar:read",
        class: "read"
      },
      "system_calendar.request_access": {
        scope: "system_calendar:read",
        class: "mutation"
      },
      "tab_group.add_tabs": {
        scope: "tab_group:write",
        class: "mutation"
      },
      "tab_group.create": {
        scope: "tab_group:write",
        class: "mutation"
      },
      "tab_group.get": {
        scope: "tab_group:read",
        class: "read"
      },
      "tab_group.list": {
        scope: "tab_group:read",
        class: "read"
      },
      "tab_group.move": {
        scope: "tab_group:write",
        class: "mutation"
      },
      "tab_group.remove_tabs": {
        scope: "tab_group:write",
        class: "mutation"
      },
      "tab_group.ungroup": {
        scope: "tab_group:write",
        class: "mutation"
      },
      "tab_group.update": {
        scope: "tab_group:write",
        class: "mutation"
      },
      "tab.create_browser": {
        scope: "workspace:write",
        class: "mutation"
      },
      "tab.create_terminal": {
        scope: "workspace:write",
        class: "mutation"
      },
      "tab.focus": {
        scope: "workspace:write",
        class: "mutation"
      },
      "tab.get": {
        scope: "workspace:read",
        class: "read"
      },
      "tab.list": {
        scope: "workspace:read",
        class: "read"
      },
      "tab.move": {
        scope: "workspace:write",
        class: "mutation"
      },
      "tab.pin": {
        scope: "workspace:write",
        class: "mutation"
      },
      "tab.rename": {
        scope: "workspace:write",
        class: "mutation"
      },
      "tab.unpin": {
        scope: "workspace:write",
        class: "mutation"
      },
      "tab.update": {
        scope: "workspace:write",
        class: "mutation"
      },
      "team_vm.accounts": {
        scope: "team_vm:read",
        class: "read"
      },
      "team_vm.ensure_awake": {
        scope: "team_vm:write",
        class: "mutation"
      },
      "team_vm.journal.append": {
        scope: "team_vm:write",
        class: "mutation"
      },
      "team_vm.journal.high_water": {
        scope: "team_vm:read",
        class: "read"
      },
      "team_vm.journal.read": {
        scope: "team_vm:read",
        class: "read"
      },
      "team_vm.lease.release": {
        scope: "team_vm:write",
        class: "mutation"
      },
      "team_vm.ssh_ca": {
        scope: "team_vm:read",
        class: "read"
      },
      "team_vm.ssh_cert": {
        scope: "team_vm:execute",
        class: "mutation"
      },
      "team_vm.ssh_cert.revoke": {
        scope: "team_vm:write",
        class: "mutation"
      },
      "team_vm.status": {
        scope: "team_vm:read",
        class: "read"
      },
      "team.ai_limit.get": {
        scope: "team:read",
        class: "read"
      },
      "team.device.compliance": {
        scope: "team:read",
        class: "read"
      },
      "team.device.enroll": {
        scope: "team:write",
        class: "mutation"
      },
      "team.device.policy": {
        scope: "team:read",
        class: "read"
      },
      "team.device.release": {
        scope: "team:write",
        class: "mutation"
      },
      "team.device.report_status": {
        scope: "team:write",
        class: "mutation"
      },
      "team.directory": {
        scope: "team:read",
        class: "read"
      },
      "team.hosts.list": {
        scope: "team:read",
        class: "read"
      },
      "team.members.list": {
        scope: "team:read",
        class: "read"
      },
      "team.policy.get": {
        scope: "team:read",
        class: "read"
      },
      "team.policy.history": {
        scope: "team:read",
        class: "read"
      },
      "team.policy.rollback": {
        scope: "team:write",
        class: "mutation"
      },
      "team.policy.update": {
        scope: "team:write",
        class: "mutation"
      },
      "terminal.attach": {
        scope: "terminal:execute",
        class: "stream_open"
      },
      "terminal.copy": {
        scope: "terminal:read",
        class: "read"
      },
      "terminal.get": {
        scope: "terminal:read",
        class: "read"
      },
      "terminal.history.read": {
        scope: "terminal:read",
        class: "read"
      },
      "terminal.input.focus": {
        scope: "terminal:write",
        class: "mutation"
      },
      "terminal.input.keys": {
        scope: "terminal:execute",
        class: "mutation"
      },
      "terminal.input.mouse": {
        scope: "terminal:execute",
        class: "mutation"
      },
      "terminal.input.write": {
        scope: "terminal:execute",
        class: "mutation"
      },
      "terminal.list": {
        scope: "terminal:read",
        class: "read"
      },
      "terminal.move": {
        scope: "terminal:write",
        class: "mutation"
      },
      "terminal.output_read": {
        scope: "terminal:read",
        class: "read"
      },
      "terminal.process.get": {
        scope: "terminal:read",
        class: "read"
      },
      "terminal.project": {
        scope: "terminal:execute",
        class: "mutation"
      },
      "terminal.screen.read": {
        scope: "terminal:read",
        class: "read"
      },
      "terminal.state.read": {
        scope: "terminal:read",
        class: "read"
      },
      "terminal.viewport.scroll": {
        scope: "terminal:write",
        class: "mutation"
      },
      "terminal.wait": {
        scope: "terminal:read",
        class: "read"
      },
      "terminal.wait_exit": {
        scope: "terminal:read",
        class: "read"
      },
      "theme.scheme.convert": {
        scope: "theme:read",
        class: "read"
      },
      "theme.scheme.export": {
        scope: "theme:read",
        class: "read"
      },
      "theme.scheme.from_image": {
        scope: "theme:read",
        class: "read"
      },
      "theme.slots.resolve": {
        scope: "theme:read",
        class: "read"
      },
      "thread.update": {
        scope: "thread:write",
        class: "mutation"
      },
      "title.set": {
        scope: "title:write",
        class: "mutation"
      },
      "toast.show": {
        scope: "none",
        class: "mutation"
      },
      "usage_app.cycle_variant": {
        scope: "usage_app:write",
        class: "mutation"
      },
      "usage_app.refresh": {
        scope: "usage_app:write",
        class: "mutation"
      },
      "usage_app.show": {
        scope: "usage_app:write",
        class: "mutation"
      },
      "usage_app.status": {
        scope: "usage_app:read",
        class: "read"
      },
      "usage.summary": {
        scope: "usage:read",
        class: "read"
      },
      "window_record.delete": {
        scope: "window_record:write",
        class: "mutation"
      },
      "window_record.list": {
        scope: "window_record:read",
        class: "read"
      },
      "window_record.put": {
        scope: "window_record:write",
        class: "mutation"
      },
      "workspace_checklist.add": {
        scope: "workspace_checklist:write",
        class: "mutation"
      },
      "workspace_checklist.list": {
        scope: "workspace_checklist:read",
        class: "read"
      },
      "workspace_checklist.remove": {
        scope: "workspace_checklist:write",
        class: "mutation"
      },
      "workspace_checklist.update": {
        scope: "workspace_checklist:write",
        class: "mutation"
      },
      "workspace_group.create": {
        scope: "workspace_group:write",
        class: "mutation"
      },
      "workspace_group.delete": {
        scope: "workspace_group:write",
        class: "mutation"
      },
      "workspace_group.list": {
        scope: "workspace_group:read",
        class: "read"
      },
      "workspace_group.move": {
        scope: "workspace_group:write",
        class: "mutation"
      },
      "workspace_group.update": {
        scope: "workspace_group:write",
        class: "mutation"
      },
      "workspace_log.append": {
        scope: "workspace_log:write",
        class: "mutation"
      },
      "workspace_log.clear": {
        scope: "workspace_log:write",
        class: "mutation"
      },
      "workspace_log.list": {
        scope: "workspace_log:read",
        class: "read"
      },
      "workspace_progress.clear": {
        scope: "workspace_progress:write",
        class: "mutation"
      },
      "workspace_progress.set": {
        scope: "workspace_progress:write",
        class: "mutation"
      },
      "workspace_status.clear": {
        scope: "workspace_status:write",
        class: "mutation"
      },
      "workspace_status.list": {
        scope: "workspace_status:read",
        class: "read"
      },
      "workspace_status.set": {
        scope: "workspace_status:write",
        class: "mutation"
      },
      "workspace.create": {
        scope: "workspace:write",
        class: "mutation"
      },
      "workspace.ensure_app": {
        scope: "workspace:write",
        class: "mutation"
      },
      "workspace.ensure_home": {
        scope: "workspace:write",
        class: "mutation"
      },
      "workspace.focus": {
        scope: "workspace:write",
        class: "mutation"
      },
      "workspace.get": {
        scope: "workspace:read",
        class: "read"
      },
      "workspace.layout.apply": {
        scope: "workspace:write",
        class: "mutation"
      },
      "workspace.list": {
        scope: "workspace:read",
        class: "read"
      },
      "workspace.move": {
        scope: "workspace:write",
        class: "mutation"
      },
      "workspace.place": {
        scope: "workspace:write",
        class: "mutation"
      },
      "workspace.placement.list": {
        scope: "workspace:read",
        class: "read"
      },
      "workspace.rename": {
        scope: "workspace:write",
        class: "mutation"
      },
      "workspace.run": {
        scope: "workspace:execute",
        class: "mutation"
      },
      "workspace.update": {
        scope: "workspace:write",
        class: "mutation"
      }
    },
    never: [
      "agent.message.list",
      "agent.message.mark",
      "agent.message.release",
      "agent.message.send",
      "agent.message.unsend",
      "automation.delete",
      "automation.secret.list",
      "automation.secret.remove",
      "automation.secret.set",
      "automation.settings.set",
      "automation.webhook.get",
      "browser.attach",
      "browser.close",
      "browser.viewer.release",
      "browser.viewer.resize",
      "browser_import.read",
      "chief.archive",
      "chief.delete",
      "classic_import.plan",
      "classic_import.record",
      "client.cell_pixels.set",
      "client.detach",
      "client.get",
      "client.list",
      "client.metadata.update",
      "client.sizing.release",
      "client.sizing.set",
      "closed.lookup",
      "cloud.allotment.set",
      "cloud.artifacts.read",
      "cloud.billing.checkout",
      "cloud.environment.boot",
      "cloud.environment.build",
      "cloud.environment.delete",
      "cloud.fs.remove",
      "cloud.machine.archive_delete",
      "cloud.machine.chat_access",
      "cloud.machine.chat_secrets",
      "cloud.machine.chief_resize",
      "cloud.machine.chief_start",
      "cloud.machine.create",
      "cloud.machine.delete",
      "cloud.machine.fork",
      "cloud.machine.io",
      "cloud.machine.link_token",
      "cloud.machine.resize",
      "cloud.machine.setup_desktop",
      "cloud.machine.share_chat",
      "cloud.owner.account",
      "cloud.owner.acpmux_keyed_start",
      "cloud.owner.acpmux_person_holds",
      "cloud.owner.flags",
      "cloud.owner.fork_run",
      "cloud.owner.github_app",
      "cloud.owner.github_clone_token",
      "cloud.owner.github_complete",
      "cloud.owner.github_connect",
      "cloud.owner.github_list",
      "cloud.owner.github_repos",
      "cloud.owner.handoff_begin_turn",
      "cloud.owner.handoff_open",
      "cloud.owner.handoff_wait",
      "cloud.owner.handoffs",
      "cloud.owner.harness_login_copy",
      "cloud.owner.op",
      "cloud.owner.slack",
      "cloud.owner.slack_awake",
      "cloud.owner.turn_checkpoint",
      "cloud.owner.turn_rewind",
      "cloud.owner.turns",
      "cloud.port.close",
      "cloud.previews.create_link",
      "cloud.previews.refresh",
      "cloud.previews.revoke_link",
      "cloud.runs.cancel",
      "cloud.runs.create",
      "cloud.runs.sandbox",
      "cloud.runs.start",
      "cloud.runs.wait",
      "cloud.snapshot.create",
      "cloud.snapshot.delete",
      "cloud.snapshot.restore",
      "cloud.surge.create",
      "cloud.vm.agent_key_create",
      "cloud.vm.domains",
      "cloud.vm.firewall_create",
      "cloud.vm.firewall_delete",
      "cloud.vm.firewall_get",
      "cloud.vm.firewall_list",
      "cloud.vm.networks",
      "cloud.vm.provision_api",
      "cloud.vm.publication_api_keys",
      "cloud.vm.publications",
      "cloud.vm.revoke_publication_api_key",
      "cloud.vm.scp_endpoint",
      "cloud.vm.tunnel_attach",
      "cloud.vm.tunnel_detach",
      "cloud.vm.tunnel_enroll",
      "cloud.vm.tunnel_revoke",
      "cloud.vm.tunnel_rotate_key",
      "conductor_import.plan",
      "conductor_import.record",
      "conversation.events",
      "credential.mint",
      "credential.rotate",
      "credential.verify",
      "diff.comments.send",
      "domain.claim",
      "domain.release",
      "domain.verify",
      "firewall.create",
      "firewall.delete",
      "firewall.get",
      "firewall.list",
      "frontend_projection.get",
      "frontend_projection.put",
      "grant.create",
      "grant.revoke",
      "history.backups.purge",
      "history.clear",
      "history.entries.list",
      "history.entries.remove",
      "history.restore",
      "history.site.remove",
      "history.trail.record",
      "history.visit.import",
      "history.visit.record",
      "history.visit.remove",
      "history.visit.summaries",
      "history.visit.title",
      "home.requests.list",
      "home.settings.set",
      "host.enroll",
      "host.network.bind",
      "host.network.policy",
      "host.network.target",
      "host.remove",
      "host.replica.purge",
      "install.list",
      "install.register",
      "install.rename",
      "install.revoke",
      "install.sign_out",
      "integration.approval.approve",
      "integration.approval.get",
      "integration.complete",
      "integration.connect",
      "integration.policy.set",
      "integration.revoke",
      "invite.accept",
      "invite.accept_verified",
      "keybindings.remove",
      "keybindings.reset",
      "keybindings.set",
      "language_packs.ensure",
      "layout.bulk",
      "network.list",
      "origin.confirmation.issue",
      "ownership.transfer",
      "pairing_request.list",
      "pairing_request.resolve",
      "palette.rank",
      "pane.close",
      "participants.remove",
      "request.cancel",
      "request.dismiss",
      "screen.close",
      "server.pair.approve",
      "server.pair.invite",
      "server.pair.preview",
      "server.revoke",
      "session.creation.resolve",
      "session.events",
      "session.journal.subscribe",
      "session.open",
      "session.reload_config",
      "session.shutdown",
      "settings.edit",
      "settings.reset",
      "settings.reset_all",
      "settings.reset_group",
      "settings.restore",
      "settings.set",
      "settings.undo",
      "sidebar_view.attach",
      "sso.connection.activate",
      "sso.connection.create",
      "sso.connection.create_saml",
      "sso.connection.disable",
      "sso.connection.list",
      "sso.connection.set_secret",
      "stream.cancel",
      "tab.close",
      "tab_group.close",
      "team.agent_key.remove",
      "team.agent_key.set",
      "team.agent_key.status",
      "team.ai_limit.member.set",
      "team.ai_limit.set",
      "team.audit.list",
      "team.enrollment_token.create",
      "team.enrollment_token.list",
      "team.enrollment_token.revoke",
      "team.integration.release_lock",
      "team.members.remove",
      "team.models_policy.get",
      "team.models_policy.set",
      "team.provider_key.remove",
      "team.provider_key.set",
      "team.provider_key.status",
      "team.provider_key.test",
      "team_vm.rebuild",
      "team_vm.retired.delete",
      "team_vm.retired.export",
      "team_vm.ssh_ca.rotate",
      "team_vm.ssh_cert.challenge",
      "team_vm.taint.accept",
      "terminal.close",
      "terminal.history.clear",
      "terminal.renderer_grant.create",
      "terminal.viewer.release",
      "terminal.viewer.resize",
      "tunnel.attach",
      "tunnel.detach",
      "tunnel.rotate-key",
      "usage.cap.set",
      "user.ensure",
      "user.presence_key.list",
      "user.presence_key.revoke",
      "user.teams.list",
      "user.text_confirm.get",
      "user.text_confirm.level.set",
      "user.text_confirm.lower",
      "user.text_confirm.lower.challenge",
      "workspace.agent_folder.set",
      "workspace.agent_start.get",
      "workspace.close",
      "workspace.open_url"
    ]
  };
  var TYPE_ROLES = {
    numeral: { size: 34, weight: "semibold" },
    heading: { size: 20, weight: "semibold" },
    title: { size: 15, weight: "semibold" },
    label: { size: 13, weight: "semibold" },
    body: { size: 13, weight: "regular" },
    caption: { size: 12, weight: "regular" },
    footnote: { size: 11, weight: "regular" }
  };
  var WIDGET_TYPE = {
    bigNumber: TYPE_ROLES.numeral.size,
    title: TYPE_ROLES.title.size,
    label: TYPE_ROLES.label.size,
    body: TYPE_ROLES.body.size,
    caption: TYPE_ROLES.caption.size,
    footnote: TYPE_ROLES.footnote.size
  };
  var API_VERSION = scopes_default.apiVersion;
  var g = globalThis;
  var RUNTIME_VERSION = String(globalThis.__cmuxAppRuntimeVersion ?? "");
  var cmux = g.cmux;
  var { signal, computed, effect, onCleanup, untrack } = g;
  var {
    VStack,
    HStack,
    ZStack,
    LazyVStack,
    Group,
    ForEach,
    Reorderable,
    Text,
    Icon,
    Image,
    Button,
    Menu,
    Spacer,
    Divider,
    Row,
    Badge,
    EmptyState,
    Panel,
    Toggle,
    Slider,
    TextField,
    ProgressView,
    Circle,
    Capsule,
    Rectangle,
    RoundedRectangle,
    Line,
    Particles
  } = g;
  var linearGradient = g.linearGradient ?? ((colors, angle) => ({ linear: angle === undefined ? { colors: [...colors] } : { colors: [...colors], angle } }));
  var radialGradient = g.radialGradient ?? ((colors) => ({ radial: { colors: [...colors] } }));
  function sidebar(render) {
    return render;
  }
  var EVENT_STREAMS = Object.keys(events_default.events);
  function fromWatch(w) {
    const live = () => w.value();
    live.loading = () => w.status() === "loading";
    live.error = () => w.error();
    live.refresh = () => void w.refresh();
    return live;
  }
  function workspaces() {
    return fromWatch(cmux.watch("workspace.list"));
  }
  function agents() {
    return fromWatch(cmux.watch("agent.list"));
  }
  var claude = "data:image/png;base64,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";
  var agy = "data:image/png;base64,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";
  var MODEL = { claude, agy };
  var SPINOFF = "data:image/png;base64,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";
  var DONE = "data:image/png;base64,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";
  var WORKING = "data:image/png;base64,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";
  var BLOCKED = "data:image/png;base64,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";
  var MARK_OF_ICON = {
    "image:sha256-1c6fd9b8915621d668790ae11cb6a5b02bf0842f1bc55b77f7bc02e24bb8ea73": "✅",
    "image:sha256-9c586de21f594aabafa612d637be05486958992a807de0424848c05a005c10c8": "\uD83E\uDDF5",
    "image:sha256-7742d0148e2c61074f64a8a5d64788fbe50592477fecb0cdee1447c4da135c2b": "✅",
    "image:sha256-994cb70e809147aaa49caa68e3eab9c6605f1c9aa43f6263405067610781f6d9": "✅",
    "image:sha256-3dc54390099e68cdfdb6de9268daaf341e9c23f7027212a40fdd0ba211ffd921": "\uD83E\uDDF5",
    "image:sha256-f8c521c99517962a2e095ba8e9c8fdb8dd2b1259262bb5ac31826ddca109d704": "✅",
    "image:sha256-a9ddef2553ddf17763c9989fe7731b7f2c527a5ad72986c2a3d6bb779fd9b8ef": "\uD83E\uDDF5",
    "image:sha256-66764559fd161d321bec787ec470e4410614d047d65fe3cb302ea55840730acf": "\uD83E\uDDF5",
    "image:sha256-8c47b46c4ca2fda21e0e44038d3f94e3684457b58371e14aa61ae90d195c94b0": "\uD83E\uDDF5",
    "image:sha256-7ab139dfd9e73805436d9b1a8ea7f08b44b5095ba6e8391c8566874fd0fb7cd9": "✅",
    "image:sha256-1178ac18f08cf4a3e282da6c5e16019653426c708149dc3fe0965936f18dcd22": "✅",
    "image:sha256-22177b3e02f7ffcc8785c3fbe45ce8f8896b805be561edff3a20989cabf8531a": "\uD83E\uDDF5",
    "image:sha256-d2c4cb9620d75355e94d5602bfa37070f9da94dc915a822bc4fc8573962bd796": "✅",
    "image:sha256-b050e0f8cf2e0f0331d7a726f712cd2edea5d9cee1e26468f2cf1d867a1060a4": "\uD83E\uDDF5",
    "image:sha256-c10eb13a75bbd0d823ee141e867de80b0618eb040f7c29dded09716550899700": "✅",
    "image:sha256-3eb2eb7771354e9e8f9291b02bca8f01e53a9e4b01aa414a4ca6b2e6089a6e6b": "\uD83E\uDDF5",
    "image:sha256-0e00375ea24c21d36f688bb9f0351a561d0062c09e614e3dcbd121c4830a895f": "\uD83E\uDDF5",
    "image:sha256-1f5800fe2da59bde7b28cf0f3da8aea6ad58aa61e9ee624dee473ebc015e5643": "✅",
    "image:sha256-c3781ca1ca28059d2bab9a52f8e2c9c0feada46bb8b0383383d0e06d754843ac": "\uD83E\uDDF5",
    "image:sha256-c784d277d2a85cdaca3697e67fc576ea8f15547886321a04bcaeae996af46d87": "\uD83E\uDDF5",
    "image:sha256-6367c5fbd9ee8f74f8878025fff95185824809db5f5d864dd2e92165edcdaa60": "✅",
    "image:sha256-a6b02a989345e2bd80b9f3fdde54ecbf93f5790327ad441bbe69ea21d9f74f9d": "✅"
  };
  var ACT = {
    needs: { color: "#FF453A", loud: true },
    turn: { color: "#FF9F0A", loud: true },
    working: { color: "#0A84FF", loud: false },
    stale: { color: "#8E8E93", loud: false },
    idle: { color: "#8E8E93", loud: false }
  };
  var SELECTED = "#77778852";
  var STALE_MS = 30 * 60000;
  var fail = (what) => (e) => void cmux.toast({ title: what, message: e instanceof Error ? e.message : String(e), tone: "danger" });
  var oneLine = (s, n) => {
    const t = s.replace(/\s+/g, " ").trim();
    return t.length > n ? t.slice(0, n - 1) + "…" : t;
  };
  var picture = (src) => Image(src).frame({ width: 12, height: 12 });
  var big = (src) => Image(src).frame({ width: 14, height: 14 });
  var unmark = (s) => s.replace(/[\u{1F504}\u{1F6A8}\u2733]/gu, "").trim();
  function lastWords(screen) {
    const lines = screen.split(`
`).map((l) => l.replace(/^[\s┃⎿▼▶◢⏺]+/u, "").trimEnd());
    let end = -1;
    lines.forEach((l, i) => {
      if (/^✻ .* for /.test(l))
        end = i;
    });
    if (end < 0)
      return "";
    while (end > 0 && !lines[end - 1])
      end--;
    let start = end;
    while (start > 0 && lines[start - 1])
      start--;
    return oneLine(lines.slice(start, end).join(" "), 220);
  }
  var renderSidebar = sidebar(() => {
    const spaces = workspaces();
    const agentList = agents();
    const groups = cmux.live("workspace_group.list", {}, { events: ["workspace.changed"] });
    const screens = cmux.live("screen.list", {}, { events: ["screen.changed", "workspace.changed"] });
    const panes = cmux.live("pane.list", {}, { events: ["pane.changed"] });
    const tabs = cmux.live("tab.list", {}, { events: ["tab.changed"] });
    const notes = cmux.live("notification.list", {}, {
      events: ["agent.changed", "tab.changed", "window_record.changed"]
    });
    const windows = cmux.live("window_record.list", {}, { events: ["window_record.changed"] });
    const [editing, setEditing] = signal(null);
    const [reordering, setReordering] = signal(false);
    const [words, setWords] = signal({});
    const list = computed(() => (spaces() ?? []).filter((w) => w.extra?.kind !== "home").slice().sort((a, b) => (a.sidebar_position ?? a.index) - (b.sidebar_position ?? b.index)));
    const byId = computed(() => new Map(list().map((w) => [w.id, w])));
    const folder = (id) => (groups() ?? []).find((g) => g.id === id);
    const selected = computed(() => {
      const open = (windows() ?? []).map((w) => w.record).filter((r) => r.open).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))[0];
      const key = open?.workspace_key;
      return (key && list().find((w) => w.extra?.key === key) || list().find((w) => w.focused))?.id;
    });
    const sessions = computed(() => {
      const agentAt = new Map((agentList() ?? []).map((a) => [a.terminal_id, a]));
      const unread = new Set((notes() ?? []).filter((n) => n.unread && n.terminal_id).map((n) => n.terminal_id));
      const wsOfScreen = new Map((screens() ?? []).map((s) => [s.id, s.workspace_id]));
      const wsOfPane = new Map((panes() ?? []).map((p) => [p.id, wsOfScreen.get(p.screen_id)]));
      const out = new Map;
      for (const t of (tabs() ?? []).slice().sort((a, b) => a.index - b.index)) {
        const wsId = wsOfPane.get(t.pane_id);
        const terminal = String(t.content_id);
        const agent = agentAt.get(terminal);
        const ws = wsId ? byId().get(wsId) : undefined;
        if (!ws || !agent)
          continue;
        const at = Number(agent.updated_at_ms);
        const state = agent.state === "blocked" ? "needs" : agent.state === "working" ? Date.now() - at > STALE_MS ? "stale" : "working" : agent.state === "done" || unread.has(terminal) ? "turn" : "idle";
        const raw = unmark(t.name && t.name !== "~" ? t.name : ws.name);
        const mark = MARK_OF_ICON[String(t.extra?.icon)] ?? /^(MAIN(?=:)|\u{1F9F5}|\u2705)/u.exec(raw)?.[0] ?? "";
        const row = {
          key: t.id,
          wsId: ws.id,
          wsName: ws.name,
          tabId: t.id,
          terminal,
          state,
          at,
          model: String(agent.extra?.agent ?? ""),
          spinoff: mark !== "" && mark !== "MAIN",
          mark,
          name: raw.replace(/^(MAIN:|\u{1F9F5}|\u2705)\s*/u, "")
        };
        out.set(ws.id, [...out.get(ws.id) ?? [], row]);
      }
      return out;
    });
    const waiting = computed(() => [...sessions().values()].flat().filter((s) => ACT[s.state].loud).sort((a, b) => a.state === b.state ? a.at - b.at : a.state === "needs" ? -1 : 1));
    effect(() => {
      for (const s of waiting()) {
        if (s.state !== "turn")
          continue;
        if (untrack(words)[s.terminal]?.at === s.at)
          continue;
        setWords((w) => ({ ...w, [s.terminal]: { at: s.at, text: "" } }));
        cmux.terminal.screen.read({ terminal: s.terminal, unwrap: true }).then((r) => setWords((w) => ({ ...w, [s.terminal]: w[s.terminal]?.at === s.at ? { at: s.at, text: lastWords(r.text) } : w[s.terminal] })), fail(`Could not read ${s.name}`));
      }
    });
    const count = (ids) => {
      const all = ids.flatMap((id) => sessions().get(id) ?? []);
      const kids = all.filter((s) => s.spinoff).length;
      return { main: all.length - kids, kids };
    };
    const counts = (ids, none) => {
      const { main, kids } = count(ids);
      const label = (text) => Text(text).font(11).color("tertiary").lineLimit(1).fixedSize();
      if (!kids)
        return label(main ? String(main) : none);
      return HStack({ spacing: 3 }, [...main ? [label(`${main} ·`)] : [], picture(SPINOFF), label(String(kids))]);
    };
    const isFolderShell = (w, g) => w.name === g.name && !sessions().get(w.id)?.length;
    const entries = computed(() => {
      const out = [];
      const seen = new Set;
      for (const w of list()) {
        const g = w.group_id ? folder(w.group_id) : undefined;
        if (g && !seen.has(g.id)) {
          seen.add(g.id);
          out.push({ kind: "folder", id: `h:${g.id}`, ref: g.id, group: g.id });
        }
        if (g && isFolderShell(w, g))
          continue;
        if (!g?.collapsed)
          out.push({ kind: "ws", id: w.id, ref: w.id, group: g?.id ?? null });
      }
      return out;
    });
    const show = (action, args, what) => cmux.actions.run(action, args).catch(fail(what));
    const openWs = (id) => show("goToWorkspace", { workspace: id }, "Could not open the workspace");
    const openSession = (s) => show("link.open", { url: `cmux-nightly://tab/${s.tabId}` }, `Could not open ${s.name}`);
    const markRead = (s) => cmux.notification.clear({ terminal_id: s.terminal }).then(() => notes.refresh()).catch(fail("Could not mark it read"));
    const updateFolder = (id, change) => cmux.workspace_group.update({ workspace_group: id, ...change }).then(() => groups.refresh()).catch(fail("Could not change the folder"));
    const move = async (id, index) => {
      if (id.startsWith("h:"))
        return;
      const rest = entries().filter((e) => e.id !== id);
      const above = rest[index - 1];
      const group = above?.group ?? null;
      const order = (await cmux.workspace.placement.list({})).filter((p) => p.workspace.workspace_id !== id);
      const pinned = (ws) => !!byId().get(ws ?? "")?.extra?.pinned;
      const first = above?.kind === "folder" ? list().find((w) => w.group_id === above.ref && w.id !== id)?.id : undefined;
      const at = (ws) => order.findIndex((p) => p.workspace.workspace_id === ws);
      const next = !above || pinned(above.kind === "ws" ? above.ref : first) && !pinned(id) ? 0 : above.kind === "ws" ? at(above.ref) + 1 : Math.max(at(first), 0);
      await cmux.workspace.place({ workspace: id, group, index: next });
    };
    const drop = (id, index) => move(id, index).catch(fail("Could not move the workspace"));
    const line = () => Rectangle().fill("#BBBBC399").frame({ height: 1, maxWidth: "infinity" });
    const editor = (value, save) => HStack([TextField(value, {
      autofocus: true,
      onSubmit: (t) => {
        if (t.trim())
          save(t.trim());
        setEditing(null);
      },
      onCancel: () => setEditing(null)
    })]).padding({ leading: 8, trailing: 8, top: 6, bottom: 6 }).background(SELECTED).cornerRadius(8);
    const clickable = (height, content, hover, tap, menu) => ZStack([
      content.frame(() => ({ height: height() })),
      VStack([]).frame(() => ({ height: height() })).cornerRadius(6).hoverBackground(hover).cursor("pointer").onTap(tap).contextMenu(menu)
    ]).frame(() => ({ height: height() })).cornerRadius(6);
    const inOrder = (items, key, spacing, draw) => {
      const keys = computed(() => JSON.stringify(items().map(key)));
      return VStack([() => {
        keys();
        return untrack(() => VStack({ spacing, alignment: "leading" }, items().map((first) => {
          const id = key(first);
          return draw(() => items().find((i) => key(i) === id) ?? first);
        })));
      }]);
    };
    const model = (s) => MODEL[s.model] ? Image(MODEL[s.model]).frame({ width: 14, height: 14 }) : null;
    const progress = (s) => s.state === "needs" ? big(BLOCKED) : s.state === "working" ? big(WORKING) : s.state === "turn" ? Circle().fill(ACT.turn.color).frame({ width: 9, height: 9 }) : null;
    const sessionRow = (s) => {
      const look = () => ACT[s().state];
      const message = () => s().state === "turn" ? oneLine(words()[s().terminal]?.text ?? "", 84) : "";
      const lines = () => Math.ceil(message().length / 28);
      return clickable(() => 24 + (lines() ? lines() * 14 + 4 : 0), VStack({ spacing: 2, alignment: "leading" }, [
        HStack({ spacing: 6 }, [
          () => s().spinoff ? Text("↳").font(11).color("tertiary").fixedSize().layoutPriority(2) : null,
          () => model(s()),
          () => progress(s()),
          () => s().mark === "MAIN" ? Text("MAIN").font(9).color("tertiary").fixedSize() : s().mark ? big(s().mark === "✅" ? DONE : SPINOFF) : null,
          () => Text(s().name).font(12).weight(() => look().loud ? "semibold" : "regular").color(() => look().loud ? "primary" : "secondary").lineLimit(1).truncation("tail").layoutPriority(1),
          Spacer()
        ]),
        () => message() ? Text(message()).font(11).color("secondary").padding({ leading: 20 }) : null
      ]).padding(() => ({ leading: s().spinoff ? 16 : 6, trailing: 6, top: 4, bottom: 4 })), () => look().loud ? look().color + "33" : "#77778833", () => openSession(s()), () => [Button("Open session", () => openSession(s())), Button("Mark read", () => markRead(s()))]).background(() => look().loud ? look().color + "1f" : null);
    };
    const workspaceMenu = (w) => [
      Button("Rename", () => setEditing(w.id)),
      Button(reordering() ? "Done reordering" : "Reorder by dragging", () => setReordering(!reordering())),
      ...(groups() ?? []).filter((g) => g.id !== w.group_id).map((g) => Button(`Move to ${g.name}`, () => cmux.workspace.place({ workspace: w.id, group: g.id }).catch(fail("Could not move the workspace")))),
      ...w.group_id ? [Button("Move out of folder", () => cmux.workspace.place({ workspace: w.id, group: null }).catch(fail("Could not move the workspace")))] : []
    ];
    const workspaceRow = (e) => {
      const w = () => byId().get(e.ref);
      const isOpen = () => selected() === e.ref;
      const all = () => sessions().get(e.ref) ?? [];
      const loud = () => all().filter((s) => ACT[s.state].loud).length;
      const shown = () => all().filter((s) => isOpen() || ACT[s.state].loud || s.state === "working");
      return VStack({ spacing: 3, alignment: "leading" }, [
        clickable(() => 24, HStack({ spacing: 6 }, [
          () => Text(w()?.name ?? "").font(13).weight("semibold").lineLimit(1).truncation("tail").color(() => isOpen() ? "primary" : "secondary").layoutPriority(1),
          () => counts([e.ref], "").layoutPriority(2),
          Spacer(),
          () => loud() ? Text(() => String(loud())).font(10).bold().color("#FFFFFF").paddingHorizontal(5).paddingVertical(1).background("#FF9F0A").cornerRadius(7).fixedSize().layoutPriority(2) : null
        ]), () => "#77778824", () => openWs(e.ref), () => {
          const now = w();
          return now ? workspaceMenu(now) : [];
        }),
        e.group ? null : line(),
        inOrder(shown, (s) => s.key, 3, sessionRow)
      ]).padding({ leading: e.group ? 22 : 8, trailing: 8, top: 3, bottom: 3 }).cornerRadius(8).background(() => isOpen() ? SELECTED : null).frame({ maxWidth: "infinity" });
    };
    const folderRow = (e) => {
      const g = () => folder(e.ref);
      const members = () => list().filter((w) => w.group_id === e.ref).map((w) => w.id);
      const toggle = () => updateFolder(e.ref, { collapsed: !g()?.collapsed });
      const loud = () => members().flatMap((id) => sessions().get(id) ?? []).filter((s) => ACT[s.state].loud).length;
      return VStack({ spacing: 2 }, [
        clickable(() => 26, HStack({ spacing: 6 }, [
          Icon(() => g()?.collapsed ? "chevron.right" : "chevron.down").font(10).weight("semibold").color("tertiary").frame({ width: 14, height: 16 }),
          () => Text(g()?.name ?? "").font(13).bold().color("primary").lineLimit(1).truncation("tail"),
          () => counts(members(), "0"),
          Spacer(),
          () => g()?.collapsed && loud() ? Text(() => String(loud())).font(10).bold().color("#FFFFFF").paddingHorizontal(5).paddingVertical(1).background("#FF9F0A").cornerRadius(7).fixedSize().layoutPriority(2) : null
        ]).padding({ leading: 8, trailing: 8 }), () => "#7777882b", toggle, () => [
          Button("Rename folder", () => setEditing(e.id)),
          Button(g()?.collapsed ? "Expand" : "Collapse", toggle),
          ...list().filter((w) => w.group_id === e.ref && w.name === g()?.name).map((w) => Button("Open the folder's own shell", () => openWs(w.id))),
          Divider(),
          Button("Remove folder, keep its workspaces", () => cmux.workspace_group.delete({ workspace_group: e.ref }).then(() => groups.refresh()).catch(fail("Could not remove the folder")))
        ]),
        line()
      ]).padding({ top: 10 }).frame({ maxWidth: "infinity" }).fixed();
    };
    const row = (item) => {
      const shape = computed(() => JSON.stringify([item(), editing() === item().id]));
      return VStack([() => {
        const [e, naming] = JSON.parse(shape());
        if (!naming)
          return e.kind === "folder" ? folderRow(e) : workspaceRow(e);
        return e.kind === "folder" ? editor(() => folder(e.ref)?.name ?? "", (name) => updateFolder(e.ref, { name })) : editor(() => byId().get(e.ref)?.name ?? "", (name) => cmux.workspace.rename({ workspace: e.ref, name }).catch(fail("Could not rename the workspace")));
      }]);
    };
    const legend = (look, label) => HStack({ spacing: 4 }, [look, Text(label).font(9).color("tertiary")]);
    return VStack({ spacing: 4, alignment: "leading" }, [
      Text(() => waiting().length ? `WAITING ON YOU · ${waiting().length}` : "Nothing waiting on you").font(10).weight("semibold").color(() => waiting().length ? "#FF9F0A" : "tertiary").padding({ leading: 10, top: 4 }),
      HStack({ spacing: 8 }, [
        legend(picture(BLOCKED), "input"),
        legend(Circle().fill(ACT.turn.color).frame({ width: 8, height: 8 }), "your turn"),
        legend(picture(WORKING), "working"),
        Spacer()
      ]).paddingHorizontal(10),
      inOrder(waiting, (s) => s.key, 4, (s) => clickable(() => 20, HStack({ spacing: 6 }, [
        () => model(s()),
        () => progress(s()),
        () => Text(s().name).font(11).weight("semibold").lineLimit(1).truncation("tail").layoutPriority(1),
        () => Text(s().wsName).font(10).color("tertiary").lineLimit(1).truncation("tail"),
        Spacer()
      ]).paddingHorizontal(10), () => "#77778833", () => openSession(s()), () => [Button("Open session", () => openSession(s())), Button("Mark read", () => markRead(s()))])),
      Divider(),
      VStack([
        () => spaces.error() ? Text(() => `Can't read workspaces: ${spaces.error()?.message ?? ""}`).font(11).color("danger") : null,
        () => reordering() ? Button("Done reordering", () => setReordering(false)) : null
      ]),
      VStack([() => reordering() ? Reorderable({ items: entries, key: (e) => e.id, spacing: 2, onMove: drop }, row) : inOrder(entries, (e) => e.id, 2, row)])
    ]);
  });
  globalThis.__cmuxAppExports = { ...exports_main };
})();
