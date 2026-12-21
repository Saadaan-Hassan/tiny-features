export type Choice = { id: string; label: string; hint: string }
export interface Experiment<S> {
  id: string
  title: string
  scenario: string
  rule: string
  goal: string
  help: string
  beats: number
  initial(): S
  echo?: {
    position(state: S): number
    apply(state: S, cells: number[]): S
  }
  choices(state: S, beat: number): Choice[]
  step(state: S, beat: number, id: string): { state: S; event: string }
  status(state: S, completed: number): string
  outcome(state: S): { won: boolean; text: string }
  draw(c: CanvasRenderingContext2D, state: S, previous: S, completed: number, t: number, time: number): void
}
export function define<S>(spec: Experiment<S>): Experiment<unknown> {
  return spec
}
