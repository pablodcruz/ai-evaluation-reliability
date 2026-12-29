import { ribs, type Form } from './forms'

const { PI, cos, sin } = Math
const lamps = [
  [0, 247, 56, 0],
  [0.24, 255, 113, 35],
  [0.41, 255, 84, 12],
  [0.68, 247, 53, 2],
  [0.89, 185, 37, 2],
  [1, 79, 18, 4],
]

// Quantise the light once, keeping colour string allocation out of the animation loop.
const palette = Array.from({ length: 101 }, (_, level) =>
  lamps.map(
    ([, red, green, blue]) =>
      'rgb(' + [red, green, blue].map((v) => Math.round((v * level) / 100)).join(' ') + ')',
  ),
)

export function paint(ctx: CanvasRenderingContext2D, form: Form, phase: number) {
  const { width, height } = ctx.canvas
  ctx.setTransform(width / 280, 0, 0, height / 176, width / 2, height / 2)
  ctx.clearRect(-140, -88, 280, 176)
  for (const { x, y, z, radius, angle, depth } of ribs(form, phase)) {
    // Each disc sits across its path. Its projected width depends on the viewing angle.
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(depth, 1)
    const dx = radius * sin(angle),
      dy = radius * cos(angle)
    const light = ctx.createLinearGradient(-dx, -dy, dx, dy)
    const shadow = form === 'comparison' && z < 0 ? 43 * Math.exp(-(x * x + y * y) / 600) : 0
    const colours = palette[Math.round(Math.min(100, Math.max(32, 90 + z / 2.2 - shadow)))]
    for (let i = 0; i < lamps.length; i++) light.addColorStop(lamps[i][0], colours[i])
    ctx.fillStyle = light
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, 2 * PI)
    ctx.fill()
    ctx.lineWidth = 0.85
    ctx.strokeStyle = 'rgba(99,18,0,.51)'
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 0, radius - 0.97, -PI - angle, -angle)
    ctx.strokeStyle = 'rgba(255,195,114,.53)'
    ctx.lineWidth = 0.8
    ctx.stroke()
    ctx.restore()
  }
}
