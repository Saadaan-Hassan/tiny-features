import { balance } from "./balance.js"
import { draw, position } from "./map.js"
import { lines, fork, openLine, receive, storageMessage } from "./archive.js"
import { at, type Timeline } from "./riverTimeline.js"
import { encode, type Mode } from "./share.js"
import type { Action, World } from "./river.js"

const el = (id: string) => document.getElementById(id)!
const archive = el("archive") as HTMLDialogElement
const inspect = el("inspect") as HTMLSelectElement
const compare = el("compare") as HTMLSelectElement
const code = el("code") as HTMLInputElement
const paste = el("paste") as HTMLInputElement
const modes = [...document.querySelectorAll<HTMLButtonElement>("[data-mode]")]
const web = ["https:", "http:"].includes(location.protocol)
const coordinate = (tile: number) => String.fromCharCode(65 + (tile % 9)) + (1 + Math.floor(tile / 9))
export function describe(action: Action) {
  const verb =
    action.kind === "move"
      ? "Moved home from " + coordinate(action.from) + " to "
      : { signal: "Moved signal to ", farm: "Started farm at ", forest: "Planted forest at " }[action.kind]
  return verb + coordinate(action.tile)
}
function name(line: Timeline) {
  return (line.parent ? "Branch " : "World ") + line.id.slice(0, 6)
}

function landscape(world: World, tile: number) {
  return [
    world.signal === tile,
    world.river[tile % 9] === Math.floor(tile / 9),
    ...[
      world.homes,
      world.farms,
      world.forests,
      world.flooded,
      world.irrigated,
      world.displaced,
      world.protectedTiles,
    ].map((group) => group.includes(tile)),
  ].join()
}

