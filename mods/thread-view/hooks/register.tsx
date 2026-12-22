import { atom, read, update } from 'claude-code'
import type { ElementTable, EngineInterface, Register, RenderChildren, RenderElement } from 'claude-code'

import { keyOf, Outline, OUTLINE_FILTER, parseOutline } from './outline'
import { flatten, labelOf, stepsSummary, turnSummary } from './thread'

const steps = atom({ plugin: 'thread-view', key: 'steps' } as const, [])
const parents = atom({ plugin: 'thread-view', key: 'parents' } as const, {})
// One value, so a fold, its marker and the blank rows that stand in for it are drawn together.
const folding = atom({ plugin: 'thread-view', key: 'folding' } as const, { ids: [], turning: '', under: '', rows: 0 })
const outlineVersion = atom({ plugin: 'thread-view', key: 'outlineVersion' } as const, 0)

const INDENT = 3
const JUMP_PAUSE_MS = 120_000
const REFRESH_EVERY_MS = 1_000
const STEPS_KEPT = 400
const STEPS_SHOWN = 6
const PROMPT_COLOR = '#ff8c42'
const PROMPT_LIT = '#ffd0ad'
// One rail color per level, so a level is recognizable without counting columns.
const RAILS = ['#3d9bff', '#b57bff', '#1fd6b5', '#f2c14e']
// What each turns under the pointer.
const RAILS_LIT = ['#c2e0ff', '#e6d2ff', '#b8fff0', '#ffeab8']

// Taller than any row on screen; the box around it clips it to the row's height.
const tall = (line: string) => Array(400).fill(line).join('\n')
// The line is in the first column, right under the marker or bullet of the row it hangs from.
const RAIL = tall('┃  ')
const HUNG = tall('┃')
// The blank line above a row and the line its marker is on.
const ROWS_TO_MARKER = 2

// The fold marker: down while open, right while shut, a corner for the moment it turns between them.
const OPEN = '▼'
const SHUT = '▶'
const TURN = '◢'
const TURN_MS = 90

const at = (colors: readonly string[], level: number) => colors[Math.min(level, colors.length) - 1]

type Fold = (id: string) => Promise<unknown>

// A pressable that never turns into a solid block. The terminal inverts a button of text under the
// pointer, but gives one that holds a Box a marker column at its left: that column is clipped off here,
// and the content shows the hover with its own `hover` color. All that folds one thing shares its
// `scope`, so the whole line lights up at once.
const quiet = (
  { Box, Button }: ElementTable<'terminal'>,
  key: string,
  width: number,
  scope: string,
  onPress: () => Promise<unknown>,
  content: RenderChildren,
) => (
  <Box key={key} width={width} flexShrink={0} overflow="hidden" hover={{ scope }}>
    <Box position="absolute" top={0} left={-1} width={width + 1}>
      <Button key={`${key}-press`} label="Fold" plain onPress={onPress}>
        <Box>{content}</Box>
      </Button>
    </Box>
  </Box>
)

const scopeOf = (id: string) => `fold:${keyOf(id)}`

// One level's line. Clicking it folds its owner; with none known yet it is only drawn.
const rail = (
  elements: ElementTable<'terminal'>,
  level: number,
  owner: string | undefined,
  fold: Fold,
) => {
  const { Box, Text } = elements
  const color = at(RAILS, level)

  if (owner === undefined) {
    return (
      <Box width={INDENT} flexShrink={0} overflow="hidden">
        <Box position="absolute" top={0} left={0} width={INDENT}><Text color={color}>{RAIL}</Text></Box>
      </Box>
    )
  }

  const scope = scopeOf(owner)

  return quiet(elements, `rail-${level}`, INDENT, scope, () => fold(owner), (
    <Text color={color} hover={{ scope, color: at(RAILS_LIT, level) }}>{RAIL}</Text>
  ))
}

type Look = { color: string | undefined; lit: string | undefined; backgroundColor?: 'userMessageBackground' }

const PROMPT_LOOK: Look = { color: PROMPT_COLOR, lit: PROMPT_LIT, backgroundColor: 'userMessageBackground' }
const lookAt = (level: number): Look => ({ color: at(RAILS, level), lit: at(RAILS_LIT, level) })

