import { useEffect, useRef } from 'preact/hooks'

// Project a static family of ribbed 3-D curves into the lab header.
// Every ring is normal to its path. Sort by depth for the crossing.
export function Sculpture({ variant }: { variant: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const g = ref.current?.getContext('2d')
    if (!g) return
    const tau = Math.PI * 2
    const { sin, cos } = Math
    const point = (t: number) => {
      const x = 94 * sin(t),
        y = 37 * sin(2 * t + variant * 0.12 - 0.12),
        z = 47 * cos(t)
      return [x * 0.974 + y * 0.225, y * 0.974 - x * 0.225, z]
    }
    const count = 172
    g.setTransform(4, 0, 0, 4, 560, 352)
    g.clearRect(-140, -88, 280, 176)
    for (const {
      p: [x, y, z],
      t,
    } of Array.from({ length: count }, (_, i) => ({
      p: point((tau * i) / count),
      t: (tau * i) / count,
    })).sort((a, b) => a.p[2] - b.p[2])) {
      const [u, v, w] = point(t + 0.001)
      const angle = Math.atan2(v - y, u - x)
      const radius = 25 + 2.8 * cos(3 * t + variant)
      const depth = Math.abs(w - z) / Math.hypot(u - x, v - y, w - z)
      g.save()
      g.translate(x, y)
      g.rotate(angle)
      g.scale(0.16 + 0.84 * depth, 1)
      const tilt = Math.cos(angle)
      const light = g.createLinearGradient(
        -radius * sin(angle),
        -radius * tilt,
        radius * sin(angle),
        radius * tilt,
      )
      const shade = Math.min(
        1,
        Math.max(0.32, 0.9 + z / 220 - 0.43 * Math.exp(-(x * x + y * y) / 600) * (z < 0 ? 1 : 0)),
      )
      for (const [pos, r, green, b] of [
        [0, 247, 56, 0],
        [0.24, 255, 113, 35],
        [0.41, 255, 84, 12],
        [0.68, 247, 53, 2],
        [0.89, 185, 37, 2],
        [1, 79, 18, 4],
      ]) {
        light.addColorStop(
          pos,
          `rgb(${Math.round(r * shade)} ${Math.round(green * shade)} ${Math.round(b * shade)})`,
        )
      }
      g.fillStyle = light
      g.beginPath()
      g.arc(0, 0, radius, 0, tau)
      g.fill()
      g.lineWidth = 0.85
      g.strokeStyle = 'rgba(100,19,0,.65)'
      g.stroke()
      g.beginPath()
      g.arc(0, 0, radius - 0.97, -Math.PI - angle, -angle)
      g.strokeStyle = 'rgba(255,195,114,.70)'
      g.lineWidth = 0.8
      g.stroke()
      g.restore()
    }
  }, [variant])
  return (
    <div class="sculpture" aria-hidden="true">
      <canvas ref={ref} width="1120" height="704" />
    </div>
  )
}
