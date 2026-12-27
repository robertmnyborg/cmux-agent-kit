# cmux-agent-kit

Scripts, a Claude Code plugin and a cmux sidebar for running many Claude Code sessions in [cmux](https://github.com/manaflow-ai/cmux): pair two tabs side by side, spin a side thread into a fresh session with a written brief, open a two-agent split, draw each conversation as a thread with [collapsible lines](#thread-view), and see which session needs you in the [left sidebar](#action-rail). Stock cmux, no fork.

cmux 2.0 (the NIGHTLY app) replaced the CLI, so check your version:

| Part | cmux 0.6x | cmux 2.0 |
|---|---|---|
| `cmux-spinoff` | yes | yes |
| action-rail | `sidebars/action-rail.js` | `extensions/action-rail` |
| thread-view | yes | yes |
| `cmux-pair`, `cmux-tandem` | yes | no |

Tested on macOS with cmux 0.64.25 (106) and, for the 2.0 column, 2.0.0 nightly 5202198722401.

Why a kit: a long Claude Code session is the biggest cost driver. In one two-week measurement (via `npx ccusage`), a single 8-day session accounted for 48% of total spend. `cmux-spinoff` moves a side thread out of that session. The child starts from a 60-line brief instead of the full transcript.

Map and visualizer companion: [agent-overworld](https://github.com/robertmnyborg/agent-overworld) draws every cmux tab as a map and uses the parent-to-child edges that `cmux-spinoff` records. The kit works without it.

## Install

```sh
git clone https://github.com/robertmnyborg/cmux-agent-kit
cd cmux-agent-kit
mkdir -p ~/.local/bin && ln -sf "$PWD"/bin/* ~/.local/bin/     # needs ~/.local/bin on PATH
cp -R skills/* ~/.claude/skills/                                # optional: /spinoff and /tandem for Claude Code
```

Requirements: cmux, zsh, python3, `jq` and `fzf` (cmux-pair only), `claude` on PATH. `cmux-tandem` also needs the Antigravity CLI `agy` unless you override the left pane (below).

## cmux-pair

Shows two tabs side by side. cmux nests tabs inside panes, not panes inside tabs, so the closest stock shape is a space. `cmux-pair` creates a new space titled "A + B" in the same workspace group, A on the left, B on the right. `--unpair` moves both tabs back and closes the pair.

```sh
cmux-pair                       # fzf picker: Tab marks two tabs, Enter pairs them
cmux-pair surface:3 surface:7   # skip the picker
cmux-pair --unpair              # run inside the paired space
```

The picker needs a terminal, so bind it as a cmux action. Merge `examples/cmux.json` into `~/.config/cmux/cmux.json`. It binds Ctrl+Cmd+P to pair and Ctrl+Cmd+Shift+P to unpair. The action opens a throwaway tab (`target: newTabInCurrentPane`) and the script closes that tab when done. State lives in `~/.local/state/cmux-pair/<pair workspace UUID>` and holds the origin space.

## cmux-spinoff

Opens a child Claude session in a new tab in the same pane and working directory. The child reads a handoff brief you wrote, not the parent transcript. The parent-to-child edge appends to `~/.overworld/edges.jsonl` (override the directory with `OVERWORLD_DIR`).

```sh
cmux-spinoff "Rate limit audit" ~/.overworld/handoffs/2026-10-21-rate-limit-audit.md
cmux-spinoff "Rate limit audit" brief.md --focus    # also jump to the new tab
```

Runs only inside a cmux terminal. Set `CMUX_SPINOFF_CMD` to start something other than `claude`. The bundled skill `skills/spinoff` makes Claude write the brief for you: say "/spinoff" and it writes Goal, Done means, Decided, Facts with sources, Files, Open questions, and First step, then calls the script. Give it several unrelated jobs in one prompt and it opens one tab per job, each with your exact words in its brief. Rule baked into the skill: the parent does not continue the side thread afterwards, and no secrets go into the brief.

Each edge is one JSON line: `parent`, `child` (tab ids from cmux), `workspace`, `title`, `brief`, `at`.

## cmux-tandem

A broad-context agent on the left, Claude Code on the right. The split rule: Claude Code for localized work with cheap tests (1-2 files), the other agent for repo-wide reading and open-ended research.

```sh
cmux-tandem                 # inside cmux: split the current pane right and start claude there
cmux-tandem ~/code/myapp    # outside cmux: new workspace "tandem-myapp", agy left, claude right
```

Requires Antigravity (`agy`) for the default left pane. Swap either side with env vars:

```sh
export CMUX_TANDEM_LEFT_CMD="gemini"                  # default: agy
export CMUX_TANDEM_RIGHT_CMD="claude --model opus"    # default: claude
```

Inside cmux the current pane is the left side, so `CMUX_TANDEM_LEFT_CMD` applies only when you launch from outside. The original harness ran `agy --dangerously-skip-permissions`; this kit does not. Add that flag to the env var yourself if you want it.

`skills/tandem` lets you type "/tandem" in Claude Code to run it.

## thread-view

Draws a Claude Code conversation like a Reddit thread, so you can tell your prompts from the replies. Your prompts sit at the left edge with an orange marker. Replies are one level in, tool calls two, subagent steps three.

![A conversation with one prompt and one reply folded](docs/images/thread-view/example.png)

Type these in Claude Code, one at a time:

```
/plugin marketplace add robertmnyborg/cmux-agent-kit
/plugin install thread-view@cmux-agent-kit
```

Then:

1. Add `"tui": "fullscreen"` to `~/.claude/settings.json`. Without it the lines show, but clicks do nothing.
2. Restart Claude Code.

Click a marker (▼) or its line to fold what hangs from it. Click again to open it.

| Click | Folds |
|---|---|
| Orange marker or blue line | Everything up to your next prompt |
| Purple marker or line | The tool calls under that reply |
| Teal line | A subagent's steps |

A shut fold says what it hides, such as `3 steps · 3 commands · 1 failed`. Folds last for the session.

alt+z jumps to your previous prompt and alt+x to the next one. To use ctrl+z and ctrl+x in cmux, add the lines in `examples/ghostty-config` to `~/.config/ghostty/config` and run `cmux reload-config`. That changes both keys in every cmux terminal: suspend moves to ctrl+shift+z.

Needs `jq`. Tested on Claude Code 2.1.354 on macOS. A resumed session shows its Agent calls without the subagent steps.

Turn it off with `/plugin disable thread-view@cmux-agent-kit`. Run its tests with `claude plugin test mods/thread-view`.

## action-rail

A cmux custom sidebar (cmux's beta sidebar runtime) that replaces each workspace's card with one row per Claude session and what it needs from you:

| Dot | State | Means |
|---|---|---|
| Red | Needs input | Blocked on a permission or question prompt |
| Orange | Your turn | Finished a turn you have not read |
| Blue | Working | Running now (grey "No activity" after 30 quiet minutes) |
| Grey | Idle | Read and waiting |

A "Waiting on you" strip at the top lists every red and orange session across all workspaces. Rows carry no timers: how long a session has waited does not change what you do next. Click a row to jump to that tab. Spin-offs (tabs titled `↳ ...`) nest under their parent, and a `MAIN:` title prefix is dropped. Quiet rows show only on the selected workspace. The workspace's latest message shows under the session that sent it. Folders (workspace groups), drag to reorder, rename and the right-click menus from cmux's `workspaces` template still work.

On cmux 2.0, install the extension. It draws small pictures where the older sidebar draws dots:

```sh
cmux ext add https://github.com/robertmnyborg/cmux-agent-kit/tree/main/extensions/action-rail
```

On cmux 0.6x, copy the sidebar file:

```sh
mkdir -p ~/.config/cmux/sidebars
cp sidebars/action-rail.js ~/.config/cmux/sidebars/
cmux sidebar validate action-rail && cmux sidebar select action-rail
```

To go back to the stock sidebar on 0.6x, right-click the sidebar button and pick the default. Colors are in the `ACT` table near the middle of the file; the file reloads on save.

## cmux 0.6x behaviors worth knowing

- `close-surface` refuses the last tab in a space (`invalid_state`). Use `close-workspace`.
- Dragging a tab between spaces in the UI emits `surface.closed` then `surface.created`, not `surface.moved`. Only the CLI `move-surface` emits `surface.moved`.
- Config actions have no CLI trigger, so the keyboard path of `cmux-pair` needs a human keypress to test. Config schema: `web/data/cmux.schema.json` in the cmux repo. `target` is `currentTerminal` or `newTabInCurrentPane`.

## License

MIT
