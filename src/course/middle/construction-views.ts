import type { CourseExample, Difficulty, Frame, Mark, Scene3D, Tone } from '../types'
import { frame, tag, name, point, siteMarks, edges, line, polygon, circle } from './drawing'
import { circumcircle, distance } from './planar'
import type { P2 } from './planar'
import { insertSites } from './legalize'
import { minimumDisk } from './disk'
import { growCoreset } from './ball'
import { hull3D } from './polyhedron'
import { ballSets, diskSets, hullSets, insertionSets } from './datasets'
import { planarSource, standaloneSource } from './source'
import radiusSource from './radius.ts?raw'
import legalizeSource from './legalize.ts?raw'
import diskSource from './disk.ts?raw'
import ballSource from './ball.ts?raw'
import hullSource from './polyhedron.ts?raw'
import spaceSource from './space.ts?raw'

export function insertionTrace(level: Difficulty): Frame[] {
  const sites = insertionSets[level],
    p = sites.length - 1
  const events = insertSites(sites).events.filter((e) => e.site === p)
  let flips = 0
  return events.map((e) => {
    const marks: Mark[] = e.local
      ? [
          polygon(
            e.local.map((i) => sites[i]),
            'active',
          ),
        ]
      : []
    marks.push(...edges(sites, e.faces))
    const edge = e.edge ? tag(e.edge) : ''
    let message = '',
      code = 0
    switch (e.action) {
      case 'locate':
        message =
          'Insert ' +
          name(p) +
          ' in the shaded face ' +
          tag(e.local!) +
          '. The surrounding mesh is already Delaunay.'
        break
      case 'split':
        code = 1
        message = 'Connect the new site to each corner. Queue the three old edges opposite it.'
        break
      case 'test': {
        code = 2
        const disk = circumcircle(...(e.local!.map((i) => sites[i]) as [P2, P2, P2]))!
        marks.push(
          circle(disk.center, disk.radius),
          line(sites[e.edge![0]], sites[e.edge![1]], 'active'),
        )
        message =
          'Check ' +
          edge +
          '. Opposite site ' +
          name(e.opposite!) +
          ' lies ' +
          (e.position === 'inside'
            ? 'inside the circumcircle, so the edge must flip.'
            : e.position === 'on'
              ? 'on the circumcircle, so the tied edge stays.'
              : 'outside the circumcircle, so keep the edge.')
        break
      }
      case 'flip':
        code = 3
        flips++
        marks.push(
          line(sites[e.edge![0]], sites[e.edge![1]], 'muted', true),
          line(sites[p], sites[e.opposite!], 'accent'),
        )
        message =
          'Replace ' +
          edge +
          ' by ' +
          name(p) +
          name(e.opposite!) +
          '. Queue the newly exposed opposite edges.'
        break
      case 'done':
        code = 4
        message = 'The stack is empty. Every interior edge is locally Delaunay.'
        break
    }
    marks.push(
      ...sites.map((pos, i) =>
        point(pos, name(i), i === p ? 'active' : i === e.opposite ? 'accent' : 'ink'),
      ),
    )
    return frame(
      code,
      message,
      marks,
      [
        ['New site', name(p)],
        ['Pending edges', String(e.pending)],
        ['Flips', String(flips)],
      ],
      e.action === 'flip',
    )
  })
}

export function historyTrace(level: Difficulty, value = 312) {
  const sites = insertionSets[level],
    r = insertSites(sites)
  const query: P2 = [value, 198],
    path = r.locate(query)
  return path.map((id, k) => {
    const n = r.history[id],
      leaf = n.children.length === 0
    const marks: Mark[] = [
      ...edges(sites, r.faces),
      polygon(
        n.tri.map((i) => sites[i]),
        'active',
      ),
      ...edges(
        sites,
        n.children.map((child) => r.history[child].tri),
        'accent',
      ),
      ...siteMarks(sites),
      point(query, 'q', 'accent'),
    ]
    return frame(
      leaf ? 2 : k === 0 ? 0 : 1,
      leaf
        ? 'This live triangle contains q. The earlier splits and flips remain in the history.'
        : 'Inspect the children of ' +
            tag(n.tri) +
            '. Descend to a replacement triangle containing q.',
      marks,
      [
        ['Current face', tag(n.tri)],
        ['Children', n.children.map((c) => tag(r.history[c].tri)).join(' · ') || 'Leaf'],
        ['Search depth', String(k)],
      ],
      true,
    )
  })
}

