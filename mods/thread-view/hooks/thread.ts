import type { Parents, Step } from '../types'

const LABEL_FIELDS = ['description', 'command', 'file_path', 'pattern', 'query', 'url', 'skill']

/** The one input field that says what a tool call is about, on one line. */
export const labelOf = (call: object): string => {
  const input = call as Record<string, unknown>
  const field = LABEL_FIELDS.find(name => typeof input[name] === 'string')

  return field === undefined ? '' : String(input[field]).replace(/\s+/g, ' ').slice(0, 160)
}

/** Every step under an Agent call, a nested subagent's following the call that started it. */
export const flatten = (
  callId: string,
  steps: readonly Step[],
  parents: Parents,
  depth = 1,
): { step: Step; depth: number }[] =>
  steps
    .filter(step => parents[step.agentId] === callId)
    .flatMap(step => [{ step, depth }, ...flatten(step.id, steps, parents, depth + 1)])

export type Ran = { tool: string; isFailed: boolean }

const counted = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

// In the order a summary names them. A tool in none of these is only in the total.
const SORTS: { tools: string[]; one: string; many?: string }[] = [
  { tools: ['Agent', 'Task'], one: 'agent' },
  { tools: ['Edit', 'Write', 'NotebookEdit'], one: 'edit' },
  { tools: ['Bash'], one: 'command' },
  { tools: ['Read'], one: 'read' },
  { tools: ['Grep', 'Glob', 'WebSearch', 'ToolSearch'], one: 'search', many: 'searches' },
]

/** What a fold hides, in one line: `3 steps · 1 edit, 2 commands · 1 failed`. */
export const stepsSummary = (ran: readonly Ran[]): string => {
  const sorts = SORTS
    .map(({ tools, one, many }) => ({ count: ran.filter(({ tool }) => tools.includes(tool)).length, one, many }))
    .filter(({ count }) => count > 0)
    .map(({ count, one, many }) => counted(count, one, many))
  const failed = ran.filter(({ isFailed }) => isFailed).length

  return [counted(ran.length, 'step'), sorts.join(', '), failed > 0 ? `${failed} failed` : ''].filter(part => part !== '').join(' · ')
}

/** Replies are not counted: the record cannot tell which of Claude's thoughts were drawn as one. */
export const turnSummary = (ran: readonly Ran[]): string => {
  const failed = ran.filter(({ isFailed }) => isFailed).length

  return ['Replies hidden', ran.length > 0 ? counted(ran.length, 'step') : '', failed > 0 ? `${failed} failed` : ''].filter(part => part !== '').join(' · ')
}
