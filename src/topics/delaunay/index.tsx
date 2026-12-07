import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { Example } from '../../player/Example'
import { isConvexCyclic, localEdgeFlip } from './edgeFlip'
import type { Point } from './edgeFlip'
import { standaloneSource } from '../../course/middle/source'
import predicateSource from '../../geometry/incircle.ts?raw'
import edgeSource from './edgeFlip.ts?raw'
import './lesson.css'

const source = standaloneSource(predicateSource, edgeSource)

const A = { x: 0, y: 0 },
  B = { x: 2, y: 0 },
  C = { x: 2, y: 2 }
const presets = [
  { label: 'Companion E9', d: { x: 0, y: 1 } },
  { label: 'Cocircular square', d: { x: 0, y: 2 } },
  { label: 'Exterior site', d: { x: -0.75, y: 1.5 } },
]
const pseudocode = [
  'require a strictly convex cycle A, B, C, D',
  'circle ← circumcircle(A, B, C)',
  'side ← incircle(A, B, C, D)',
  'if side = inside: replace AC with BD',
  'else: retain AC (including a tie)',
  'test the opposite site of the retained edge',
]
const notes = [
  {
    title: 'Input',
    body: 'Start with triangles ABC and ACD sharing diagonal AC. All three corners of ABC lie on the dashed circle. D is the one vertex left to test.',
  },
  {
    title: 'Why it works',
    body: 'An interior edge is locally Delaunay when the opposite vertex lies outside or on the circumcircle of its adjacent triangle. The incircle determinant changes sign with triangle orientation, so the implementation accounts for winding.',
  },
  {
    title: 'Cost',
    body: 'A single edge test and flip take O(1) time and O(1) extra space. A full triangulation needs further tests on neighboring edges.',
  },
  {
    title: 'Companion E9 · Review 16',
    body: 'For Companion E9, O = (1, 1) and D = (0, 1). The squared distance OD² is 1 and the squared radius is 2, so D is inside. Flip to BD. Move D to (0, 2) and both squared distances become 2.',
  },
]
const number = (value: number) => String(Number(value.toFixed(3)))
const coords = (p: Point) => '(' + number(p.x) + ', ' + number(p.y) + ')'
const scale = 73,
  ox = 238,
  oy = 233
const sx = (x: number) => ox + x * scale
const sy = (y: number) => oy - y * scale
const svgPoint = (point: Point) => sx(point.x) + ',' + sy(point.y)
const snap = (n: number) => Math.round(n * 4) / 4
type Phase = 'input' | 'circle' | 'test' | 'edge' | 'verify'
type Result = ReturnType<typeof localEdgeFlip>

function getSteps(result: Result, d: Point) {
  const o = result.firstCircle
  const distance2 = (d.x - o.x) ** 2 + (d.y - o.y) ** 2
  const radius2 = (A.x - o.x) ** 2 + (A.y - o.y) ** 2
  const comparison = result.position === 'inside' ? '<' : result.position === 'on' ? '=' : '>'
  const distanceTest = `OD² = ${distance2} ${comparison} r² = ${radius2}. `
  const entry = (line: number, phase: Phase, message: string) => ({ line, phase, message })
  const testMessage = {
    inside: 'D lies inside the circle through ABC. AC fails the local Delaunay test.',
    outside: 'D lies outside the circle through ABC. AC satisfies the local Delaunay test.',
    on: 'D lies on the circle through ABC. Both diagonals satisfy the local Delaunay test.',
  }[result.position]
  const flip = result.diagonal === 'BD'
  const verify = flip
    ? 'The circle through ABD leaves C outside. Reversing this flip would reintroduce the violation.'
    : result.position === 'on'
      ? 'All four sites are cocircular. Flipping between AC and BD gives no strict improvement.'
      : 'D is outside the circle through ABC, confirming that AC is locally Delaunay.'
  return [
    entry(0, 'input', 'The vertices form a convex quadrilateral. Start with the diagonal AC.'),
    entry(
      1,
      'circle',
      'Draw the circle through A, B and C. Its center O is ' + coords(o) + '. Compare OD with the radius to decide whether D is inside.',
    ),
    entry(2, 'test', distanceTest + testMessage),
    entry(
      flip ? 3 : 4,
      'edge',
      flip
        ? 'Flip AC to BD. The two neighboring triangles become ABD and BCD.'
        : 'Keep AC. Only a strictly interior fourth point triggers a flip.',
    ),
    entry(5, 'verify', verify),
  ]
}

