import { useId, useRef } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { orient } from './algorithm'
import type { HullStep, Site } from './algorithm'

const scale = 66
const sx = (p: Site) => 153 + p.x * scale
const sy = (p: Site) => 337 - p.y * scale
const pointsAttr = (sites: Site[]) => sites.map((p) => `${sx(p)},${sy(p)}`).join(' ')
const snap = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Math.round(n * 4) / 4))

interface Props {
  sites: Site[]
  selected: string | null
  step: HullStep
  select: (id: string) => void
  move: (id: string, x: number, y: number) => void
  remove: (id: string) => void
}

export default function HullPlot({ sites, selected, step, select, move, remove }: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const moving = useRef<{ id: string; pointer: number; dx: number; dy: number } | null>(null)
  const pattern = useId()
  const desc = useId()

  function location(event: PointerEvent) {
    const matrix = svg.current?.getScreenCTM()
    return matrix
      ? new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
      : null
  }
  function begin(event: PointerEvent<SVGGElement>, p: Site) {
    if (event.button !== 0) return
    const cursor = location(event)
    if (!cursor) return
    select(p.id)
    event.currentTarget.focus()
    moving.current = {
      id: p.id,
      pointer: event.pointerId,
      dx: cursor.x - sx(p),
      dy: cursor.y - sy(p),
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function drag(event: PointerEvent<SVGSVGElement>) {
    const active = moving.current
    const cursor = location(event)
    if (!active || active.pointer !== event.pointerId || !cursor) return
    move(
      active.id,
      snap((cursor.x - active.dx - 153) / scale, -1.75, 6.25),
      snap((337 - cursor.y + active.dy) / scale, -0.5, 4.75),
    )
  }
  function keyboard(event: KeyboardEvent<SVGGElement>, p: Site) {
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-0.25, 0],
      ArrowRight: [0.25, 0],
      ArrowUp: [0, 0.25],
      ArrowDown: [0, -0.25],
    }
    if (event.key in delta) {
      event.preventDefault()
      event.stopPropagation()
      const [dx, dy] = delta[event.key]
      move(p.id, snap(p.x + dx, -1.75, 6.25), snap(p.y + dy, -0.5, 4.75))
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      event.stopPropagation()
      remove(p.id)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      event.stopPropagation()
      select(p.id)
    }
  }

  const chain = step.pass === 'Upper' ? step.upper : step.lower
  const candidate = step.candidate
  const tail = chain.at(-1)
  const drawCandidate = candidate && tail && tail.id !== candidate.id
  const isPolygon =
    step.hull &&
    step.hull.length >= 3 &&
    step.hull.some((p) => orient(step.hull![0], step.hull![1], p) !== 0)

  return (
    <div className="hull-figure">
      <svg
        ref={svg}
        className="hull-plot"
        viewBox="0 0 600 395"
        role="group"
        aria-label="Interactive Cartesian plot of the convex hull"
        aria-describedby={desc}
        onPointerMove={drag}
        onPointerUp={() => {
          moving.current = null
        }}
        onPointerCancel={() => {
          moving.current = null
        }}
      >
        <desc id={desc}>
          Drag a point, or focus one and use the arrow keys to move it by a quarter unit. Delete
          removes the focused point.
        </desc>
        <defs>
          <pattern id={pattern} x="21" y="7" width="33" height="33" patternUnits="userSpaceOnUse">
            <circle cx="0.9" cy="0.9" r="0.85" fill="var(--line)" />
          </pattern>
        </defs>
        <rect width="600" height="395" fill={`url(#${pattern})`} />
        <g className="hull-axes" aria-hidden="true">
          <path d="M22 337H578 M153 17V374" fill="none" />
          {[-1, 0, 1, 2, 3, 4, 5, 6].map((x) => (
            <g key={x}>
              <path d={`M${153 + x * scale} 334v6`} />
              <text x={153 + x * scale} y="356" textAnchor="middle">
                {x}
              </text>
            </g>
          ))}
          {[1, 2, 3, 4].map((y) => (
            <g key={y}>
              <path d={`M150 ${337 - y * scale}h6`} />
              <text x="139" y={341 - y * scale} textAnchor="end">
                {y}
              </text>
            </g>
          ))}
          <text x="580" y="329">
            x
          </text>
          <text x="164" y="24">
            y
          </text>
        </g>
        {step.triple.length === 3 && (
          <polygon className="hull-test-area" points={pointsAttr(step.triple)} />
        )}
        {step.hull ? (
          isPolygon ? (
            <polygon className="hull-boundary" points={pointsAttr(step.hull)} />
          ) : (
            <polyline className="hull-chain" points={pointsAttr(step.hull)} />
          )
        ) : (
          <>
            <polyline className="hull-chain" points={pointsAttr(step.upper)} />
            <polyline className="hull-chain" points={pointsAttr(step.lower)} />
          </>
        )}
        {drawCandidate && (
          <line
            key={`${tail.id}-${candidate.id}`}
            className="hull-candidate"
            x1={sx(tail)}
            y1={sy(tail)}
            x2={sx(candidate)}
            y2={sy(candidate)}
          />
        )}
        {sites.map((p) => {
          const active = p.id === candidate?.id
          const onChain = step.hull
            ? step.hull.some((v) => v.id === p.id)
            : step.upper.some((v) => v.id === p.id) || step.lower.some((v) => v.id === p.id)
          return (
            <g
              key={p.id}
              className={`hull-site${active ? ' active' : ''}${onChain ? ' on-chain' : ''}`}
              transform={`translate(${sx(p)} ${sy(p)})`}
              role="button"
              tabIndex={0}
              aria-label={`Point ${p.id} at (${p.x}, ${p.y})`}
              aria-pressed={selected === p.id}
              onFocus={() => select(p.id)}
              onKeyDown={(e) => keyboard(e, p)}
              onPointerDown={(e) => begin(e, p)}
            >
              <title>
                {p.id} ({p.x}, {p.y})
              </title>
              <circle r="17" fill="transparent" />
              {active && <circle className="hull-halo" r="12" />}
              <circle className="hull-dot" r="5" />
              <circle className="hull-focus-ring" r="9" />
              <text x="9" y="-10">
                {p.id}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="hull-key">
        <span>
          <i />
          Chain
        </span>
        <span>
          <i />
          Candidate
        </span>
        <span>Drag a point to edit</span>
      </div>
    </div>
  )
}
