# Action rail for cmux 2.0

A cmux extension that adds one sidebar section: your workspaces, with one row per Claude Code or Antigravity session and what it needs from you. The cmux 0.6x version is `sidebars/action-rail.js`.

## Install

```sh
cmux ext add https://github.com/robertmnyborg/cmux-agent-kit/tree/main/extensions/action-rail
```

cmux shows a card and asks you to install it. Then place the section from the sidebar's edit mode.

The manifest `cmux-app.json` lists every permission it asks for and why. It reads the last lines of a finished session's terminal to show what the session said. It makes no network calls.

## Change it

```sh
git clone https://github.com/robertmnyborg/cmux-agent-kit
cd cmux-agent-kit/extensions/action-rail
cmux ext dev            # validate, build, load, then reload on every save
```

Building needs `bun` on PATH. Without it, cmux loads the committed `dist/main.js`.

- `src/main.ts`: the view. State colors are in `ACT` at the top.
- `src/marks.ts`: the small pictures, and the ids of the tab icons that [agent-overworld](https://github.com/robertmnyborg/agent-overworld) sets.
- `sdk/`, `cmux-app.d.ts`, `DESIGN.md`: from `cmux ext new`. `sdk/` is MIT, by the cmux authors.
