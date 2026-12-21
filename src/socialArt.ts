import { glow, oval, polygon, sprite, type Context } from "./sprites.js"
import type { Harbour, Council, Crown } from "./social.js"

type Point = [number, number]
const gold = "#ffdc89",
  cream = "#fff6dd",
  night = "#11243d",
  mint = "#83ebd1"
const tones = ["#ff9676", "#90e8cf", "#ffdc89"]
function between(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

function label(c: Context, x: number, y: number, text: string, color = cream, size = 24) {
  c.save()
  c.font = "bold " + size + "px system-ui"
  c.textAlign = "center"
  c.textBaseline = "middle"
  c.strokeStyle = night
  c.lineWidth = 5
  c.lineJoin = "round"
  c.strokeText(text, x, y)
  c.fillStyle = color
  c.fillText(text, x, y)
  c.restore()
}

function thread(c: Context, a: Point, b: Point, color: string, width = 3) {
  c.beginPath()
  c.moveTo(...a)
  c.lineTo(...b)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

function islet(c: Context, [x, y]: Point, variant: number, time: number) {
  c.save()
  c.translate(x, y)
  for (let i = -3; i <= 3; i++) {
    const depth = 38 + 17 * Math.cos(i * 5 + variant)
    polygon(c, i % 2 ? "#3c4858" : "#586073", i * 19 - 13, 0, i * 19 + 13, 0, i * 16, depth + 17)
    polygon(c, "#242d46", i * 19, 0, i * 19 + 13, 0, i * 16, depth + 17)
  }
  oval(c, "#855333", 0, 5, 77, 27)
  oval(c, "#396448", 0, 0, 78, 27)
  const moss = c.createLinearGradient(-66, -22, 50, 27)
  moss.addColorStop(0, "#d9df85")
  moss.addColorStop(0.5, "#91bf65")
  moss.addColorStop(1, "#4c8e63")
  c.fillStyle = moss
  c.beginPath()
  c.ellipse(0, -5, 78, 25, 0, 0, 2 * Math.PI)
  c.fill()
  for (let i = 0; i < 22; i++) {
    const u = Math.sin(i * 4) * 62,
      v = Math.cos(i * 5) * 11
    oval(c, i % 3 ? "#5b9b54" : cream, u, v, 2.7, 1.6)
  }
  c.save()
  c.translate(-41, -8)
  c.scale(0.71, 0.71)
  sprite(c, "forest", time, variant)
  c.restore()
  c.restore()
}

function trail(c: Context, points: Point[], time: number) {
  for (const [i, a] of points.entries()) {
    const b = points[(i + 1) % points.length]!
    thread(c, a, b, "#487783", 7)
    thread(c, a, b, "#a4dcce", 1.7)
    for (let j = 0; j < 10; j++) {
      const [x, y] = between(a, b, (j / 10 + time * 0.04) % 1)
      oval(c, "#ecffd9", x, y, 2, 2)
    }
  }
}

function scroll(c: Context, [x, y]: Point, time: number) {
  glow(c, x, y, 32, "#ffbf5080")
  c.save()
  c.translate(x, y + Math.sin(time * 3) * 2)
  c.rotate(-0.27)
  c.fillStyle = "#eab163"
  c.fillRect(-11, -13, 22, 26)
  c.fillStyle = "#ffefab"
  c.fillRect(-10, -11, 19, 22)
  c.fillStyle = "#a76536"
  c.fillRect(-15, -16, 30, 6)
  c.fillRect(-15, 10, 30, 6)
  c.fillStyle = "#86402f"
  c.fillRect(-13, -3, 26, 5)
  oval(c, "#e94f30", 0, 0, 6, 6)
  c.restore()
}

const ports: Record<string, Point> = { A: [380, 83], B: [116, 326], C: [644, 326] }
export function drawMap(
  c: Context,
  s: Harbour,
  p: Harbour,
  next: string | undefined,
  t: number,
  time: number,
) {
  const docks = Object.values(ports)
  glow(c, 380, 252, 258, "#36ebe332")
  for (let i = 0; i < 7; i++) {
    c.strokeStyle = "#a2efec29"
    c.lineWidth = 2
    c.beginPath()
    c.ellipse(380, 266, 65 + i * 40, 30 + i * 19, 0, 0, Math.PI * 2)
    c.stroke()
  }
  trail(c, docks, time)
  for (const [name, site] of Object.entries(ports)) {
    const [x, y] = site
    islet(c, site, name.charCodeAt(0), time)
    c.save()
    c.translate(x + 24, y - 4)
    c.scale(0.85, 0.85)
    sprite(c, "tower", time, 0)
    c.restore()
    label(c, x - 8, y + 5, name, cream, 32)
    const visitors = [s.pending, next].filter((r) => r?.startsWith(name))
    visitors.forEach((route, i) => {
      c.save()
      c.translate(x + 44 + i * 17, y + 9)
      sprite(c, "person", time, i)
      for (let j = 0; j < (i === 0 && s.pending?.startsWith(name) ? 1 : 2); j++) {
        glow(c, j * 11 - 6, -32, 14, "#ffb144cd")
        oval(c, gold, j * 11 - 6, -32, 3.6, 6)
      }
      c.restore()
    })
  }
  for (const [edge, owner] of Object.entries(s.owners)) {
    const a = ports[edge.charAt(0)]!,
      b = ports[edge.charAt(1)]!
    const [x, y] = between(a, b, 0.5)
    if (s.sealed === edge) label(c, x, y, "×", "#ff9777", 42)
    else label(c, x, y, edge, mint)
    for (const f of [0.27, 0.73]) oval(c, night, ...between(a, b, f), 12, 12)
    const left = owner === edge[0]
    const old = p.owners[edge] === edge[0]
    const moved = s.courier === edge && old === left
    const u = moved ? Math.abs(2 * t - 1) : t
    const from = moved ? !left : old
    const initial = from ? 0.27 : 0.73
    const final = left ? 0.27 : 0.73
    scroll(c, between(a, b, initial + (final - initial) * u), time)
  }
  if (s.pending) label(c, 380, 194, "Last call  " + s.pending.replace(/(.)(.)/, "$1→$2"), gold, 22)
  if (next) label(c, 380, 238, "Next  " + next.replace(/(.)(.)/, "$1→$2"))
  for (const [i, route] of s.arrivals.slice(p.arrivals.length).entries()) {
    if (t >= 1) break
    const [x, y] = between(ports[route.charAt(0)]!, ports[route.charAt(1)]!, t)
    polygon(c, "#9b552c", x - 20, y, x + 20, y, x + 12, y + 10, x - 14, y + 10)
    spriteAt(c, [x, y], "person", time, i)
    polygon(c, "#fff6db", x - 6, y - 3, x - 6, y - 29, x - 22, y - 3)
  }
}

function spriteAt(c: Context, [x, y]: Point, kind: "home" | "person", time: number, v: number) {
  c.save()
  c.translate(x, y)
  sprite(c, kind, time, v)
  c.restore()
}

const ring: Point[] = [
  [380, 76],
  [660, 175],
  [552, 342],
  [208, 342],
  [100, 175],
]
export function drawParliament(c: Context, s: Council, p: Council, n: number, t: number, time: number) {
  trail(c, ring, time)
  glow(c, 380, 211, 157, "#fec56539")
  label(c, 380, 184, "Votes", gold, 29)
  label(c, 380, 219, "People + echoes")
  if (s.closed >= 0) label(c, ...between(ring[s.closed]!, ring[(s.closed + 1) % 5]!, 0.5), "×", "#ff866d", 40)
  for (const [i, site] of ring.entries()) {
    const [x, y] = site
    islet(c, site, i, time)
    const people = s.population[i]!,
      echo = s.echoes[i]!
    const lit = n > 0 && n % 2 === 0 && people > 0
    thread(c, [x, y], [x, y - 52], "#6c422e", 6)
    if (lit) glow(c, x, y - 54, 54, "#ffdf66")
    oval(c, lit ? cream : "#a8c5c8", x, y - 54, 8, 8)
    for (let j = 0; j < people + echo; j++) {
      const angle = Math.PI + ((j + 1) * Math.PI) / (people + echo + 1)
      const u = x + Math.cos(angle) * 58,
        v = y - 7 + Math.sin(angle) * 21
      glow(c, u, v, 10, j >= people ? "#42d5ff88" : "#ffc232ad")
      oval(c, j >= people ? mint : gold, u, v, 4, 5)
    }
    label(c, x - 30, y - 46, String(i), gold, 28)
    label(c, x, y + 41, people + " + " + echo, echo ? mint : cream)
  }
  for (const [i, count] of p.population.entries()) {
    const destination = s.movements[i]!
    const [x, y] = between(ring[i]!, ring[destination]!, t)
    for (let j = 0; j < count; j++) {
      const index = s.movements
        .slice(0, i)
        .reduce((offset, d, k) => offset + (d === destination ? p.population[k]! : 0), j)
      const end = ((index % 5) - (Math.min(5, s.population[destination]!) - 1) / 2) * 16
      const start = ((j % 5) - (Math.min(5, count) - 1) / 2) * 16
      const u = start * (1 - t) + end * t
      spriteAt(c, [x + u, y + 5 + Math.floor(index / 5) * 11], "person", time, j)
    }
  }
}

const houses: Point[] = [
  [380, 104],
  [638, 221],
  [380, 343],
  [122, 221],
]
export function drawCrown(c: Context, s: Crown, p: Crown, n: number, t: number, time: number) {
  trail(c, houses, time)
  glow(c, 380, 213, 155, "#ff98462b")
  label(c, 380, 190, "Flags · owners", gold)
  label(c, 380, 226, "Guests below")
  for (const [i, site] of houses.entries()) {
    const [x, y] = site
    islet(c, site, i, time)
    spriteAt(c, [x, y], "home", time, i)
    const f = (t < 0.75 ? p : s).owners[i]!
    thread(c, [x + 29, y - 13], [x + 29, y - 95], "#9b7143", 4)
    polygon(
      c,
      tones[f - 1]!,
      x + 29,
      y - 94,
      x + 77,
      y - 94 + Math.sin(time * 2) * 3,
      x + 65,
      y - 77,
      x + 77,
      y - 60,
      x + 29,
      y - 60,
    )
    label(c, x + 50, y - 77, String(f), cream, 22)
    label(c, x - 49, y - 15, String.fromCharCode(65 + i), gold, 30)
    if (s.closed === i) label(c, x, y - 30, "×", "#f77961", 38)
  }
  for (let i = 0; i < 3; i++) {
    const from = houses[p.locations[i]!]!,
      start = houses[s.starts[i]!]!,
      end = houses[s.locations[i]!]!
    const ferry = p.locations[i] !== s.starts[i]
    const [x, y] =
      ferry && t < 0.4 ? between(from, start, t / 0.4) : between(start, end, ferry ? (t - 0.4) / 0.6 : t)
    const u = x + 44 * (i - 1),
      v = y + 20
    spriteAt(c, [u, v], "person", time, i)
    label(c, u, v + 17, String(i + 1), tones[i]!)
    if (s.streaks[i] && t > 0.8) {
      glow(c, u + 14, v - 6, 23, "#ff9536ce")
      polygon(c, "#ff7d38", u + 8, v - 1, u + 13, v - 22 + Math.sin(time * 6) * 3, u + 21, v - 1)
      oval(c, gold, u + 14, v - 5, 4, 6)
    }
  }
}
