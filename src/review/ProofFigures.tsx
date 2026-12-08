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
  const inside = (x: number, y: number) => {
    const h = x * nx + y * ny
    return low - 1e-12 <= h && h <= high + 1e-12
  }
  const count = sites.filter(({ x, y }) => inside(x, y)).length
  const end = (h: number, distance: number) =>
    [h * nx - distance * ny, h * ny + distance * nx].join(',')
  return (
    <figure className="proof-figure">
      <label>
        Strip direction
        <select value={choice} onChange={(e) => setChoice(Number(e.target.value))}>
          {orientations.map(({ label }, i) => (
            <option key={label} value={i}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <svg
        viewBox="0 0 340 194"
        role="img"
        aria-label={
          'A strip containing ' +
          count +
          ' of the four rectangle corners, width ' +
          width.toFixed(3)
        }
      >
        <g transform="translate(86 150) scale(56 -56)">
          <defs>
            <clipPath id={clip}>
              <rect x="-0.85" y="-0.55" width="4.7" height="3.15" />
            </clipPath>
          </defs>
          <g clipPath={'url(#' + clip + ')'}>
            <polygon
              points={[end(low, -9), end(low, 9), end(high, 9), end(high, -9)].join(' ')}
              fill="var(--blue)"
              opacity=".16"
            />
            {[low, high].map((h) => (
              <polyline
                key={h}
                points={[end(h, -9), end(h, 9)].join(' ')}
                fill="none"
                stroke="var(--blue)"
                strokeWidth=".045"
              />
            ))}
          </g>
          {/* Normal vector arrow u */}
          <line
            x1="-0.55"
            y1="0.35"
            x2={-0.55 + nx * 0.72}
            y2={0.35 + ny * 0.72}
            stroke="var(--orange)"
            strokeWidth=".045"
            strokeLinecap="round"
          />
          <circle cx={-0.55 + nx * 0.72} cy={0.35 + ny * 0.72} r=".06" fill="var(--orange)" />
          {sites.map(({ name, x, y }) => {
            const hit = inside(x, y)
            return (
              <circle
                key={name}
                cx={x}
                cy={y}
                r={hit ? '.08' : '.065'}
                fill={hit ? 'var(--teal)' : 'var(--muted)'}
                stroke="var(--surface)"
                strokeWidth=".025"
              />
            )
          })}
        </g>
        <text x={86 + (-0.55 + nx * 0.72) * 56 - 12} y={150 - (0.35 + ny * 0.72) * 56 - 6} fill="var(--orange)">
          u
        </text>
        {sites.map(({ name, x, y }) => (
          <text
            key={name}
            x={86 + x * 56 + (x ? 9 : -9)}
            textAnchor={x ? 'start' : 'end'}
            y={150 - y * 56 + (y ? -9 : 18)}
          >
            {name}
          </text>
        ))}
      </svg>
      <figcaption aria-live="polite">
        A(0,0), B(3,0), C(0,2), D(3,2). For k = 3, the narrowest strip in this direction has width{' '}
        <strong>{Number(width.toFixed(3))}</strong>
        {choice === 1 ? ' (6/√13)' : ''} and contains {count} sites. Notice how the orange normal u
        rotates until two points (B and C) tie along a strip boundary.
      </figcaption>
    </figure>
  )
}

export function RepresentativeFigure() {
  const [rep, setRep] = useState(11)
  const startX = 34
  const screenX = (x: number) => startX + 24 * x
  return (
    <figure className="proof-figure">
      <label>
        Representative of {'{10, 11}'}
        <select value={rep} onChange={(e) => setRep(Number(e.target.value))}>
          <option value={10}>10</option>
          <option value={11}>11</option>
        </select>
      </label>
      <svg
        viewBox="0 0 340 118"
        role="img"
        aria-label={
          'Sites at 0, 10 and 11. Representative edges join 0 to ' + rep + ', and 10 to 11.'
        }
      >
        <rect
          x={screenX(10) - 14}
          y="58"
          width="52"
          height="32"
          rx="8"
          fill="var(--blue-soft)"
          stroke="var(--blue)"
          strokeDasharray="4 3"
          strokeWidth="1.2"
        />
        <text x={screenX(10.5)} y="106" textAnchor="middle" className="fig-note">
          cluster B
        </text>
        <path d="M18 74 H322" stroke="var(--axis)" strokeWidth="1.4" />
        <path
          d={'M34 74 Q158 4 ' + screenX(rep) + ' 74'}
          stroke={rep === 10 ? 'var(--teal)' : 'var(--orange)'}
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
        />
        <text
          x="156"
          y="30"
          textAnchor="middle"
          fill={rep === 10 ? 'var(--teal)' : 'var(--orange)'}
        >
          dist = {rep}
        </text>
        <path
          d={'M' + screenX(10) + ' 74 Q' + screenX(10.5) + ' 52 ' + screenX(11) + ' 74'}
          stroke="var(--blue)"
          strokeWidth="2"
          fill="none"
        />
        {[0, 10, 11].map((x) => (
          <g key={x}>
            <circle
              cx={screenX(x)}
              cy={74}
              r="4.5"
              fill={x === 0 ? 'var(--ink)' : x === rep ? 'var(--blue)' : 'var(--muted)'}
              stroke="var(--surface)"
              strokeWidth="1.4"
            />
            <text x={screenX(x)} y="96" textAnchor="middle">
              {x}
            </text>
          </g>
        ))}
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
      <svg
        viewBox="0 0 360 156"
        role="img"
        aria-label="Four vertical walls from above divide the top of one trapezoid into five edges. A new segment crosses the trapezoid."
      >
        <rect
          x="36"
          y="64"
          width="280"
          height="68"
          rx="2"
          fill="var(--blue-soft)"
          stroke="var(--ink)"
          strokeWidth="1.8"
        />
        {[86, 144, 202, 260].map((x, i) => {
          const y = i % 2 === 0 ? 32 : 20
          return (
            <g key={x}>
              <path
                d={'M' + (x - 10) + ' ' + (y + 6) + ' L' + (x + 16) + ' ' + (y - 10)}
                stroke="var(--muted)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1={x}
                y1={y}
                x2={x}
                y2="64"
                stroke="var(--orange)"
                strokeWidth="1.6"
                strokeDasharray="4 3"
              />
              <circle cx={x} cy={64} r="3.8" fill="var(--orange)" stroke="var(--surface)" strokeWidth="1.2" />
            </g>
          )
        })}
        <line
          x1="14"
          y1="118"
          x2="342"
          y2="78"
          stroke="var(--blue)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <text x="348" y="71" textAnchor="end" fill="var(--blue)">
          new s
        </text>
        <text x="176" y="148" textAnchor="middle" className="fig-note">
          4 walls end on top edge → 5 boundary sub-edges to scan
        </text>
      </svg>
      <figcaption>
        Segment <strong>s</strong> crosses one shaded trapezoid. Four vertical walls from above end
        on its top side, splitting that side into five half-edges. Charging each scan step to the
        cell + its incident wall-end records pays for arbitrarily long boundary walks.
      </figcaption>
    </figure>
  )
}
