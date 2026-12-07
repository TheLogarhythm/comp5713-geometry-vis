import { useId, useState } from 'react'
import './proofFigures.css'

const sites = [
  { name: 'A', x: 0, y: 0 },
  { name: 'B', x: 3, y: 0 },
  { name: 'C', x: 0, y: 2 },
  { name: 'D', x: 3, y: 2 },
]

const orientations = [
  { label: 'Horizontal', nx: 0, ny: 1 },
  { label: 'Parallel to BC', nx: 2 / Math.sqrt(13), ny: 3 / Math.sqrt(13) },
  { label: 'Vertical', nx: 1, ny: 0 },
]

export function StripFigure() {
  const [choice, setChoice] = useState(0)
  const clip = useId()
  const { nx, ny } = orientations[choice]
  const heights = sites.map(({ x, y }) => x * nx + y * ny).sort((a, b) => a - b)
  // There are two three-site windows. Prefer the first if their spans tie.
  const start = heights[3] - heights[1] < heights[2] - heights[0] - 1e-12 ? 1 : 0
  const low = heights[start]
  const high = heights[start + 2]
  const width = high - low
  const count = sites.filter(({ x, y }) => {
    const h = x * nx + y * ny
    return low - 1e-12 <= h && h <= high + 1e-12
  }).length
  const end = (h: number, distance: number) =>
    [h * nx - distance * ny, h * ny + distance * nx].join(',')
  return (
    <figure className="proof-figure">
      <label>Strip direction
        <select value={choice} onChange={(e) => setChoice(Number(e.target.value))}>
          {orientations.map(({ label }, i) => <option key={label} value={i}>{label}</option>)}
        </select>
      </label>
      <svg viewBox="0 0 312 184" role="img" aria-label={'A strip containing ' + count + ' of the four rectangle corners, width ' + width.toFixed(3)}>
        <g transform="translate(72 146) scale(56 -56)">
          <defs><clipPath id={clip}><rect x="-0.75" y="-0.55" width="4.5" height="3.1" /></clipPath></defs>
          <g clipPath={'url(#' + clip + ')'}>
            <polygon points={[end(low,-9), end(low,9), end(high,9), end(high,-9)].join(' ')} fill="var(--blue)" opacity=".14" />
            {[low, high].map((h) => <polyline key={h} points={[end(h,-9), end(h,9)].join(' ')} fill="none" stroke="var(--blue)" strokeWidth=".04" />)}
          </g>
          {sites.map(({ name, x, y }) => <circle key={name} cx={x} cy={y} r=".065" fill="var(--ink)" />)}
        </g>
        {sites.map(({ name, x, y }) => <text key={name} x={72+x*56+(x ? 8 : -8)} textAnchor={x ? 'start' : 'end'} y={146-y*56+(y ? -8 : 17)}>{name}</text>)}
      </svg>
      <figcaption aria-live="polite">
        A(0,0), B(3,0), C(0,2), D(3,2). For k = 3, the narrowest strip in this direction
        has width <strong>{Number(width.toFixed(3))}</strong>{choice === 1 ? ' (6/√13)' : ''} and contains {count} sites.
      </figcaption>
    </figure>
  )
}

export function RepresentativeFigure() {
  const [rep, setRep] = useState(11)
  const startX = 30
  const screenX = (x: number) => startX + 22 * x
  return (
    <figure className="proof-figure">
      <label>Representative of {'{10, 11}'}
        <select value={rep} onChange={(e) => setRep(Number(e.target.value))}>
          <option value={10}>10</option>
          <option value={11}>11</option>
        </select>
      </label>
      <svg viewBox="0 0 312 100" role="img" aria-label={'Sites at 0, 10 and 11. Representative edges join 0 to ' + rep + ', and 10 to 11.'}>
        <path d="M18 67 H292" stroke="var(--axis)" />
        <path d={'M30 67 Q146 -6 ' + screenX(rep) + ' 67'} stroke="var(--blue)" strokeWidth="2.5" fill="none" />
        <path d="M250 67 Q261 46 272 67" stroke="var(--blue)" strokeWidth="2" fill="none" />
        {[0,10,11].map((x) => <g key={x}>
          <circle cx={screenX(x)} cy={67} r="3.8" fill="var(--ink)" />
          <text x={screenX(x)} y="88" textAnchor="middle">{x}</text>
        </g>)}
      </svg>
      <figcaption aria-live="polite">
        {rep === 10
          ? 'The long edge reaches 10, the exact nearest neighbor of 0.'
          : 'The long edge reaches 11. Site 10 is closer to 0, but the graph has no edge from 0 to 10.'}
      </figcaption>
    </figure>
  )
}

export function TrapezoidScanFigure() {
  return (
    <figure className="proof-figure">
      <svg viewBox="0 0 312 135" role="img" aria-label="Four vertical walls from above divide the top of one trapezoid into five edges. A new segment crosses the trapezoid.">
        <rect x="34" y="58" width="242" height="64" fill="var(--hover)" stroke="var(--ink)" strokeWidth="1.6" />
        {[76, 127, 178, 229].map((x, i) => {
          const y = i % 2 === 0 ? 30 : 20
          return (
            <g key={x}>
              <path d={'M' + x + ' ' + y + ' l14 -60'} stroke="var(--ink)" strokeWidth="2" />
              <line x1={x} y1={y} x2={x} y2="58" stroke="var(--muted)" strokeDasharray="3 3" />
              <circle cx={x} cy="58" r="3.1" fill="var(--ink)" />
            </g>
          )
        })}
        <line x1="15" y1="110" x2="296" y2="73" stroke="var(--blue)" strokeWidth="2.5" />
        <text x="284" y="68">s</text>
      </svg>
      <figcaption>
        Segment s crosses one shaded cell. Four walls from above end on its top side,
        so a walk around this cell can inspect five edges along that side alone.
        Counting those wall ends pays for the scan.
      </figcaption>
    </figure>
  )
}
