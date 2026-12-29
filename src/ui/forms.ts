// All paths share a 280 × 176 view. One turn of phase is a complete, seamless loop.
// Depth stays stable as the camera moves, keeping the order of overlapping ribs consistent.
const { sin, cos, PI } = Math
const turn = 2 * PI
type Point = [x: number, y: number, z: number, radius: number]
type Curve = (t: number) => Point
type Tube = { count: number; point: Curve; open?: boolean }

function ring(count: number, point: Curve): Tube {
  return { count, point }
}

function strand(count: number, point: Curve): Tube {
  return { count, point, open: true }
}

// Curves use t in [0, 2π]. Keep movement local to each form so the heading stays still.
const forms = {
  comparison: (phase) => [
    ring(172, (t) => [
      94 * sin(t),
      36 * sin(2 * t + 0.13 * sin(phase)),
      47 * cos(t),
      25 + 2.8 * cos(3 * t + 1 - phase),
    ]),
  ],

  // Separate layers of supporting evidence.
  grounding: (phase) =>
    [-1, 0, 1].map((layer) =>
      ring(105 + 15 * layer, (t) => [
        (80 + 15 * layer) * cos(t),
        layer * (39 + 3 * sin(phase)) + (19 + 3 * layer) * sin(t),
        48 * sin(t) - 6 * layer,
        13,
      ]),
    ),

  // A lens and its handle.
  retrieval: (phase) => [
    ring(110, (t) => [-32 + 58 * cos(t), -11 + 46 * sin(t), 33 * sin(t), 17]),
    strand(34, (t) => [
      17 + (83 * t) / turn,
      15 + ((41 + 5 * sin(phase)) * t) / turn,
      8 - 4 * t,
      14,
    ]),
  ],

  // A file of rounded frames seen in perspective.
  rubric: (phase) =>
    [-1, 0, 1].map((page) =>
      ring(100, (t) => {
        const x = cos(t) - 0.09 * cos(3 * t)
        const y = sin(t) + 0.09 * sin(3 * t)
        return [
          page * (60 + 4 * sin(phase)) + 44 * x,
          54 * y - 10 * x + 5 * page,
          36 * page + 16 * x + 7 * y,
          14,
        ]
      }),
    ),

  judges: (phase) =>
    [-1, 1].map((side) =>
      ring(120, (t) => [
        side * (48 + 3 * sin(phase)) + 61 * cos(t),
        37 * sin(t) + side * 5,
        side * 39 * sin(t),
        17,
      ]),
    ),

  agents: (phase) => [
    ring(216, (t) => {
      const r = 75 + 10 * cos(6 * t)
      const a = t + 0.1 * sin(phase)
      return [r * cos(a), 0.7 * r * sin(a), 35 * sin(t), 14]
    }),
    ring(68, (t) => [32 * cos(t), 23 * sin(t), 16 * sin(t), 11]),
  ],

  feedback: (phase) => [
    strand(194, (t) => {
      const angle = 1.92 * t - 0.28
      const r = 12 + 16 * t + 3 * sin(phase - t)
      return [r * cos(angle) + 1, 0.66 * r * sin(angle) + 9, 31 * sin(angle), 14 + (2 * t) / turn]
    }),
  ],

  // A shield with a curved crown and a tapered base.
  release: (phase) => [
    ring(146, (t) => [
      62 * sin(t) + 9 * sin(2 * t) + 5 * sin(3 * t) + 2 * sin(4 * t),
      -55 * cos(t) + 2 * cos(2 * t) - 2 * cos(3 * t) - 2,
      -34 * sin(t) + 16 * cos(t),
      17 + 2 * cos(t - phase),
    ]),
  ],

  dashboard: (phase) => [
    strand(122, (t) => [
      35 * (t - PI),
      (44 + 4 * cos(phase)) * sin(1.5 * t + 0.18 * sin(phase)) - 5,
      34 * cos(1.5 * t),
      19 + 3 * sin(2 * t - phase),
    ]),
  ],

  sandbox: (phase) => [
    strand(246, (t) => [
      (29 + 2 * sin(phase)) * (t - PI) + 17 * sin(3.5 * t),
      47 * cos(3.5 * t),
      42 * sin(3.5 * t),
      13,
    ]),
  ],

  workshop: (phase) => [
    ring(207, (t) => [
      34 * (sin(t) + 2 * sin(2 * t)),
      23 * (cos(t) - 2 * cos(2 * t)) + 11,
      -43 * sin(3 * t),
      16 + 2 * cos(3 * t - phase),
    ]),
  ],
} satisfies Record<string, (phase: number) => Tube[]>

export type Form = keyof typeof forms

export function ribs(form: Form, phase: number) {
  const tilt = (form === 'comparison' ? -0.225 : -0.085) + 0.035 * sin(phase)
  const c = cos(tilt)
  const s = sin(tilt)
  const pan = 0.11 * sin(phase)
  const lift = 0.07 * cos(phase)
  const project = ([x, y, z, radius]: Point) => ({
    x: c * x - s * y + z * pan,
    y: s * x + c * y + z * lift,
    z,
    radius,
  })
  return forms[form](phase)
    .flatMap(({ count, point, open }: Tube) =>
      Array.from({ length: count }, (_, index) => {
        const steps = open ? count - 1 : count
        const t = (turn * index) / steps
        const p = project(point(t))
        const next = project(point(t + 0.001))
        const dx = next.x - p.x,
          dy = next.y - p.y,
          dz = next.z - p.z
        const spacing = (Math.hypot(dx, dy) * turn) / (0.001 * steps)
        // Round the two ends of an open strand over its last few ribs.
        const end = open ? Math.min(index, steps - index) : Infinity
        return {
          ...p,
          radius: p.radius * (1 - 0.42 * Math.max(0, 1 - end / 3) ** 2),
          angle: Math.atan2(dy, dx),
          // Give even edge-on discs enough thickness to meet their neighbours.
          depth: Math.min(1, Math.hypot(dz / Math.hypot(dx, dy, dz), spacing / p.radius)),
        }
      }),
    )
    .sort((a, b) => a.z - b.z)
}
