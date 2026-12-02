// The two panels use the same quadrilateral in the same coordinate system.
const vertices = [
  { label: 'p', x: 38, y: 133, dx: -13, dy: 5 },
  { label: 'r', x: 138, y: 133, dx: 8, dy: 5 },
  { label: 'q', x: 138, y: 33, dx: 8, dy: 0 },
  { label: 's', x: 38, y: 83, dx: -13, dy: 1 },
]

export function FlipFigure() {
  return (
    <figure className="review-flip">
      <svg
        viewBox="0 0 408 185"
        role="img"
        aria-label="Before the flip, s is inside the circumcircle of p, r and q. After the flip, q is outside the circumcircle of p, r and s."
      >
        {[false, true].map((flipped) => (
          <g key={String(flipped)} transform={flipped ? 'translate(211 0)' : undefined}>
            <circle
              cx="88"
              cy={flipped ? 108 : 83}
              r={flipped ? Math.sqrt(3125) : Math.sqrt(5000)}
              fill="none"
              stroke="var(--muted)"
              strokeDasharray="4 4"
            />
            <polygon
              points="38,133 138,133 138,33 38,83"
              fill="var(--surface)"
              fillOpacity="0.35"
              stroke="var(--ink)"
              strokeWidth="1.8"
            />
            <line
              x1="38"
              y1={flipped ? 83 : 133}
              x2="138"
              y2={flipped ? 133 : 33}
              stroke={flipped ? 'var(--blue)' : 'var(--orange)'}
              strokeWidth="3"
            />
            {vertices.map((v) => (
              <g key={v.label}>
                <circle cx={v.x} cy={v.y} r="3.6" fill="var(--ink)" />
                <text x={v.x + v.dx} y={v.y + v.dy}>
                  {v.label}
                </text>
              </g>
            ))}
            <text x="88" y="182" textAnchor="middle">
              {flipped ? 'After · rs' : 'Before · pq'}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  )
}
