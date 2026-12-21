import type { Noon, Witnesses, Orchard } from "./garden.js"
import { glow, oval, polygon, type Context } from "./sprites.js"

const brass = "#ffdc8d"
const ivory = "#fff6cd"
const ink = "#122337"

function label(c: Context, x: number, y: number, text: string, size = 24, color = ivory) {
  c.fillStyle = color
  c.font = "600 " + size + "px system-ui"
  c.textAlign = "center"
  c.textBaseline = "middle"
  c.fillText(text, x, y)
}

function stroke(c: Context, color: string, width: number, ...coords: number[]) {
  c.beginPath()
  for (let i = 0; i < coords.length; i += 2) c.lineTo(coords[i]!, coords[i + 1]!)
  c.strokeStyle = color
  c.lineWidth = width
  c.lineJoin = "round"
  c.lineCap = "round"
  c.stroke()
}

function petal(
  c: Context,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  color: string,
  highlight: string,
) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(-width, -length * 0.44, -width * 0.5, -length, 0, -length)
  c.bezierCurveTo(width * 0.55, -length, width, -length * 0.39, 0, 0)
  c.fillStyle = color
  c.fill()
  c.fillStyle = highlight
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(-width, -length * 0.44, -width * 0.5, -length, 0, -length)
  c.fill()
  c.restore()
}

function podium(c: Context, x: number, y: number, r: number) {
  c.save()
  c.translate(x, y)
  const facings = ["#31445b", "#466175", "#536e77", "#496469", "#364965", "#26374c"]
  for (let i = 0; i < 6; i++) {
    const left = (i / 3 - 1) * r
    const right = left + r / 3
    polygon(c, facings[i]!, left, -3, right + 1, -3, right * 0.75, r * 0.42, left * 0.75, r * 0.42)
  }
  oval(c, "#43535e", 0, r * 0.4, r * 0.75, r * 0.16)
  oval(c, "#283f53", 0, r * 0.37, r * 0.75, r * 0.13)
  oval(c, "#3a594a", 0, 3, r, r * 0.24)
  oval(c, "#93b85d", 0, 0, r, r * 0.24)
  oval(c, "#b9d77d", -r * 0.06, -r * 0.05, r * 0.91, r * 0.18)
  for (let i = 0; i < 9; i++) {
    const u = (i - 4) * r * 0.21
    const v = 4 + Math.sin(i * 7.3) * r * 0.1
    petal(c, u, v, -0.6, 10, 4, "#356d45", "#5f8e49")
    petal(c, u, v, 0.6, 7, 5, "#356d45", "#5f8e49")
    if (i % 3 === 0) oval(c, ivory, u, v - 9, 3, 3)
  }
  c.restore()
}

const tau = Math.PI * 2
function mix(a: number, b: number, t: number) {
  return a + (b - a) * t
}
function clamp(n: number) {
  return Math.min(1, Math.max(0, n))
}

function moth(c: Context, x: number, y: number, time: number) {
  c.save()
  c.translate(x, y)
  glow(c, 0, 0, 55, "#ffdd7677")
  for (const side of [-1, 1]) {
    stroke(c, brass, 2, 0, -8, side * 9, -18)
    const opening = 0.9 + 0.24 * Math.sin(time * 7)
    petal(c, 0, 0, side * opening, 36, 18, "#d69958", ivory)
    petal(c, 0, 0, side * 2, 22, 13, "#ec9862", "#ffcf7b")
    oval(c, "#774254", side * Math.sin(opening) * 22, -Math.cos(opening) * 22, 4, 4)
  }
  oval(c, "#692f4a", 0, 0, 5, 13)
  oval(c, brass, 0, -9, 4, 5)
  c.restore()
}

