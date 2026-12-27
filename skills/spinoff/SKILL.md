---
name: spinoff
description: Spin a side thread off the current session into a fresh Claude tab in the same cmux pane, with a handoff brief, and record the parent->child link for the Agent Overworld map. Use when the user says "/spinoff", "spin this off", "open a new session for this", "deep dive this in a fresh session", or wants to continue a thread without bloating the current context.
---

# Spinoff

Opens a child session next to this one. The child starts from a written brief, not from this transcript.

## Procedure

1. Name the tab for the child's one job in 2-4 words ("Rate limit audit"), never a variation of this tab's name. Use the user's words when they gave a name.
2. Write the brief to `~/.overworld/handoffs/<YYYY-MM-DD>-<kebab-title>.md`.
3. Put these sections in the brief: Goal, Done means (one line: the deliverable, its format, and the check that proves it), What is already decided, Facts and numbers with their sources, Files and paths, Open questions, First step.
4. Keep the brief under 60 lines. Include only what the child needs for this thread.
5. Run `cmux-spinoff "<Title>" <brief path>` from this session's working directory.
6. Add `--focus` as the third argument only when the user asks to jump to the new tab.
7. Report the tab title and the brief path in one line, and say that new questions about the main work stay in this tab.

## Several requests in one prompt

Use this when the user asks for independent jobs to run at the same time.

1. List the requests. Put two in one group when they touch the same files, feed the same deliverable, or one needs the other's result.
2. Do the quick ones here: a question you can answer in a lookup or two, or a single action.
3. If one group is left, do it here and open nothing.
4. If two or more are left, keep the group that continues this tab's work and spin off each of the others before you start your own. Past 8, ask first.
5. Quote the user's exact words for that request in each brief, with its links and file paths. Those words approve what they ask for and nothing more. If two groups change the same repo, tell each to use its own git worktree.
6. Start the reply with one line per new tab: its title and the request it took.

## Rules

- Do not continue the side thread in this session after the spinoff.
- Do not copy secrets or credentials into the brief. Name the file or env var that holds them.
- If both `$CMUX_TUI_TERMINAL_ID` (cmux 2.0) and `$CMUX_SURFACE_ID` (cmux 0.6x) are empty, the session is not in cmux. Tell the user and stop.