export function diskTrace(level: Difficulty) {
  const sites = diskSets[level],
    result = minimumDisk(sites)
  return result.events.map((e) => {
    const marks: Mark[] = []
    if (e.disk) {
      for (let i = 0; i < sites.length; i++)
        if (distance(sites[i], e.disk.center) < e.disk.radius - 1e-6)
          marks.push(point(sites[i], '', 'muted'))
      marks.push(
        circle(e.disk.center, e.disk.radius, 'active'),
        point(e.disk.center, 'c', 'active'),
      )
    }
    marks.push(
      ...sites.map((s, i) =>
        point(s, name(i), e.boundary.includes(i) ? 'active' : i === e.point ? 'accent' : 'muted'),
      ),
    )
    const boundary = e.boundary.map(name).join(' · ') || '∅'
    switch (e.action) {
      case 'base':
        return frame(
          0,
          'The recursion reaches a base case. Construct the disk fixed by ' +
            (boundary === '∅' ? 'the empty boundary' : boundary) +
            '.',
          marks,
          [
            ['Boundary R', boundary],
            ['Radius', e.disk?.radius.toFixed(1) ?? 'Empty'],
          ],
        )
      case 'outside':
        return frame(
          3,
          name(e.point!) +
            ' violates the current disk. Recurse with this site forced onto the boundary.',
          marks,
          [
            ['Previous boundary', boundary],
            ['Add to R', name(e.point!)],
          ],
          true,
        )
      case 'inside':
        return frame(
          2,
          name(e.point!) +
            ' is inside or on the disk. Keep the solution of the smaller subproblem.',
          marks,
          [
            ['Boundary R', boundary],
            ['Test site', name(e.point!)],
          ],
        )
      case 'done':
        return frame(
          4,
          'All sites are enclosed. The highlighted boundary sites certify the final radius.',
          marks,
          [
            ['Support', boundary],
            ['Radius', e.disk!.radius.toFixed(1)],
          ],
        )
    }
  })
}

export function ballTrace(level: Difficulty, percent = 8) {
  const sites = ballSets[level],
    eps = percent / 100,
    rounds = growCoreset(sites, eps)
  const frames: Frame[] = []
  for (const round of rounds) {
    const b = round.ball,
      p = round.farthest
    const values: [string, string][] = [
      ['Coreset', round.subset.map(name).join(' · ')],
      ['Core radius', b.radius.toFixed(3)],
      ['Allowed radius', ((1 + eps) * b.radius).toFixed(3)],
      ['Farthest distance', round.distance.toFixed(3)],
    ]
    const scene = (factor: number, reveal: boolean): Scene3D => ({
      points: [
        ...sites.map((position, i) => ({
          position,
          label: name(i),
          tone: (reveal && i === p
            ? 'accent'
            : round.subset.includes(i)
              ? 'active'
              : 'muted') as Tone,
        })),
        { position: b.center, label: 'c', tone: 'accent' },
      ],
      sphere: { center: b.center, radius: factor * b.radius },
      edges: reveal ? [{ a: b.center, b: sites[p], tone: 'accent' }] : [],
    })
    frames.push({
      ...frame(
        1,
        'Compute the exact ball of the current coreset. Its radius is a lower bound on the full optimum.',
        [],
        values,
      ),
      scene3d: scene(1, false),
    })
    frames.push({
      ...frame(
        2,
        'Expand the ball by a factor of ' +
          (1 + eps).toFixed(2) +
          ' and measure the farthest distance to ' +
          name(p) +
          '.',
        [],
        values,
      ),
      scene3d: scene(1 + eps, true),
    })
    frames.push({
      ...frame(
        round.accepted ? 3 : 4,
        round.accepted
          ? 'The expanded ball contains every site. Its radius meets the requested approximation factor.'
          : name(p) +
              ' lies outside the expanded ball. Include it in the coreset and recompute the center.',
        [],
        values,
        true,
      ),
      scene3d: scene(1 + eps, true),
    })
  }
  return frames
}

