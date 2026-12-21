import { meadow } from "./meadow.js"
import { garden } from "./garden.js"
import { social } from "./social.js"
import { travel } from "./travel.js"
import {
  advance,
  encode,
  fork,
  fresh,
  options,
  receive,
  restore,
  share,
  type Journey,
  type Mode,
  type Scenario,
} from "./chronicle.js"
import { sky } from "./sky.js"
import { sprite, oval } from "./sprites.js"

const games = [meadow, ...garden, ...social, ...travel]
const get = (id: string) => document.getElementById(id)!
const button = (id: string) => get(id) as HTMLButtonElement
const dialog = (id: string) => get(id) as HTMLDialogElement
const input = (id: string) => get(id) as HTMLInputElement
const select = (id: string) => get(id) as HTMLSelectElement
const art = get("art") as HTMLCanvasElement
const reduced = matchMedia("(prefers-reduced-motion:reduce)")
const library = dialog("library")
const files = new Map<string, Journey>()
const latest = new Map<string, string>()
const prefix = "tiny-futures.lab."
const web = ["http:", "https:"].includes(location.protocol)
let run: Journey
let preview: Journey | undefined
let selected = ""
let animationStart = -2000
let sound: AudioContext | undefined
let audible = false

function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (v) => v.toString(16).padStart(2, "0")).join(
    "",
  )
}
function hydrate() {
  get("storage").textContent = "Timelines are saved in this browser."
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix + "run.")) continue
      try {
        const line = restore(games, localStorage.getItem(key)!)
        if (key !== prefix + "run." + line.id) throw new Error()
        files.set(line.id, line)
      } catch {
        get("storage").textContent = "Skipped an incompatible saved timeline."
      }
    }
    for (const game of games) {
      const id = localStorage.getItem(prefix + game.id)
      if (id && files.get(id)?.game === game) latest.set(game.id, id)
    }
  } catch {
    get("storage").textContent = "Storage unavailable. Keep this tab open."
  }
}
function remember(line: Journey) {
  const old = files.get(line.id)
  const key = prefix + "run." + line.id
  files.set(line.id, line)
  latest.set(line.game.id, line.id)
  try {
    const value = localStorage.getItem(key)
    if (value && value !== encode(line) && (!old || value !== encode(old))) throw new Error()
    localStorage.setItem(key, encode(line))
    localStorage.setItem(prefix + line.game.id, line.id)
  } catch {
    get("storage").textContent = "Changes are in this tab only. Browser storage unavailable or modified."
  }
}
function paint(canvas: HTMLCanvasElement, line: Journey, beat: number, t = 1, time = 0) {
  const c = canvas.getContext("2d")!
  c.save()
  c.clearRect(0, 0, canvas.width, canvas.height)
  c.scale(canvas.width / 760, canvas.height / 440)
  line.game.draw(c, line.frames[beat]!.state, line.frames[Math.max(0, beat - 1)]!.state, beat, t, time)
  c.restore()
}
function still(line: Journey, beat: number) {
  const canvas = document.createElement("canvas")
  canvas.width = 760
  canvas.height = 440
  paint(canvas, line, beat)
  canvas.setAttribute("aria-hidden", "true")
  return canvas
}