// A row with its own line hanging from its marker, beside what it draws below its first line.
// The line lies over the row's first column, so it comes after the row, and reversed to sit at its left.
const hung = (elements: ElementTable<'terminal'>, id: string, fold: Fold, look: Look, row: RenderChildren) => {
  const { Box, Text } = elements
  const scope = scopeOf(id)

  return (
    <Box flexDirection="row-reverse">
      <Box flexDirection="column" flexGrow={1} flexShrink={1}>{row}</Box>
      <Box width={1} flexShrink={0} marginTop={ROWS_TO_MARKER} marginRight={-1} overflow="hidden">
        {quiet(elements, 'hung', 1, scope, () => fold(id), (
          <Text color={look.color} backgroundColor={look.backgroundColor} hover={{ scope, color: look.lit }}>{HUNG}</Text>
        ))}
      </Box>
    </Box>
  )
}

// A row with one line per owner at its left, outermost first.
const threaded = (
  elements: ElementTable<'terminal'>,
  owners: readonly (string | undefined)[],
  fold: Fold,
  ...rows: RenderChildren[]
) => {
  const { Box } = elements

  return (
    <Box flexDirection="row">
      {owners.map((owner, i) => rail(elements, i + 1, owner, fold))}
      <Box flexDirection="column" flexGrow={1} flexShrink={1}>{rows}</Box>
    </Box>
  )
}

const foldNote = (elements: ElementTable<'terminal'>, id: string, fold: Fold, text: string) => {
  const { Box, Text } = elements
  const scope = scopeOf(id)

  return (
    <Box height={1}>
      {quiet(elements, 'fold-note', text.length, scope, () => fold(id), (
        <Text dimColor hover={{ scope, dimColor: false }}>{text}</Text>
      ))}
    </Box>
  )
}

// Covers the glyph Claude Code draws at the start of a row (one line down, under the row's blank line).
const marker = (
  elements: ElementTable<'terminal'>,
  id: string,
  fold: Fold,
  look: Look & { glyph: string; left: number },
) => {
  const { Box, Text } = elements
  const scope = scopeOf(id)

  return (
    <Box position="absolute" top={1} left={look.left} width={1} height={1}>
      {quiet(elements, 'marker', 1, scope, () => fold(id), (
        <Text color={look.color} backgroundColor={look.backgroundColor} hover={{ scope, color: look.lit }}>{look.glyph}</Text>
      ))}
    </Box>
  )
}


const outline = new Outline()
let source = ''
let linesRead = 0
let refreshedAt = 0
let isRefreshing = false
let isWaiting = false

// Takes in what the session's record gained since the last read.
const refresh = async ($: EngineInterface) => {
  if (isRefreshing) {
    return
  }
  isRefreshing = true

  try {
    refreshedAt = await $.clock.now()
    const { transcriptPath } = await $.session.info()

    if (transcriptPath !== source) {
      source = transcriptPath
      linesRead = 0
      outline.clear()
    }
    if (source === '' || !(await $.fs.exists(source))) {
      return
    }

    const { stdout } = await $.process.run([
      '/bin/sh', '-c', 'tail -n "+$1" "$2" | jq -Rc "$3"', 'sh', String(linesRead + 1), source, OUTLINE_FILTER,
    ])
    const read = parseOutline(stdout)
    linesRead += read.lines

    if (read.rows.length > 0) {
      outline.add(read.rows)
      await update($, outlineVersion, version => version + 1)
    }
  } finally {
    isRefreshing = false
  }
}

// At most one read a second: what asks sooner is served by one read when the second is up.
const refreshSoon = async ($: EngineInterface) => {
  if (isWaiting) {
    return
  }
  isWaiting = true
  const wait = Math.max(0, refreshedAt + REFRESH_EVERY_MS - (await $.clock.now()))
  await $.clock.after(wait, async () => {
    isWaiting = false
    await refresh($)
  })
}

