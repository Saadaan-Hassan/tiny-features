import { balance } from "./balance.js"
import { commit, restart, resume } from "./archive.js"
import { at, type Timeline } from "./riverTimeline.js"
import { describe, installHistory } from "./historyView.js"
import { valid, step, storm, type World, type Action } from "./river.js"
import { sky } from "./sky.js"
import { draw, position, type Display } from "./map.js"
import { sprite } from "./sprites.js"

const get = (id: string) => document.getElementById(id)!
const button = (id: string) => get(id) as HTMLButtonElement
const tools = [...document.querySelectorAll<HTMLButtonElement>("[data-tool]")]
const icons = ["tower", "field", "forest", "home"] as const
const motion = matchMedia("(prefers-reduced-motion: reduce)")
let line = resume()
const display: Display = {
  world: line.state,
  previous: line.state,
  since: -2000,
  choices: [],
  action: null,
  from: null,
  preview: null,
  inspected: null,
}

let tool: Action["kind"] | null = null
const demand = line.state.homes.length * balance.meals.perHome
const coordinate = (tile: number) => String.fromCharCode(65 + (tile % 9)) + (1 + Math.floor(tile / 9))
const plural = (count: number, noun: string) => count + " " + noun + (count === 1 ? "" : "s")

function summary(state: World, previous: World) {
  const lost = state.population < previous.population
  const parts = [
    state.harvest + " harvested (" + state.irrigated.length + " irrigated), " + state.consumed + " eaten.",
  ]
  if (state.shortage) parts.push("Short by " + state.shortage + " food.")
  if (state.displaced.length)
    parts.push(
      "Water displaced " +
        (state.displaced.length === 1 ? "one family." : state.displaced.length + " families."),
    )
  const delta = state.wellbeing - previous.wellbeing
  if (delta) parts.push("Well-being " + (delta > 0 ? "+" : "") + delta + ".")
  if (lost)
    parts.push("One villager left after " + (state.shortage ? "a shortage." : "repeated displacement."))
  const protectedCount = state.protectedTiles.filter(
    (t) => state.homes.includes(t) || state.farms.includes(t),
  ).length
  if (protectedCount) parts.push("Trees shielded " + plural(protectedCount, "site") + ".")
  return parts.join(" ")
}

function command(tile: number): Action | null {
  if (!tool) return null
  if (tool === "move") return display.from === null ? null : { kind: tool, from: display.from, tile }
  return { kind: tool, tile }
}

let audio: AudioContext | undefined
let sound = false
function chime(notes: number[]) {
  if (!sound || !audio) return
  const ctx = audio
  notes.forEach((frequency, i) => {
    const tone = ctx.createOscillator()
    const gain = ctx.createGain()
    const at = ctx.currentTime + i * 0.12
    tone.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(0.055, at + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.48)
    tone.connect(gain).connect(ctx.destination)
    tone.start(at)
    tone.stop(at + 0.5)
  })
}

button("sound").onclick = () => {
  audio ??= new AudioContext()
  void audio.resume()
  sound = !sound
  button("sound").setAttribute("aria-pressed", String(sound))
  get("wave").setAttribute("d", sound ? "M16 8q4 4 0 8m3-11q7 7 0 14" : "m16 10 5 5m0-5-5 5")
  chime([440, 660])
}

function choose(tile: number) {
  const { world, choices } = display
  if (world.season === balance.seasons) return
  if (world.homes.includes(tile)) {
    tool = "move"
    display.from = tile
    display.inspected = tile
    display.action = null
  } else if (tile === world.signal) {
    tool = "signal"
    display.from = null
    display.inspected = tile
    display.action = null
  } else if (choices.includes(tile)) {
    display.action = command(tile)
    display.inspected = null
  } else {
    tool = null
    display.action = null
    display.from = null
    display.inspected = tile
  }
  chime([520])
  refresh()
}

const cells = Array.from({ length: 81 }, (_, tile) => {
  const cell = document.createElement("button")
  const { x, y } = position(tile)
  cell.style.left = (x / 1040) * 100 + "%"
  cell.style.top = (y / 760) * 100 + "%"
  cell.onclick = () => choose(tile)
  get("grid").append(cell)
  return cell
})