function gallery() {
  get("collection").replaceChildren()
  for (const game of games) {
    const card = document.createElement("a")
    card.href = "#" + game.id
    const name = document.createElement("b")
    name.textContent = game.title
    const description = document.createElement("span")
    description.textContent = game.rule
    const saved = files.get(latest.get(game.id) ?? "")
    const line = saved ?? fresh(game, "gallery")
    const canvas = still(line, line.frames.length - 1)
    if (saved && line.frames.length > 1) {
      const progress = document.createElement("small")
      progress.textContent =
        line.frames.length > game.beats ? "View outcome" : "Resume · Beat " + line.frames.length
      card.append(canvas, progress)
    } else card.append(canvas)
    card.append(name, description)
    get("collection").append(card)
  }
  const river = document.createElement("a")
  river.href = "index.html"
  const image = document.createElement("canvas")
  image.width = 760
  image.height = 440
  const c = image.getContext("2d")!
  c.translate(380, 234)
  c.scale(2.1, 2.1)
  oval(c, "#5d944f", 0, 5, 153, 54)
  oval(c, "#97ca69", 0, -4, 151, 51)
  c.beginPath()
  c.moveTo(-150, 0)
  c.bezierCurveTo(-60, 75, 60, -57, 150, 0)
  c.lineWidth = 16
  c.strokeStyle = "#47bbd3"
  c.stroke()
  for (const [i, kind] of (["forest", "home", "tower"] as const).entries()) {
    c.save()
    c.translate(i * 94 - 94, i === 2 ? 20 : -8)
    sprite(c, kind, 0, i)
    c.restore()
  }
  river.innerHTML =
    "<b>The River That Follows Us</b><span>Move the signal to bend a river around a living village.</span>"
  river.prepend(image)
  get("collection").append(river)
}

function chime(frequency: number) {
  if (!sound || !audible) return
  const tone = sound.createOscillator(),
    gain = sound.createGain()
  const t = sound.currentTime
  tone.frequency.value = frequency
  gain.gain.setValueAtTime(0.001, t)
  gain.gain.exponentialRampToValueAtTime(0.05, t + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36)
  tone.connect(gain).connect(sound.destination)
  tone.start(t)
  tone.stop(t + 0.4)
}
button("audio").onclick = () => {
  sound ??= new AudioContext()
  void sound.resume()
  audible = !audible
  button("audio").textContent = audible ? "Sound on" : "Sound off"
  button("audio").setAttribute("aria-pressed", String(audible))
  chime(530)
}

function choose(id: string) {
  const option = options(run).find((o) => o.id === id)
  if (!option) return
  if (preview) cancelPreview()
  selected = id
  for (const b of document.querySelectorAll<HTMLButtonElement>("[data-action]"))
    b.setAttribute("aria-pressed", String(b.dataset.action === id))
  get("hint").textContent = option.hint
}
function cancelPreview() {
  preview = undefined
  button("preview").setAttribute("aria-pressed", "false")
  button("preview").textContent = "Preview"
  get("event").textContent = run.frames.at(-1)!.message
  animationStart = -2000
  paint(art, run, run.frames.length - 1)
}
button("preview").onclick = () => {
  if (preview) return cancelPreview()
  preview = advance(run, selected)
  button("preview").setAttribute("aria-pressed", "true")
  button("preview").textContent = "Back"
  get("event").textContent = "Preview · " + preview.frames.at(-1)!.message
  animationStart = performance.now()
  paint(art, preview, preview.frames.length - 1, reduced.matches ? 1 : 0)
}
function controls() {
  const choices = options(run)
  const done = !choices.length
  get("commands").hidden = get("advance").hidden = done
  get("result").hidden = !done
  get("commands").replaceChildren()
  if (done) {
    const outcome = run.game.outcome(run.frames.at(-1)!.state)
    get("outcome").textContent = (outcome.won ? "Goal reached · " : "") + outcome.text
    return
  }
  if (choices.length > 6) {
    const menu = document.createElement("select")
    menu.id = "action"
    menu.setAttribute("aria-label", "Choose an intervention")
    for (const choice of choices) menu.add(new Option(choice.label, choice.id))
    menu.onchange = () => choose(menu.value)
    get("commands").append(menu)
  } else
    for (const choice of choices) {
      const option = document.createElement("button")
      option.textContent = choice.label
      option.dataset.action = choice.id
      option.title = choice.hint
      option.onclick = () => choose(choice.id)
      get("commands").append(option)
    }
  choose(choices[0]!.id)
}
function play(line: Journey, animate = false) {
  for (const modal of document.querySelectorAll<HTMLDialogElement>("dialog[open]")) modal.close()
  run = line
  if (preview) cancelPreview()
  remember(run)
  const { game, frames } = run
  const beat = frames.length - 1
  const tip = frames[beat]!
  document.title = game.title + " · Tiny Futures"
  window.history.replaceState(null, "", "#" + game.id)
  get("gallery").hidden = true
  get("study").hidden = get("guide").hidden = get("history").hidden = false
  get("title").textContent = game.title
  get("chapter").textContent = game.scenario
  get("goal").textContent = game.goal
  get("beat").textContent = beat === game.beats ? "Complete" : "Beat " + (beat + 1) + " / " + game.beats
  const status = game.status(tip.state, beat)
  get("status").textContent = status
  get("event").textContent = tip.message
  art.setAttribute("aria-label", status + ". " + tip.message)
  get("help").textContent = game.help
  get("ruleTitle").textContent = game.title
  get("rule").textContent = game.rule
  controls()
  animationStart = animate ? performance.now() : -2000
  paint(art, run, beat, animate && !reduced.matches ? 0 : 1)
  if (!animate) window.scrollTo(0, 0)
}

