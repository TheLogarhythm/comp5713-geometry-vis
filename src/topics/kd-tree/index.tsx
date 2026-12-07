import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { Example } from '../../player/Example'
import { buildTree, rangeQuery } from './algorithm'
import type { Frame, KdNode, Rect, Site } from './algorithm'
import source from './algorithm.ts?raw'
import './style.css'

import { domain, simpleSites, clusteredSites, simpleQueries, challengeQueries } from './cases'
import type { Difficulty } from '../../course/types'

function flatten(node: KdNode): KdNode[] {
  return [node, ...(node.children?.flatMap(flatten) ?? [])]
}

const bounded = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))
const X = (x: number) => 45 + 4.6 * x
const Y = (y: number) => 309 - 4.6 * y
const gridX = Array.from({ length: 11 }, (_, i) => i * 10)
const gridY = Array.from({ length: 7 }, (_, i) => i * 10)
function svgRect(cell: Rect) {
  return {
    x: X(cell.left),
    y: Y(cell.top),
    width: X(cell.right) - X(cell.left),
    height: Y(cell.bottom) - Y(cell.top),
  }
}
type Grip = 'move' | 'lower' | 'upper'
function shiftRect(box: Rect, grip: Grip, dx: number, dy: number): Rect {
  if (grip === 'lower')
    return {
      ...box,
      left: bounded(box.left + dx, 0, box.right - 1),
      bottom: bounded(box.bottom + dy, 0, box.top - 1),
    }
  if (grip === 'upper')
    return {
      ...box,
      right: bounded(box.right + dx, box.left + 1, 100),
      top: bounded(box.top + dy, box.bottom + 1, 60),
    }
  const x = bounded(dx, -box.left, 100 - box.right)
  const y = bounded(dy, -box.bottom, 60 - box.top)
  return { left: box.left + x, right: box.right + x, bottom: box.bottom + y, top: box.top + y }
}
type Waypoint = { id: number; grip: Grip; x: number; y: number; box: Rect }

function Plot({
  box,
  frame,
  change,
  sites,
  nodes,
}: {
  box: Rect
  frame: Frame
  change: (b: Rect) => void
  sites: Site[]
  nodes: KdNode[]
}) {
  const svg = useRef<SVGSVGElement>(null)
  const drag = useRef<Waypoint | null>(null)
  function position(event: PointerEvent<SVGElement>) {
    const transform = svg.current?.getScreenCTM()
    if (!transform) return null
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse())
    return { x: (p.x - 45) / 4.6, y: (309 - p.y) / 4.6 }
  }
  function begin(event: PointerEvent<SVGElement>, grip: Grip) {
    const p = position(event)
    if (!p || !svg.current) return
    drag.current = { id: event.pointerId, grip, ...p, box }
    svg.current.setPointerCapture(event.pointerId)
  }
  function move(event: PointerEvent<SVGElement>) {
    const d = drag.current,
      p = position(event)
    if (d && p && d.id === event.pointerId)
      change(shiftRect(d.box, d.grip, Math.round(p.x - d.x), Math.round(p.y - d.y)))
  }
  function key(event: KeyboardEvent<SVGElement>, grip: Grip) {
    const direction: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    }
    const delta = direction[event.key]
    if (!delta) return
    event.preventDefault()
    event.stopPropagation()
    const step = event.shiftKey ? 5 : 1
    change(shiftRect(box, grip, delta[0] * step, delta[1] * step))
  }
  const current = frame.node
  return (
    <div className="kd-plot">
      <svg
        className="kd-plot-svg"
        ref={svg}
        viewBox="0 0 538 340"
        aria-label={
          'Spatial partitions of ' + sites.length + ' sites and a movable query rectangle'
        }
        onPointerMove={move}
        onLostPointerCapture={() => {
          drag.current = null
        }}
        onPointerUp={() => {
          drag.current = null
        }}
        onPointerCancel={() => {
          drag.current = null
        }}
      >
        <rect {...svgRect(domain)} className="kd-domain" />
        <g className="kd-grid">
          {gridX.map((x) => (
            <line key={x} x1={X(x)} x2={X(x)} y1={Y(60)} y2={Y(0)} />
          ))}
          {gridY.map((y) => (
            <line key={y} x1={X(0)} x2={X(100)} y1={Y(y)} y2={Y(y)} />
          ))}
        </g>
        <g className="kd-ticks">
          {gridX
            .filter((x) => x % 20 === 0)
            .map((x) => (
              <text key={x} x={X(x)} y={Y(0) + 17} textAnchor="middle">
                {x}
              </text>
            ))}
          {gridY
            .filter((y) => y % 20 === 0)
            .map((y) => (
              <text key={y} x={X(0) - 9} y={Y(y) + 4} textAnchor="end">
                {y}
              </text>
            ))}
        </g>
        {current && <rect {...svgRect(current.cell)} className="kd-current-region" />}
        <g className="kd-splits">
          {nodes
            .filter((n) => n.children)
            .map((n) => {
              const s = n.split!,
                c = n.cell
              return n.axis === 'x' ? (
                <line
                  key={n.id}
                  className={n === current ? 'kd-active-split' : ''}
                  x1={X(s)}
                  x2={X(s)}
                  y1={Y(c.bottom)}
                  y2={Y(c.top)}
                />
              ) : (
                <line
                  key={n.id}
                  className={n === current ? 'kd-active-split' : ''}
                  x1={X(c.left)}
                  x2={X(c.right)}
                  y1={Y(s)}
                  y2={Y(s)}
                />
              )
            })}
        </g>
        <rect
          {...svgRect(box)}
          className="kd-query"
          tabIndex={0}
          aria-label="Move query rectangle with arrow keys"
          onKeyDown={(e) => key(e, 'move')}
          onPointerDown={(e) => begin(e, 'move')}
        />
        <g pointerEvents="none">
          {sites.map((s) => (
            <g
              key={s.id}
              className={frame.reported.includes(s.id) ? 'kd-site kd-reported' : 'kd-site'}
            >
              {current?.site?.id === s.id && (
                <circle className="kd-focus-ring" cx={X(s.x)} cy={Y(s.y)} r="9" />
              )}
              <circle className="kd-site-dot" cx={X(s.x)} cy={Y(s.y)} r="4.5" />
              <title>
                {s.id} ({s.x}, {s.y})
              </title>
              {(sites.length <= 10 ||
                current?.site?.id === s.id ||
                frame.reported.includes(s.id)) && (
                <text x={X(s.x) + 8} y={Y(s.y) - 5}>
                  {s.id}
                </text>
              )}
            </g>
          ))}
        </g>
        {(['lower', 'upper'] as const).map((grip) => (
          <g
            key={grip}
            className="kd-handle"
            tabIndex={0}
            aria-label={
              'Resize ' +
              (grip === 'lower' ? 'lower left' : 'upper right') +
              ' query corner with arrow keys'
            }
            transform={
              'translate(' +
              X(grip === 'lower' ? box.left : box.right) +
              ' ' +
              Y(grip === 'lower' ? box.bottom : box.top) +
              ')'
            }
            onKeyDown={(e) => key(e, grip)}
            onPointerDown={(e) => begin(e, grip)}
          >
            <rect x="-11" y="-11" width="22" height="22" fill="transparent" />
            <rect className="kd-grip-dot" x="-4" y="-4" width="8" height="8" rx="1.5" />
          </g>
        ))}
      </svg>
      <div className="kd-legend">
        <span>
          <i className="kd-key-query" />
          Query rectangle
        </span>
        <span>
          <i className="kd-key-cell" />
          Current cell
        </span>
        <span>
          <i className="kd-key-site" />
          Reported site
        </span>
      </div>
    </div>
  )
}