// Whether every id is folded away. A row not in the outline yet shows, and asks for a fresh read.
const isFolded = async ($: EngineInterface, ids: readonly (string | undefined)[]) => {
  await read($, outlineVersion)
  const folds = (await read($, folding)).ids

  if (ids.some(id => id !== undefined && !outline.has(id))) {
    void refreshSoon($)
  }

  return ids.length > 0 && ids.every(id => id !== undefined && outline.isHidden(id, folds))
}

const isShutIn = (folds: readonly string[], id: string) => folds.some(one => keyOf(one) === keyOf(id))

// What a call's lines fold: its prompt, and its bullet where there is one above it.
// A call the outline does not have yet is most often under one.
const callOwners = (id: string | undefined) => {
  const { prompt, bullet } = id === undefined ? {} : outline.ownersOf(id)

  return id !== undefined && outline.has(id) && bullet === undefined ? [prompt] : [prompt, bullet]
}

// Folding takes rows away, and a view near the bottom slides down to fill in, moving what was clicked.
// So blank rows stand in for them under the last row, and are taken back as they scroll out of sight.
// A row keeps its old size while off screen, so when the last row is, they first go under the clicked row.
const NOTE_ROWS = 1
const SETTLE_MS = 60
const FRAME_MS = 16
const SHOWS_WITHIN_MS = 1_000
let screenRows = 50
let isFolding = false
let trimmedBy = ''
const heights = new Map<string, number>()
const showing = new Set<string>()

const heightOf = (ids: readonly string[]) => ids.reduce((sum, id) => sum + (heights.get(id) ?? 0), 0)

const dropRoom = ($: EngineInterface) => update($, folding, now => (now.rows === 0 ? now : { ...now, under: '', rows: 0 }))

// A row as drawn, with the blank rows under it if it is the last one.
const withRoom = async (
  $: EngineInterface,
  { Box }: ElementTable<'terminal'>,
  id: string,
  onScreen: { last: number; of: number } | null | undefined,
  row: RenderElement,
) => {
  const { ids, under, rows } = await read($, folding)

  // A folded row draws nothing: what it measures then is not the height it opens to.
  if (!onScreen) {
    showing.delete(id)
  } else if (!outline.isHidden(outline.recordOf(id), ids)) {
    const isNew = !heights.has(id)

    // With blank rows under it, its own height was measured before they came.
    if (rows === 0 || under !== id || !heights.has(id)) {
      heights.set(id, onScreen.of - (under === id ? rows : 0))
    }
    showing.add(id)

    // A new row takes its place out of the blank ones.
    if (isNew && rows > 0 && under !== id && !isFolding && outline.isAfter(id, under)) {
      const height = heights.get(id)!
      void update($, folding, now => (now.under === under ? { ...now, under: id, rows: Math.max(0, now.rows - height) } : now))
    }
  }

  if (rows === 0 || under !== id) {
    return row
  }

  const measure = `${id} ${onScreen?.last} ${onScreen?.of}`
  const unseen = onScreen ? onScreen.of - 1 - onScreen.last : onScreen === null ? rows : 0

  // Each measure is used once: the same one comes again before the row is laid out with fewer.
  if (unseen > 0 && !isFolding && measure !== trimmedBy) {
    trimmedBy = measure
    void update($, folding, now => (now.under === under ? { ...now, rows: Math.max(0, rows - unseen) } : now))
  }

  return (
    <Box flexDirection="column">
      {row}
      <Box height={rows} flexShrink={0} />
    </Box>
  )
}