function Diagram({
  d,
  move,
  phase,
  result,
}: {
  d: Point
  move: (p: Point) => void
  phase: Phase
  result: Result
}) {
  const svg = useRef<SVGSVGElement>(null)
  const pointer = useRef<number | null>(null)
  const startDrag = (event: PointerEvent<SVGGElement>) => {
    if (pointer.current !== null || event.button !== 0) return
    pointer.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const drag = (event: PointerEvent<SVGGElement>) => {
    if (pointer.current !== event.pointerId) return
    const matrix = svg.current?.getScreenCTM()
    if (!matrix) return
    const pos = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
    move({ x: (pos.x - ox) / scale, y: (oy - pos.y) / scale })
  }
  const nudge = (event: KeyboardEvent<SVGGElement>) => {
    const offsets: Record<string, [number, number]> = {
      ArrowLeft: [-0.25, 0],
      ArrowRight: [0.25, 0],
      ArrowUp: [0, 0.25],
      ArrowDown: [0, -0.25],
    }
    const offset = offsets[event.key]
    if (!offset) return
    event.preventDefault()
    event.stopPropagation()
    move({ x: d.x + offset[0], y: d.y + offset[1] })
  }
  const finalEdge = phase === 'edge' || phase === 'verify'
  const useBD = finalEdge && result.diagonal === 'BD'
  const circle = phase === 'verify' ? result.finalCircle : result.firstCircle
  const showCircle = phase === 'circle' || phase === 'test' || phase === 'verify'
  const circleTriangle = phase === 'verify' && useBD ? 'ABD' : 'ABC'
  const tested = phase === 'test' ? 'D' : phase === 'verify' ? (useBD ? 'C' : 'D') : ''
  const vertices = [
    { label: 'A', point: A, dx: -12, dy: 22 },
    { label: 'B', point: B, dx: 13, dy: 19 },
    { label: 'C', point: C, dx: 15, dy: -9 },
    { label: 'D', point: d, dx: -17, dy: -13 },
  ]
  return (
    <div className="df-diagram">
      <svg ref={svg} viewBox="0 0 600 336" role="group" aria-label="Interactive Delaunay edge flip">
        <title>Convex quadrilateral with diagonal {useBD ? 'BD' : 'AC'}</title>
        <desc>
          Drag D or focus it and use the arrow keys. Coordinates use a vertical axis that increases
          upward.
        </desc>
        <defs>
          <pattern
            id="df-dots"
            x={ox}
            y={oy}
            width={scale / 2}
            height={scale / 2}
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="1" fill="var(--line)" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="600" height="336" fill="url(#df-dots)" />
        <g className="df-axes">
          <path d={'M12 ' + oy + ' H588 M' + ox + ' 12 V324'} />
          <text x="577" y={oy - 8}>
            x
          </text>
          <text x={ox + 9} y="20">
            y
          </text>
        </g>
        <polygon className="df-region" points={[A, B, C, d].map(svgPoint).join(' ')} />
        {showCircle && (
          <g key={circleTriangle} className="df-reveal">
            <circle
              className="df-circumcircle"
              cx={sx(circle.x)}
              cy={sy(circle.y)}
              r={circle.radius * scale}
            />
            {tested && <line className="df-distance" x1={sx(circle.x)} y1={sy(circle.y)}
              x2={sx(tested === 'C' ? C.x : d.x)} y2={sy(tested === 'C' ? C.y : d.y)} />}
            <path
              className="df-center"
              d={
                'M' +
                (sx(circle.x) - 4) +
                ' ' +
                sy(circle.y) +
                'h8 M' +
                sx(circle.x) +
                ' ' +
                (sy(circle.y) - 4) +
                'v8'
              }
            />
            <text x={sx(circle.x) + 8} y={sy(circle.y) + 15} className="df-center-label">O</text>
          </g>
        )}
        {phase === 'edge' && useBD && (
          <line className="df-old-edge" x1={sx(A.x)} y1={sy(A.y)} x2={sx(C.x)} y2={sy(C.y)} />
        )}
        <line
          key={useBD ? 'BD' : 'AC'}
          className="df-diagonal"
          pathLength="1"
          x1={sx(useBD ? B.x : A.x)}
          y1={sy(useBD ? B.y : A.y)}
          x2={sx(useBD ? d.x : C.x)}
          y2={sy(useBD ? d.y : C.y)}
        />
        {vertices.map(({ point, label, dx, dy }) => {
          const movable = label === 'D'
          return (
            <g
              key={label}
              transform={'translate(' + svgPoint(point) + ')'}
              className={movable ? 'df-site df-mobile-site' : 'df-site'}
              tabIndex={movable ? 0 : undefined}
              role={movable ? 'group' : undefined}
              aria-label={
                movable ? 'Point D at ' + coords(d) + '. Use arrow keys to move.' : undefined
              }
              onKeyDown={movable ? nudge : undefined}
              onPointerDown={movable ? startDrag : undefined}
              onPointerMove={movable ? drag : undefined}
              onLostPointerCapture={
                movable
                  ? () => {
                      pointer.current = null
                    }
                  : undefined
              }
            >
              <title>
                {label} {coords(point)}
              </title>
              {movable && <circle r="20" fill="transparent" />}
              {movable && <circle r="11" className="df-handle" />}
              {tested === label && <circle r={movable ? 16 : 12} className="df-target" />}
              <circle r={movable ? 6 : 5} className="df-vertex" />
              <text x={dx} y={dy} textAnchor="middle">
                {label}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="df-caption">
        <span>
          <i className="df-key-edge" />
          Diagonal {useBD ? 'BD' : 'AC'}
        </span>
        {showCircle && (
          <span>
            <i className="df-key-circle" />
            Circle through {circleTriangle}
          </span>
        )}
        <span className="df-coords">D {coords(d)}</span>
      </div>
    </div>
  )
}

export default function Delaunay() {
  const [d, setD] = useState<Point>(presets[0].d)
  const [version, setVersion] = useState(0)
  const result = useMemo(() => localEdgeFlip(A, B, C, d), [d])
  const steps = useMemo(() => getSteps(result, d), [result, d])
  const preset = presets.findIndex((p) => p.d.x === d.x && p.d.y === d.y)
  const move = (p: Point) => {
    const next = {
      x: snap(Math.max(-2, Math.min(1.75, p.x))),
      y: snap(Math.max(0.25, Math.min(2.75, p.y))),
    }
    if ((d.x !== next.x || d.y !== next.y) && isConvexCyclic(A, B, C, next)) setD(next)
  }
  const reset = (i: number) => {
    setD(presets[i].d)
    setVersion((v) => v + 1)
  }
  return (
    <Example
      title="Delaunay edge flip"
      lecture="Lecture 12 · Delaunay triangulation II"
      question="When should the diagonal of a convex quadrilateral flip?"
      steps={steps}
      pseudocode={pseudocode}
      source={source}
      notes={notes}
      initialStep={1}
      resetKey={String(version)}
      controls={
        <div className="df-controls">
          <label>
            Preset{' '}
            <select value={preset} onChange={(e) => reset(Number(e.target.value))}>
              {preset < 0 && (
                <option value="-1" disabled>
                  Custom position
                </option>
              )}
              {presets.map((p, i) => (
                <option value={i} key={p.label}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <span>Drag D or focus it and use the arrow keys.</span>
        </div>
      }
      canvas={(i) => <Diagram d={d} move={move} phase={steps[i].phase} result={result} />}
      state={(i) => {
        const phase = steps[i].phase
        const final = phase === 'verify',
          after = final || phase === 'edge'
        const circle = final ? result.finalCircle : result.firstCircle
        const side = final ? result.finalPosition : result.position
        const site = final && result.diagonal === 'BD' ? 'C' : 'D'
        return (
          <dl className="df-state">
            <div>
              <dt>Diagonal</dt>
              <dd>{after ? result.diagonal : 'AC'}</dd>
            </div>
            {phase !== 'input' && (
              <div>
                <dt>Circle center</dt>
                <dd>{coords(circle)}</dd>
              </div>
            )}
            {phase !== 'input' && (
              <div>
                <dt>Radius</dt>
                <dd>{number(circle.radius)}</dd>
              </div>
            )}
            {(phase === 'test' || phase === 'verify' || phase === 'edge') && (
              <div>
                <dt>Point {site}</dt>
                <dd>
                  {side === 'on' ? 'On the circle' : side === 'inside' ? 'Inside' : 'Outside'}
                </dd>
              </div>
            )}
          </dl>
        )
      }}
    />
  )
}