function TreeState({ frame, root }: { frame: Frame; root: KdNode }) {
  // A local four-level window keeps leaf labels readable in the 32-site case.
  let visible = root
  const activeId = frame.node?.id ?? 'R'
  while (activeId.length - visible.id.length > 3 && visible.children) {
    visible = visible.children[Number(activeId[visible.id.length])]
  }
  const nodes: KdNode[] = []
  const centers = new Map<string, number>()
  function layout(n: KdNode, depth: number, left: number, right: number) {
    nodes.push(n)
    centers.set(n.id, (left + right) / 2)
    if (depth < 3 && n.children) {
      const mid = (left + right) / 2
      layout(n.children[0], depth + 1, left, mid)
      layout(n.children[1], depth + 1, mid, right)
    }
  }
  layout(visible, 0, 0, 320)
  const row = (n: KdNode) => 15 + 29 * (n.id.length - visible.id.length)
  return (
    <div className="kd-state">
      <div className="kd-metrics">
        <span>
          <b>{frame.visited.length}</b> nodes tested
        </span>
        <span>
          <b>{frame.reported.length}</b> reported
        </span>
      </div>
      <svg
        viewBox="0 0 317 122"
        role="img"
        aria-label={
          'Search tree. Current node ' +
          (frame.node?.id ?? 'none') +
          '. Reported sites ' +
          (frame.reported.join(', ') || 'none')
        }
      >
        <g className="kd-connectors">
          {nodes.map((n) =>
            n.children
              ?.filter((child) => centers.has(child.id))
              .map((child) => (
                <line
                  key={child.id}
                  x1={centers.get(n.id)}
                  y1={row(n)}
                  x2={centers.get(child.id)}
                  y2={row(child)}
                />
              )),
          )}
        </g>
        {nodes.map((n) => (
          <g
            key={n.id}
            className={
              'kd-tree-node' +
              (frame.visited.includes(n.id) ? ' visited' : '') +
              (n.site && frame.reported.includes(n.site.id) ? ' reported' : '') +
              (frame.node === n ? ' current' : '')
            }
          >
            <title>
              {n.site
                ? 'Site ' + n.site.id
                : 'Cell ' + n.id + ', split at ' + n.axis + ' = ' + n.split}
            </title>
            <rect
              x={centers.get(n.id)! - (n.site ? 10 : 18)}
              y={row(n) - 9}
              width={n.site ? 20 : 36}
              height="18"
              rx={n.site ? 9 : 3}
            />
            <text x={centers.get(n.id)} y={row(n) + 3.5} textAnchor="middle">
              {n.site?.id ?? n.axis + ' ' + n.split}
            </text>
          </g>
        ))}
      </svg>
      <p className="kd-output">
        At a fork, read the split coordinate. The left branch takes the lower half and the right
        branch the upper half. Leaf labels match the sites on the map.
      </p>
      {nodes.some((n) => n.children?.some((child) => !centers.has(child.id))) && (
        <p className="kd-output">
          Showing the subtree rooted at {visible.id}. Some branches continue below the last row.
        </p>
      )}
      <div className="kd-output">
        Output <strong>{frame.reported.join(' · ') || '∅'}</strong>
      </div>
    </div>
  )
}

