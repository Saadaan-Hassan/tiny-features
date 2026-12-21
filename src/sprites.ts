export type Kind = "home" | "forest" | "field" | "tower" | "person"
export type Context = CanvasRenderingContext2D

export function oval(c: Context, color: string, x: number, y: number, rx: number, ry: number) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  c.fill()
}

export function polygon(c: Context, color: string | CanvasGradient, ...points: number[]) {
  c.beginPath()
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i]!, points[i + 1]!)
  c.closePath()
  c.fillStyle = color
  c.fill()
}

export function glow(c: Context, x: number, y: number, r: number, color: string) {
  const light = c.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, color)
  light.addColorStop(1, "transparent")
  c.fillStyle = light
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

function tree(c: Context, x: number, y: number, s: number, tone: number) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  oval(c, "#23463352", 7, 1, 18, 6)
  c.fillStyle = "#624434"
  c.fillRect(-3, -19, 6, 20)
  const bright = ["#61ab58", "#46985c", "#8bbb52"][tone % 3]!
  for (let i = 0; i < 3; i++) {
    const w = 19 - i * 4,
      bottom = -8 - i * 12
    polygon(c, "#154642", -w, bottom - 4, 0, bottom - 33, w, bottom - 3, 3, bottom + 4, -8, bottom + 2)
    polygon(c, "#267157", -w, bottom - 4, 0, bottom - 33, 8, bottom - 1, -7, bottom + 1)
    polygon(c, bright, -w, bottom - 4, 0, bottom - 33, -4, bottom - 6)
    polygon(c, "#c2dc7970", -w, bottom - 4, 0, bottom - 33, -w + 5, bottom - 6)
  }
  c.restore()
}

function cottage(c: Context, time: number, variant: number) {
  oval(c, "#25462f57", 8, 4, 38, 11)
  polygon(c, "#94583c", -29, -18, 28, -18, 28, 2, 0, 14, -29, 2)
  polygon(c, "#ffe5af", -29, -23, -2, -13, 0, 10, -29, -2)
  polygon(c, "#d69865", 0, -13, 28, -24, 28, -2, 0, 10)
  polygon(c, "#ffefbf", -30, -22, -15, -48, 0, -11)
  polygon(c, "#693e36", -36, -21, -15, -52, 17, -62, 37, -25, 0, -8, -15, -42, -31, -17)
  polygon(c, "#fb9755", -36, -25, -15, -55, 17, -66, -5, -36)
  polygon(c, "#ca4b32", -15, -55, 17, -66, 37, -30, 0, -14)
  for (let j = 0; j < 5; j++) {
    const a = j * 3.3,
      b = j * 7.3
    polygon(
      c,
      j % 2 ? "#e25a38" : "#ee7140",
      -15 + a,
      -55 + b,
      17 + a,
      -66 + b,
      20 + a,
      -61 + b,
      -12 + a,
      -49 + b,
    )
  }
  polygon(c, "#ffbe76", -16, -56, 17, -68, 20, -65, -15, -52)
  c.fillStyle = "#855340"
  c.fillRect(10, -69, 8, 17)
  c.fillStyle = "#f4c391"
  c.fillRect(8, -71, 12, 5)
  for (let i = 0; i < 4; i++) {
    const u = (time * 0.3 + i / 4 + variant * 0.13) % 1
    oval(c, "rgba(255,248,217," + 0.48 * (1 - u) + ")", 14 + u * 13, -73 - u * 22, 3 + u * 4, 3 + u * 3)
  }
  polygon(c, "#74412e", -22, -16, -12, -12, -12, 5, -22, 1)
  oval(c, "#ffde79", -15, -4, 1.3, 1.3)
  for (const x of [5, 17]) {
    const y = -8 - (x - 5) * 0.43
    polygon(c, "#84462c", x, y, x + 8, y - 4, x + 8, y + 6, x, y + 10)
    polygon(c, "#ffe684", x + 1, y + 1, x + 7, y - 2, x + 7, y + 4, x + 1, y + 7)
    glow(c, x + 4, y + 3, 12, "#ffb53b88")
  }
  oval(c, "#894930", -15, -26, 4, 4)
  oval(c, "#ffcf54", -15, -26, 2.5, 2.5)
  for (const x of [-28, 1, 27]) {
    oval(c, "#347451", x, 4, 6, 5)
    oval(c, "#8abe4d", x - 1, 2, 5, 3)
  }
}

