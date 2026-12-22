import { expect, test } from 'claude-code/testing'

import { Outline, parseOutline } from '../hooks/outline'
import type { Kind } from '../hooks/outline'
import { flatten, stepsSummary, turnSummary } from '../hooks/thread'

const widthOfIndent = async ($: any, component: string, props: object) => {
  const ui = await $.ui.mount({ plugin: 'thread-view', surface: 'terminal', component, requestId: 'row', props })
  const boxes = await ui.findAll({ type: 'Box' })
  await ui.unmount()

  // Each line beside the row is a clipped box; the fold marker is one too, but lies over the row.
  return boxes.filter((box: any) => box.props.overflow === 'hidden' && box.props.width > 1).reduce((sum: number, box: any) => sum + box.props.width, 0)
}

test('a reply sits one level in, a tool call two, a prompt at the edge', async ($, on) => {
  // No record to read yet: rows draw open.
  on('clock.now', () => ({ value: 5_000 }))
  on('clock.after', () => ({ value: undefined }) as never)
  on('session.info', () => ({ value: { transcriptPath: '' } }) as never)

  expect(await widthOfIndent($, 'AssistantMessage', { text: 'hi', isFirstOfReply: true })).toBe(3)
  expect(
    await widthOfIndent($, 'ToolUse', {
      tool_use_id: 'row', tool: 'Bash', input: { command: 'ls' }, isRunning: false, isErrored: false, isInterrupted: false,
    }),
  ).toBe(6)
  expect(await widthOfIndent($, 'UserMessage', { text: 'hi', origin: { kind: 'composer' }, isExpanded: false })).toBe(0)
  expect(await widthOfIndent($, 'UserMessage', { text: 'hi', origin: { kind: 'task-notification' }, isExpanded: false })).toBe(3)
})

test("a nested subagent's steps follow the call that started it, one level deeper", () => {
  const step = (id: string, agentId: string) => ({ id, agentId, tool: 'Bash', label: '', status: 'done' as const })
  const steps = [step('a', 'outer'), step('b', 'outer'), step('c', 'inner')]
  const rows = flatten('root', steps, { outer: 'root', inner: 'a' })

  expect(rows.map(({ step: { id }, depth }) => `${id}${depth}`).join(' ')).toBe('a1 c2 b1')
})

const row = (id: string, kind: Kind, ...tools: string[]) => ({ id, kind, tools })

const outlineOf = (...rows: ReturnType<typeof row>[]) => {
  const outline = new Outline()
  outline.add(rows)

  return outline
}

const talk = () =>
  outlineOf(
    row('p1', 'prompt'),
    row('image', 'other'), // a pasted image's hidden row: not the next prompt
    row('c0', 'other', 't0'),
    row('r1', 'reply'),
    row('c1', 'other', 't1'),
    row('c2', 'other', 't2'),
    row('r2', 'reply'),
    row('c3', 'other', 't3'),
    row('n1', 'notice'),
    row('r3', 'reply'),
    row('time', 'other'),
    row('p2', 'prompt'),
    row('r4', 'reply'),
  )

const hiddenIn = (outline: Outline, ...folded: string[]) =>
  ['p1', 't0', 'r1', 't1', 't2', 'r2', 't3', 'n1', 'r3', 'time', 'p2', 'r4']
    .filter(id => outline.isHidden(id, new Set(folded)))
    .join(' ')

test('folding a prompt hides everything up to the next prompt', () => {
  expect(hiddenIn(talk(), 'p1')).toBe('t0 r1 t1 t2 r2 t3 n1 r3 time')
  expect(hiddenIn(talk(), 'p2')).toBe('r4')
  expect(hiddenIn(talk())).toBe('')
})

test('folding a bullet hides its own tool calls and nothing else', () => {
  expect(hiddenIn(talk(), 'r1')).toBe('t1 t2')
  expect(hiddenIn(talk(), 'r2')).toBe('t3')
  expect(talk().toolsUnder('r1').join(' ')).toBe('t1 t2')
  expect(talk().toolsUnder('r3').length).toBe(0)
})

test('a line folds what its row hangs from', () => {
  const outline = talk()

  expect(outline.ownersOf('t0')).toEqual({ prompt: 'p1', bullet: undefined })
  expect(outline.ownersOf('t2')).toEqual({ prompt: 'p1', bullet: 'r1' })
  expect(outline.ownersOf('time')).toEqual({ prompt: 'p1', bullet: undefined })
  expect(outline.ownersOf('r4').prompt).toBe('p2')
  expect(outline.ownersOf('p1').prompt).toBe(undefined)
})

test('a thought is a bullet once its summary has been drawn', () => {
  const outline = outlineOf(row('p', 'prompt'), row('r', 'reply'), row('x', 'other', 't1'), row('th', 'thought'), row('y', 'other', 't2'))

  expect(outline.toolsUnder('r').join(' ')).toBe('t1 t2')
  outline.saw('th')
  expect(outline.toolsUnder('r').join(' ')).toBe('t1')
  expect(outline.toolsUnder('th').join(' ')).toBe('t2')
})

test('a reply is known by the id it is drawn under', () => {
  const outline = outlineOf(
    row('11111111-2222-3333-4444-555555555555', 'prompt'),
    row('a8eab1ba-a9b6-4141-8ff4-123456789abc', 'reply'),
    row('x', 'other', 't1'),
  )
  const drawnId = 'a8eab1ba-a9b6-4141-8ff4-000000000000'

  expect(outline.toolsUnder(drawnId).join(' ')).toBe('t1')
  expect(outline.isHidden('t1', [drawnId])).toBe(true)
  expect(outline.isHidden(drawnId, ['11111111-2222-3333-4444-555555555555'])).toBe(true)
})

test('a line still being written is left for the next read', () => {
  expect(parseOutline('0\n["a","prompt",[]]\n"partial"\n').lines).toBe(2)
  expect(parseOutline('0\n["a","prompt",[]]\n').rows.length).toBe(1)
})

test('a fold knows which drawn rows it takes away, and which stay below', () => {
  const outline = talk()
  for (const [drawnId, id] of [['p1', 'p1'], ['r1', 'r1'], ['group', 't2'], ['r2', 'r2'], ['p2', 'p2'], ['r4', 'r4']]) {
    outline.sawRow(drawnId!, id)
  }

  expect(outline.rowsShut([], ['r1']).join(' ')).toBe('group')
  expect(outline.rowsShut([], ['p1']).join(' ')).toBe('r1 group r2')
  expect(outline.rowsShut(['r1'], ['r1', 'p1']).join(' ')).toBe('r1 r2')
  expect(outline.rowsAfter('r2').join(' ')).toBe('p2 r4')
  expect(outline.isAfter('r2', 'group')).toBe(true)
  expect(outline.isAfter('group', 'r2')).toBe(false)
})

test('a fold sums up what it hides', () => {
  const { rows } = parseOutline([
    '["p","prompt",[],[],[]]', '["r","reply",[],[],[]]', '["x","other",["t1","t2"],["Edit","Bash"],[]]',
    '["y","other",[],[],["t2"]]', '["q","prompt",[],[],[]]', '["s","reply",[],[],[]]',
  ].join('\n'))
  const outline = new Outline()
  outline.add(rows)

  expect(stepsSummary(outline.stepsOf('r'))).toBe('2 steps · 1 edit, 1 command · 1 failed')
  expect(turnSummary(outline.turnUnder('p'))).toBe('Replies hidden · 2 steps · 1 failed')
  expect(turnSummary(outline.turnUnder('q'))).toBe('Replies hidden')
})
