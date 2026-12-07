import type { CourseExample, Frame, Scene3D, Mark } from '../types'
import { circle, edges, frame, line, name, point, polygon, siteMarks, tag } from './drawing'
import { circumcircle, clipCloser, clippedCell, clippedNeighbors } from './planar'
import type { P2 } from './planar'
import { beachY, breakpoint, fortuneEvents } from './sweep'
import { planeSets } from './datasets'
import type { V3 } from './space'
import { liftPoint, lowerLiftedFacets } from './lifting'
import { planarSource, standaloneSource } from './source'
import liftingSource from './lifting.ts?raw'
import spaceSource from './space.ts?raw'
import sweepSource from './sweep.ts?raw'

const box: P2[] = [
  [34, 27],
  [565, 27],
  [565, 306],
  [34, 306],
]
type Level = 'simple' | 'challenge'
const xy = (p: P2) => p.map((v) => v.toFixed(1)).join(', ')

export function voronoiTrace(level: Level, selected = 1) {
  const sites = planeSets[level],
    id = Math.min(sites.length - 1, Math.max(0, Math.round(selected) - 1))
  const pickSites = siteMarks(sites, id).map((m, i) => ({ ...m, selectValue: i + 1 }))
  let poly = box
  const frames: Frame[] = [
    frame(0, 'Begin with the visible window for site ' + name(id) + '.', [
      polygon(poly),
      ...pickSites,
    ]),
  ]
  for (let j = 0; j < sites.length; j++) {
    if (j === id) continue
    const a = sites[id],
      b = sites[j],
      mid: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      norm = Math.hypot(dx, dy)
    const bisector = line(
      [mid[0] + (700 * dy) / norm, mid[1] - (700 * dx) / norm],
      [mid[0] - (700 * dy) / norm, mid[1] + (700 * dx) / norm],
      'accent',
      true,
    )
    frames.push(
      frame(
        1,
        'The perpendicular bisector separates positions closer to ' +
          name(id) +
          ' from those closer to ' +
          name(j) +
          '.',
        [polygon(poly), line(a, b, 'muted', true), bisector, ...pickSites],
      ),
    )
    poly = clipCloser(poly, a, b)
    frames.push(
      frame(
        2,
        'Keep the part of the polygon on ' + name(id) + '’s side of the bisector. Every remaining position is at least as close to ' +
          name(id) + ' as to ' + name(j) + '.',
        [polygon(poly, 'active'), bisector, ...pickSites],
        [['Boundary vertices', String(poly.length)]],
        true,
      ),
    )
  }
  const diagram = sites.map((_, i) => ({
    ...polygon(clippedCell(sites, i, box), i === id ? 'active' : 'soft'),
    label: 'Cell ' + name(i),
    selectValue: i + 1,
  }))
  const closeNeighbors = clippedNeighbors(sites, id, poly)
  frames.push(
    frame(
      3,
      'The highlighted cell survived every rival’s cut. Where two cells share an edge, points are tied between their sites, so the dashed dual links join those sites.',
      [
        ...diagram,
        ...closeNeighbors.map((j) => line(sites[id], sites[j], 'accent', true)),
        ...pickSites,
      ],
      [['Visible neighbors', closeNeighbors.map(name).join(' · ')]],
    ),
  )
  return frames
}