button("go").onclick = () => {
  if (!selected || run.frames.length > run.game.beats) return
  const next = advance(run, selected)
  play(next, true)
  chime(330 + next.frames.length * 36)
}
button("home").onclick = () => {
  location.hash = "worlds"
}
button("guide").onclick = () => dialog("rules").showModal()
button("restart").onclick = button("reset").onclick = () => play(fresh(run.game, newId()))
button("next").onclick = () => {
  location.hash = games[(games.indexOf(run.game) + 1) % games.length]!.id
}

let inspected: Journey
let cut = 0
let mode: Mode = "challenge"
function renderCode() {
  const tip = inspected.frames.length - 1
  if ((mode === "fork" && cut >= tip) || (mode === "succession" && tip >= inspected.game.beats))
    mode = "challenge"
  for (const control of document.querySelectorAll<HTMLButtonElement>("[data-mode]")) {
    control.disabled =
      (control.dataset.mode === "succession" && tip === inspected.game.beats) ||
      (control.dataset.mode === "fork" && cut === tip)
    control.setAttribute("aria-pressed", String(control.dataset.mode === mode))
  }
  get("description").textContent =
    mode === "challenge"
      ? "Start from the same initial world. Select a past beat to share a fork."
      : mode === "succession"
        ? "Continue from beat " + (tip + 1) + "."
        : "Branch after beat " + cut + "."
  const needsConsent =
    mode !== "challenge" &&
    inspected.game.id === "footpath" &&
    (inspected.echoes.length > 0 || tip === inspected.game.beats)
  get("permission").hidden = !needsConsent
  const blocked = needsConsent && !input("agree").checked
  button("copy").disabled = blocked
  button("copy").textContent = "Copy"
  input("code").value = blocked
    ? ""
    : (web ? location.origin + location.pathname : "") + share(inspected, mode, cut)
  get("availability").textContent = web
    ? "The recipient needs access to this game address."
    : "Local file · Send the code to a player with a compatible copy."
}
function panel(line: Journey, n: number) {
  const frame = line.frames[n]!
  const section = document.createElement("section")
  const title = document.createElement("b")
  title.textContent = "#" + line.id.slice(0, 5) + " · " + (n ? "After beat " + n : "Start")
  const detail = document.createElement("p")
  detail.textContent = (frame.command ? frame.command.label + " · " : "") + frame.message
  section.append(title, still(line, n), line.game.status(frame.state, n), detail)
  return section
}
function inspect() {
  const other = files.get(select("other").value)
  const tip = inspected.frames.length - 1
  get("cuts").replaceChildren(
    ...inspected.frames.map((_, i) => {
      const tab = document.createElement("button")
      tab.textContent = i ? String(i) : "Start"
      tab.setAttribute("aria-pressed", String(cut === i))
      tab.onclick = () => {
        cut = i
        inspect()
      }
      return tab
    }),
  )
  get("panels").replaceChildren(panel(inspected, cut))
  const notes = []
  if (inspected.parent)
    notes.push("Branched from #" + inspected.parent.slice(0, 5) + " after beat " + inspected.cut + ".")
  if (other) {
    const shared = Math.min(cut, other.frames.length - 1)
    get("panels").append(panel(other, shared))
    const first = inspected.frames
      .slice(0, shared + 1)
      .findIndex((f, i) => f.command?.id !== other.frames[i]!.command?.id)
    if (first > 0) notes.push("First different decision on beat " + first + ".")
  }
  if (inspected.game.id === "footpath" && tip === 6 && cut < 6)
    notes.push("Branching makes your six footprints the new echo terrain.")
  get("delta").textContent = notes.join(" ")
  button("branch").hidden = cut === inspected.game.beats
  button("branch").textContent = "Branch into beat " + (cut + 1)
  button("resume").hidden = inspected === run
  input("agree").checked = false
  renderCode()
}
function menu(line: Journey) {
  inspected = line
  cut = line.frames.length - 1
  mode = "challenge"
  const available = [...files.values()].filter((f) => f.game === run.game)
  const option = (f: Journey) =>
    new Option("#" + f.id.slice(0, 5) + " · " + (f.frames.length - 1) + "/" + f.game.beats, f.id)
  select("which").replaceChildren(...available.map(option))
  select("which").value = line.id
  select("other").replaceChildren(
    new Option("Just this world", ""),
    ...available.filter((f) => f !== line).map(option),
  )
  if (available.some((f) => f.id === line.parent)) select("other").value = line.parent
  inspect()
}
select("which").onchange = () => menu(files.get(select("which").value)!)
select("other").onchange = inspect
button("history").onclick = button("review").onclick = () => {
  menu(run)
  library.showModal()
  library.scrollTop = 0
}
button("branch").onclick = () => play(fork(inspected, cut, newId()))
button("resume").onclick = () => play(inspected)
for (const b of document.querySelectorAll<HTMLButtonElement>("[data-mode]"))
  b.onclick = () => {
    mode = b.dataset.mode as Mode
    input("agree").checked = false
    renderCode()
  }