function field(c: Context, growth: number) {
  polygon(c, "#896040", 0, -25, 47, 0, 0, 27, -47, 0)
  for (let i = -3; i <= 3; i++) {
    for (let j = -3; j <= 3; j++) {
      const x = (i - j) * 6.4,
        y = (i + j) * 3.5
      oval(c, "#cc8855", x, y, 5, 2.6)
      const h = 4 + growth * (10 + Math.sin(i + j) * 2)
      polygon(c, "#6d782e", x, y, x - 4, y - h * 0.75, x + 1, y - 2, x + 4, y - h * 0.8, x + 2, y)
      oval(c, growth > 0.3 ? "#ffce42" : "#c4bb55", x, y - h * 0.63, 2, h * 0.6)
      oval(c, growth > 0.3 ? "#ffed86" : "#d6d96c", x - 1, y - h, 1.4, 2)
    }
  }
  for (const sign of [-1, 1]) {
    polygon(c, "#985730", 0, 16, sign * 44, -7, sign * 44, -3, 0, 20)
    for (let i = 0; i < 3; i++) {
      c.fillStyle = "#8b5230"
      c.fillRect(sign * i * 22 - 2, 12 - i * 11, 4, 14)
      c.fillStyle = "#ffd28a"
      c.fillRect(sign * i * 22 - 2, 12 - i * 11, 4, 3)
    }
  }
}

function tower(c: Context, time: number) {
  oval(c, "#23443380", 6, 4, 26, 10)
  oval(c, "#46536a", 0, 0, 21, 9)
  oval(c, "#b6ac8a", 0, -4, 21, 8)
  polygon(c, "#644134", -16, -4, -7, -52, 7, -52, 16, -4, 0, 1)
  polygon(c, "#efb261", -16, -5, -7, -52, 0, -52, 0, 0)
  polygon(c, "#933d31", -13, -18, -11, -26, 11, -26, 13, -18, 0, -13)
  oval(c, "#513f38", 0, -51, 16, 6)
  c.fillStyle = "#ffbc38"
  c.fillRect(-10, -71, 20, 19)
  c.fillStyle = "#fff8ac"
  c.fillRect(-6, -71, 12, 19)
  polygon(c, "#bd5135", -16, -70, 0, -86, 16, -70, 0, -67)
  polygon(c, "#ff9961", -16, -70, 0, -86, -3, -68)
  glow(c, 0, -60, 42, "#ffbb3ad9")
  oval(c, "#fffcdc", 0, -61, 6, 8)
  for (const sign of [-1, 1]) {
    c.strokeStyle = "#fff3a9"
    c.lineWidth = 2
    c.beginPath()
    c.arc(
      0,
      -60,
      22 + Math.sin(time * 3) * 3,
      sign === 1 ? -0.55 : Math.PI - 0.55,
      sign === 1 ? 0.55 : Math.PI + 0.55,
    )
    c.stroke()
  }
}

export function sprite(c: Context, kind: Kind, time: number, variant: number, growth = 1) {
  switch (kind) {
    case "forest":
      tree(c, 0, -9, 1.14, variant)
      tree(c, -20, 4, 0.8, variant + 1)
      tree(c, 17, 8, 0.87, variant + 2)
      return
    case "home":
      return cottage(c, time, variant)
    case "tower":
      return tower(c, time)
    case "field":
      return field(c, growth)
    case "person": {
      const stride = Math.sin(time * 7 + variant) * 2
      oval(c, "#22442c55", 2, 1, 7, 3)
      for (const sign of [-1, 1]) oval(c, "#54372e", sign * (2 + stride), -1, 1.8, 2.5)
      oval(c, ["#ca4431", "#295d9c", "#fff0cf"][variant % 3]!, 0, -6, 4.5, 6)
      oval(c, variant % 3 ? "#ffcea0" : "#bc7644", 0, -12, 5, 5)
      oval(c, "#4c332a", 1, -12, 1, 1.3)
      oval(c, "#b26629", 0, -15, 8, 2)
      oval(c, "#ffd668", -1, -17, 5, 3.5)
    }
  }
}
