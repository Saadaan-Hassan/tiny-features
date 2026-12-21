import { advance, branch, replay, start } from "./timeline.js"
import { basin, type Bank } from "./world.js"

const names = { B: "Bellbank", H: "the Hollow" }
const element = (id: string) => document.getElementById(id)!
const button = (id: string) => element(id) as HTMLButtonElement
let line = start("root")
let forks = 0

function render() {
  const { state, events } = replay(line)
  for (const bank of ["B", "H"] as const) {
    const bed = state.beds[bank]
    element(bank).textContent = bed.silted ? "Buried" : "∩".repeat(bed.strands) || "Empty"
  }
  const done = state.objective !== "running"
  const next = basin.schedule.slice(state.pulse, state.pulse + 3).join(" → ")
  element("status").textContent = done ? "Outcome · " + state.objective :
    "Pulse " + (state.pulse + 1) + " · " + next + " · Current toward " +
    names[state.direction] + " · Turns left " + state.reversals
  element("result").textContent = state.crossings.map(({ shelter }, index) =>
    "Sailback " + (index + 1) + " · " + (shelter ? names[shelter] : "drifted past")
  ).join(" / ")
  button("fork").disabled = line.cut < 3
  button("left").disabled = done || (!state.reversals && state.direction === "H")
  button("right").disabled = done || (!state.reversals && state.direction === "B")
  element("history").replaceChildren(...events.map(({ id, effect, causes }) => {
    const entry = document.createElement("li")
    entry.textContent = id + " · " + effect.kind + (causes.length ? " ← " + causes.join(", ") : "")
    return entry
  }))
}

function send(direction: Bank) {
  line = advance(line, direction)
  render()
}

button("left").onclick = () => send("B")
button("right").onclick = () => send("H")
button("reset").onclick = () => { line = start("root"); render() }
button("fork").onclick = () => { line = branch(line, 3, "fork-" + ++forks); render() }
render()