// Draw the post-event beach; use a tiny advance so a just-born parabola has finite height.
export function beachTrace(level: Level) {
  const sites = planeSets[level],
    ev = fortuneEvents(sites),
    vertices: P2[] = []
  const ymin = Math.min(15, ...ev.map((e) => e.center?.[1] ?? 15)),
    ymax = Math.max(305, ...ev.map((e) => e.d + 12))
  const scale = Math.min(1, 280 / (ymax - ymin)),
    cy = (ymax + ymin) / 2
  const transform = ([x, y]: P2): P2 => [300 + (x - 300) * scale, 165 + (y - cy) * scale]
  const frames: Frame[] = []
  for (let k = 0; k < ev.length; k++) {
    const e = ev[k]
    if (e.center) vertices.push(e.center)
    const gap = (ev[k + 1]?.d ?? e.d + 20) - e.d
    const d = e.d + Math.min(3, Math.max(0.00001, gap / 4))
    const marks: Mark[] = [line(transform([35, d]), transform([565, d]), 'active', true)]
    for (let j = 0; j < e.arcs.length; j++) {
      const f = sites[e.arcs[j]]
      const left = j === 0 ? 35 : Math.max(35, breakpoint(sites[e.arcs[j - 1]], f, d))
      const right =
        j + 1 === e.arcs.length ? 565 : Math.min(565, breakpoint(f, sites[e.arcs[j + 1]], d))
      const segment: P2[] = []
      if (right <= left) continue
      for (let m = 0; m <= 64; m++) {
        const x = left + ((right - left) * m) / 64
        const y = beachY(f, x, d)
        if (y >= ymin - 8 && y <= ymax + 8) segment.push(transform([x, y]))
      }
      if (segment.length > 1)
        marks.push({
          kind: 'path',
          points: segment,
          tone: e.arcs[j] === e.site ? 'accent' : 'active',
        })
    }
    if (e.center) marks.push(circle(transform(e.center), e.radius! * scale))
    marks.push(
      ...vertices.map((v) => point(transform(v), '', 'accent')),
      ...sites.map((p, i) => point(transform(p), name(i), p[1] > e.d ? 'muted' : 'ink')),
    )
    frames.push({
      ...frame(
        e.action === 'site' ? 1 : 3,
        e.action === 'site'
          ? e.splitSite === undefined
            ? name(e.site) + ' is the first site the sweep reaches. It creates the first beach arc.'
            : 'The sweep reaches ' + name(e.site) + ' under an arc from ' + name(e.splitSite) +
              '. The new arc splits that older arc into two pieces.'
          : 'The two ends of arc ' + name(e.site) +
              ' meet, so the arc disappears. The three involved sites tie at the circle center, creating a Voronoi vertex.',
        marks,
        [
          ['Event', e.action],
          ['Beach order', e.arcs.map(name).join(' · ')],
          ['Vertices found', String(vertices.length)],
        ],
        e.action === 'circle',
      ),
      structure: {
        title: 'Beach arcs from left to right',
        direction: 'right',
        nodes: e.arcs.map((site, i) => ({
          id: String(i),
          label: name(site),
          children: i + 1 < e.arcs.length ? [String(i + 1)] : [],
        })),
        focus: e.action === 'site' ? [String(e.index)] : [String(e.index - 1), String(e.index)],
        caption: e.action === 'site'
          ? 'The new arc is highlighted. Repeated letters indicate separate arcs from the same site.'
          : 'The two surviving neighbors are highlighted. They become adjacent after the middle arc disappears.',
      },
    })
  }
  frames.push(
    frame(
      4,
      'The circle centers are the Voronoi vertices. The completed diagram is clipped to the viewing window.',
      [
        ...sites.map((_, i) => polygon(clippedCell(sites, i, box))),
        ...vertices.map((v) => point(v, '', 'accent')),
        ...siteMarks(sites),
      ],
      [['Diagram vertices', String(vertices.length)]],
    ),
  )
  return frames
}

export function liftingTrace(level: Level, selected = 1): Frame[] {
  const sites = planeSets[level]
  const normalized: P2[] = sites.map(([x, y]) => [(x - 300) / 140, (160 - y) / 140])
  const { points: points3, facets: triangles } = lowerLiftedFacets(normalized)
  const chosen = triangles[(Math.max(1, Math.round(selected)) - 1) % triangles.length]
  const disk = circumcircle(sites[chosen[0]], sites[chosen[1]], sites[chosen[2]])!
  const wire: NonNullable<Scene3D['edges']> = []
  for (let j = -2; j <= 2; j++) {
    const fixed = j * 0.65
    for (let k = -8; k < 8; k++) {
      const a = k * 0.19,
        b = (k + 1) * 0.19
      wire.push(
        { a: liftPoint(a, fixed), b: liftPoint(b, fixed), tone: 'soft' },
        { a: liftPoint(fixed, a), b: liftPoint(fixed, b), tone: 'soft' },
      )
    }
  }
  const base: Scene3D = {
    points: points3.map((position, i) => ({
      position,
      label: name(i),
      tone: chosen.includes(i) ? 'accent' : 'ink',
    })),
    edges: wire,
  }
  const face = chosen.map((i) => points3[i])
  const projected = face.map(([x, y]) => [x, y, 0] as V3)
  const outline = face.map((a, j) => ({ a, b: face[(j + 1) % 3], tone: 'active' as const }))
  const footprints: Mark[] = triangles.map((t, i) => ({
    ...polygon(
      t.map((s) => sites[s]),
      t === chosen ? 'active' : 'soft',
    ),
    label: 'Facet ' + tag(t),
    selectValue: i + 1,
  }))
  const lowerFaces: NonNullable<Scene3D['faces']> = triangles.map((t, i) => ({
    vertices: t.map((s) => points3[s]),
    tone: t === chosen ? 'active' : 'soft',
    selectValue: i + 1,
  }))
  const diskMarks = [...footprints, circle(disk.center, disk.radius), ...siteMarks(sites)]
  return [
    {
      ...frame(
        0,
        'Lift each planar site to height x² + y². Rotate the surface and locate the three marked sites.',
        siteMarks(sites),
      ),
      scene3d: base,
    },
    {
      ...frame(
        1,
        level === 'simple'
          ? 'The three lifts define a plane. They are the whole input, so their triangle qualifies as a lower facet.'
          : 'The lifts of ' + tag(chosen) + ' define a plane. The other lifted sites lie above it, so the plane supports the hull from below.',
        diskMarks,
        [['Facet', tag(chosen)]],
        true,
      ),
      scene3d: {
        ...base,
        faces: lowerFaces,
        edges: [...wire, ...outline],
      },
    },
    {
      ...frame(
        2,
        'Drop the facet back to the plane. Sites above the supporting plane project outside the circumcircle, so the triangle is Delaunay. The circle center is a Voronoi vertex.',
        [...diskMarks, point(disk.center, 'v', 'accent')],
        [
          ['Triangle', tag(chosen)],
          ['Center in drawing', xy(disk.center)],
        ],
        true,
      ),
      scene3d: {
        ...base,
        faces: lowerFaces,
        edges: [
          ...wire,
          ...triangles.flatMap((tri) =>
            tri.map((i, j) => ({
              a: points3[i],
              b: points3[tri[(j + 1) % 3]],
              tone: 'muted' as const,
            })),
          ),
          ...outline,
          ...projected.map((a, j) => ({ a, b: projected[(j + 1) % 3], tone: 'active' as const })),
          ...face.map((a) => ({ a, b: [a[0], a[1], 0] as V3, tone: 'active' as const })),
        ],
      },
    },
  ]
}

