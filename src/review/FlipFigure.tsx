// The two panels use the same quadrilateral in the same coordinate system.
const vertices = [
  { label: 'p', x: 46, y: 142, dx: -15, dy: 5 },
  { label: 'r', x: 146, y: 142, dx: 9, dy: 5 },
  { label: 'q', x: 146, y: 42, dx: 9, dy: 2 },
  { label: 's', x: 46, y: 92, dx: -15, dy: 2 },
]

export function FlipFigure() {
  return (
    <figure className="review-flip">
      <svg
        viewBox="0 0 436 205"
        role="img"
        aria-label="Before the flip, s is inside the circumcircle of p, r and q. After the flip, q is outside the circumcircle of p, r and s."
      >
        {[false, true].map((flipped) => (
          <g key={String(flipped)} transform={flipped ? 'translate(226 0)' : undefined}>
            <circle
              cx="96"
              cy={flipped ? 117 : 92}
              r={flipped ? Math.sqrt(3125) : Math.sqrt(5000)}
              fill={flipped ? 'var(--teal)' : 'var(--orange)'}
              fillOpacity={flipped ? 0.06 : 0.07}
              stroke={flipped ? 'var(--teal)' : 'var(--orange)'}
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            <polygon
              points="46,142 146,142 146,42 46,92"
              fill="var(--surface)"
              fillOpacity="0.55"
              stroke="var(--ink)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <line
              x1="46"
              y1={flipped ? 92 : 142}
              x2="146"
              y2={flipped ? 142 : 42}
              stroke={flipped ? 'var(--teal)' : 'var(--orange)'}
              strokeWidth="3"
              strokeLinecap="round"
            />
            {vertices.map((v) => {
              const highlight = (!flipped && v.label === 's') || (flipped && v.label === 'q')
              return (
                <g key={v.label}>
                  {highlight && (
                    <circle
                      cx={v.x}
                      cy={v.y}
                      r="8"
                      fill={flipped ? 'var(--teal)' : 'var(--orange)'}
                      fillOpacity="0.22"
                    />
                  )}
                  <circle
                    cx={v.x}
                    cy={v.y}
                    r={highlight ? '4.5' : '3.8'}
                    fill={highlight ? (flipped ? 'var(--teal)' : 'var(--orange)') : 'var(--ink)'}
                    stroke="var(--surface)"
                    strokeWidth="1.3"
                  />
                  <text x={v.x + v.dx} y={v.y + v.dy}>
                    {v.label}
                  </text>
                </g>
              )
            })}
            <text x="96" y="182" textAnchor="middle" fill={flipped ? 'var(--teal)' : 'var(--orange)'}>
              {flipped ? 'After · rs (legal)' : 'Before · pq (illegal)'}
            </text>
            <text x="96" y="198" textAnchor="middle" fill="var(--muted)" fontSize="11">
              {flipped ? '∠p + ∠q < 180° (q outside)' : '∠r + ∠s > 180° (s inside)'}
            </text>
          </g>
        ))}
        <path
          d="M192 98 H222 m-6 -5 6 5 -6 5"
          fill="none"
          stroke="var(--blue)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <figcaption>
        The four interior angles sum to 360°. Flipping switches the tested pair from (r, s) to (p, q),
        so a sum above 180° automatically becomes strictly below 180°.
      </figcaption>
    </figure>
  )
}