const toggle = async ($: EngineInterface, id: string) => {
  // The record is read only for a row it has not given yet: a read holds the click up by half a second.
  if (!outline.has(id)) {
    await refresh($)
  }

  const now = await read($, folding)
  const isOpening = isShutIn(now.ids, id)
  const clicked = outline.drawnId(id)

  // A line can be clicked far below what it folds: bring that into view, or the click lands nowhere.
  if (!isOpening && !showing.has(clicked)) {
    await $.ui.scroll({ to: { requestId: clicked }, block: 'nearest' })
    for (let waited = 0; !showing.has(clicked) && waited < SHOWS_WITHIN_MS; waited += FRAME_MS) {
      await $.clock.sleep(FRAME_MS)
    }
  }
  isFolding = true
  trimmedBy = ''
  const turning = keyOf(id)
  await $.clock.after(TURN_MS, () => update($, folding, now => (now.turning === turning ? { ...now, turning: '' } : now)))
  const ids = isOpening ? now.ids.filter(one => keyOf(one) !== keyOf(id)) : [...now.ids, id]
  const changed = isOpening ? outline.rowsShut(ids, now.ids) : outline.rowsShut(now.ids, ids)
  // Rows that never took any space are not the last of anything.
  const last = now.rows > 0 ? now.under : (outline.rowsAfter(id).filter(one => heights.has(one)).at(-1) ?? clicked)

  if (isOpening) {
    const isKnown = changed.every(one => heights.has(one))
    const rows = isKnown ? Math.max(0, now.rows - heightOf(changed) + NOTE_ROWS) : 0
    await update($, folding, () => ({ ids, turning, under: now.under, rows }))
  } else if (now.rows > 0 || showing.has(last)) {
    await update($, folding, () => ({ ids, turning, under: last, rows: now.rows + Math.max(0, heightOf(changed) - NOTE_ROWS) }))
  } else {
    const below = outline.rowsAfter(id).filter(one => !outline.isHidden(outline.recordOf(one), ids))
    await update($, folding, () => ({ ids, turning, under: clicked, rows: Math.max(0, screenRows - heightOf(below)) }))
    await $.clock.sleep(SETTLE_MS)
    await handDown($, clicked, below.filter(one => heights.has(one)).at(-1))
  }

  await $.clock.after(SETTLE_MS * 4, () => {
    isFolding = false
    $.ui.invalidate('ui.render')
  })
}

// Moves the blank rows from under the clicked row to the end, drawing the rows between up until the last shows.
const handDown = async ($: EngineInterface, clicked: string, last: string | undefined) => {
  if (last === undefined) {
    return
  }
  while (!showing.has(last)) {
    const { under, rows } = await read($, folding)

    if (under !== clicked || rows === 0) {
      return
    }
    await update($, folding, now => ({ ...now, rows: now.rows - 1 }))
    await $.clock.sleep(FRAME_MS)
  }
  await update($, folding, now => ({ ...now, under: last }))
}