export const spatialExamples: CourseExample[] = [
  {
    id: 'voronoi-cells',
    lecture: 10,
    title: 'Voronoi cells and their dual',
    question: 'Which half-planes survive around one site?',
    cases: {
      simple: 'Clip one cell against two rivals.',
      challenge: 'Inspect an interior cell among eight sites.',
    },
    control: {
      label: 'Focus site',
      maxByCase: { simple: 3, challenge: 8 },
      min: 1,
      max: 8,
      step: 1,
      initial: 2,
    },
    pseudocode: [
      'cell ← display window',
      'for each rival, construct the perpendicular bisector',
      '    clip cell to the focus side',
      'join sites whose clipped cells share an edge',
    ],
    source: planarSource,
    run: voronoiTrace,
    actionLabel: 'Next clip',
    notes: [
      {
        title: 'Unbounded cells',
        body: 'The outer frame clips rays for display. Its edges belong to the viewing window.',
      },
      {
        title: 'Construction cost',
        body: 'Incremental half-plane clipping illustrates a definition. Fortune’s sweep constructs the whole diagram in O(n log n) time.',
      },
    ],
  },
  {
    id: 'beach-line',
    lecture: 10,
    title: 'The moving beach line',
    question: 'When does a disappearing arc certify a Voronoi vertex?',
    cases: {
      simple: 'Trace three site events and one circle event.',
      challenge: 'Follow repeated arc splits and disappearances among eight sites.',
    },
    pseudocode: [
      'order sites by sweep height',
      'insert a site by splitting the arc overhead',
      'schedule the lowest circle point for each converging triple',
      'at a live circle event, remove the middle arc',
      'show the final cells clipped to the display window',
    ],
    source: standaloneSource(planarSource, sweepSource),
    run: beachTrace,
    actionLabel: 'Next circle event',
    notes: [
      {
        title: 'Reading the beach',
        body: 'A site can contribute several arcs. A small advance past each event makes a newborn arc visible.',
      },
      {
        title: 'Event maintenance',
        body: 'The inputs have distinct event heights. The trace rescans live triples and draws the final cells by half-plane clipping. The O(n log n) sweep updates adjacent triples in a priority queue and keeps arcs in a balanced tree.',
      },
    ],
  },
  {
    id: 'delaunay-lifting',
    lecture: 11,
    title: 'Paraboloid lifting',
    question: 'Which lifted faces become Delaunay triangles?',
    cases: {
      simple: 'Lift a single triangle and match its circumcircle.',
      challenge: 'Select a lower facet in an eight-site hull and inspect its planar projection.',
    },
    control: {
      label: 'Lower facet',
      maxByCase: { simple: 1, challenge: 8 },
      min: 1,
      max: 8,
      step: 1,
      initial: 1,
    },
    pseudocode: [
      'lift (x, y) to (x, y, x² + y²)',
      'retain triples with a supporting plane below all other lifts',
      'project each lower facet to the plane',
    ],
    source: standaloneSource(planarSource, spaceSource, liftingSource),
    run: liftingTrace,
    actionLabel: 'Next facet decision',
    notes: [
      {
        title: 'Predicate',
        body: 'The drawing finds the lower facets with the equivalent empty-circumdisk test. Enumerating triples is useful for small teaching inputs and costs O(n⁴) here.',
      },
      {
        title: 'General position',
        body: 'No four sites in either case are cocircular. Four cocircular sites on an empty circle give one coplanar lower face. Enumerating its triples would produce overlapping triangles, so a triangulation must choose a diagonal.',
      },
    ],
  },
]
