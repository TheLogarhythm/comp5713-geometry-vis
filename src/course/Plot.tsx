import { useId, useRef, type PointerEvent } from 'react'
import type { Mark } from './types'

function Shape({
  mark: m,
  pick,
  begin,
}: {
  mark: Mark
  pick?: (v: number) => void
  begin?: (e: PointerEvent<SVGGElement>, m: Mark) => void
}) {
  const ink =
    m.tone === 'active'
      ? 'var(--orange)'
      : m.tone === 'accent'
        ? 'var(--blue)'
        : m.tone === 'soft'
          ? 'var(--axis)'
          : m.tone === 'muted'
            ? 'var(--muted)'
            : 'var(--ink)'
  const points = m.points?.map((p) => p.join(',')).join(' ')
  const x = m.x ?? 0,
    y = m.y ?? 0
  const dash = m.dash ? '6 4' : undefined
  const common = {
    stroke: ink,
    strokeDasharray: dash,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    strokeWidth: m.tone === 'active' ? 2.8 : m.tone === 'accent' ? 2.1 : 1.6,
  }
  let shape
  if (m.kind === 'point')
    shape = (
      <>
        {m.tone === 'active' && (
          <circle cx={x} cy={y} r={(m.r ?? 4.6) + 4.5} fill={ink} fillOpacity={0.2} />
        )}
        <circle
          cx={x}
          cy={y}
          r={m.r ?? (m.tone === 'active' ? 5.2 : 4.4)}
          fill={ink}
          stroke="var(--surface)"
          strokeWidth="1.6"
        />
      </>
    )
  if (m.kind === 'line') shape = <line x1={x} y1={y} x2={m.x2} y2={m.y2} {...common} />
  if (m.kind === 'path') shape = <polyline points={points} fill="none" {...common} />
  if (m.kind === 'polygon')
    shape = (
      <polygon
        points={points}
        fill={ink}
        fillOpacity={m.tone === 'active' ? 0.22 : m.tone === 'accent' ? 0.13 : 0.08}
        {...common}
      />
    )
  if (m.kind === 'circle')
    shape = (
      <circle
        cx={x}
        cy={y}
        r={Math.max(0, m.r ?? 0)}
        fill={ink}
        fillOpacity={m.tone === 'active' ? 0.11 : 0.06}
        {...common}
      />
    )
  if (m.kind === 'rect')
    shape = (
      <rect
        x={x}
        y={y}
        width={Math.max(0, m.w ?? 0)}
        height={Math.max(0, m.h ?? 0)}
        rx={1.5}
        fill={ink}
        fillOpacity={m.tone === 'active' ? 0.2 : m.tone === 'accent' ? 0.12 : 0.07}
        {...common}
      />
    )
  const showLabel = m.label && (m.kind === 'point' || m.kind === 'text')
  const selectable = m.selectValue !== undefined && pick
  return (
    <g
      data-drag-axis={m.drag?.axis}
      pointerEvents={selectable || m.drag ? undefined : 'none'}
      style={{
        cursor: m.drag
          ? m.drag.axis === 'y'
            ? 'ns-resize'
            : 'ew-resize'
          : selectable
            ? 'pointer'
            : undefined,
        touchAction: m.drag ? 'none' : undefined,
      }}
      role={selectable ? 'button' : undefined}
      tabIndex={selectable ? 0 : undefined}
      aria-label={selectable ? 'Select ' + (m.label || 'region ' + m.selectValue) : undefined}
      onClick={selectable ? () => pick?.(m.selectValue!) : undefined}
      onKeyDown={
        selectable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                pick?.(m.selectValue!)
              }
            }
          : undefined
      }
      onPointerDown={m.drag ? (e) => begin?.(e, m) : undefined}
    >
      {(m.drag || selectable) && m.kind === 'point' && (
        <circle cx={x} cy={y} r={12} fill="transparent" />
      )}
      {shape}
      {showLabel && (
        <text
          x={x + (m.kind === 'point' ? 7 : 0)}
          y={y - (m.kind === 'point' ? 7 : 0)}
          fill={ink}
          className="plot-label"
        >
          {m.label}
        </text>
      )}
      {m.label && !showLabel && <title>{m.label}</title>}
    </g>
  )
}

export function Plot({
  marks,
  title,
  value,
  onValue,
}: {
  marks: Mark[]
  title: string
  value?: number
  onValue?: (v: number) => void
}) {
  const svg = useRef<SVGSVGElement>(null)
  const dragging = useRef<{
    pointer: number
    start: number
    value: number
    scale: number
    axis: 'x' | 'y'
  } | null>(null)
  function coordinate(e: PointerEvent<SVGElement>, axis: 'x' | 'y') {
    const matrix = svg.current?.getScreenCTM()
    return matrix ? new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())[axis] : 0
  }
  function begin(e: PointerEvent<SVGGElement>, m: Mark) {
    if (!m.drag || value === undefined || e.button !== 0) return
    dragging.current = {
      pointer: e.pointerId,
      start: coordinate(e, m.drag.axis),
      value,
      scale: m.drag.unitsPerPixel,
      axis: m.drag.axis,
    }
    svg.current?.setPointerCapture(e.pointerId)
  }
  const id = useId()
  return (
    <svg
      ref={svg}
      onLostPointerCapture={() => {
        dragging.current = null
      }}
      onPointerMove={(e) => {
        const d = dragging.current
        if (d && d.pointer === e.pointerId)
          onValue?.(d.value + (coordinate(e, d.axis) - d.start) * d.scale)
      }}
      className="course-plot"
      viewBox="0 0 600 340"
      role={marks.some((m) => m.drag || m.selectValue !== undefined) ? 'group' : 'img'}
      aria-label={title}
    >
      <defs>
        <pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".7" fill="var(--axis)" opacity=".47" />
        </pattern>
      </defs>
      <rect width="600" height="340" fill={'url(#' + id + ')'} />
      {marks.map((mark, i) => (
        <Shape key={i} mark={mark} pick={onValue} begin={begin} />
      ))}
    </svg>
  )
}