const glyphOf = (turning: string, id: string, isShut: boolean) => (turning === keyOf(id) ? TURN : isShut ? SHUT : OPEN)

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    void refresh($)

    return started
  })

  on('turn.complete', async ($, e, next) => {
    const done = await next(e)
    void refresh($)

    return done
  })

  // Registered first, so it holds what the hooks below draw.
  on('ui.render', { component: ['UserMessage', 'AssistantMessage', 'CommandOutput', 'TurnDuration', 'ToolGroup', 'ToolResult', 'ToolUse'] }, async ($, e, next) => {
    const row = await next(e)

    if (e.surface !== 'terminal') {
      return row
    }

    screenRows = e.viewport?.rows ?? screenRows
    outline.sawRow(e.requestId, 'calls' in e.props ? e.props.calls.at(-1)?.tool_use_id : e.requestId)

    return withRoom($, $.ui.resolve(e), e.requestId, e.props.onScreen, row)
  })

  // How many prompts back the last jump landed, 0 at the live end.
  let back = 0
  let jumpedAt = 0

  on('prompt.submit', ($, e, next) => {
    back = 0
    void dropRoom($)

    return next(e)
  })

  // examples/ghostty-config makes cmux send alt+z and alt+x for ctrl+z and ctrl+x:
  // Claude Code suspends on a real ctrl+z and waits for a second key on a real ctrl+x.
  on('ui.key', { component: 'Prompt', key: ['z', 'x'], meta: true }, async ($, e, next) => {
    const now = await $.clock.now()
    const from = now - jumpedAt > JUMP_PAUSE_MS ? 0 : back
    const wanted = from + (e.key === 'z' ? 1 : -1)
    jumpedAt = now

    if (wanted < 1) {
      back = 0

      return next({ ...e, action: 'scroll:bottom' })
    }

    // A key is answered within 50 ms, too short for a read: the rows on screen have asked for theirs.
    const prompts = outline.prompts()
    const step = e.key === 'z' ? 1 : -1

    // A prompt that was rewound is in the record and not on screen: pass over it.
    for (let target = wanted; target >= 1 && target <= prompts.length; target += step) {
      const requestId = prompts.at(-target)
      const moved = requestId && (await $.ui.scroll({ to: { requestId }, block: 'start' }))

      if (moved && !moved.deny) {
        back = target

        return {}
      }
    }

    if (step === -1) {
      back = 0

      return next({ ...e, action: 'scroll:bottom' })
    }

    $.ui.toast('No earlier prompt')

    return {}
  })

  on('agent.spawn', async ($, e, next) => {
    const started = await next(e)

    if ('agentId' in started && started.agentId && e.tool_use_id) {
      const { agentId } = started
      await update($, parents, known => ({ ...known, [agentId]: e.tool_use_id }))
    }

    return started
  })

  on('tool.call', async ($, e, next) => {
    const { agentId, tool_use_id: id, tool } = e

    if (agentId === undefined) {
      void refreshSoon($)

      return next(e)
    }

    await update($, steps, list =>
      [...list, { id, agentId, tool, label: labelOf(e), status: 'running' as const }].slice(-STEPS_KEPT),
    )
    const settle = (status: 'done' | 'failed') =>
      update($, steps, list => list.map(one => (one.id === id ? { ...one, status } : one)))

    try {
      const ran = await next(e)
      await settle('deny' in ran || ('isError' in ran && ran.isError) ? 'failed' : 'done')

      return ran
    } catch (error) {
      await settle('failed')
      throw error
    }
  })

  on('ui.render', { component: 'UserMessage' }, async ($, e, next) => {
    if (e.surface !== 'terminal') {
      return next(e)
    }

    const isMine = ['composer', 'bridge', 'sdk'].includes(e.props.origin.kind) && !e.props.from

    const { Box } = $.ui.resolve(e)

    if (!isMine) {
      const isHidden = await isFolded($, [e.requestId])
    const row = await next(e)

    return isHidden ? <Box /> : threaded($.ui.resolve(e), [outline.ownersOf(e.requestId).prompt], id => toggle($, id), row)
    }

    const id = e.requestId
    const { ids, turning } = await read($, folding)
    const isShut = isShutIn(ids, id)
    const row = await next(e)

    if (isShut) {
      await read($, outlineVersion)
    }

    return (
      <Box flexDirection="column">
        {hung($.ui.resolve(e), id, one => toggle($, one), PROMPT_LOOK, row)}
        {isShut && foldNote($.ui.resolve(e), id, one => toggle($, one), `  ${turnSummary(outline.turnUnder(id))}`)}
        {marker($.ui.resolve(e), id, one => toggle($, one), { ...PROMPT_LOOK, glyph: glyphOf(turning, id, isShut), left: 0 })}
      </Box>
    )
  })

  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    if (e.surface !== 'terminal') {
      return next(e)
    }

    const { Box } = $.ui.resolve(e)
    const id = e.requestId
    outline.saw(id)

    if (await isFolded($, [id])) {
      // As slow as the rows that stay, so all that a fold changes lands in one frame.
      await next(e)

      return <Box />
    }

    const count = outline.toolsUnder(id).length

    if (count === 0) {
      return threaded($.ui.resolve(e), [outline.ownersOf(e.requestId).prompt], id => toggle($, id), await next(e))
    }

    const { ids, turning } = await read($, folding)
    const isShut = isShutIn(ids, id)
    const row = await next(e)

    return (
      <Box flexDirection="row">
        {rail($.ui.resolve(e), 1, outline.ownersOf(id).prompt, one => toggle($, one))}
        <Box flexDirection="column" flexGrow={1} flexShrink={1}>
          {isShut ? row : hung($.ui.resolve(e), id, one => toggle($, one), lookAt(2), row)}
          {isShut && foldNote($.ui.resolve(e), id, one => toggle($, one), `  ${stepsSummary(outline.stepsOf(id))}`)}
        </Box>
        {marker($.ui.resolve(e), id, one => toggle($, one), { ...lookAt(2), glyph: glyphOf(turning, id, isShut), left: INDENT })}
      </Box>
    )
  })

  on('ui.render', { component: 'CommandOutput' }, async ($, e, next) => {
    if (e.surface !== 'terminal') {
      return next(e)
    }

    const { Box } = $.ui.resolve(e)

    const isHidden = await isFolded($, [e.requestId])
    const row = await next(e)

    return isHidden ? <Box /> : threaded($.ui.resolve(e), [outline.ownersOf(e.requestId).prompt], id => toggle($, id), row)
  })

  on('ui.render', { component: 'TurnDuration' }, async ($, e, next) => {
    if (e.surface !== 'terminal') {
      return next(e)
    }

    const { Box } = $.ui.resolve(e)

    const isHidden = await isFolded($, [e.requestId])
    const row = await next(e)

    return isHidden ? <Box /> : threaded($.ui.resolve(e), [outline.ownersOf(e.requestId).prompt], id => toggle($, id), row)
  })

  on('ui.render', { component: 'ToolGroup' }, async ($, e, next) => {
    if (e.surface !== 'terminal') {
      return next(e)
    }

    const { Box } = $.ui.resolve(e)

    if (await isFolded($, e.props.calls.map(call => call.tool_use_id))) {
      // As slow as the rows that stay, so all that a fold changes lands in one frame.
      await next(e)

      return <Box />
    }

    return threaded($.ui.resolve(e), callOwners(e.props.calls[0]?.tool_use_id), id => toggle($, id), await next(e))
  })

  on('ui.render', { component: 'ToolResult' }, async ($, e, next) => {
    if (e.surface !== 'terminal') {
      return next(e)
    }

    const { Box } = $.ui.resolve(e)

    if (await isFolded($, [e.requestId])) {
      // As slow as the rows that stay, so all that a fold changes lands in one frame.
      await next(e)

      return <Box />
    }

    return threaded($.ui.resolve(e), callOwners(e.requestId), id => toggle($, id), await next(e))
  })

  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    if (e.surface !== 'terminal') {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)

    if (await isFolded($, [e.requestId])) {
      // As slow as the rows that stay, so all that a fold changes lands in one frame.
      await next(e)

      return <Box />
    }

    const id = e.props.tool_use_id
    const inner = e.props.tool === 'Agent' ? flatten(id, await read($, steps), await read($, parents)) : []
    const shown = e.props.isExpanded ? inner : inner.slice(-STEPS_SHOWN)
    const hidden = inner.length - shown.length
    const { ids, turning } = await read($, folding)
    const isShut = isShutIn(ids, id)
    const owners = callOwners(e.requestId)
    const row = await next(e)

    return threaded(
      $.ui.resolve(e),
      owners,
      one => toggle($, one),
      inner.length > 0 && !isShut ? hung($.ui.resolve(e), id, one => toggle($, one), lookAt(3), row) : row,
      inner.length > 0 && marker($.ui.resolve(e), id, one => toggle($, one), { ...lookAt(3), glyph: glyphOf(turning, id, isShut), left: 0 }),
      inner.length > 0 && isShut && foldNote($.ui.resolve(e), id, one => toggle($, one), `  ${stepsSummary(inner.map(({ step }) => ({ tool: step.tool, isFailed: step.status === 'failed' })))}`),
      inner.length > 0 && !isShut && (
        <Box flexDirection="row">
          {rail($.ui.resolve(e), 3, id, one => toggle($, one))}
          <Box flexDirection="column" flexGrow={1} flexShrink={1}>
            {hidden > 0 && <Text dimColor>{hidden} earlier steps (ctrl+o shows all)</Text>}
            {shown.map(({ step, depth }) => (
              <Text wrap="truncate-end">
                {Array.from({ length: depth - 1 }, (_, i) => (
                  <Text color={at(RAILS, 4 + i)}>┃  </Text>
                ))}
                <Text color={step.status === 'failed' ? 'error' : step.status === 'done' ? 'success' : 'warning'}>
                  {step.status === 'failed' ? '✗ ' : step.status === 'done' ? '✓ ' : '… '}
                </Text>
                <Text bold>{step.tool}</Text>
                <Text dimColor> {step.label}</Text>
              </Text>
            ))}
          </Box>
        </Box>
      ),
    )
  })
}
