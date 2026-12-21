import { define, type Choice } from "./experiment.js"
import { glow, oval, polygon, sprite, type Context } from "./sprites.js"

type Point = { x: number; y: number }
const cream = "#fff6dd"
const gold = "#ffd275"
const aqua = "#89f5e1"
const wait: Choice = { id: "-", label: "Wait", hint: "Let one beat pass without intervening." }
function between(a: Point, b: Point, t: number) {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}
function label(c: Context, text: string, x: number, y: number, color = cream, size = 23) {
  c.font = "bold " + size + "px system-ui"
  c.textAlign = "center"
  c.textBaseline = "middle"
  c.lineWidth = 5
  c.strokeStyle = "#14283e"
  c.strokeText(text, x, y)
  c.fillStyle = color
  c.fillText(text, x, y)
}
function line(c: Context, a: Point, b: Point, color: string, width: number) {
  c.beginPath()
  c.moveTo(a.x, a.y)
  c.lineTo(b.x, b.y)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
function rock(c: Context, x: number, y: number, w: number, h: number, green: string) {
  c.save()
  c.translate(x, y)
  c.scale(w / 100, h / 56)
  for (let j = 0; j < 15; j++) {
    const u = j * 13 - 97,
      bottom = 44 + 17 * Math.cos(u / 63) + Math.sin(j * 7) * 10
    polygon(
      c,
      j % 2 ? "#443e5b" : "#514966",
      u,
      -1,
      u + 14,
      -2,
      u + 14,
      bottom,
      u + 8,
      bottom + 10,
      u,
      bottom,
    )
    polygon(c, "#253249", u + 2, 25, u + 13, bottom - 6, u + 9, bottom + 10)
  }
  oval(c, "#385760", 0, 13, 100, 56)
  oval(c, "#976649", 0, 7, 100, 56)
  oval(c, "#5c894e", 0, 2, 100, 56)
  oval(c, green, 0, -4, 100, 56)
  for (let j = 0; j < 65; j++) {
    const r = Math.sqrt(j / 65),
      a = j * 2.4
    oval(c, j % 5 ? "#426b4240" : "#f8f489a0", 95 * r * Math.cos(a), 50 * r * Math.sin(a) - 4, 2.2, 1.7)
  }
  c.restore()
}

type Post = { hinge: number; on: boolean; edits: number; sites: number[]; delivered: number[] }
const ports = ["A0", "A1", "A2", "A3", "B0", "B1", "B2", "B3"]
const destinations = [7, 6, 1]
function routes(s: Post, site: number) {
  const cross = s.on && site % 4 === s.hinge
  const ring = site >= 4 ? 1 : 0
  return (cross ? 1 - ring : ring) * 4 + ((site + 1) % 4)
}
function dock(site: number): Point {
  const edge = site % 4 === 1 || site % 4 === 2
  const offset = edge ? 90 : 301
  return { x: 380 + (site < 4 ? -offset : offset), y: site % 4 < 2 ? 125 : 288 }
}
function lane(s: Post, site: number, t: number) {
  const a = dock(site),
    b = dock(routes(s, site))
  const p = between(a, b, t)
  if (Math.abs(a.x - b.x) > 300) p.y += Math.sin(t * Math.PI) * (site < 4 ? -85 : 85)
  return p
}
const hinge = define<Post>({
  id: "hinge",
  title: "The Hinge Between Worlds",
  scenario: "Two post offices",
  beats: 6,
  rule: "A live hinge sends both outgoing roads to the opposite island.",
  goal: "Deliver all three letters in six beats.",
  help: "Each courier advances one numbered stop per beat, wrapping from 3 to 0. A glowing hinge changes the island on departure. Letters show their destinations. Park a courier to stagger its arrival. You have three edits.",
  initial: () => ({ hinge: 1, on: true, edits: 3, sites: [0, 4, 6], delivered: [0, 0, 0] }),
  choices(s) {
    if (!s.edits || s.delivered.every(Boolean)) return [wait]
    const menu = [
      wait,
      {
        id: "back",
        label: "Hinge −1",
        hint: "Shift the hinge to stop " + ((s.hinge + 3) % 4) + " on both islands.",
      },
      {
        id: "next",
        label: "Hinge +1",
        hint: "Shift the hinge to stop " + ((s.hinge + 1) % 4) + " on both islands.",
      },
      {
        id: "toggle",
        label: s.on ? "Unlink" : "Link",
        hint: s.on ? "Keep every road on its own island." : "Cross the islands at pair " + s.hinge + ".",
      },
    ]
    s.delivered.forEach((beat, i) => {
      if (!beat)
        menu.push({
          id: "park" + i,
          label: "Park " + ports[destinations[i]!],
          hint: "Hold this letter at " + ports[s.sites[i]!] + " for one beat.",
        })
    })
    return menu
  },
  step(s, beat, id) {
    const shift = id === "back" ? -1 : id === "next" ? 1 : 0
    const next = {
      hinge: (s.hinge + shift + 4) % 4,
      on: id === "toggle" ? !s.on : s.on,
      edits: s.edits - Number(id !== "-"),
      sites: [...s.sites],
      delivered: [...s.delivered],
    }
    const events: string[] = []
    s.sites.forEach((site, i) => {
      if (s.delivered[i]) return
      const end = id === "park" + i ? site : routes(next, site)
      next.sites[i] = end
      if (end === destinations[i]) {
        next.delivered[i] = beat
        events.push(ports[end] + " delivered")
      } else if (end >= 4 !== site >= 4) {
        events.push(ports[destinations[i]!] + " crossed to " + ports[end])
      }
    })
    return {
      state: next,
      event:
        events.join(" · ") ||
        (next.delivered.every(Boolean)
          ? "All letters have arrived."
          : "Local roads carried the unparked letters."),
    }
  },
  status: (s) =>
    s.delivered.filter(Boolean).length +
    "/3 delivered · Hinge " +
    s.hinge +
    (s.on ? " linked" : " open") +
    " · " +
    s.edits +
    " edits",
  outcome: (s) => ({
    won: s.delivered.every(Boolean),
    text: s.delivered
      .map((b, i) => ports[destinations[i]!] + (b ? " on beat " + b : " still travelling"))
      .join(" · "),
  }),
  draw(c, s, prev, completed, t, time) {
    c.save()
    c.lineCap = "round"
    for (const ring of [0, 1]) {
      const x = ring ? 576 : 184
      glow(c, x, 208, 195, ring ? "#91bce357" : "#ffe2974d")
      rock(c, x, 217, 169, 146, ring ? "#5eb39a" : "#a8c96a")
      c.save()
      c.translate(x, 225)
      sprite(c, "home", time, ring)
      c.restore()
      for (const off of [-1, 1]) {
        c.save()
        c.translate(x + off * 64, 227)
        c.scale(0.52, 0.52)
        sprite(c, "forest", time, ring)
        c.restore()
      }
    }
    for (let site = 0; site < 8; site++) {
      const path = new Path2D()
      for (let i = 0; i <= 30; i++) {
        const p = lane(s, site, i / 30)
        path.lineTo(p.x, p.y)
      }
      const live = site % 4 === s.hinge && s.on
      c.lineWidth = 17
      c.strokeStyle = "#253747"
      c.stroke(path)
      c.lineWidth = 8
      c.strokeStyle = live ? gold : "#fff0b9"
      c.stroke(path)
      const tip = lane(s, site, 0.67),
        tail = lane(s, site, 0.62)
      c.save()
      c.translate(tip.x, tip.y)
      c.rotate(Math.atan2(tip.y - tail.y, tip.x - tail.x))
      polygon(c, "#183148", 15, 0, -10, -13, -10, 13)
      polygon(c, live ? gold : cream, 9, 0, -7, -8, -7, 8)
      c.restore()
    }
    ports.forEach((port, i) => {
      const p = dock(i)
      const hinged = i % 4 === s.hinge
      if (hinged) glow(c, p.x, p.y, 54, s.on ? "#ffdf80" : "#addeff")
      oval(c, hinged ? gold : "#b4e0db", p.x, p.y, 33, 25)
      oval(c, "#193449", p.x, p.y, 29, 21)
      label(c, port, p.x, p.y, hinged ? gold : cream)
    })
    s.sites.forEach((site, i) => {
      if (prev.delivered[i] || (s.delivered[i] && t >= 1)) return
      const from = prev.sites[i]!
      const p = from === site ? dock(site) : lane(s, from, t)
      const slot = (u: number) => (u % 4 < 2 ? -52 : 52)
      const atDock = s.sites.filter((place, j) => place === site && !s.delivered[j]).length
      const index = s.sites.slice(0, i).filter((place, j) => place === site && !s.delivered[j]).length
      const shift = Math.max(-p.x + 43, Math.min(717 - p.x, (index - (atDock - 1) / 2) * 84))
      const y = p.y + slot(from) * (1 - t) + slot(site) * t
      const x = p.x + shift * t
      line(c, p, { x, y }, "#f9efc3", 2)
      oval(c, "#162f4a", x, y, 40, 23)
      label(c, "→" + ports[destinations[i]!], x, y, [gold, aqua, "#ffb9ae"][i])
    })
    s.delivered.forEach((beat, i) => {
      if (beat && (prev.delivered[i] || t === 1)) {
        const place = destinations[i]!,
          p = dock(place)
        label(c, "✓", p.x + (place === 7 ? -43 : 43), p.y, aqua, 26)
      }
    })
    c.restore()
  },
})

type Trail = {
  cell: number
  lastDry: number
  tape: number[]
  rescues: number
  offset: number
  held: boolean
  skipped: boolean
  shrine: boolean
  gate: boolean
  attempted: number
  echo: number
}
const land = [5, 6, 8, 9, 2, 3]
const directions = [
  { id: "N", label: "↑ North", delta: -5 },
  { id: "S", label: "↓ South", delta: 5 },
  { id: "W", label: "← West", delta: -1 },
  { id: "E", label: "→ East", delta: 1 },
]
function tile(i: number) {
  return { x: 98 + (i % 5) * 141, y: 94 + Math.floor(i / 5) * 115 }
}
function echoAt(s: Trail, beat: number) {
  return s.tape[beat + s.offset - 1] ?? -1
}
function place(i: number) {
  return String.fromCharCode(65 + (i % 5)) + (Math.floor(i / 5) + 1)
}
function walker(c: Context, p: Point, time: number, ghost = false) {
  c.save()
  c.translate(p.x, p.y)
  if (ghost) c.globalAlpha = 0.52
  oval(c, "#152f4055", 0, 3, 23, 7)
  for (const sign of [-1, 1]) oval(c, "#493345", sign * (6 + Math.sin(time * 6) * 3), -2, 6, 5)
  polygon(c, ghost ? aqua : "#c94140", 0, -40, -24, -4, 0, -8, 18, -5)
  polygon(c, ghost ? cream : "#fa883e", 0, -41, -8, -12, 16, -7)
  oval(c, ghost ? aqua : "#f67034", 0, -39, 18, 18)
  oval(c, "#1f3145", 3, -38, 13, 11)
  for (const sign of [-1, 1]) oval(c, cream, 4 + sign * 5, -39, 2, 3)
  glow(c, 25, -19, 27, "#ffdc73ca")
  oval(c, cream, 25, -19, 5, 7)
  c.restore()
}
const footpath = define<Trail>({
  id: "footpath",
  title: "The Unchosen Footpath",
  scenario: "The road you left",
  beats: 6,
  rule: "An earlier traveller’s footprints become solid for one beat.",
  goal: "Visit the moon shrine, then the eastern gate in six beats.",
  help: "The bright echo shows your next landing. A faint echo shows the following beat. You can step off fading water, but water without an echo returns you to your last dry tile. Hold or skip one footprint once each while standing still. A completed branch leaves a new trail.",
  echo: {
    position: (s) => s.cell,
    apply(s, cells) {
      // Only C2 can support a water landing in the founding journey.
      // Descendants may lose this bridge but cannot invent another.
      let previous = 5
      for (const cell of cells) {
        const distance =
          Math.abs((previous % 5) - (cell % 5)) + Math.abs(Math.floor(previous / 5) - Math.floor(cell / 5))
        if (distance > 1 || (!land.includes(cell) && cell !== 7)) throw new Error("Impossible footprint")
        previous = cell
      }
      return { ...s, tape: [...cells] }
    },
  },
  initial: () => ({
    cell: 5,
    lastDry: 5,
    tape: [6, 7, 8, 9, 9, 9],
    rescues: 0,
    offset: 0,
    held: false,
    skipped: false,
    shrine: false,
    gate: false,
    attempted: 5,
    echo: -1,
  }),
  choices(s, beat) {
    const menu = [wait]
    for (const d of directions) {
      const next = s.cell + d.delta
      if (next < 0 || next >= 15 || Math.abs((next % 5) - (s.cell % 5)) > 1) continue
      const terrain = land.includes(next)
        ? "dry ground"
        : next === echoAt(s, beat)
          ? "a solid echo"
          : "open water"
      menu.push({ id: d.id, label: d.label, hint: "Step to " + place(next) + " · " + terrain + "." })
    }
    if (!s.held)
      menu.push({ id: "hold", label: "Hold echo", hint: "Remain here and delay the tape by one beat." })
    if (!s.skipped)
      menu.push({
        id: "skip",
        label: "Skip echo",
        hint: "Remain here and advance the tape by one extra beat.",
      })
    return menu
  },
  step(s, beat, id) {
    const offset = s.offset + Number(id === "skip") - Number(id === "hold")
    const echo = s.tape[beat + offset - 1] ?? -1
    const attempted = s.cell + (directions.find((d) => d.id === id)?.delta ?? 0)
    const dry = land.includes(attempted)
    const rescued = !dry && attempted !== echo
    const cell = rescued ? s.lastDry : attempted
    const shrine = s.shrine || cell === 2
    const gate = s.gate || (shrine && cell === 9)
    const event = rescued
      ? "No echo at " + place(attempted) + ". Returned to " + place(cell) + "."
      : !dry
        ? "A footprint held you above the water."
        : cell === 2
          ? "Shrine lit. Reach the gate at E2."
          : cell === 9
            ? shrine
              ? "Gate opened."
              : "The gate needs moonlight."
            : "Safe on " + place(cell) + "."
    return {
      state: {
        ...s,
        offset,
        echo,
        attempted,
        cell,
        shrine,
        gate,
        lastDry: dry ? cell : s.lastDry,
        rescues: s.rescues + Number(rescued),
        held: s.held || id === "hold",
        skipped: s.skipped || id === "skip",
      },
      event,
    }
  },
  status: (s, n) =>
    "At " +
    place(s.cell) +
    " · " +
    (s.shrine ? "Shrine lit" : "Shrine C1") +
    " · " +
    (n === 6 ? "Gate E2" : echoAt(s, n + 1) < 0 ? "No next echo" : "Next echo " + place(echoAt(s, n + 1))),
  outcome: (s) => ({
    won: s.gate,
    text:
      (s.gate ? "Gate reached with moonlight" : s.shrine ? "Shrine lit, gate unreached" : "Shrine unlit") +
      " · Rescues " +
      s.rescues,
  }),
  draw(c, s, prev, n, t, time) {
    c.save()
    const water = c.createLinearGradient(0, 44, 0, 410)
    water.addColorStop(0, "#317985")
    water.addColorStop(1, "#123151")
    c.beginPath()
    c.roundRect(19, 44, 722, 356, 65)
    c.fillStyle = water
    c.fill()
    c.save()
    c.clip()
    for (let j = 0; j < 165; j++) {
      const x = (j * 103 + time * 13) % 760,
        y = 40 + ((j * 41) % 362)
      oval(c, j % 3 ? "#84e8eb55" : "#b5efe533", x, y, 3 + (j % 13), 1.6)
    }
    c.restore()
    const next = n < 6 ? echoAt(s, n + 1) : -1
    const later = n < 5 ? echoAt(s, n + 2) : -1
    for (let i = 0; i < 15; i++) {
      const p = tile(i)
      if (land.includes(i)) rock(c, p.x, p.y, 62, 40, i === 2 ? "#e9cb74" : "#8fbd6e")
      else {
        oval(c, "#6299ab", p.x, p.y, 43, 19)
        oval(c, "#235977", p.x, p.y, 41, 17)
      }
      if (i === s.echo || i === next || i === later) {
        c.save()
        c.globalAlpha = i === next ? 1 : i === s.echo ? 0.7 : 0.35
        c.strokeStyle = aqua
        c.lineWidth = i === next ? 5 : 3
        c.beginPath()
        c.ellipse(p.x, p.y, 56, 32, 0, 0, Math.PI * 2)
        c.stroke()
        if (!land.includes(i))
          polygon(c, "#79e7dacc", p.x - 49, p.y, p.x, p.y - 27, p.x + 49, p.y, p.x, p.y + 27)
        c.restore()
      }
      if (i === 2) {
        glow(c, p.x, p.y - 30, 60, "#ffe07c91")
        oval(c, gold, p.x, p.y - 32, 23, 23)
        oval(c, "#347982", p.x + 9, p.y - 38, 20, 20)
        label(c, s.shrine ? "✓ Shrine" : "Shrine", p.x, p.y + 23)
      } else if (i === 9) {
        c.fillStyle = "#883e30"
        for (const d of [-1, 1]) c.fillRect(p.x + 26 * d - 5, p.y - 52, 10, 54)
        polygon(
          c,
          s.shrine ? gold : "#fd8061",
          p.x - 49,
          p.y - 64,
          p.x,
          p.y - 56,
          p.x + 49,
          p.y - 64,
          p.x + 40,
          p.y - 42,
          p.x - 40,
          p.y - 42,
        )
        label(c, "Gate", p.x, p.y + 22)
      } else label(c, place(i), p.x, p.y + 22, i === next ? aqua : cream, 21)
    }
    for (const i of new Set([later, next]))
      if (i >= 0 && i !== s.cell && i !== 2 && i !== 9) {
        const p = tile(i)
        c.save()
        c.globalAlpha = i === next ? 1 : 0.5
        c.translate(p.x, p.y)
        c.scale(i === next ? 0.72 : 0.45, i === next ? 0.72 : 0.45)
        walker(c, { x: 0, y: 0 }, time, true)
        c.restore()
      }
    const target = tile(s.attempted),
      a = tile(prev.cell),
      b = tile(s.cell)
    const p =
      s.attempted === s.cell
        ? between(a, b, t)
        : t < 0.55
          ? between(a, target, t / 0.55)
          : between(target, b, (t - 0.55) / 0.45)
    if (s.attempted !== s.cell) line(c, target, b, "#ffba8b99", 4)
    if (s.cell === 2 || s.cell === 9) p.x -= 33 * t
    walker(c, p, time)
    c.restore()
  },
})

type Skin = "red" | "green" | "blue"
type Body = { position: number; skin: Skin; blocked: Skin[]; trail: number[] }
type Procession = { gates: Skin[]; lives: Body[]; edits: number }
const hues = { red: "#ff8771", green: "#8aec9c", blue: "#77cfff" }
function sigil(c: Context, skin: Skin, x: number, y: number, r: number) {
  if (skin === "red") oval(c, hues.red, x, y, r, r)
  if (skin === "green") polygon(c, hues.green, x - r, y + r, x, y - r, x + r, y + r)
  if (skin === "blue") polygon(c, hues.blue, x - r, y, x, y - r, x + r, y, x, y + r)
}
function molts(s: Procession) {
  return s.lives.reduce((n, b) => n + b.blocked.length, 0)
}
const skin = define<Procession>({
  id: "skin",
  title: "The Second Skin",
  scenario: "The moulting procession",
  beats: 8,
  rule: "A blocked creature leaves a child wearing the barrier’s colour.",
  goal: "Bring both lineages across five gates in fewer than six moults.",
  help: "A matching shape lets a creature cross once per beat. A mismatch costs one beat and replaces the creature. Exchange live skins, rest one creature or reorder adjacent gates before both attempts. You have three edits.",
  initial: () => ({
    gates: ["red", "blue", "red", "green", "green"],
    edits: 3,
    lives: [
      { position: 0, skin: "red", blocked: [], trail: [0] },
      { position: 1, skin: "green", blocked: [], trail: [1] },
    ],
  }),
  choices(s) {
    const menu = [wait]
    if (!s.edits || s.lives.every((b) => b.position === 5)) return menu
    if (s.lives.every((b) => b.position < 5))
      menu.push({
        id: "exchange",
        label: "Trade skins",
        hint: "Exchange both colours before testing the gates.",
      })
    s.lives.forEach((b, i) => {
      if (b.position < 5)
        menu.push({
          id: "rest" + i,
          label: "Rest " + (i ? "B" : "A"),
          hint: "This traveller stays put and keeps its skin.",
        })
    })
    for (let i = 0; i < 4; i++)
      menu.push({
        id: "swap" + i,
        label: "Swap " + (i + 1) + " ↔ " + (i + 2),
        hint: "Exchange adjacent gates before both attempts.",
      })
    return menu
  },
  step(s, beat, id) {
    const gates = [...s.gates]
    if (id.startsWith("swap")) {
      const i = Number(id.slice(4))
      ;[gates[i], gates[i + 1]] = [gates[i + 1]!, gates[i]!]
    }
    const events: string[] = []
    const lives = s.lives.map((body, i) => {
      const gate = gates[body.position]
      if (!gate || id === "rest" + i) return body
      const skin = id === "exchange" ? s.lives[1 - i]!.skin : body.skin
      const name = i ? "B" : "A"
      if (skin === gate) {
        const position = body.position + 1
        events.push(name + " passed " + position)
        return { ...body, skin, position, trail: [...body.trail, position] }
      }
      events.push(name + " inherited " + gate)
      return { ...body, skin: gate, blocked: [...body.blocked, gate], trail: [...body.trail, body.position] }
    })
    return {
      state: { lives, gates, edits: s.edits - Number(id !== "-") },
      event: events.join(" · ") || "No gate attempted.",
    }
  },
  status: (s) =>
    s.lives.filter((b) => b.position === 5).length +
    "/2 arrived · " +
    molts(s) +
    " moults · " +
    s.edits +
    " edits",
  outcome: (s) => ({
    won: s.lives.every((b) => b.position === 5) && molts(s) < 6,
    text:
      s.lives.filter((b) => b.position === 5).length +
      " arrived · " +
      molts(s) +
      " moults against six without edits.",
  }),
  draw(c, s, prev, n, t, time) {
    c.save()
    c.lineCap = "round"
    const rail = (i: number) => (i ? 303 : 170)
    const stop = (i: number) => 97 + i * 118
    for (const y of [170, 303]) {
      glow(c, 370, y, 290, "#7fac9f44")
      line(c, { x: 68, y }, { x: 707, y }, "#43565d", 38)
      line(c, { x: 68, y: y - 6 }, { x: 707, y: y - 6 }, "#869f7a", 26)
      for (let j = 0; j < 6; j++) rock(c, stop(j), y, 43, 23, "#afcd76")
    }
    s.gates.forEach((gate, i) => {
      const x = stop(i) + 59
      const color = hues[gate]
      const beam = c.createLinearGradient(x - 21, 0, x + 21, 0)
      beam.addColorStop(0, color + "25")
      beam.addColorStop(0.5, color + "99")
      beam.addColorStop(1, color + "25")
      c.fillStyle = beam
      c.fillRect(x - 21, 74, 42, 275)
      for (let j = 0; j < 10; j++) {
        const a = (j * 37 + time * 17) % 260
        oval(c, color, x + 12 * Math.sin(j * 5 + time), 339 - a, 2, 3)
      }
      label(c, String(i + 1), x, 28)
      glow(c, x, 70, 48, color + "85")
      oval(c, "#1d3651", x, 70, 28, 28)
      sigil(c, gate, x, 70, 16)
      oval(c, color, x, 349, 24, 6)
    })
    s.lives.forEach((body, i) => {
      const y = rail(i)
      const older = prev.lives[i]!
      const x = stop(older.position) + (body.position - older.position) * 118 * t
      label(c, i ? "B" : "A", 27, y)
      line(c, { x: stop(body.trail[0]!), y: y + 9 }, { x, y: y + 9 }, i ? gold : aqua, 4)
      body.trail.forEach((where, index) => {
        if (index && where === body.trail[index - 1]) {
          c.save()
          c.globalAlpha = 0.6
          oval(c, "#fcf4dc", stop(where) + 33, y + 28, 13, 10)
          oval(c, "#31707b", stop(where) + 37, y + 24, 11, 9)
          c.restore()
        }
      })
      const newBorn = body.blocked.length > older.blocked.length
      const scale = newBorn ? 1 - 0.6 * Math.sin(t * Math.PI) : 1
      const color = hues[body.skin]
      c.save()
      c.translate(x, y - 21 + Math.sin(time * 3 + i) * 3)
      c.scale(scale, scale)
      glow(c, 0, 0, 60, color + "a5")
      for (let k = 0; k < 3; k++)
        oval(c, color, -23 + k * 9, Math.sin(k * 1.5 + time) * 3, 10 + k * 3, 9 + k * 4)
      oval(c, cream, 9, -5, 19, 19)
      oval(c, "#1b2b3e", 12, -8, 5, 7)
      oval(c, "white", 14, -10, 1.7, 2)
      oval(c, "#e88168", 19, -1, 4, 2)
      oval(c, "#153043", -11, -6, 13, 13)
      sigil(c, body.skin, -11, -6, 8)
      c.restore()
      label(c, body.position === 5 ? "✓" : "G" + (body.blocked.length + 1), x, y + 40, cream, 20)
    })
    c.restore()
  },
})

export const travel = [hinge, footpath, skin]