// Raised roofs and the beacon light extend beyond the diamond at their feet.
function objectTargets(world: World) {
  get("grid")
    .querySelectorAll(".roof,.beacon")
    .forEach((node) => node.remove())
  if ((tool && !(tool === "move" && display.from === null)) || world.season === balance.seasons) return
  for (const tile of [...world.homes, world.signal]) {
    const hit = document.createElement("button")
    const beacon = tile === world.signal
    if (beacon && tool === "move") continue
    const { x, y } = position(tile)
    hit.className = beacon ? "beacon" : "roof"
    hit.style.left = ((x + (beacon ? 8 : 0)) / 1040) * 100 + "%"
    hit.style.top = ((y - (beacon ? 33 : 34)) / 760) * 100 + "%"
    hit.tabIndex = -1
    hit.setAttribute("aria-label", beacon ? "Move beacon" : "Inspect cottage " + coordinate(tile))
    hit.onclick = () => choose(tile)
    get("grid").append(hit)
  }
}

function guidance() {
  const { world, action, from, preview, inspected } = display
  if (action && preview) {
    const warning = []
    if (preview.displaced.length) warning.push(plural(preview.displaced.length, "home") + " at risk")
    if (preview.shortage) warning.push("food shortage")
    const losses = preview.farms.filter(
      (tile) => preview.flooded.includes(tile) || preview.river[tile % 9] === Math.floor(tile / 9),
    )
    if (losses.length) warning.push(plural(losses.length, "field") + " underwater")
    return "Preview · " + preview.harvest + " food from farms · " + (warning.join(", ") || "all homes safe")
  }
  if (tool === "signal") return "Choose a + along the island edge. The river follows the beacon."
  if (tool === "forest") return "Plant on a dot beside a home or farm to shield it from storm floods."
  if (tool === "farm")
    return (
      "Choose a dot. Riverbanks yield " + balance.crops.wet + " food, dry land " + balance.crops.dry + "."
    )
  if (tool === "move") {
    if (from === null) return "Select the household you want to move."
    const status = world.displaced.includes(from) ? "Displaced" : "At home"
    return status + " · Needs " + balance.meals.perHome + " food each season. Choose a dot to relocate."
  }
  if (inspected !== null && world.farms.includes(inspected)) {
    const wet = world.irrigated.includes(inspected)
    const submerged =
      world.flooded.includes(inspected) || world.river[inspected % 9] === Math.floor(inspected / 9)
    if (submerged) return "Flooded farm · No harvest until water recedes."
    return wet
      ? "Irrigated farm · Produces " +
          balance.crops.wet +
          " food. Plant trees beside it for storm protection."
      : "Dry farm · Produces " +
          balance.crops.dry +
          " food. Bring the river alongside for " +
          balance.crops.wet +
          "."
  }
  if (inspected !== null) return "Forest · Shields sites sharing an edge from storm floods."
  if (world.season) return summary(world, display.previous)
  return "Keep 12 villagers fed and safe. Tap a cottage, farm or beacon to explore."
}

function finish(state: World) {
  const history = line.turns
  const start = at(line,0)
  const safe = history.filter((turn) => !turn.state.displaced.length).length
  const fed = history.filter((turn) => !turn.state.shortage).length
  const shields = history.reduce(
    (sum, { state: s }) =>
      sum + s.protectedTiles.filter((t) => s.homes.includes(t) || s.farms.includes(t)).length,
    0,
  )
  const changes = history.filter((turn) => turn.action.kind === "signal").length
  get("outcome").textContent =
    state.wellbeing >= 90 && fed === balance.seasons && state.population === start.population
      ? "A thriving village"
      : state.wellbeing >= 60
        ? "A village recovering"
        : "A village under strain"
  get("report").textContent =
    state.population +
    " of " +
    start.population +
    " remain. Everyone ate in " +
    fed +
    " of " +
    balance.seasons +
    " seasons. All homes stayed safe in " +
    safe +
    ". The river shifted " +
    plural(changes, "time") +
    ". " +
    state.forests.length +
    " groves now stand. Forests prevented " +
    plural(shields, "flood") +
    " at homes and farms."
  get("record").replaceChildren(
    ...history.map(({ action, state: s }, i) => {
      const item = document.createElement("li")
      item.textContent = describe(action) + ". " + summary(s, history[i - 1]?.state ?? start)
      return item
    }),
  )
}

