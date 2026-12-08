import './proofFigures.css'

function FigureShell({
  label,
  viewBox = '0 0 420 190',
  caption,
  children,
}: {
  label: string
  viewBox?: string
  caption: string
  children: React.ReactNode
}) {
  return (
    <figure className="proof-figure">
      <svg viewBox={viewBox} role="img" aria-label={label}>
        {children}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

export function ReviewDiagram({ number }: { number: number }) {
  switch (number) {
    case 1:
      return (
        <FigureShell
          label="Merging two convex hulls by upper and lower bridges while discarding inward tips"
          caption="Left and right hulls merge along two bridges (blue). The inward vertices (orange dashed) sit inside the new bridges and are popped during the stack scan."
        >
          {/* Left hull */}
          <polygon
            points="36,102 104,34 166,90 108,154"
            fill="var(--surface-soft)"
            stroke="var(--ink)"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {/* Right hull */}
          <polygon
            points="250,94 318,28 386,104 314,160"
            fill="var(--surface-soft)"
            stroke="var(--ink)"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {/* Upper & lower bridges */}
          <line
            x1="104"
            y1="34"
            x2="318"
            y2="28"
            stroke="var(--blue)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <line
            x1="108"
            y1="154"
            x2="314"
            y2="160"
            stroke="var(--teal)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Discarded inward edges hint */}
          <polyline
            points="104,34 166,90 108,154"
            fill="none"
            stroke="var(--orange)"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          <polyline
            points="318,28 250,94 314,160"
            fill="none"
            stroke="var(--orange)"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          {/* Outer kept vertices */}
          {[
            [36, 102],
            [104, 34],
            [108, 154],
            [318, 28],
            [386, 104],
            [314, 160],
          ].map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="4.4"
              fill="var(--ink)"
              stroke="var(--surface)"
              strokeWidth="1.4"
            />
          ))}
          {/* Popped inward vertices */}
          {[
            [166, 90],
            [250, 94],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="7.5" fill="var(--orange)" fillOpacity="0.2" />
              <circle
                cx={x}
                cy={y}
                r="4.2"
                fill="var(--orange)"
                stroke="var(--surface)"
                strokeWidth="1.4"
              />
            </g>
          ))}
          <text x="211" y="21" textAnchor="middle" fill="var(--blue)">
            upper bridge
          </text>
          <text x="211" y="178" textAnchor="middle" fill="var(--teal)">
            lower bridge
          </text>
          <text x="208" y="96" textAnchor="middle" className="fig-note">
            popped tips
          </text>
          <text x="98" y="102" textAnchor="middle" className="fig-title">
            Left hull
          </text>
          <text x="322" y="102" textAnchor="middle" className="fig-title">
            Right hull
          </text>
        </FigureShell>
      )

    case 2:
      return (
        <FigureShell
          label="Plane sweep window for intersecting rotated unit squares"
          caption="Sweeping left to right: any square with center farther than √2 behind x expires (gray). Active squares inside the y-window [y−√2, y+√2] are tested using 4 separating-axis projections."
        >
          {/* Active x-band */}
          <rect
            x="164"
            y="18"
            width="102"
            height="152"
            fill="var(--blue-soft)"
            stroke="none"
          />
          {/* Active y-window */}
          <rect
            x="164"
            y="42"
            width="102"
            height="104"
            fill="var(--teal-soft)"
            stroke="var(--teal)"
            strokeDasharray="4 3"
            strokeWidth="1.4"
          />
          {/* Sweep line & expiry line */}
          <line x1="266" y1="14" x2="266" y2="174" stroke="var(--orange)" strokeWidth="2.4" />
          <line
            x1="164"
            y1="14"
            x2="164"
            y2="174"
            stroke="var(--axis)"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          {/* Expired square */}
          <rect
            x="48"
            y="72"
            width="46"
            height="46"
            fill="var(--surface-soft)"
            stroke="var(--muted)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle cx="71" cy="95" r="3.6" fill="var(--muted)" />
          <text x="71" y="135" textAnchor="middle" className="fig-note">
            expired
          </text>
          {/* Active candidate square */}
          <rect
            x="194"
            y="68"
            width="48"
            height="48"
            fill="var(--surface)"
            fillOpacity="0.65"
            stroke="var(--blue)"
            strokeWidth="2"
          />
          <circle cx="218" cy="92" r="4" fill="var(--blue)" />
          {/* Arriving rotated square centered on sweep line */}
          <g transform="translate(266 94) rotate(45)">
            <rect
              x="-24"
              y="-24"
              width="48"
              height="48"
              fill="var(--orange)"
              fillOpacity="0.16"
              stroke="var(--orange)"
              strokeWidth="2.2"
            />
          </g>
          <circle cx="266" cy="94" r="4.5" fill="var(--orange)" stroke="var(--surface)" strokeWidth="1.3" />
          {/* Annotations */}
          <text x="215" y="34" textAnchor="middle" fill="var(--blue)">
            width √2
          </text>
          <text x="342" y="70" textAnchor="middle" fill="var(--orange)">
            sweep line x
          </text>
          <text x="342" y="96" textAnchor="middle" className="fig-note">
            arriving center S
          </text>
          <text x="342" y="114" textAnchor="middle" className="fig-note">
            query y ± √2
          </text>
          <text x="164" y="185" textAnchor="middle" className="fig-note">
            x − √2
          </text>
          <text x="266" y="185" textAnchor="middle" fill="var(--orange)">
            x
          </text>
        </FigureShell>
      )

    case 3:
      return (
        <FigureShell
          viewBox="0 0 440 190"
          label="Coordinate filter square versus true distance-2 circle for unit disks"
          caption="The sweep box (dashed square, half-width 2) quickly filters candidates. Center B at (2, 0) touches (d² = 4), while corner candidate C at (1.5, 1.5) fails the exact test (d² = 4.5 > 4)."
        >
          {/* Filter square of half-size 60 (= distance 2) centered at (142, 98) */}
          <rect
            x="82"
            y="38"
            width="120"
            height="120"
            fill="var(--surface-soft)"
            stroke="var(--axis)"
            strokeDasharray="5 4"
            strokeWidth="1.6"
          />
          {/* True distance-2 circle */}
          <circle
            cx="142"
            cy="98"
            r="60"
            fill="var(--teal-soft)"
            stroke="var(--teal)"
            strokeWidth="2"
          />
          {/* Center A(0,0) */}
          <circle cx="142" cy="98" r="4.8" fill="var(--ink)" stroke="var(--surface)" strokeWidth="1.4" />
          <text x="128" y="102" textAnchor="end">
            A(0,0)
          </text>
          {/* Tangent center B(2,0) */}
          <line x1="142" y1="98" x2="202" y2="98" stroke="var(--teal)" strokeWidth="1.8" />
          <circle cx="202" cy="98" r="4.8" fill="var(--teal)" stroke="var(--surface)" strokeWidth="1.4" />
          <text x="214" y="102" fill="var(--teal)">
            B(2,0) · d²=4 (hit)
          </text>
          {/* Corner false positive C(1.5,1.5) -> +45, -45 */}
          <line
            x1="142"
            y1="98"
            x2="187"
            y2="53"
            stroke="var(--orange)"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
          <circle cx="187" cy="53" r="7.5" fill="var(--orange)" fillOpacity="0.2" />
          <circle cx="187" cy="53" r="4.8" fill="var(--orange)" stroke="var(--surface)" strokeWidth="1.4" />
          <text x="214" y="55" fill="var(--orange)">
            C(1.5,1.5) · d²=4.5 (miss)
          </text>
          <text x="220" y="23" textAnchor="middle" className="fig-note">
            y-tree filter box [−2, +2]² vs exact disk d² ≤ 4
          </text>
        </FigureShell>
      )

    case 4:
      return (
        <FigureShell
          viewBox="0 0 420 206"
          label="Segment tree with point leaves and open-gap leaves for point stabbing"
          caption="Endpoints (0, 2, 5) and open gaps become separate leaves. Querying q = 2 walks one root-to-leaf path (orange) and emits every canonical list on that path—finding [0,2], [2,2], and [2,5] once each."
        >
          {/* Tree edges */}
          {[
            [210, 30, 125, 76],
            [210, 30, 295, 76],
            [125, 76, 80, 126],
            [125, 76, 170, 126],
            [295, 76, 250, 126],
            [295, 76, 340, 126],
          ].map(([x1, y1, x2, y2], i) => (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={i === 0 || i === 3 ? 'var(--orange)' : 'var(--axis)'}
              strokeWidth={i === 0 || i === 3 ? '2.6' : '1.5'}
            />
          ))}
          {/* Internal & leaf nodes */}
          {[
            { x: 210, y: 30, label: '[0, 5]', hit: true, tag: '' },
            { x: 125, y: 76, label: '[0, 2]', hit: true, tag: 'stores [0,2]' },
            { x: 295, y: 76, label: '(2, 5]', hit: false, tag: 'stores [2,5]' },
            { x: 80, y: 126, label: '[0, 2)', hit: false, tag: '' },
            { x: 170, y: 126, label: '{2}', hit: true, tag: '[2,2], [2,5]' },
            { x: 250, y: 126, label: '(2, 5)', hit: false, tag: '' },
            { x: 340, y: 126, label: '{5}', hit: false, tag: '' },
          ].map((n, i) => (
            <g key={i}>
              <rect
                x={n.x - 32}
                y={n.y - 13}
                width="64"
                height="26"
                rx="6"
                fill={n.hit ? 'var(--orange-soft)' : 'var(--surface-soft)'}
                stroke={n.hit ? 'var(--orange)' : 'var(--ink)'}
                strokeWidth={n.hit ? '2' : '1.4'}
              />
              <text x={n.x} y={n.y + 4} textAnchor="middle">
                {n.label}
              </text>
              {n.tag && (
                <text
                  x={n.x}
                  y={n.y + 27}
                  textAnchor="middle"
                  fill="var(--blue)"
                  fontSize="11"
                >
                  {n.tag}
                </text>
              )}
            </g>
          ))}
          {/* Query arrow */}
          <text x="170" y="192" textAnchor="middle" fill="var(--orange)">
            query path for q = 2 visits O(log n) nodes
          </text>
        </FigureShell>
      )

    case 5:
      return (
        <FigureShell
          viewBox="0 0 420 185"
          label="Two disjoint cases for intervals intersecting query [a, b]"
          caption="Every interval touching [a, b] either covers a (Case 1, found by stabbing a) or starts strictly inside (a, b] (Case 2, found by scanning sorted left endpoints). The strict inequality > a prevents duplicates."
        >
          {/* Vertical guides at a and b */}
          <line x1="145" y1="18" x2="145" y2="162" stroke="var(--orange)" strokeDasharray="4 3" strokeWidth="1.6" />
          <line x1="265" y1="18" x2="265" y2="162" stroke="var(--blue)" strokeDasharray="4 3" strokeWidth="1.6" />
          {/* Query [a, b] */}
          <line x1="145" y1="36" x2="265" y2="36" stroke="var(--ink)" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="145" cy="36" r="4.5" fill="var(--orange)" />
          <circle cx="265" cy="36" r="4.5" fill="var(--blue)" />
          <text x="205" y="25" textAnchor="middle">
            query [a, b] = [2, 4]
          </text>
          {/* Case 1 interval [0, 2] */}
          <line x1="48" y1="84" x2="145" y2="84" stroke="var(--orange)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="48" cy="84" r="4" fill="var(--orange)" />
          <circle cx="145" cy="84" r="4" fill="var(--orange)" />
          <text x="158" y="80" fill="var(--orange)">
            Case 1: ℓ ≤ a
          </text>
          <text x="158" y="96" className="fig-note">
            found by stab(a)
          </text>
          {/* Case 2 interval [4, 7] */}
          <line x1="265" y1="132" x2="372" y2="132" stroke="var(--teal)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="265" cy="132" r="4" fill="var(--teal)" />
          <circle cx="372" cy="132" r="4" fill="var(--teal)" />
          <text x="252" y="128" textAnchor="end" fill="var(--teal)">
            Case 2: a &lt; ℓ ≤ b
          </text>
          <text x="252" y="144" textAnchor="end" className="fig-note">
            sorted left-end scan
          </text>
          <text x="145" y="177" textAnchor="middle" fill="var(--orange)">
            a = 2
          </text>
          <text x="265" y="177" textAnchor="middle" fill="var(--blue)">
            b = 4
          </text>
        </FigureShell>
      )

    case 6:
      return (
        <FigureShell
          label="Plane sweep of axis-aligned rectangles processing starts before ends at shared x"
          caption="At sweep line x = 2, rectangle A is still active because starts run before ends. Querying B's y-interval [1, 2] catches corner contact with A at (2,1) and overlap with C."
        >
          {/* Rect A: [0,2]x[0,1] */}
          <rect x="46" y="108" width="128" height="48" fill="var(--blue-soft)" stroke="var(--blue)" strokeWidth="1.8" />
          <text x="56" y="146" fill="var(--blue)">
            A (active)
          </text>
          {/* Rect C: [1,3]x[0.5,1.5] */}
          <rect x="110" y="84" width="128" height="48" fill="var(--teal-soft)" stroke="var(--teal)" strokeWidth="1.8" />
          <text x="118" y="102" fill="var(--teal)">
            C
          </text>
          {/* Rect B: [2,4]x[1,2] */}
          <rect x="174" y="60" width="128" height="48" fill="var(--orange-soft)" stroke="var(--orange)" strokeWidth="2.2" />
          <text x="238" y="88" textAnchor="middle" fill="var(--orange)">
            B (starting)
          </text>
          {/* Sweep line x = 2 */}
          <line x1="174" y1="22" x2="174" y2="172" stroke="var(--orange)" strokeWidth="2.4" strokeDasharray="5 3" />
          <circle cx="174" cy="108" r="5" fill="var(--orange)" stroke="var(--surface)" strokeWidth="1.5" />
          <text x="174" y="16" textAnchor="middle" fill="var(--orange)">
            sweep x = 2 (starts before ends)
          </text>
          <text x="345" y="132" textAnchor="middle" className="fig-note">
            corner hit (2,1)
          </text>
          <line x1="296" y1="128" x2="181" y2="110" stroke="var(--muted)" strokeWidth="1.2" strokeDasharray="3 2" />
        </FigureShell>
      )

    case 7:
      return (
        <FigureShell
          viewBox="0 0 470 190"
          label="k-d tree query boundary hitting only two of four grandchildren over two levels"
          caption="Over two levels (one vertical split + one horizontal split), a vertical query edge crosses only one side of the vertical split, so it can visit at most 2 of the 4 grandchildren — yielding the O(√n) bound in 2D."
        >
          {/* Outer box */}
          <rect x="20" y="24" width="192" height="136" fill="var(--surface-soft)" stroke="var(--ink)" strokeWidth="1.8" />
          {/* Two reached grandchildren shaded */}
          <rect x="116" y="24" width="96" height="78" fill="var(--orange-soft)" stroke="none" />
          <rect x="116" y="102" width="96" height="58" fill="var(--orange-soft)" stroke="none" />
          {/* Splits */}
          <line x1="116" y1="24" x2="116" y2="160" stroke="var(--blue)" strokeWidth="2.2" />
          <line x1="20" y1="84" x2="116" y2="84" stroke="var(--ink)" strokeWidth="1.4" />
          <line x1="116" y1="102" x2="212" y2="102" stroke="var(--ink)" strokeWidth="1.4" />
          {/* Vertical query face */}
          <line x1="168" y1="12" x2="168" y2="174" stroke="var(--orange)" strokeWidth="2.8" strokeDasharray="6 4" />
          <text x="68" y="58" textAnchor="middle" className="fig-note">
            skipped
          </text>
          <text x="68" y="126" textAnchor="middle" className="fig-note">
            skipped
          </text>
          <text x="164" y="66" textAnchor="middle" fill="var(--orange)">
            visited
          </text>
          <text x="164" y="134" textAnchor="middle" fill="var(--orange)">
            visited
          </text>
          {/* Formula annotation on right */}
          <text x="230" y="62" className="fig-title">
            In d dimensions:
          </text>
          <text x="230" y="88">
            Q(n) = 2^(d−1) Q(n/2^d) + O(1)
          </text>
          <text x="230" y="114" fill="var(--blue)">
            ⇒ O(n^(1 − 1/d) + k)
          </text>
          <text x="230" y="140" className="fig-note">
            d = 2 → O(√n + k)
          </text>
        </FigureShell>
      )

    case 8:
      return (
        <FigureShell
          label="Three lines reversing their vertical order at a single crossing vertex"
          caption="At a crossing of m lines, all incident lines form one contiguous block in the sweep order and reverse completely after the crossing. Consecutive vertices along each line form its edges."
        >
          {/* Sweep vertical guides */}
          <line x1="90" y1="22" x2="90" y2="168" stroke="var(--axis)" strokeDasharray="4 3" />
          <line x1="250" y1="22" x2="250" y2="168" stroke="var(--axis)" strokeDasharray="4 3" />
          {/* Three lines meeting at (170, 96) */}
          <line x1="46" y1="40" x2="294" y2="152" stroke="var(--blue)" strokeWidth="2.2" />
          <line x1="46" y1="96" x2="294" y2="96" stroke="var(--teal)" strokeWidth="2.2" />
          <line x1="46" y1="152" x2="294" y2="40" stroke="var(--orange)" strokeWidth="2.2" />
          {/* Crossing vertex */}
          <circle cx="170" cy="96" r="8" fill="var(--ink)" fillOpacity="0.16" />
          <circle cx="170" cy="96" r="4.8" fill="var(--ink)" stroke="var(--surface)" strokeWidth="1.5" />
          {/* Labels */}
          <text x="36" y="44" textAnchor="end" fill="var(--blue)">
            ℓ₁
          </text>
          <text x="36" y="100" textAnchor="end" fill="var(--teal)">
            ℓ₂
          </text>
          <text x="36" y="156" textAnchor="end" fill="var(--orange)">
            ℓ₃
          </text>
          <text x="304" y="44" fill="var(--orange)">
            ℓ₃
          </text>
          <text x="304" y="100" fill="var(--teal)">
            ℓ₂
          </text>
          <text x="304" y="156" fill="var(--blue)">
            ℓ₁
          </text>
          <text x="90" y="182" textAnchor="middle" className="fig-note">
            before: [ℓ₃, ℓ₂, ℓ₁]
          </text>
          <text x="250" y="182" textAnchor="middle" className="fig-note">
            after: [ℓ₁, ℓ₂, ℓ₃]
          </text>
          <text x="364" y="90" textAnchor="middle" className="fig-note">
            1 vertex,
          </text>
          <text x="364" y="108" textAnchor="middle" className="fig-note">
            6 half-edges
          </text>
        </FigureShell>
      )

    case 10:
      return (
        <FigureShell
          label="Coarse-to-fine polygon tangent refinement from exterior point x"
          caption="The dashed lower tangent touches a coarse vertex. Restoring only the two skipped vertices on its adjacent edges immediately discovers the true lowest tangent in O(1) work per level."
        >
          {/* Fine convex 8-gon */}
          <polygon
            points="174,126 244,168 312,136 346,84 316,40 248,18 178,42 152,84"
            fill="var(--blue-soft)"
            stroke="var(--ink)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Coarse 4-gon (every other vertex) */}
          <polygon
            points="174,126 312,136 316,40 178,42"
            fill="none"
            stroke="var(--muted)"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          {/* Exterior query point x */}
          <line x1="46" y1="88" x2="174" y2="126" stroke="var(--muted)" strokeDasharray="4 3" strokeWidth="1.7" />
          <line x1="46" y1="88" x2="244" y2="168" stroke="var(--teal)" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="46" y1="88" x2="178" y2="42" stroke="var(--blue)" strokeWidth="2.4" strokeLinecap="round" />
          {/* Vertices */}
          {[
            [174, 126],
            [312, 136],
            [316, 40],
            [178, 42],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4.2" fill="var(--ink)" stroke="var(--surface)" strokeWidth="1.3" />
          ))}
          {[
            [244, 168],
            [346, 84],
            [248, 18],
            [152, 84],
          ].map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i === 0 ? '5' : '3.8'}
              fill={i === 0 ? 'var(--teal)' : 'var(--blue)'}
              stroke="var(--surface)"
              strokeWidth="1.3"
            />
          ))}
          <circle cx="46" cy="88" r="5" fill="var(--orange)" stroke="var(--surface)" strokeWidth="1.5" />
          <text x="34" y="92" textAnchor="end" fill="var(--orange)">
            x
          </text>
          <text x="118" y="48" fill="var(--blue)">
            upper tangent
          </text>
          <text x="128" y="166" fill="var(--teal)">
            refined lower tangent
          </text>
        </FigureShell>
      )

    case 11:
      return (
        <FigureShell
          label="Vertical decomposition turned into diagonals and x-monotone pieces"
          caption="Vertical walls (dashed) break any subdivision—even faces with holes—into trapezoids. Joining each trapezoid's left and right wall generators (blue) partitions every face into x-monotone polygons."
        >
          {/* Outer face */}
          <polygon
            points="32,94 114,26 278,34 384,96 286,164 118,160"
            fill="var(--surface-soft)"
            stroke="var(--ink)"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Inner hole */}
          <polygon
            points="168,94 212,68 258,96 212,124"
            fill="var(--paper)"
            stroke="var(--ink)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Vertical walls */}
          {[
            [114, 26, 114, 159],
            [168, 29, 168, 161],
            [212, 31, 212, 68],
            [212, 124, 212, 162],
            [258, 33, 258, 163],
          ].map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--axis)" strokeDasharray="4 3" strokeWidth="1.3" />
          ))}
          {/* Added diagonals between wall generators */}
          <line x1="114" y1="26" x2="168" y2="94" stroke="var(--blue)" strokeWidth="2.4" />
          <line x1="118" y1="160" x2="168" y2="94" stroke="var(--blue)" strokeWidth="2.4" />
          <line x1="258" y1="96" x2="278" y2="34" stroke="var(--blue)" strokeWidth="2.4" />
          <line x1="258" y1="96" x2="286" y2="164" stroke="var(--blue)" strokeWidth="2.4" />
          <text x="212" y="100" textAnchor="middle" className="fig-note">
            hole
          </text>
          <text x="330" y="42" fill="var(--blue)">
            diagonals
          </text>
        </FigureShell>
      )

    case 12:
      return (
        <FigureShell
          viewBox="0 0 470 175"
          label="Two probability branches at subproblem size m in randomized maximum finding"
          caption="At size m, the removed element x is the unique maximum with probability at most 1/m. So the expensive (m−1)-comparison scan contributes at most (m−1)/m < 1 expected comparison per level!"
        >
          {/* Root box */}
          <rect x="14" y="64" width="104" height="44" rx="8" fill="var(--surface-soft)" stroke="var(--ink)" strokeWidth="1.6" />
          <text x="66" y="83" textAnchor="middle">
            size m
          </text>
          <text x="66" y="100" textAnchor="middle" className="fig-note">
            pick random x
          </text>
          {/* Cheap branch */}
          <path d="M118 76 C150 76, 150 42, 184 42" fill="none" stroke="var(--teal)" strokeWidth="2.4" />
          <rect x="184" y="18" width="272" height="48" rx="8" fill="var(--teal-soft)" stroke="var(--teal)" strokeWidth="1.6" />
          <text x="198" y="39" fill="var(--teal)">
            prob (m−1)/m : x ≤ x′
          </text>
          <text x="198" y="57" className="fig-note">
            1 comparison, return x′ immediately
          </text>
          {/* Expensive branch */}
          <path d="M118 96 C150 96, 150 130, 184 130" fill="none" stroke="var(--orange)" strokeWidth="2.4" />
          <rect x="184" y="104" width="272" height="52" rx="8" fill="var(--orange-soft)" stroke="var(--orange)" strokeWidth="1.6" />
          <text x="198" y="125" fill="var(--orange)">
            prob 1/m : x &gt; x′ (x is max)
          </text>
          <text x="198" y="144" className="fig-note">
            1 + (m−1) comps → E = (m−1)/m &lt; 1
          </text>
        </FigureShell>
      )

    case 13:
      return (
        <FigureShell
          label="Deterministic plane sweep shooting vertical walls from endpoint v to active neighbors"
          caption="At vertex v, the height-ordered status tree immediately gives the closest spanning segments strictly above and below v. Those two neighbors stop v's upward and downward walls."
        >
          {/* Bounding box */}
          <rect x="28" y="18" width="364" height="148" fill="var(--surface-soft)" stroke="var(--ink)" strokeWidth="1.7" />
          {/* Active segments */}
          <line x1="56" y1="48" x2="362" y2="34" stroke="var(--blue)" strokeWidth="2.3" strokeLinecap="round" />
          <line x1="72" y1="146" x2="360" y2="132" stroke="var(--blue)" strokeWidth="2.3" strokeLinecap="round" />
          {/* Starting segment at v */}
          <line x1="176" y1="98" x2="314" y2="74" stroke="var(--ink)" strokeWidth="2.3" strokeLinecap="round" />
          {/* Vertical extension */}
          <line x1="176" y1="42" x2="176" y2="141" stroke="var(--orange)" strokeWidth="2.5" strokeDasharray="5 3" />
          {/* Hit points */}
          <circle cx="176" cy="42" r="4" fill="var(--blue)" stroke="var(--surface)" strokeWidth="1.3" />
          <circle cx="176" cy="141" r="4" fill="var(--blue)" stroke="var(--surface)" strokeWidth="1.3" />
          {/* Vertex v */}
          <circle cx="176" cy="98" r="8" fill="var(--orange)" fillOpacity="0.2" />
          <circle cx="176" cy="98" r="4.8" fill="var(--orange)" stroke="var(--surface)" strokeWidth="1.4" />
          <text x="163" y="102" textAnchor="end" fill="var(--orange)">
            v
          </text>
          <text x="380" y="31" textAnchor="end" fill="var(--blue)">
            nearest blocker above
          </text>
          <text x="380" y="156" textAnchor="end" fill="var(--blue)">
            nearest blocker below
          </text>
        </FigureShell>
      )

    case 15:
      return (
        <FigureShell
          label="Voronoi diagram closed by a single vertex at infinity for Euler's formula"
          caption="Connecting all unbounded rays to one vertex v∞ turns the Voronoi diagram into a planar graph with V = v + 1 vertices, F = n faces, and every vertex of degree ≥ 3 → v ≤ 2n − 5 and e ≤ 3n − 6."
        >
          {/* Voronoi finite edges */}
          <line x1="128" y1="98" x2="212" y2="98" stroke="var(--blue)" strokeWidth="2.3" />
          {/* Unbounded rays curving to v_inf */}
          <path d="M128 98 C90 54, 150 20, 344 96" fill="none" stroke="var(--teal)" strokeWidth="1.9" strokeDasharray="5 3" />
          <path d="M128 98 C90 142, 150 176, 344 96" fill="none" stroke="var(--teal)" strokeWidth="1.9" strokeDasharray="5 3" />
          <path d="M212 98 C246 56, 290 62, 344 96" fill="none" stroke="var(--teal)" strokeWidth="1.9" strokeDasharray="5 3" />
          <path d="M212 98 C246 140, 290 134, 344 96" fill="none" stroke="var(--teal)" strokeWidth="1.9" strokeDasharray="5 3" />
          {/* Finite vertices */}
          {[
            [128, 98],
            [212, 98],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4.6" fill="var(--blue)" stroke="var(--surface)" strokeWidth="1.4" />
          ))}
          {/* Sites */}
          {[
            [86, 98],
            [170, 56],
            [170, 140],
            [258, 98],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.4" fill="var(--ink)" />
          ))}
          {/* Vertex at infinity */}
          <circle cx="344" cy="96" r="9" fill="var(--orange)" fillOpacity="0.2" />
          <circle cx="344" cy="96" r="5.5" fill="var(--orange)" stroke="var(--surface)" strokeWidth="1.5" />
          <text x="360" y="100" fill="var(--orange)">
            v∞
          </text>
          <text x="170" y="182" textAnchor="middle" className="fig-note">
            (v + 1) − e + n = 2 and 2e ≥ 3(v + 1)
          </text>
        </FigureShell>
      )

    case 17:
      return (
        <FigureShell
          viewBox="0 0 470 190"
          label="Inscribed angle comparison showing why a strict Delaunay flip increases the local minimum angle"
          caption="Because D lies strictly inside circumcircle(ABC), chord AB subtends a larger angle at D than at C (∠ADB > ∠ACB). The same holds for all four boundary sides, so every new angle beats the old minimum."
        >
          {/* Circumcircle of A, B, C */}
          <circle
            cx="126"
            cy="96"
            r="68"
            fill="var(--blue-soft)"
            stroke="var(--blue)"
            strokeDasharray="5 4"
            strokeWidth="1.6"
          />
          {/* Quadrilateral A(68,132), B(184,132), C(184,60), D(86,72) */}
          <polygon
            points="68,132 184,132 184,60 86,72"
            fill="var(--surface)"
            fillOpacity="0.55"
            stroke="var(--ink)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Highlighted chord AB */}
          <line x1="68" y1="132" x2="184" y2="132" stroke="var(--ink)" strokeWidth="3" />
          {/* Old diagonal AC vs new diagonal BD */}
          <line x1="68" y1="132" x2="184" y2="60" stroke="var(--orange)" strokeWidth="1.8" strokeDasharray="4 3" />
          <line x1="184" y1="132" x2="86" y2="72" stroke="var(--teal)" strokeWidth="2.6" />
          {/* Vertices */}
          {[
            ['A', 68, 132, -13, 6],
            ['B', 184, 132, 10, 6],
            ['C', 184, 60, 10, -2],
            ['D', 86, 72, -14, -4],
          ].map(([l, x, y, dx, dy]) => (
            <g key={String(l)}>
              <circle
                cx={Number(x)}
                cy={Number(y)}
                r={l === 'D' ? '4.8' : '4'}
                fill={l === 'D' ? 'var(--teal)' : 'var(--ink)'}
                stroke="var(--surface)"
                strokeWidth="1.3"
              />
              <text x={Number(x) + Number(dx)} y={Number(y) + Number(dy)}>
                {l}
              </text>
            </g>
          ))}
          {/* Side formulas */}
          <text x="224" y="64" fill="var(--teal)">
            ∠ADB &gt; ∠ACB (sees chord AB)
          </text>
          <text x="224" y="90" fill="var(--teal)">
            ∠BDC &gt; ∠BAC (sees chord BC)
          </text>
          <text x="224" y="116" fill="var(--blue)">
            ∠CBD &gt; ∠CAD, ∠ABD &gt; ∠ACD
          </text>
          <text x="224" y="142" className="fig-note">
            + ∠DAB, ∠BCD each sum 2 old angles
          </text>
        </FigureShell>
      )

    case 18:
      return (
        <FigureShell
          viewBox="0 0 450 190"
          label="Two-point diameter disk versus three-point circumdisk in minimum enclosing disk"
          caption="Left: the diameter disk of a and b already covers c, so 2 boundary points suffice. Right: moving c outside forces c into R, creating the 3-point circumdisk."
        >
          {/* Left panel: 2-point diameter disk */}
          <circle cx="105" cy="100" r="56" fill="var(--teal-soft)" stroke="var(--teal)" strokeWidth="2.2" />
          <line x1="49" y1="100" x2="161" y2="100" stroke="var(--teal)" strokeDasharray="4 3" strokeWidth="1.5" />
          <circle cx="49" cy="100" r="4.5" fill="var(--teal)" stroke="var(--surface)" strokeWidth="1.3" />
          <circle cx="161" cy="100" r="4.5" fill="var(--teal)" stroke="var(--surface)" strokeWidth="1.3" />
          <circle cx="105" cy="74" r="4.2" fill="var(--ink)" stroke="var(--surface)" strokeWidth="1.3" />
          <text x="38" y="104" textAnchor="end">
            a
          </text>
          <text x="172" y="104">
            b
          </text>
          <text x="115" y="75">
            c (inside)
          </text>
          <text x="105" y="176" textAnchor="middle" fill="var(--teal)">
            |R| = 2 · diameter disk
          </text>
          {/* Right panel: 3-point circumdisk */}
          <circle cx="322" cy="84" r="61" fill="var(--orange-soft)" stroke="var(--orange)" strokeWidth="2.2" />
          <circle cx="266" cy="108" r="4.5" fill="var(--orange)" stroke="var(--surface)" strokeWidth="1.3" />
          <circle cx="378" cy="108" r="4.5" fill="var(--orange)" stroke="var(--surface)" strokeWidth="1.3" />
          <circle cx="322" cy="23" r="4.8" fill="var(--orange)" stroke="var(--surface)" strokeWidth="1.3" />
          <text x="255" y="112" textAnchor="end">
            a
          </text>
          <text x="389" y="112">
            b
          </text>
          <text x="333" y="25" fill="var(--orange)">
            c (forced to R)
          </text>
          <text x="322" y="176" textAnchor="middle" fill="var(--orange)">
            |R| = 3 · circumdisk
          </text>
        </FigureShell>
      )

    case 19:
      return (
        <FigureShell
          label="Farthest-point update pulling current center toward the optimal enclosing ball center"
          caption="Some optimal boundary point b lies behind the dashed hyperplane (u·(b−o) ≤ 0). Any farthest point p from cᵢ is at least as far as b, forcing u·(p−o) ≤ 0 so the update pulls cᵢ₊₁ closer to o."
        >
          {/* Optimal ball (o, R) */}
          <circle cx="180" cy="96" r="66" fill="var(--blue-soft)" stroke="var(--ink)" strokeWidth="1.8" />
          {/* Separating hyperplane perpendicular to u */}
          <line x1="180" y1="16" x2="180" y2="176" stroke="var(--axis)" strokeWidth="1.6" strokeDasharray="5 4" />
          {/* Vector u = c_i - o */}
          <line x1="180" y1="96" x2="226" y2="96" stroke="var(--orange)" strokeWidth="2.6" strokeLinecap="round" />
          {/* Optimal boundary witness b */}
          <line x1="180" y1="96" x2="127" y2="57" stroke="var(--muted)" strokeDasharray="3 3" strokeWidth="1.4" />
          <circle cx="127" cy="57" r="4.5" fill="var(--blue)" stroke="var(--surface)" strokeWidth="1.3" />
          <text x="115" y="54" textAnchor="end" fill="var(--blue)">
            witness b
          </text>
          {/* Farthest point p */}
          <line x1="226" y1="96" x2="122" y2="126" stroke="var(--teal)" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="122" cy="126" r="4.8" fill="var(--teal)" stroke="var(--surface)" strokeWidth="1.3" />
          <text x="110" y="132" textAnchor="end" fill="var(--teal)">
            farthest p
          </text>
          {/* Centers o and c_i */}
          <circle cx="180" cy="96" r="4.6" fill="var(--ink)" stroke="var(--surface)" strokeWidth="1.3" />
          <circle cx="226" cy="96" r="5" fill="var(--orange)" stroke="var(--surface)" strokeWidth="1.4" />
          <text x="169" y="114">
            o
          </text>
          <text x="234" y="114" fill="var(--orange)">
            cᵢ
          </text>
          <text x="203" y="88" textAnchor="middle" fill="var(--orange)">
            u
          </text>
          <text x="334" y="82" textAnchor="middle" className="fig-title">
            Cross term ≤ 0
          </text>
          <text x="334" y="106" textAnchor="middle" fill="var(--teal)">
            ‖cᵢ − o‖ ≤ R / √i
          </text>
        </FigureShell>
      )

    case 20:
      return (
        <FigureShell
          label="Cross-section along a 3D hull horizon edge proving two old conflict lists suffice"
          caption="Looking straight along horizon edge e turns it into a dot. The old hull sits in the shaded wedge inside both f and g. The new face plane through e and p still keeps that entire wedge inside, so any future conflict must already be outside f or g."
        >
          {/* Inner shaded wedge */}
          <rect x="184" y="34" width="174" height="106" fill="var(--teal-soft)" />
          {/* Plane f (vertical) and plane g (horizontal) */}
          <line x1="184" y1="18" x2="184" y2="174" stroke="var(--ink)" strokeWidth="2" />
          <line x1="72" y1="140" x2="368" y2="140" stroke="var(--ink)" strokeWidth="2" />
          {/* New plane through e and p */}
          <line x1="90" y1="46" x2="216" y2="172" stroke="var(--blue)" strokeWidth="2.8" strokeLinecap="round" />
          {/* Point p and horizon edge e */}
          <circle cx="116" cy="72" r="5.2" fill="var(--orange)" stroke="var(--surface)" strokeWidth="1.4" />
          <circle cx="184" cy="140" r="5" fill="var(--ink)" stroke="var(--surface)" strokeWidth="1.4" />
          <text x="104" y="72" textAnchor="end" fill="var(--orange)">
            new p
          </text>
          <text x="172" y="158" textAnchor="end">
            horizon e
          </text>
          <text x="194" y="28">
            old face f
          </text>
          <text x="366" y="158" textAnchor="end">
            old face g
          </text>
          <text x="272" y="84" textAnchor="middle" fill="var(--teal)">
            inside both f and g
          </text>
          <text x="272" y="104" textAnchor="middle" className="fig-note">
            (cannot see new face!)
          </text>
        </FigureShell>
      )

    case 21:
      return (
        <FigureShell
          label="Planar upper envelope regions for z = -x, z = x, and z = y"
          caption="Slicing each 3D hull vertex's outward normal cone with u_z = 1 yields the 2D region where that plane wins. Planes z = −x and z = x tie along x = 0, but only y ≤ 0 stays on the upper envelope."
        >
          {/* Left region (-x) */}
          <polygon points="84,166 210,166 210,104 114,20 84,20" fill="var(--blue-soft)" />
          {/* Right region (+x) */}
          <polygon points="210,166 336,166 336,20 306,20 210,104" fill="var(--teal-soft)" />
          {/* Top region (+y) */}
          <polygon points="114,20 210,104 306,20" fill="var(--orange-soft)" />
          {/* Axes */}
          <line x1="76" y1="104" x2="344" y2="104" stroke="var(--axis)" strokeDasharray="4 3" />
          <line x1="210" y1="16" x2="210" y2="174" stroke="var(--axis)" strokeDasharray="4 3" />
          {/* Envelope boundaries */}
          <line x1="210" y1="166" x2="210" y2="104" stroke="var(--ink)" strokeWidth="2.6" />
          <line x1="210" y1="104" x2="114" y2="20" stroke="var(--ink)" strokeWidth="2.6" />
          <line x1="210" y1="104" x2="306" y2="20" stroke="var(--ink)" strokeWidth="2.6" />
          <circle cx="210" cy="104" r="5" fill="var(--ink)" stroke="var(--surface)" strokeWidth="1.5" />
          <text x="136" y="132" textAnchor="middle" fill="var(--blue)">
            z = −x wins
          </text>
          <text x="284" y="132" textAnchor="middle" fill="var(--teal)">
            z = +x wins
          </text>
          <text x="210" y="54" textAnchor="middle" fill="var(--orange)">
            z = y wins
          </text>
        </FigureShell>
      )

    case 22:
      return (
        <FigureShell
          label="Nested diagonal points producing a compressed quadtree of linear height"
          caption="Each point (t_j, t_j) peels off into the upper-right quadrant while the remaining points stay toward (0,0). Every internal node has 2 occupied children, so compression cannot shorten the n−1 spine."
        >
          {/* Nested squares on left */}
          <rect x="28" y="24" width="144" height="144" fill="var(--surface-soft)" stroke="var(--ink)" strokeWidth="1.7" />
          {[144, 72, 36, 18].map((s, i) => (
            <g key={i}>
              <line x1={28} y1={168 - s / 2} x2={28 + s} y2={168 - s / 2} stroke="var(--axis)" strokeDasharray="3 3" />
              <line x1={28 + s / 2} y1={168 - s} x2={28 + s / 2} y2={168} stroke="var(--axis)" strokeDasharray="3 3" />
            </g>
          ))}
          {[0, 13.5, 27, 54, 144].map((t, i) => (
            <circle
              key={i}
              cx={28 + t}
              cy={168 - t}
              r="4.2"
              fill={i === 0 ? 'var(--orange)' : 'var(--blue)'}
              stroke="var(--surface)"
              strokeWidth="1.3"
            />
          ))}
          {/* Caterpillar tree on right */}
          <line x1="236" y1="30" x2="340" y2="162" stroke="var(--teal)" strokeWidth="2.6" />
          {[
            [236, 30],
            [262, 63],
            [288, 96],
            [314, 129],
          ].map(([x, y], i) => (
            <g key={i}>
              <line x1={x} y1={y} x2={x + 48} y2={y + 8} stroke="var(--ink)" strokeWidth="1.6" />
              <circle cx={x} cy={y} r="4.5" fill="var(--teal)" stroke="var(--surface)" strokeWidth="1.3" />
              <circle cx={x + 48} cy={y + 8} r="4" fill="var(--blue)" stroke="var(--surface)" strokeWidth="1.3" />
            </g>
          ))}
          <circle cx="340" cy="162" r="4.6" fill="var(--orange)" stroke="var(--surface)" strokeWidth="1.3" />
          <text x="352" y="166" fill="var(--orange)">
            (0,0)
          </text>
          <text x="296" y="18" textAnchor="middle" className="fig-note">
            height = n − 1 (all branch nodes kept)
          </text>
        </FigureShell>
      )

    case 23:
      return (
        <FigureShell
          viewBox="0 0 470 192"
          label="Three routing decisions at a centroid node v in centroid decomposition point location"
          caption="At centroid v, test its square and at most 4 child squares: outside v jumps into the parent component; inside a child jumps into that child's component; inside v only means v itself is the deepest cell."
        >
          {/* Centroid node v */}
          <rect x="187" y="70" width="96" height="44" rx="9" fill="var(--orange-soft)" stroke="var(--orange)" strokeWidth="2.2" />
          <text x="235" y="96" textAnchor="middle" fill="var(--orange)">
            centroid v
          </text>
          {/* Parent branch */}
          <line x1="235" y1="70" x2="235" y2="38" stroke="var(--blue)" strokeWidth="2.2" />
          <rect x="105" y="10" width="260" height="28" rx="6" fill="var(--blue-soft)" stroke="var(--blue)" strokeWidth="1.4" />
          <text x="235" y="28" textAnchor="middle" fill="var(--blue)">
            q ∉ box(v) → parent component
          </text>
          {/* Child branches */}
          <line x1="205" y1="114" x2="120" y2="146" stroke="var(--teal)" strokeWidth="2.2" />
          <line x1="265" y1="114" x2="350" y2="146" stroke="var(--ink)" strokeWidth="1.8" strokeDasharray="4 3" />
          <rect x="10" y="146" width="220" height="34" rx="6" fill="var(--teal-soft)" stroke="var(--teal)" strokeWidth="1.5" />
          <text x="120" y="167" textAnchor="middle" fill="var(--teal)">
            q ∈ child c → child subtree
          </text>
          <rect x="242" y="146" width="218" height="34" rx="6" fill="var(--surface-soft)" stroke="var(--ink)" strokeWidth="1.5" />
          <text x="351" y="167" textAnchor="middle">
            q ∈ v only → return v
          </text>
        </FigureShell>
      )

    case 24:
      return (
        <FigureShell
          label="WSPD separation forcing the closest pair into two singleton clusters"
          caption="Since dist(A, B) ≤ δ and diam(A), diam(B) ≤ δ/c < δ (for c > 1), any second site inside A would be strictly closer to x than δ — impossible!"
        >
          {/* Cluster A */}
          <circle cx="96" cy="96" r="36" fill="var(--orange-soft)" stroke="var(--orange)" strokeDasharray="4 3" strokeWidth="1.8" />
          {/* Cluster B */}
          <circle cx="324" cy="96" r="36" fill="var(--blue-soft)" stroke="var(--blue)" strokeDasharray="4 3" strokeWidth="1.8" />
          {/* Closest pair edge */}
          <line x1="104" y1="96" x2="316" y2="96" stroke="var(--teal)" strokeWidth="2.6" />
          <circle cx="104" cy="96" r="5" fill="var(--teal)" stroke="var(--surface)" strokeWidth="1.4" />
          <circle cx="316" cy="96" r="5" fill="var(--teal)" stroke="var(--surface)" strokeWidth="1.4" />
          {/* Hypothetical forbidden second point */}
          <circle cx="76" cy="84" r="4" fill="none" stroke="var(--orange)" strokeWidth="2" />
          <line x1="79" y1="86" x2="100" y2="94" stroke="var(--orange)" strokeWidth="1.5" strokeDasharray="2 2" />
          <text x="104" y="116" textAnchor="middle">
            x
          </text>
          <text x="316" y="116" textAnchor="middle">
            y
          </text>
          <text x="210" y="86" textAnchor="middle" fill="var(--teal)">
            closest distance δ
          </text>
          <text x="96" y="152" textAnchor="middle" fill="var(--orange)">
            diam(A) ≤ δ/c &lt; δ
          </text>
          <text x="324" y="152" textAnchor="middle" fill="var(--blue)">
            diam(B) ≤ δ/c &lt; δ
          </text>
          <text x="96" y="48" textAnchor="middle" className="fig-note">
            no 2nd point fits!
          </text>
        </FigureShell>
      )

    case 26:
      return (
        <FigureShell
          label="Inductive WSPD spanner detour between x and y through cluster representatives a and b"
          caption="To go from x to y without the direct edge, walk inside A to representative a, cross the WSPD edge ab, then walk inside B from b to y. By induction, total length ≤ (1 + ε)‖x − y‖."
        >
          {/* Cluster A */}
          <ellipse cx="92" cy="98" rx="64" ry="44" fill="var(--blue-soft)" stroke="var(--blue)" strokeWidth="1.6" />
          {/* Cluster B */}
          <ellipse cx="328" cy="98" rx="64" ry="44" fill="var(--teal-soft)" stroke="var(--teal)" strokeWidth="1.6" />
          {/* Inductive short paths */}
          <polyline
            points="54,108 82,82 126,90"
            fill="none"
            stroke="var(--orange)"
            strokeWidth="2.2"
            strokeDasharray="4 3"
          />
          <polyline
            points="294,104 332,116 364,84"
            fill="none"
            stroke="var(--orange)"
            strokeWidth="2.2"
            strokeDasharray="4 3"
          />
          {/* Representative edge */}
          <line x1="126" y1="90" x2="294" y2="104" stroke="var(--ink)" strokeWidth="2.8" strokeLinecap="round" />
          {/* Points */}
          {[
            ['x', 54, 108, -12, 5],
            ['a', 126, 90, 0, -10],
            ['b', 294, 104, 0, -10],
            ['y', 364, 84, 12, 4],
          ].map(([l, x, y, dx, dy]) => (
            <g key={String(l)}>
              <circle
                cx={Number(x)}
                cy={Number(y)}
                r="4.6"
                fill={l === 'a' || l === 'b' ? 'var(--ink)' : 'var(--orange)'}
                stroke="var(--surface)"
                strokeWidth="1.4"
              />
              <text x={Number(x) + Number(dx)} y={Number(y) + Number(dy)} textAnchor="middle">
                {l}
              </text>
            </g>
          ))}
          <text x="210" y="84" textAnchor="middle">
            representative edge ab
          </text>
          <text x="92" y="162" textAnchor="middle" fill="var(--blue)">
            cluster A (≤ D/c)
          </text>
          <text x="328" y="162" textAnchor="middle" fill="var(--teal)">
            cluster B (≤ D/c)
          </text>
        </FigureShell>
      )

    default:
      return null
  }
}
