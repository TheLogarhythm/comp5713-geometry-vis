import { useId, useState } from 'react'
import type { ExampleId } from './catalog'
import './artwork.css'

export function Mark() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="7" fill="#173945" />
      <g stroke="#b7dde0" strokeWidth="1.35" strokeLinejoin="round">
        <path d="M7 28 16 6 33 22 23 33 7 28 25 15M16 6l7 27M7 28l26-6" />
      </g>
      <g fill="#f9c183">
        <circle cx="16" cy="6" r="2.15" />
        <circle cx="23" cy="33" r="2" />
      </g>
    </svg>
  )
}

export function Icon({
  name,
  size = 18,
}: {
  name: 'arrow' | 'book' | 'map' | 'search' | 'chevron' | 'play' | 'layers' | 'next'
  size?: number
}) {
  const paths = {
    arrow: 'M4 12h15m-6-6 6 6-6 6',
    book: 'M4 5c3-1 5-1 8 1 3-2 5-2 8-1v14c-3-1-5-1-8 1-3-2-5-2-8-1zM12 6v14',
    map: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15',
    search: 'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
    chevron: 'm8 10 4 4 4-4',
    play: 'm8 5 11 7-11 7z',
    layers: 'm3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5',
    next: 'm5 12 4-4m-4 4 4 4m10-4-4-4m4 4-4 4',
  }
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}

type Site = [number, number]
const sites: Site[] = [
  [28, 133],
  [91, 52],
  [111, 183],
  [166, 102],
  [213, 30],
  [233, 177],
  [277, 77],
  [315, 145],
  [333, 211],
  [392, 44],
  [426, 152],
]
function circle(a: Site, b: Site, c: Site) {
  const [x, y] = a,
    dx = b[0] - x,
    dy = b[1] - y,
    ex = c[0] - x,
    ey = c[1] - y
  const d = 2 * (dx * ey - dy * ex)
  if (d === 0) return
  const m = dx * dx + dy * dy,
    n = ex * ex + ey * ey
  const cx = x + (m * ey - n * dy) / d,
    cy = y + (dx * n - ex * m) / d
  return { cx, cy, r: Math.hypot(cx - x, cy - y) }
}
const triangles: { ids: number[]; cx: number; cy: number; r: number }[] = []
for (let i = 0; i < sites.length; i++)
  for (let j = i + 1; j < sites.length; j++)
    for (let k = j + 1; k < sites.length; k++) {
      const circ = circle(sites[i], sites[j], sites[k])
      if (
        circ &&
        sites.every(
          ([x, y], q) =>
            q === i || q === j || q === k || Math.hypot(x - circ.cx, y - circ.cy) >= circ.r - 1e-7,
        )
      ) {
        triangles.push({ ids: [i, j, k], ...circ })
      }
    }
const edges = [
  ...new Set(triangles.flatMap(({ ids: [a, b, c] }) => [a + '-' + b, a + '-' + c, b + '-' + c])),
].map((s) => s.split('-').map(Number))
const examples = triangles.filter(
  (t) => t.cy - t.r >= 2 && t.cy + t.r < 229 && t.cx - t.r > 4 && t.cx + t.r < 443,
)
const start = Math.max(
  0,
  examples.findIndex((t) => t.ids.includes(3) && t.ids.includes(6)),
)

export function HeroPlot() {
  const [index, setIndex] = useState(start)
  const tri = examples[index]
  const uid = useId()
  return (
    <figure className="hero-figure">
      <svg
        viewBox="0 0 455 230"
        role="img"
        aria-label={
          'Delaunay triangulation, highlighting triangle ' +
          tri.ids.map((i) => 'P' + (i + 1)).join(', ') +
          ' and its empty circumcircle.'
        }
      >
        <defs>
          <pattern id={uid + 'small'} width="16" height="16" patternUnits="userSpaceOnUse">
            <path
              d="M16 0H0V16"
              fill="none"
              stroke="#b9dae1"
              strokeOpacity=".10"
              strokeWidth=".65"
            />
          </pattern>
          <pattern id={uid + 'big'} width="80" height="80" patternUnits="userSpaceOnUse">
            <rect width="80" height="80" fill={'url(#' + uid + 'small)'} />
            <path d="M80 0H0V80" fill="none" stroke="#c6e8ea" strokeOpacity=".11" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="455" height="230" fill={'url(#' + uid + 'big)'} />
        <g fill="none" stroke="#91c4cc" strokeOpacity=".72" strokeWidth="1.2">
          {edges.map(([a, b]) => (
            <path key={a + '-' + b} d={'M' + sites[a] + 'L' + sites[b]} />
          ))}
        </g>
        <g key={index} className="hero-selection">
          <circle
            cx={tri.cx}
            cy={tri.cy}
            r={tri.r}
            fill="#ffc17f"
            fillOpacity=".045"
            stroke="#ffc58f"
            strokeWidth="1.45"
            strokeDasharray="4 4"
          />
          <polygon
            points={tri.ids.map((i) => sites[i].join(',')).join(' ')}
            fill="#f7b479"
            fillOpacity=".22"
            stroke="#ffc38b"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d={`M${tri.cx - 4} ${tri.cy}h8m-4-4v8`} stroke="#ffc986" strokeWidth="1.3" />
        </g>
        {sites.map(([x, y], i) => (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={tri.ids.includes(i) ? 4 : 3.2}
              fill={tri.ids.includes(i) ? '#ffcb98' : '#d2eaeb'}
              stroke="#1d3c49"
              strokeWidth="1.25"
            />
            {tri.ids.includes(i) && (
              <text x={x + 7} y={y - 7} fill="#ffdbb8" fontSize="13" fontFamily="var(--mono)">
                p
                <tspan dy="3" fontSize="9">
                  {i + 1}
                </tspan>
              </text>
            )}
          </g>
        ))}
      </svg>
      <figcaption>
        <span>
          <i className="circle-key" />
          Empty circumcircle
        </span>
        <button
          onClick={() => setIndex((index + 1) % examples.length)}
          title="Highlight another Delaunay triangle"
        >
          Next triangle <Icon name="arrow" size={14} />
        </button>
      </figcaption>
    </figure>
  )
}