export function drawNoon(c: Context, s: Noon, prev: Noon, n: number, t: number, time: number) {
  const centers = [142, 380, 618]
  const sun = clamp(t * 3)
  const growth = clamp((t - 0.2) * 2.5)
  const arrival = clamp((t - 0.58) * 2.4)
  const phaseText = ["Bud", "Swelling", "Open", "Scattering"]
  centers.forEach((x, i) => {
    const tick = s.ticks[i]!
    const phase = prev.phases[i]!
    const p = s.phases[i]!
    const progress = t === 1 ? p : phase + tick * growth
    const openness = (1 - Math.cos((progress * Math.PI) / 2)) / 2
    podium(c, x, 322, 100)
    glow(c, x, 170, 115, "#77de9833")
    stroke(c, "#287566", 14, x, 321, x + 10, 247, x, 170)
    stroke(c, "#a7dc69", 5, x - 3, 320, x + 6, 247, x - 3, 170)
    for (const side of [-1, 1]) {
      petal(c, x, 283 + side * 16, side * 1.12, 87, 32, "#409876", "#a4d87b")
      petal(c, x, 309, side * 1.38, 60, 18, "#447f49", "#80b454")
    }
    const sway = Math.sin(time + i) * 3
    c.save()
    c.translate(x + sway, 172)
    c.rotate(time * 0.04)
    for (let j = 0; j < 9; j++) {
      petal(
        c,
        0,
        0,
        (tau * j) / 9,
        19 + openness * 54,
        11 + openness * 21,
        ["#e76f69", "#bf73b4", "#6886cf"][i]!,
        ["#ffc59a", "#fbb2de", "#aacdf7"][i]!,
      )
    }
    c.restore()
    if (p === 3)
      for (let j = 0; j < 8; j++) {
        const drift = (time * 0.22 + j * 0.13) % 1
        oval(c, ivory, x + Math.sin(j * 4) * 67 + drift * 20, 155 - drift * 94, 2, 3)
      }
    if (p === 2) glow(c, x, 172, 70, "#fff1b976")
    oval(c, "#b26737", x + sway, 173, 12 + openness * 10, 12 + openness * 10)
    oval(c, "#ffd357", x + sway, 169, 10 + openness * 9, 10 + openness * 9)
    for (let j = 0; j < 9; j++)
      oval(c, ivory, x + sway + Math.cos(j * 3) * 9, 169 + Math.sin(j * 3) * 9, 1.5, 1.5)
    // Clockwise dial, starting with a bud at twelve o'clock.
    oval(c, ink, x, 264, 30, 30)
    for (let j = 0; j < 4; j++) {
      const a = (j * tau) / 4
      oval(c, j === 2 ? "#eda65e" : "#55727f", x + Math.sin(a) * 20, 264 - Math.cos(a) * 20, 5, 5)
    }
    const dx = Math.sin((progress * tau) / 4),
      dy = -Math.cos((progress * tau) / 4)
    stroke(c, brass, 4, x + dx * 12, 264 + dy * 12, x + dx * 20, 264 + dy * 20)
    label(c, x, 264, "ABC"[i]!, 19)
    const count = arrival < 0.75 ? prev.fruit[i]! : s.fruit[i]!
    for (let j = 0; j < count; j++) {
      const u = x + (j - (count - 1) / 2) * 21
      oval(c, "#b44835", u, 318, 10, 11)
      oval(c, "#ffab47", u - 2, 314, 8, 8)
      petal(c, u, 309, -0.85, 11, 7, "#1b8a75", "#64b368")
    }
    label(c, x, 392, phaseText[p]!, 23)
    if (tick !== 1 && n)
      label(c, x, 420, tick === 0 ? "Held" : phase === 1 ? "Skipped bloom" : "+2 ticks", 19, brass)
  })
  if (sun < 1 && s.ticks.includes(0)) {
    const x = mix(centers[s.ticks.indexOf(0)]!, centers[s.ticks.indexOf(2)]!, sun)
    glow(c, x, 80, 32, "#ffe769")
    oval(c, ivory, x, 80, 9, 9)
  }
  const index = "ABC".indexOf(s.visits.at(-1) ?? "")
  const from = centers[(n + 2) % 3]!
  const to = n === 0 ? centers[0]! : index < 0 ? 714 : centers[index]!
  moth(c, mix(from, to, arrival), 65 + Math.sin(time * 2) * 5 + arrival * (index < 0 ? -25 : 10), time)
}

function bell(c: Context, x: number, y: number, text: string, lit: boolean) {
  if (lit) glow(c, x, y, 45, "#ffc64699")
  oval(c, "#ffd286", x, y - 5, 17, 18)
  polygon(c, brass, x - 16, y - 9, x + 16, y - 9, x + 22, y + 10, x - 22, y + 10)
  oval(c, "#bc7840", x, y + 10, 22, 5)
  oval(c, ivory, x, y + 12, 5, 6)
  label(c, x, y - 5, text, 21, ink)
}

