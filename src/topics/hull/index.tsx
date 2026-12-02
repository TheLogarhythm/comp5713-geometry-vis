import { useMemo, useState } from 'react'
import { Example } from '../../player/Example'
import { hullTrace } from './algorithm'
import type { Site } from './algorithm'
import source from './algorithm.ts?raw'
import HullPlot from './HullPlot'
import './hull.css'
import { challengePoints } from './challenge'
import type { Difficulty } from '../../course/types'

function label(index: number): string {
  let name = ''
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    name = String.fromCharCode(65 + ((n - 1) % 26)) + name
  }
  return name
}
function sites(xy: number[][]): Site[] {
  return xy.map(([x, y], i) => ({ id: label(i), x, y }))
}

const presets = {
  exercise: {
    name: 'Companion E1',
    points: sites([
      [0, 0],
      [1, 3],
      [2, 1],
      [3, 4],
      [4, 0],
    ]),
  },
  challenge: { name: 'Cascading pops · 22 sites', points: challengePoints },
  boundary: {
    name: 'Collinear boundary',
    points: sites([
      [0, 0],
      [0, 2],
      [0, 4],
      [2, 4],
      [4, 4],
      [4, 0],
      [2, 1],
    ]),
  },
  line: {
    name: 'A single line',
    points: sites([
      [0, 0],
      [1, 1],
      [2, 2],
      [3, 3],
      [4, 4],
    ]),
  },
}
type Preset = keyof typeof presets

const notes = [
  {
    title: 'Companion E1',
    body: 'Start with A(0, 0), B(1, 3), C(2, 1), D(3, 4), and E(4, 0). Predict the upper chain after inserting D, then step forward to check it.',
  },
  {
    title: 'The turn test',
    body: 'orient(a, b, c) = (bₓ − aₓ)(cᵧ − aᵧ) − (bᵧ − aᵧ)(cₓ − aₓ). A positive value is a left turn, a negative value is a right turn, and zero means the sites lie on one line.',
  },
  {
    title: 'Why the pop is safe',
    body: 'Each scan keeps a clockwise chain. When a new point creates a left turn at the end, the middle point falls on the interior side of the chord joining its two neighbors. Removing it restores the turn condition at that position. A zero turn is collinear; the boundary option decides whether to keep that site.',
  },
  {
    title: 'Cost and input',
    body: 'Sorting n sites costs O(n log n). Each distinct site enters and leaves each stack at most once, so the scans take O(n) time and O(n) space. The player separately saves snapshots for rewind. Coincident sites count once.',
  },
]

export default function Hull({ difficulty = 'simple' }: { difficulty?: Difficulty }) {
  const start = difficulty === 'challenge' ? 'challenge' : 'exercise'
  const [preset, setPreset] = useState<Preset>(start)
  const [points, setPoints] = useState<Site[]>(presets[start].points)
  const [keepBoundary, setKeepBoundary] = useState(false)
  const [selected, select] = useState<string | null>(null)
  const [revision, setRevision] = useState(0)
  const trace = useMemo(() => hullTrace(points, keepBoundary), [points, keepBoundary])
  const firstDecision = trace.findIndex(
    (s) => s.line === 4 && s.triple.map((p) => p.id).join('') === 'BCD',
  )
  const initialStep =
    firstDecision >= 0
      ? firstDecision
      : Math.max(
          0,
          trace.findIndex((s) => s.line === 4),
        )
  const picked = points.find((p) => p.id === selected)

  function load(id: Preset) {
    setPreset(id)
    setPoints(presets[id].points)
    select(null)
    setRevision((n) => n + 1)
  }
  function move(id: string, x: number, y: number) {
    setPoints((old) =>
      old.some((p) => p.id === id && (p.x !== x || p.y !== y))
        ? old.map((p) => (p.id === id ? { ...p, x, y } : p))
        : old,
    )
  }
  function remove(id: string) {
    setPoints((old) => old.filter((p) => p.id !== id))
    select(null)
  }
  function add() {
    let i = 0
    while (points.some((p) => p.id === label(i))) i++
    let x = 2.5,
      y = 2
    // Try the quarter-unit grid before allowing coincident sites.
    for (let j = 0; j < 640 && points.some((p) => p.x === x && p.y === y); j++) {
      x = -1.25 + (j % 32) * 0.25
      y = -0.25 + (Math.floor(j / 32) % 20) * 0.25
    }
    const p = { id: label(i), x, y }
    setPoints((old) => [...old, p])
    select(p.id)
  }

  const code = [
    'P ← distinct sites sorted by (x, y)',
    'if |P| ≤ 1: return P',
    'for each empty stack S in [upper, lower]:',
    '    for p in (P if S is upper else reverse(P)):',
    `        while |S| ≥ 2 and orient(S[-2], S[-1], p) ${keepBoundary ? '>' : '≥'} 0:`,
    '            pop(S)',
    '        push(S, p)',
    `if all collinear: return ${keepBoundary ? 'P' : '[first(P), last(P)]'}`,
    'return upper[:-1] + lower[:-1]',
  ]

  return (
    <Example
      title="2D Convex Hull"
      lecture="Lecture 01"
      question="Which points stay on the upper chain?"
      steps={trace}
      pseudocode={code}
      source={source}
      initialStep={
        preset === 'challenge'
          ? Math.max(
              0,
              trace.findIndex((s) => s.line === 4 && s.candidate?.id === 'O'),
            )
          : initialStep
      }
      actionLabel="Next pop"
      keyStep={(i) => trace[i].line === 5}
      resetKey={JSON.stringify([points, keepBoundary, revision])}
      notes={notes}
      controls={
        <div className="hull-controls">
          <label className="hull-preset">
            Point set{' '}
            <select value={preset} onChange={(e) => load(e.target.value as Preset)}>
              {Object.entries(presets).map(([id, entry]) => (
                <option key={id} value={id}>
                  {entry.name}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={add}>
            Add point
          </button>
          <button type="button" disabled={!picked} onClick={() => picked && remove(picked.id)}>
            Remove{picked ? ` ${picked.id}` : ' point'}
          </button>
          <button type="button" onClick={() => load(preset)}>
            Reset points
          </button>
          <label className="hull-toggle">
            <input
              type="checkbox"
              checked={keepBoundary}
              onChange={(e) => setKeepBoundary(e.target.checked)}
            />{' '}
            Keep collinear sites
          </label>
        </div>
      }
      canvas={(index) => (
        <HullPlot
          sites={points}
          selected={selected}
          step={trace[index] ?? trace[initialStep]}
          select={select}
          move={move}
          remove={remove}
        />
      )}
      state={(index) => {
        const step = trace[index] ?? trace[initialStep]
        const stack = step.hull ?? (step.pass === 'Upper' ? step.upper : step.lower)
        return (
          <div className="hull-readout">
            <div>
              <span>{step.hull ? 'Boundary' : `${step.pass} stack`}</span>
              <strong>{stack.map((p) => p.id).join('  →  ') || 'Empty'}</strong>
            </div>
            {step.turn !== undefined && (
              <div>
                <span>orient({step.triple.map((p) => p.id).join(', ')})</span>
                <strong>
                  {step.turn > 0 ? '+' : ''}
                  {step.turn}
                </strong>
              </div>
            )}
            {picked && (
              <div>
                <span>Selected site</span>
                <strong>
                  {picked.id} ({picked.x}, {picked.y})
                </strong>
              </div>
            )}
          </div>
        )
      }}
    />
  )
}
