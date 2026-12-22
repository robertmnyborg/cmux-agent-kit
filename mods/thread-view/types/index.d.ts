/** One tool call made inside a subagent. */
export type Step = {
  id: string
  agentId: string
  tool: string
  label: string
  status: 'running' | 'done' | 'failed'
}

/** The Agent call that started each subagent, by the subagent's id. */
export type Parents = Record<string, string>

declare module 'claude-code' {
  interface PluginState {
    'thread-view': {
      steps: Step[]
      parents: Parents
      folding: {
        /** The prompts and bullets folded shut, by row id. */
        ids: string[]
        /** The one whose marker is mid-turn, by the first 23 characters of its row id. */
        turning: string
        /** Blank rows, and the drawn id of the row they lie under, that keep the view still after a fold. */
        under: string
        rows: number
      }
      /** Goes up each time the outline takes in rows, so what reads it is drawn again. */
      outlineVersion: number
    }
  }
}