function picture(state: World, changes: number[]) {
  const canvas = document.createElement("canvas")
  const scene = el("scene") as HTMLCanvasElement
  canvas.width = scene.width
  canvas.height = scene.height
  const ctx = canvas.getContext("2d")!
  draw(
    {
      world: state,
      previous: state,
      since: 0,
      action: null,
      preview: null,
      inspected: null,
      from: null,
      choices: [],
    },
    0,
    true,
    ctx,
  )
  ctx.lineWidth = 3
  ctx.strokeStyle = "#ffeb9c"
  for (const tile of changes) {
    const { x, y } = position(tile)
    ctx.beginPath()
    ctx.ellipse(x, y, 43, 22, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
  canvas.setAttribute("aria-label", "Village after season " + state.season)
  return canvas
}

function causes(line: Timeline, season: number) {
  const turn = line.turns[season - 1]
  if (!turn) return "Before the first intervention."
  const result = [describe(turn.action) + "."]
  for (const { effect } of turn.events) {
    if (effect.kind === "water") {
      const protectedSites = effect.protectedTiles.filter(
        (t) => turn.state.homes.includes(t) || turn.state.farms.includes(t),
      )
      if (protectedSites.length)
        result.push("Trees blocked flooding at " + protectedSites.map(coordinate).join(", ") + ".")
    }
    if (effect.kind === "crop" && effect.irrigated.length)
      result.push("Irrigated " + effect.irrigated.map(coordinate).join(", ") + ".")
    if (effect.kind === "households") {
      if (effect.displaced.length)
        result.push("Water displaced families at " + effect.displaced.map(coordinate).join(", ") + ".")
      if (effect.shortage) result.push("Food short by " + effect.shortage + ".")
    }
    if (effect.kind === "welfare" && effect.population < at(line, season - 1).population) {
      result.push("A villager left after " + (turn.state.shortage ? "a shortage." : "repeated displacement."))
    }
  }
  return result.join(" ")
}

function panel(line: Timeline, world: World, changes: number[]) {
  const card = document.createElement("section")
  const heading = document.createElement("b")
  heading.textContent = name(line) + " · " + (world.season ? "After season " + world.season : "Start")
  const stats = document.createElement("div")
  const safe = world.homes.length - world.displaced.length
  stats.textContent =
    world.population +
    " villagers · " +
    safe +
    "/" +
    world.homes.length +
    " safe homes · " +
    world.wellbeing +
    "% well-being · " +
    world.harvest +
    " harvested · " +
    world.food +
    " stored · " +
    world.forests.length +
    " groves"
  const events = document.createElement("p")
  events.textContent = causes(line, world.season)
  card.append(heading, picture(world, changes), stats, events)
  return card
}

export function installHistory(current: () => Timeline, play: (line: Timeline) => void) {
  let selected = current()
  let cut = 0
  let mode: Mode = "challenge"
  function share() {
    const tip = selected.turns.length
    for (const control of modes) {
      control.disabled =
        control.dataset.mode === "fork"
          ? cut >= tip
          : control.dataset.mode === "succession" && tip === balance.seasons
      if (control.disabled && mode === control.dataset.mode) mode = "challenge"
    }
    for (const control of modes) control.setAttribute("aria-pressed", String(control.dataset.mode === mode))
    const season = mode === "challenge" ? 0 : mode === "succession" ? tip : cut
    const fragment = encode(selected, mode, season)
    code.value = web ? location.origin + location.pathname + fragment : fragment
    el("explain").textContent =
      mode === "challenge"
        ? "Start from this seed with no decisions. Select an earlier season to share a fork."
        : mode === "succession"
          ? "Continue the latest committed world from season " + (tip + 1) + "."
          : "Play an independent branch from season " + (cut + 1) + ". Later choices stay private."
    el("scope").textContent = web
      ? "Requires access to this same game address. The fragment contains only game data."
      : "Local file · No hosted link. Send the code to someone with a compatible copy. They can paste it here."
    el("notice").textContent = ""
  }
  function render() {
    const other = lines.get(compare.value)
    const state = at(selected, cut)
    const second = other && at(other, Math.min(cut, other.turns.length))
    const changes = Array.from({ length: 81 }, (_, i) => i).filter(
      (tile) => second && landscape(state, tile) !== landscape(second, tile),
    )
    el("worlds").replaceChildren(panel(selected, state, changes))
    const notes: string[] = []
    if (selected.parent)
      notes.push("From " + selected.parent.id.slice(0, 6) + " after season " + selected.parent.season + ".")
    if (other && second) {
      el("worlds").append(panel(other, second, changes))
      const divergence = selected.turns
        .slice(0, second.season)
        .findIndex((turn, i) => describe(turn.action) !== describe(other.turns[i]!.action))
      if (divergence >= 0) {
        notes.push(
          "First change in season " +
            (divergence + 1) +
            " · " +
            describe(selected.turns[divergence]!.action) +
            " vs " +
            describe(other.turns[divergence]!.action) +
            ".",
        )
        const changed = selected.turns.slice(0, second.season).findIndex(({ state: a }, i) => {
          const b = other.turns[i]!.state
          return (
            a.displaced.length !== b.displaced.length || a.shortage !== b.shortage || a.harvest !== b.harvest
          )
        })
        if (changed >= 0) {
          const a = selected.turns[changed]!.state,
            b = other.turns[changed]!.state
          const impact =
            a.displaced.length !== b.displaced.length
              ? "families displaced by water"
              : a.shortage !== b.shortage
                ? "food shortfall"
                : "food harvested"
          const value = (w: World) =>
            a.displaced.length !== b.displaced.length
              ? w.displaced.length
              : a.shortage !== b.shortage
                ? w.shortage
                : w.harvest
          notes.push("Season " + (changed + 1) + " · " + impact + " · " + value(a) + " vs " + value(b) + ".")
        }
      }
      notes.push(
        changes.length ? "Gold rings mark " + changes.length + " changed tiles." : "Matching terrain.",
      )
    }
    el("difference").textContent = notes.join(" ")
    el("cuts").replaceChildren(
      ...Array.from({ length: selected.turns.length + 1 }, (_, i) => {
        const b = document.createElement("button")
        b.textContent = i ? String(i) : "Start"
        b.setAttribute("aria-label", i ? "After season " + i : "Start")
        b.setAttribute("aria-pressed", String(cut === i))
        b.onclick = () => {
          cut = i
          render()
        }
        return b
      }),
    )
    el("fork").hidden = cut >= balance.seasons
    el("fork").textContent = "Branch into season " + (cut + 1)
    el("openLine").hidden = selected === current()
    el("openLine").textContent = "Open latest · " + selected.turns.length + "/6"
    el("storage").textContent = storageMessage
    share()
  }
  function pick(line: Timeline) {
    selected = line
    cut = line.turns.length
    compare.replaceChildren(new Option("Just this world", ""))
    for (const item of lines.values())
      if (item !== line) compare.add(new Option(name(item) + " · " + item.turns.length + "/6", item.id))
    if (line.parent && lines.has(line.parent.id)) compare.value = line.parent.id
    mode = "challenge"
    render()
  }
  function show() {
    const line = current()
    lines.set(line.id, line)
    inspect.replaceChildren(
      ...Array.from(
        lines.values(),
        (item) => new Option(name(item) + " · " + item.turns.length + "/6", item.id),
      ),
    )
    inspect.value = line.id
    pick(line)
    archive.showModal()
    archive.scrollTop = 0
  }
  el("timelines").onclick = show
  el("review").onclick = () => {
    ;(el("ending") as HTMLDialogElement).close()
    show()
  }
  inspect.onchange = () => pick(lines.get(inspect.value)!)
  compare.onchange = render
  el("fork").onclick = () => {
    archive.close()
    play(fork(selected, cut))
  }
  el("openLine").onclick = () => {
    archive.close()
    play(openLine(selected))
  }
  for (const control of modes)
    control.onclick = () => {
      mode = control.dataset.mode as Mode
      share()
    }
  el("copy").onclick = async () => {
    code.select()
    try {
      await navigator.clipboard.writeText(code.value)
      el("notice").textContent = web ? "Link copied." : "World code copied."
    } catch {
      el("notice").textContent = "Copy the selected text manually."
    }
  }
  function importWorld(fragment: string) {
    let received
    try {
      received = receive(fragment)
    } catch {
      if (!archive.open) show()
      el("notice").textContent = "Invalid or incompatible world. Check the code and game version."
      el("notice").scrollIntoView({ block: "nearest" })
      return
    }
    archive.close()
    paste.value = ""
    play(received.line)
    el("hint").textContent = "Opened " + received.mode + " · Choose your next intervention."
  }
  el("import").onclick = () => {
    const value = paste.value.trim()
    importWorld(/^https?:\/\//.test(value) ? value.slice(value.indexOf("#")) : value)
  }
  function readLink() {
    if (!location.hash) return
    const fragment = location.hash
    try {
      window.history.replaceState(null, "", location.href.split("#")[0]!)
    } catch {
      /* Local file URLs may be read-only. */
    }
    importWorld(fragment)
  }
  window.addEventListener("hashchange", readLink)
  readLink()
}