function refresh() {
  const { world, previous } = display
  const done = world.season === balance.seasons
  const next = done ? world.season : world.season + 1
  get("season").textContent = "Season " + next + " / " + balance.seasons
  get("weather").textContent = done
    ? "Complete"
    : storm(next)
      ? "Storm season"
      : storm(next + 1)
        ? "Clear · Storm next"
        : "Clear skies"
  document.body.classList.toggle("storm", storm(next) || storm(world.season))
  get("people").textContent = String(world.population)
  get("health").textContent = world.wellbeing + "%"
  get("food").textContent = String(world.food)
  get("play").hidden = done
  get("results").hidden = !done
  display.preview = display.action ? step(world, display.action) : null
  display.choices = []
  cells.forEach((cell, tile) => {
    const action = command(tile)
    const home = world.homes.includes(tile)
    const canSelect = (tool === "move" && home) || (action && valid(world, action))
    cell.disabled =
      done ||
      !(
        canSelect ||
        home ||
        world.farms.includes(tile) ||
        world.forests.includes(tile) ||
        world.signal === tile
      )
    if (!done && canSelect) display.choices.push(tile)
    const terrain = home
      ? "home"
      : world.forests.includes(tile)
        ? "forest"
        : world.farms.includes(tile)
          ? "farm"
          : world.signal === tile
            ? "signal"
            : world.river[tile % 9] === Math.floor(tile / 9)
              ? "river"
              : "grass"
    cell.setAttribute("aria-label", coordinate(tile) + " " + terrain)
    cell.title = coordinate(tile) + " · " + terrain
  })
  objectTargets(world)
  if (done) {
    finish(world)
    get("hint").textContent = summary(world, previous)
  } else {
    for (const control of tools) control.setAttribute("aria-pressed", String(control.dataset.tool === tool))
    get("hint").textContent = guidance()
    button("commit").hidden = !display.action
  }
  draw(display, performance.now(), motion.matches)
}

function select(kind: Action["kind"] | null) {
  display.inspected = null
  tool = kind
  display.action = null
  display.from = null
  refresh()
}

function paintIcon(canvas: HTMLCanvasElement, icon: (typeof icons)[number]) {
  canvas.width = 120
  canvas.height = 106
  const ctx = canvas.getContext("2d")!
  ctx.translate(60, icon === "field" ? 55 : 86)
  sprite(ctx, icon, 0, 1)
}

tools.forEach((control, i) => {
  paintIcon(control.querySelector("canvas")!, icons[i]!)
  control.onclick = () => {
    const kind = control.dataset.tool as Action["kind"]
    select(tool === kind ? null : kind)
    chime([392])
  }
})
button("commit").onclick = () => {
  const { action, world } = display
  if (!action) return
  display.previous = world
  line = commit(line,action)
  display.world = line.state
  display.since = performance.now()
  select(null)
  chime(display.world.shortage || display.world.displaced.length ? [392, 294] : [392, 494, 587])
  if (display.world.season === balance.seasons) {
    const final = display.world
    setTimeout(
      () => {
        if (display.world === final && !document.querySelector("dialog[open]")) ending.showModal()
      },
      motion.matches ? 0 : 1550,
    )
  }
}
const ending = get("ending") as HTMLDialogElement
button("results").onclick = () => ending.showModal()
function play(next:Timeline) {
  for(const dialog of document.querySelectorAll<HTMLDialogElement>("dialog[open]")) dialog.close()
  line=next
  display.world = line.state
  display.previous = at(line,Math.max(0,line.turns.length-1))
  display.since = -2000
  get("record").parentElement!.removeAttribute("open")
  select(null)
  window.scrollTo(0, 0)
}
button("reset").onclick = button("again").onclick = () => play(restart(line))
button("guide").onclick = () => (get("help") as HTMLDialogElement).showModal()
get("rules").textContent =
  "Move the signal up to " +
  balance.signalRange +
  " rows along the right edge. Farms sharing a river edge produce " +
  balance.crops.wet +
  " food, dry farms " +
  balance.crops.dry +
  " and submerged farms zero. The village eats " +
  demand +
  " and stores up to " +
  balance.meals.storage +
  ". Storms arrive in seasons " +
  balance.storms.join(" and ") +
  ". Shortages and displacement reduce well-being. A shortage or repeated displacement sends one villager away."
sky()
window.addEventListener("resize", sky)
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !document.querySelector("dialog[open]")) select(null)
})
play(line)
installHistory(()=>line,play)
let last = 0
function animate(now: number) {
  if (motion.matches) return
  if (now - last >= 40) {
    draw(display, now, false)
    last = now
  }
  requestAnimationFrame(animate)
}
motion.addEventListener("change", () => {
  draw(display, performance.now(), motion.matches)
  if (!motion.matches) requestAnimationFrame(animate)
})
requestAnimationFrame(animate)
