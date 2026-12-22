import type { Ran } from './thread'

// The conversation's rows in order, read from the session's own record, and what sits under what.

/** `prompt`: the person typed it. `reply`: Claude's text. `thought`: drawn only when summarized. `notice`: a task or another agent reported. */
export type Kind = 'prompt' | 'reply' | 'thought' | 'notice' | 'other'
/** `names` are the tools' names, in the order of `tools`; `failed` the ids of calls this row reports as failed. */
export type Row = { id: string; kind: Kind; tools: string[]; names?: string[]; failed?: string[] }

/**
 * Turns the record into one short line per line of it: `0` for a line that draws nothing, else
 * [id, kind, tool call ids, tool names, failed call ids]. One out per one in, so the number of lines read is where to go on from.
 */
export const OUTLINE_FILTER = String.raw`
def engine: test("^\\s*<(task-notification|system-reminder|local-command|bash-std|command-name)");
def others: (.origin.kind // "human") != "human" or (.w | test("^\\s*(Another Claude session sent a message|\\[Request interrupted|<(teammate|cross-session)-message)"));
def words: if type == "string" then . elif type == "array" then map(select(.type == "text") | .text) | join(" ") else "" end;
def has(t): type == "array" and any(.[]; .type == t);
(try fromjson catch null)
| if type != "object" then (if . == null then "partial" else 0 end)
  elif .uuid == null or .isSidechain == true then 0
  elif .type == "assistant" then
    [.uuid, (if (.message.content | has("text")) then "reply" elif (.message.content | has("thinking")) then "thought" else "other" end),
     [.message.content | arrays | .[] | select(.type == "tool_use") | .id],
     [.message.content | arrays | .[] | select(.type == "tool_use") | .name], []]
  elif .type == "user" then
    (.message.content) as $c | ($c | words) as $w
    | [.uuid, (if .isMeta == true or .isCompactSummary == true or ($c | has("tool_result")) then "other"
        elif ($w | test("^\\s*<task-notification")) or ({origin, w: $w} | others) then "notice"
        elif ($w | engine) then "other" else "prompt" end), [], [],
        [$c | arrays | .[] | select(.type == "tool_result" and .is_error == true) | .tool_use_id]]
  elif .type == "attachment" and .attachment.type == "queued_command" then
    (.attachment.prompt | words) as $w
    | [.uuid, (if .attachment.commandMode == "prompt" and ($w | engine | not) and ({origin: .attachment.origin, w: $w} | others | not) then "prompt" else "notice" end), []]
  elif .type == "system" then [.uuid, "other", []]
  else 0 end`

/** Reads the filter's output; a last line still being written is left for the next read. */
export const parseOutline = (output: string): { rows: Row[]; lines: number } => {
  const lines = output.split('\n').filter(line => line !== '')

  if (lines.at(-1) === '"partial"') {
    lines.pop()
  }

  return {
    lines: lines.length,
    rows: lines
      .filter(line => line.startsWith('['))
      .map(line => {
        const [id, kind, tools, names, failed] = JSON.parse(line) as [string, Kind, string[], string[]?, string[]?]

        return { id, kind, tools, names, failed }
      }),
  }
}

// A reply is drawn under its record's id with the last group swapped for the block's number.
export const keyOf = (id: string) => (/^[0-9a-f]{8}-/.test(id) ? id.slice(0, 23) : id)

export class Outline {
  private rows: Row[] = []
  private places = new Map<string, number>()
  /** Thoughts seen on screen: a thought is a bullet only where a summary of it was drawn. */
  private drawn = new Map<string, string>()
  private onScreen = new Map<string, string>()
  private names = new Map<string, string>()
  private failed = new Set<string>()

  clear() {
    this.rows = []
    this.places.clear()
    this.onScreen.clear()
    this.names.clear()
    this.failed.clear()
  }

  add(rows: readonly Row[]) {
    for (const row of rows) {
      const place = this.rows.push(row) - 1
      for (const id of [row.id, ...row.tools]) {
        this.places.set(keyOf(id), place)
      }
      row.names?.forEach((name, i) => this.names.set(row.tools[i]!, name))
      row.failed?.forEach(id => this.failed.add(id))
    }
  }

  /** Notes a row on screen by the id it is drawn under, and the record id that places it. */
  sawRow(drawnId: string, id: string | undefined) {
    if (id !== undefined) {
      this.onScreen.set(drawnId, id)
    }
  }

