import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { FrameStructure } from './types'
import { boxHeight, layoutStructure } from './structureLayout'
import './structureDiagram.css'

export function StructureDiagram({ structure }: { structure: FrameStructure }) {
  const id = useId()
  const viewport = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(false)
  const [available, setAvailable] = useState(0)
  const { nodes, focus, title, caption, direction } = structure
  const { boxes, edges, width, height } = useMemo(() => layoutStructure(nodes, direction), [nodes, direction])
  const focused = new Set(focus)
  const labels = new Map(nodes.map((node) => [node.id, node.label]))
  const maxHeight = 320
  const overflow = available > 0 && (width > available || height > maxHeight)
  const scale = fit && overflow ? Math.min(available / width, maxHeight / height, 1) : 1
  useLayoutEffect(() => {
    const el = viewport.current
    if (!el) return
    const resize = new ResizeObserver(() => setAvailable(el.clientWidth))
    resize.observe(el)
    return () => resize.disconnect()
  }, [])
  useLayoutEffect(() => {
    const el = viewport.current
    if (!el || !overflow || fit) return
    const current = boxes.filter((node) => focus.includes(node.id))
    if (!current.length) return
    const first = current.find((node) => node.id === focus[0]) ?? current[0]
    const left = Math.min(...current.map((n) => n.x - n.width / 2))
    const right = Math.max(...current.map((n) => n.x + n.width / 2))
    const top = Math.min(...current.map((n) => n.y)) - boxHeight / 2
    const bottom = Math.max(...current.map((n) => n.y)) + boxHeight / 2
    if (left < el.scrollLeft || right > el.scrollLeft + el.clientWidth) {
      const center = right - left < el.clientWidth ? (left + right) / 2 : first.x
      el.scrollLeft = center - el.clientWidth / 2
    }
    if (top < el.scrollTop || bottom > el.scrollTop + el.clientHeight) {
      const center = bottom - top < el.clientHeight ? (top + bottom) / 2 : first.y
      el.scrollTop = center - el.clientHeight / 2
    }
  }, [boxes, focus, overflow, fit, available])
  return (
    <figure className="structure-diagram">
      <div className="structure-heading">
        <h2 id={id + '-title'}>{title}</h2>
        {overflow && (
          <button type="button" aria-pressed={fit} onClick={() => setFit(!fit)}>
            {fit ? 'Read at full size' : 'Fit whole diagram'}
          </button>
        )}
      </div>
      <div className="structure-window" ref={viewport} tabIndex={overflow && !fit ? 0 : undefined}
        role="region" aria-label={title + ' diagram'} style={{ maxHeight }}>
        {nodes.length > 0 && <svg width={width * scale} height={height * scale}
          viewBox={`0 0 ${width} ${height}`} role="img"
          aria-labelledby={id + '-title'} aria-describedby={id + '-description'}>
          <desc id={id + '-description'}>
            {caption + ' ' + nodes.map((node) =>
              (focused.has(node.id) ? 'Highlighted: ' : '') + node.label +
              (node.children.length ? ' leads to ' + node.children.map((child) => labels.get(child)).join(', ') : '') + '.',
            ).join(' ')}
          </desc>
          <defs>
            {['ordinary', 'focused'].map((tone) => (
              <marker key={tone} id={id + '-' + tone} viewBox="0 0 8 8" refX="7" refY="4"
                markerWidth="5" markerHeight="5" orient="auto">
                <path d="M0 0 L8 4 L0 8 Z" className={'structure-arrow ' + tone} />
              </marker>
            ))}
          </defs>
          {edges.map(({ from, to, points }) => {
            const tone = focused.has(from) && focused.has(to) ? 'focused' : 'ordinary'
            return <polyline key={JSON.stringify([from, to])} points={points} className={'structure-edge ' + tone}
              markerEnd={`url(#${id}-${tone})`} />
          })}
          {boxes.map((node) => (
            <g key={node.id} className={'structure-node' + (focused.has(node.id) ? ' focused' : '')}
              transform={`translate(${node.x}, ${node.y})`}>
              <rect x={-node.width / 2} y={-boxHeight / 2} width={node.width} height={boxHeight} rx="6" />
              <text textAnchor="middle" dy=".35em">{node.label}</text>
            </g>
          ))}
        </svg>}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