export function hullTrace3D(level: Difficulty) {
  const sites = hullSets[level],
    result = hull3D(sites)
  return result.events.map((e) => {
    const horizon = e.horizon.map((edge) => tag(edge))
    const scene: Scene3D = {
      points: sites
        .slice(0, e.p + 1)
        .map((position, i) => ({ position, label: name(i), tone: i === e.p ? 'accent' : 'ink' })),
      faces: e.triangles.map((tri) => ({
        vertices: tri.map((i) => sites[i]),
        tone:
          e.action === 'cone' && e.added.includes(tri)
            ? 'active'
            : e.visible.includes(tri)
              ? 'accent'
              : 'soft',
      })),
      edges: [
        ...e.triangles.flatMap((tri) =>
          tri.map((i, j) => ({ a: sites[i], b: sites[tri[(j + 1) % 3]], tone: 'muted' as const })),
        ),
        ...e.horizon.map(([a, b]) => ({ a: sites[a], b: sites[b], tone: 'active' as const })),
      ],
    }
    let line = 0,
      message =
        'Four noncoplanar sites form a tetrahedron. Rotate the hull to inspect all four faces.'
    if (e.action === 'interior') {
      line = 2
      message = name(e.p) + ' sees no outward face. The hull remains unchanged.'
    }
    if (e.action === 'visible') {
      line = 1
      message = 'From ' + name(e.p) + ', the highlighted facets face outward toward the new site.'
    }
    if (e.action === 'horizon') {
      line = 3
      message =
        'Each highlighted edge separates a visible face from a surviving face. Together they bound the visible patch.'
    }
    if (e.action === 'cone') {
      line = 4
      message =
        'Remove the visible patch and connect every horizon edge to ' +
        name(e.p) +
        '. Update the conflict lists for these new facets.'
    }
    return {
      ...frame(
        line,
        message,
        [],
        [
          ['Inserted site', name(e.p)],
          ['Visible facets', String(e.visible.length)],
          ['Horizon', horizon.join(' · ') || '—'],
          ['Hull facets', String(e.triangles.length)],
        ],
        e.action === 'horizon',
      ),
      scene3d: scene,
    }
  })
}