export function drawWitnesses(c: Context, s: Witnesses, prev: Witnesses, n: number, t: number, time: number) {
  const xs = [165, 380, 595]
  xs.forEach((x, i) => {
    glow(c, x, 230, 155, i === 1 ? "#62ddef29" : "#f2b75021")
    for (const side of [-1, 1]) {
      stroke(c, "#304b63", 14, x + side * 53, 111, x + side * 53, 359)
      stroke(c, "#68849a", 3, x + side * 53 - 4, 111, x + side * 53 - 4, 359)
      for (let h = 0; h <= 4; h++)
        stroke(c, "#b0b6af", 3, x + side * 44, 344 - h * 51, x + side * 61, 344 - h * 51)
    }
    for (const y of [106, 370]) {
      oval(c, "#324862", x, y, 72, 14)
      oval(c, "#709097", x, y - 6, 71, 12)
      oval(c, ink, x, y - 8, 49, 9)
    }
    if (i !== 1) bell(c, x, 95, i === 0 ? "3" : "3·6", n <= 3 || i === 2)
    if (i !== 2) bell(c, x, 390, i === 0 ? "6" : "3", i === 0 || n <= 3)
    const y = 344 - mix(prev.heights[i]!, s.heights[i]!, clamp((t - 0.23) * 1.3)) * 51
    const color = i === 1 ? "blue" : "amber"
    const watching = s.eyes.filter((e) => e.open && e.color === color && Math.abs(i - e.shaft) <= 1)
    const bright = i === 1 ? "#83e9fa" : "#ffc555"
    for (const eye of watching) {
      const k = s.eyes.indexOf(eye)
      const eyeX = xs[eye.shaft]! + (k === 0 ? -36 : 36)
      polygon(c, bright + "25", eyeX, 45, x - 27, y, x + 27, y)
      stroke(c, bright + "88", 2, eyeX, 45, x, y)
    }
    if (watching.length === 1) glow(c, x, y, 75, bright + "99")
    polygon(c, i === 1 ? "#228abf" : "#bd5837", x - 31, y, x, y - 29, x + 31, y, x, y + 29)
    polygon(c, bright, x - 31, y, x, y - 29, x + 31, y, x, y + 9)
    polygon(c, ivory, x - 31, y, x, y - 29, x - 10, y - 2)
    polygon(c, "#fff5bf66", x, y + 29, x, y + 9, x + 31, y)
    label(c, x + 87, y, watching.length === 1 ? "↑" : "↓", 29, brass)
    if (n && s.rings.some((r) => r.beat === n && r.shaft === i && r.requested))
      label(c, x - 88, y, "✓", 28, "#8fefb9")
  })
  s.eyes.forEach((eye, i) => {
    const x = mix(xs[prev.eyes[i]!.shaft]!, xs[eye.shaft]!, clamp(t * 4)) + (i === 0 ? -36 : 36)
    const color = eye.color === "blue" ? "#61dafa" : brass
    oval(c, ink, x, 43, 36, 25)
    oval(c, color, x, 43, 32, eye.open ? 20 : 3)
    if (eye.open) {
      oval(c, ink, x, 43, 11, 17)
      oval(c, ivory, x + 4, 37 + Math.sin(time), 4, 4)
    }
    label(c, x + (i === 0 ? -52 : 52), 43, String(i + 1))
  })
}

function glider(c: Context, x: number, y: number, flying: boolean, time: number) {
  c.save()
  c.translate(x, y)
  const angle = flying ? 1.75 + 0.17 * Math.sin(10 * time) : 2.28
  for (const side of [-1, 1]) {
    petal(c, side * 6, -18, side * angle, 39, 18, "#673e51", "#cd7f62")
    petal(c, side * 8, -31, side * 0.6, 15, 12, "#813c50", "#ea9572")
  }
  oval(c, "#ce7652", 0, -15, 16, 19)
  oval(c, "#ffe6a6", 0, -11, 11, 12)
  oval(c, "#ec9567", 0, -30, 22, 14)
  for (const side of [-1, 1]) {
    oval(c, "#fff5da", side * 9, -29, 9, 9)
    oval(c, ink, side * 9 + 2, -29, 5, 6)
    oval(c, "white", side * 9 + 3, -31, 2, 2)
  }
  polygon(c, "#703c36", -4, -24, 4, -24, 0, -19)
  c.restore()
}