  /** The drawn ids of the rows that show under one set of folds and not under another. */
  rowsShut(before: readonly string[], after: readonly string[]): string[] {
    return [...this.onScreen]
      .filter(([, id]) => !this.isHidden(id, before) && this.isHidden(id, after))
      .map(([drawnId]) => drawnId)
  }

  /** The drawn ids of the rows after one, in order. */
  rowsAfter(id: string): string[] {
    const from = this.places.get(keyOf(id)) ?? Infinity

    return [...this.onScreen]
      .map(([drawnId, one]) => ({ drawnId, place: this.places.get(keyOf(one)) ?? -1 }))
      .filter(({ place }) => place > from)
      .sort((a, b) => a.place - b.place)
      .map(({ drawnId }) => drawnId)
  }

  /** The record id that places a drawn row. */
  recordOf(drawnId: string) {
    return this.onScreen.get(drawnId) ?? drawnId
  }

  isAfter(drawnId: string, otherDrawnId: string) {
    const placeOf = (id: string) => this.places.get(keyOf(this.recordOf(id))) ?? -1

    return placeOf(drawnId) > placeOf(otherDrawnId)
  }

  saw(id: string) {
    this.drawn.set(keyOf(id), id)
  }

  /** The id a row is drawn under. */
  drawnId(id: string) {
    return this.drawn.get(keyOf(id)) ?? id
  }

  has(id: string) {
    return this.places.has(keyOf(id))
  }

  prompts(): string[] {
    return this.rows.filter(row => row.kind === 'prompt').map(row => row.id)
  }

  private isBullet(row: Row) {
    return row.kind === 'reply' || (row.kind === 'thought' && this.drawn.has(keyOf(row.id)))
  }

  /** The tool calls under a bullet: those before the next bullet, notice or prompt. */
  toolsUnder(bulletId: string): string[] {
    const tools: string[] = []

    for (let i = (this.places.get(keyOf(bulletId)) ?? this.rows.length) + 1; i < this.rows.length; i += 1) {
      const row = this.rows[i]!

      if (row.kind === 'prompt' || row.kind === 'notice' || this.isBullet(row)) {
        break
      }
      tools.push(...row.tools)
    }

    return tools
  }

  private ran(tools: readonly string[]): Ran[] {
    return tools.map(id => ({ tool: this.names.get(id) ?? '', isFailed: this.failed.has(id) }))
  }

  /** The steps under a bullet, as its fold sums them up. */
  stepsOf(bulletId: string): Ran[] {
    return this.ran(this.toolsUnder(bulletId))
  }

  /** The steps from a prompt to the next one. */
  turnUnder(promptId: string): Ran[] {
    const from = (this.places.get(keyOf(promptId)) ?? this.rows.length) + 1
    const next = this.rows.findIndex((row, i) => i >= from && row.kind === 'prompt')

    return this.ran(this.rows.slice(from, next === -1 ? undefined : next).flatMap(row => row.tools))
  }

  /** What a row hangs from: its prompt and, for a tool call, the bullet above it where there is one. */
  ownersOf(id: string): { prompt?: string; bullet?: string } {
    const place = this.places.get(keyOf(id))

    if (place === undefined) {
      return {}
    }

    let isUnderBullet = this.rows[place]!.tools.includes(id)
    let bullet: string | undefined

    for (let i = place - 1; i >= 0; i -= 1) {
      const row = this.rows[i]!

      if (row.kind === 'prompt') {
        return { prompt: row.id, bullet }
      }
      if (isUnderBullet && (row.kind === 'notice' || this.isBullet(row))) {
        bullet = row.kind === 'notice' ? undefined : row.id
        isUnderBullet = false
      }
    }

    return { bullet }
  }

  /** Whether a row lies under a folded prompt, or is a tool call under a folded bullet. */
  isHidden(id: string, foldedIds: Iterable<string>): boolean {
    const folded = new Set([...foldedIds].map(keyOf))
    const place = this.places.get(keyOf(id))

    if (place === undefined || folded.size === 0) {
      return false
    }

    const own = this.rows[place]!
    let isUnderBullet = own.tools.includes(id)

    if (own.kind === 'prompt') {
      return false
    }

    for (let i = place - 1; i >= 0; i -= 1) {
      const row = this.rows[i]!

      if (row.kind === 'prompt') {
        return folded.has(keyOf(row.id))
      }
      if (isUnderBullet && (row.kind === 'notice' || this.isBullet(row))) {
        if (folded.has(keyOf(row.id))) {
          return true
        }
        isUnderBullet = false
      }
    }

    return false
  }
}
