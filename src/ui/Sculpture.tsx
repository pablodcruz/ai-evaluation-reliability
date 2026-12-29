import { Pause, Play } from 'lucide-preact'
import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import { z } from 'zod'
import { useDraft } from '../platform/session'
import type { Form } from './forms'
import { paint } from './paint'

const setting = z.object({ paused: z.boolean() })
const cycleMs = 18_000

function useMotion() {
  const [{ paused }, set] = useDraft('motion', setting, { paused: false })
  const reducedMotion = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)'), [])
  const [reduced, setReduced] = useState(reducedMotion.matches)
  useLayoutEffect(() => {
    const refresh = () => setReduced(reducedMotion.matches)
    reducedMotion.addEventListener('change', refresh)
    return () => reducedMotion.removeEventListener('change', refresh)
  }, [reducedMotion])
  return { paused, reduced, toggle: () => set({ paused: !paused }) }
}

export function MotionSetting() {
  const { paused, reduced, toggle } = useMotion()
  return reduced ? (
    <p>Header animations are off because your device requests reduced motion.</p>
  ) : (
    <div>
      <label class="inline motion-setting">
        <input type="checkbox" checked={!paused} onChange={toggle} />
        Animate header illustrations
      </label>
      <p class="small">You can also tap any orange illustration to pause or resume them all.</p>
    </div>
  )
}

export function Sculpture({ form }: { form: Form }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const elapsed = useRef(0)
  const [available, setAvailable] = useState(true)
  const { paused, reduced, toggle } = useMotion()
  const action = paused ? 'Resume header animations' : 'Pause header animations'
  useLayoutEffect(() => {
    const node = canvas.current
    if (!node) return
    const ctx = node.getContext('2d')
    if (!ctx) {
      setAvailable(false)
      return
    }

    // Use the visible time only. Pausing, scrolling away or switching tabs freezes this pose.
    const draw = () => paint(ctx, form, (elapsed.current / cycleMs) * 2 * Math.PI)
    const resize = () => {
      const width = Math.min(840, node.clientWidth * 3)
      if (!width || node.width === width) return
      node.width = width
      node.height = Math.round((width * 176) / 280)
      draw()
    }
    const size = new ResizeObserver(resize)
    size.observe(node)
    resize()
    if (paused || reduced) return () => size.disconnect()

    let visible = false
    let frame = 0
    let last = 0
    const tick = (time: number) => {
      if (time - last >= 1000 / 24) {
        elapsed.current = (elapsed.current + Math.min(100, time - last)) % cycleMs
        last = time
        draw()
      }
      frame = requestAnimationFrame(tick)
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      if (visible && node.isConnected && !document.hidden) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    view.observe(node)
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      view.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [form, paused, reduced])
  if (!available) return null
  return (
    <div class="sculpture" data-form={form}>
      <canvas ref={canvas} aria-hidden="true" width="280" height="176" />
      {!reduced && (
        <button type="button" onClick={toggle} aria-label={action} title={action}>
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      )}
    </div>
  )
}