export const constructionExamples: CourseExample[] = [
  {
    id: 'edge-legalization',
    lecture: 12,
    title: 'Incremental edge legalization',
    question: 'How far can one insertion change the triangulation?',
    cases: {
      simple: 'Insert a fifth site and decide one strict edge flip.',
      challenge: 'Insert the fifteenth site into a triangulation and follow four successive flips.',
    },
    pseudocode: [
      'locate the triangle containing p',
      'split it into three triangles; stack the opposite edges',
      'pop uv and test the opposite point in circle(p,u,v)',
      'if illegal: flip uv and stack the two exposed edges',
      'return when the stack is empty',
    ],
    source: standaloneSource(planarSource, legalizeSource),
    run: insertionTrace,
    actionLabel: 'Next flip',
    notes: [
      {
        title: 'Input',
        body: 'The outer three sites enclose these inputs. Every insertion is strictly inside a face and the examples avoid cocircular ties.',
      },
      {
        title: 'What the trace counts',
        body: 'The prefix is built first. Playback focuses on the final insertion. A strict flip replaces one illegal edge and increases the new site’s degree by one.',
      },
      {
        title: 'Implementation',
        body: 'This small mesh looks up incident faces by scanning. The course bound assumes adjacency links and randomized insertion order.',
      },
    ],
  },
  {
    id: 'triangle-history',
    lecture: 12,
    title: 'Triangle history search',
    question: 'How does a retired triangle still help locate a point?',
    cases: {
      simple: 'Follow a query through one split and a flip.',
      challenge: 'Search a deeper history after twelve insertions into the outer triangle.',
    },
    control: { label: 'Query x-coordinate', min: 180, max: 405, step: 1, initial: 312 },
    pseudocode: [
      'start at the initial enclosing triangle',
      'while there are children: follow a child containing q',
      'return the live triangle at the leaf',
    ],
    source: standaloneSource(planarSource, legalizeSource),
    run: historyTrace,
    actionLabel: 'Next level',
    notes: [
      {
        title: 'Overlap links',
        body: 'Each split stores its three replacements. Both retired triangles of a flip link to the same two children. This sharing makes the history a DAG.',
      },
      {
        title: 'Boundary queries',
        body: 'On a shared edge, either incident live face contains the query. Child order breaks the tie deterministically.',
      },
    ],
  },
  {
    id: 'enclosing-disk',
    lecture: 13,
    title: 'Minimum enclosing disk',
    question: 'When must a site become a boundary constraint?',
    cases: {
      simple: 'A diameter pair encloses two other sites.',
      challenge:
        'A fixed twelve-site permutation repeatedly changes the constrained disk and ends with three support sites.',
    },
    pseudocode: [
      'if P is empty or |R| = 3: return boundaryDisk(R)',
      'take p from the permutation; D ← disk(P − {p}, R)',
      'if p is enclosed: keep D',
      'otherwise solve disk(P − {p}, R ∪ {p})',
      'return the top-level disk',
    ],
    source: standaloneSource(radiusSource, planarSource, diskSource),
    run: diskTrace,
    actionLabel: 'Next forced site',
    notes: [
      {
        title: 'Signal',
        body: 'The ring is the current candidate disk. The tested site is blue. Orange boundary sites in R are already constrained to the circle.',
      },
      {
        title: 'Running time',
        body: 'A uniform random permutation gives expected O(n) time in the plane. The cases use fixed permutations and record recursive events. The final certificate lists at most three defining sites.',
      },
    ],
  },
  {
    id: 'coreset-ball',
    lecture: 14,
    title: 'Growing a ball coreset',
    question: 'Can a small support set certify a ball for all the sites?',
    cases: {
      simple: 'Expand the ball of a pair and add the remaining violator.',
      challenge: 'Follow successive farthest sites through a three-dimensional cloud.',
    },
    control: { label: 'Allowed radius error (%)', min: 2, max: 25, step: 1, initial: 8 },
    pseudocode: [
      'seed S with x and a farthest site from x',
      'compute the minimum ball (c,r) of S',
      'find p farthest from c in the full input',
      'if distance(c,p) ≤ (1+ε)r: return the expanded ball',
      'otherwise add p to S and repeat',
    ],
    source: standaloneSource(radiusSource, spaceSource, ballSource),
    run: ballTrace,
    actionLabel: 'Next coreset decision',
    notes: [
      {
        title: 'Certificate',
        body: 'The coreset’s exact minimum radius is a lower bound for the full optimum. Once expansion covers all sites, the returned radius is at most (1+ε) times optimal.',
      },
      {
        title: 'Finite reference solver',
        body: 'For these 3D inputs the implementation checks candidate supports of size one to four. The lecture also describes a second-order cone solver for larger dimension.',
      },
    ],
  },
  {
    id: 'spatial-hull',
    lecture: 15,
    title: 'Visible facets and the horizon',
    question: 'Which surface patch disappears when a new site arrives?',
    cases: {
      simple: 'Add one exterior point that sees one face of a tetrahedron.',
      challenge:
        'Twelve sites generate interior insertions and visible patches with several facets.',
    },
    pseudocode: [
      'orient a tetrahedron outward; build conflicts',
      'collect the faces that see p',
      'if the visible set is empty: skip p',
      'find edges with exactly one visible incident face',
      'remove the patch, cone each horizon edge to p, update conflicts',
    ],
    source: standaloneSource(planarSource, spaceSource, hullSource),
    run: hullTrace3D,
    actionLabel: 'Next horizon',
    notes: [
      {
        title: 'The horizon',
        body: 'Look from the new site toward the hull. The rim of its visible patch belongs to both the retiring patch and the surviving surface.',
      },
      {
        title: 'Complexity',
        body: 'For sites with no four coplanar, a random insertion order, adjacency links and two-way conflict lists give expected O(n log n) time. This reference scans stored faces for both visible and neighboring facets.',
      },
    ],
  },
]