export function drawOrchard(c: Context, s: Orchard, prev: Orchard, n: number, t: number, time: number) {
  const x = (i: number) => 88 + 146 * i
  const height = (h: number) => (h === -1 ? 17 : h * 49)
  const building = clamp(t * 2.5)
  const flight = clamp((t - 0.4) / 0.6)
  const departure = prev.glider
  const reach = Math.max(0, s.cells[s.glider]!)
  // Two dotted flight arches mark the requested landings without implying a current jump.
  for (const goal of [2, 4]) {
    const finish = x(goal)
    const reached = s.landings.includes(goal)
    for (let j = 0; j <= 22; j++) {
      const u = j / 22
      oval(
        c,
        reached ? "#8fdfba" : "#fce4ac66",
        finish - 292 + 292 * u,
        179 - Math.sin(u * Math.PI) * 94,
        3,
        3,
      )
    }
    const flag = reached ? "#6ed4ab" : "#e2a953"
    stroke(c, ivory, 3, finish, 163, finish, 120)
    polygon(c, flag, finish, 120, finish + 39, 130, finish, 143)
  }
  if (reach > 0) {
    const u = x(s.glider),
      v = x(Math.min(4, s.glider + reach))
    const top = 330 - reach * 49
    polygon(c, "#ffda6c33", u, top, v, 324, u, 324)
    stroke(c, "#dfbf6b88", 3, u, top, v, 324)
  }
  s.cells.forEach((cell, i) => {
    const u = x(i)
    podium(c, u, 330, 66)
    const target = i === 2 || i === 4
    if (target) {
      oval(c, s.landings.includes(i) ? "#227b67" : "#a76735", u, 397, 20, 20)
    }
    label(c, u, 397, String(i), 24, target ? ivory : "#a3c1cc")
    if (cell <= 0) return
    const tall = mix(Math.max(0, prev.cells[i]!), cell, building)
    glow(c, u, 330 - tall * 49, 74, "#88c5814a")
    for (let j = 0; j < Math.ceil(tall); j++) {
      const y = 330 - 49 * j
      const h = 49 * Math.min(tall - j, 1)
      polygon(c, "#95523c", u - 19, y, u - 19, y - h, u + 19, y - h, u + 19, y)
      polygon(c, "#ef9b40", u - 18, y, u - 18, y - h, u + 5, y - h, u + 5, y)
      stroke(c, "#ffd463", 4, u - 12, y - 2, u - 12, y - h + 2)
      oval(c, "#74432d", u, y - h, 20, 6)
      oval(c, "#ffe593", u, y - h - 2, 16, 4)
      const side = j % 2 === 0 ? 1 : -1
      petal(c, u + 16 * side, y - 9, side * 1.12, 36, 17, "#15846a", "#85c876")
    }
    const y = 330 - 49 * tall
    petal(c, u, y, -1.41, 37, 18, "#216759", "#8ac657")
    petal(c, u, y, 1.41, 37, 18, "#216759", "#8ac657")
    label(c, u, y + 22, String(cell), 22, ink)
  })
  const slideFrom = prev.cells.findIndex((cell, i) => cell === -1 && s.cells[i] === 0)
  s.cells.forEach((cell, i) => {
    if (cell !== -1) return
    const u = slideFrom >= 0 && prev.cells[i] === 0 ? mix(x(slideFrom), x(i), building) : x(i)
    oval(c, "#c26030", u, 321, 30, 14)
    oval(c, "#ffb447", u - 3, 317, 26, 11)
    petal(c, u + 15, 312, 1, 24, 10, "#287655", "#92bd50")
  })
  const oldHeight = height(prev.cells[departure]!)
  const start = mix(oldHeight, height(s.cells[departure]!), building)
  const end = height(s.cells[s.glider]!)
  const jumping = departure !== s.glider
  const y = 326 - mix(start, end, flight) - (jumping ? Math.sin(flight * Math.PI) * 65 : 0)
  glider(c, mix(x(departure), x(s.glider), flight), y, jumping && flight > 0 && flight < 1, time)
}