input("agree").onchange = renderCode
button("copy").onclick = async () => {
  input("code").select()
  try {
    await navigator.clipboard.writeText(input("code").value)
    button("copy").textContent = "Copied"
  } catch {
    get("availability").textContent = "Copy the selected text manually."
  }
}
function importer(message: string) {
  get("error").textContent = message
  input("incoming").value = ""
  if (!dialog("importer").open) dialog("importer").showModal()
}
button("enter").onclick = button("exchange").onclick = () => importer("")
function load(code: string) {
  let received
  try {
    received = receive(games, code, newId())
  } catch {
    importer("Invalid or incompatible experiment code.")
    return
  }
  play(received)
}
button("load").onclick = () => {
  const text = input("incoming").value.trim()
  load(/^https?:\/\//.test(text) ? text.slice(text.indexOf("#")) : text)
}
function route() {
  const key = location.hash.slice(1)
  const game = games.find((g) => g.id === key)
  if (game) {
    play(files.get(latest.get(game.id) ?? "") ?? fresh(game, newId()))
    return
  }
  get("study").hidden = get("history").hidden = get("guide").hidden = true
  get("gallery").hidden = false
  document.title = "Worlds · Tiny Futures"
  gallery()
  window.scrollTo(0, 0)
  if (key.startsWith("lab.")) load(location.hash)
}
hydrate()
sky()
window.addEventListener("resize", sky)
window.addEventListener("hashchange", route)
route()
let lastFrame = 0
function tick(now: number) {
  if (
    !reduced.matches &&
    !get("study").hidden &&
    !document.querySelector("dialog[open]") &&
    now - lastFrame >= 33
  ) {
    const t = Math.min(1, Math.max(0, (now - animationStart) / 1150))
    const showing = preview ?? run
    paint(art, showing, showing.frames.length - 1, t * t * (3 - 2 * t), now / 1000)
    lastFrame = now
  }
  requestAnimationFrame(tick)
}
reduced.addEventListener("change", () => {
  const showing = preview ?? run
  if (showing) paint(art, showing, showing.frames.length - 1)
})
requestAnimationFrame(tick)