const pseudocode = [
  'visit(node, query)',
  '  if disjoint(node.cell, query): return',
  '  if query contains node.cell: report subtree; return',
  '  if leaf: report site if inside query; return',
  '  visit(left, query); visit(right, query)',
  'return all reported sites',
]
const notes = [
  {
    title: 'Input',
    body: 'The first split separates smaller and larger x coordinates. The next splits use y. Continue alternating until each leaf holds a single site.',
  },
  {
    title: 'Why it works',
    body: 'Each cell encloses all sites in its subtree. A disjoint cell contributes nothing. An enclosed cell contributes every descendant, and a partially covered leaf needs an exact point test. Points on the query boundary count.',
  },
  {
    title: 'Complexity',
    body: 'With distinct split coordinates, a balanced 2D k-d tree answers a rectangle query in O(√n + k) time and uses O(n) tree space, where k is the output size. The displayed count measures cell comparisons. Emitting an accepted subtree also costs time proportional to its output. Recording each playback snapshot adds teaching overhead.',
  },
  {
    title: 'Review 07',
    body: 'Try the All sites preset. The root cell fits inside the query, so one cell comparison reports every site. The course exercise generalizes the bound to O(n^(1−1/d) + k) in fixed dimension d ≥ 2. In one dimension the usual bound is O(log n + k).',
  },
]
export default function KdTree({ difficulty = 'simple' }: { difficulty?: Difficulty }) {
  const challenge = difficulty === 'challenge'
  const sites = challenge ? clusteredSites : simpleSites
  const presets: Record<string, { label: string; box: Rect }> = challenge
    ? challengeQueries
    : simpleQueries
  const initial = challenge ? 'cluster' : 'exercise'
  const root = useMemo(() => buildTree(sites, domain)!, [sites])
  const nodes = useMemo(() => flatten(root), [root])
  const [box, setBox] = useState<Rect>(presets[initial].box)
  const [preset, setPreset] = useState(initial)
  const steps = useMemo(() => rangeQuery(root, box), [root, box])
  const resetKey = [box.left, box.right, box.bottom, box.top].join('/')
  function change(next: Rect) {
    if (
      box.left === next.left &&
      box.right === next.right &&
      box.bottom === next.bottom &&
      box.top === next.top
    )
      return
    setBox(next)
    setPreset('custom')
  }
  const boundInput = (name: keyof Rect, label: string, min: number, max: number) => (
    <label key={name}>
      {label}
      <input
        aria-label={label}
        type="number"
        value={box[name]}
        min={min}
        max={max}
        onChange={(e) => {
          if (e.target.value !== '')
            change({ ...box, [name]: bounded(Math.round(Number(e.target.value)), min, max) })
        }}
      />
    </label>
  )
  return (
    <Example
      title="k-d Tree Range Search"
      lecture="Lecture 04"
      question="Which sites fall inside the rectangle, and which branches can we skip?"
      steps={steps}
      pseudocode={pseudocode}
      source={source}
      resetKey={resetKey}
      actionLabel="Next prune"
      keyStep={(i) => steps[i].action === 'prune'}
      canvas={(i) => (
        <Plot sites={sites} nodes={nodes} box={box} frame={steps[i]} change={change} />
      )}
      state={(i) => <TreeState root={root} frame={steps[i]} />}
      notes={notes}
      controls={
        <div className="kd-controls">
          <label>
            Query preset{' '}
            <select
              value={preset}
              onChange={(e) => {
                setPreset(e.target.value)
                setBox(presets[e.target.value].box)
              }}
            >
              {Object.entries(presets).map(([k, p]) => (
                <option key={k} value={k}>
                  {p.label}
                </option>
              ))}
              {preset === 'custom' && <option value="custom">Custom query</option>}
            </select>
          </label>
          <details>
            <summary>Query bounds</summary>
            <div className="kd-fields">
              {boundInput('left', 'Minimum x', 0, box.right - 1)}
              {boundInput('right', 'Maximum x', box.left + 1, 100)}
              {boundInput('bottom', 'Minimum y', 0, box.top - 1)}
              {boundInput('top', 'Maximum y', box.bottom + 1, 60)}
            </div>
          </details>
          <span className="kd-tip">
            Drag the rectangle to move it or a square handle to resize it. Use arrow keys for fine
            adjustments.
          </span>
        </div>
      }
    />
  )
}