const hullSites: Site[] = [
  [59, 94],
  [91, 46],
  [175, 24],
  [253, 42],
  [289, 88],
  [220, 113],
  [127, 105],
  [159, 71],
  [211, 69],
  [107, 77],
]
const flipSites: Site[] = [
  [115, 86],
  [138, 23],
  [203, 44],
  [182, 106],
]
const flipCircle = circle(flipSites[0], flipSites[1], flipSites[2])!
const kdSites: Site[] = [
  [59, 34],
  [88, 77],
  [120, 49],
  [143, 90],
  [168, 32],
  [187, 69],
  [208, 96],
  [237, 73],
  [258, 30],
  [279, 82],
  [299, 47],
  [315, 99],
]

export function Thumbnail({ id }: { id: ExampleId }) {
  const uid = useId()
  const accent = 'var(--art-edge)'
  return (
    <svg
      className={'thumbnail ' + id}
      aria-hidden="true"
      viewBox="0 0 360 132"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id={uid} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".78" fill={accent} opacity=".24" />
        </pattern>
      </defs>
      <rect width="360" height="132" fill={'url(#' + uid + ')'} />
      {id === 'convex-hull' ? (
        <>
          <polygon
            points={hullSites
              .slice(0, 7)
              .map((p) => p.join(','))
              .join(' ')}
            fill="var(--art-wash)"
            fillOpacity=".34"
            stroke={accent}
            strokeWidth="1.9"
          />
          <path d="M59 94 91 46 175 24 253 42" stroke="var(--art-strong)" strokeWidth="2.6" fill="none" />
          <path
            d="m175 24 36 45 42-27"
            stroke="var(--art-alternate)"
            strokeDasharray="4 4"
            fill="none"
            strokeWidth="1.5"
          />
          {hullSites.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i < 7 ? 3.8 : 3}
              fill={i === 8 ? 'var(--art-alternate)' : i < 7 ? accent : 'var(--art-muted)'}
              stroke="var(--art-outline)"
              strokeWidth="1.1"
            />
          ))}
        </>
      ) : id === 'kd-tree' ? (
        <>
          <g fill="none" stroke={accent} strokeWidth="1.15">
            <rect x="46" y="15" width="274" height="101" />
            <path
              d="M179 15v101M46 66h133m0-13h141M110 15v51m18 0v50m110-101v38m20 0v63"
              opacity=".73"
            />
          </g>
          <rect
            x="155"
            y="44"
            width="96"
            height="59"
            fill="var(--art-wash)"
            fillOpacity=".5"
            stroke={accent}
            strokeWidth="1.8"
            strokeDasharray="5 3"
          />
          {kdSites.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.5" fill={accent} stroke="var(--art-outline)" strokeWidth="1" />
          ))}
          <rect x="247.5" y="99.5" width="7" height="7" rx=".7" fill={accent} />
        </>
      ) : (
        <>
          <circle
            cx={flipCircle.cx}
            cy={flipCircle.cy}
            r={flipCircle.r}
            fill="var(--art-wash)"
            fillOpacity=".14"
            stroke={accent}
            strokeDasharray="4 4"
            strokeWidth="1.15"
          />
          <path
            d="M115 86 138 23 203 44 182 106Z"
            fill="var(--art-wash)"
            fillOpacity=".25"
            stroke={accent}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M115 86 203 44" stroke="var(--art-strong)" strokeWidth="2.4" />
          <path d="M138 23 182 106" stroke="var(--art-alternate)" strokeDasharray="4 4" />
          {flipSites.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="3.8" fill={accent} stroke="var(--art-outline)" />
              <text
                x={x + (i === 0 ? -14 : 7)}
                y={y - 3}
                fill={accent}
                fontSize="11"
                fontFamily="var(--mono)"
              >
                {'ABCD'[i]}
              </text>
            </g>
          ))}
        </>
      )}
    </svg>
  )
}
