import type { Difficulty, Frame, Mark } from '../types.ts'
import { cross, clip, area, poly, line, point, type P } from './graphics.ts'

type Tri = [number, number, number]
function inside(p: P, t: Tri, sites: P[]) {
  return t.every((a, i) => cross(sites[a], sites[t[(i + 1) % 3]], p) >= -1e-7)
}
function triangulateHole(boundary: number[], sites: P[]): Tri[] {
  const ring = [...boundary],
    out: Tri[] = []
  while (ring.length > 3) {
    const ear = ring.findIndex((b, i) => {
      const a = ring[(i + ring.length - 1) % ring.length],
        c = ring[(i + 1) % ring.length]
      return (
        cross(sites[a], sites[b], sites[c]) > 1e-8 &&
        !ring.some((v) => v !== a && v !== b && v !== c && inside(sites[v], [a, b, c], sites))
      )
    })
    if (ear < 0) throw Error('A simple hole must have an ear.')
    out.push([
      ring[(ear + ring.length - 1) % ring.length],
      ring[ear],
      ring[(ear + 1) % ring.length],
    ])
    ring.splice(ear, 1)
  }
  out.push([ring[0], ring[1], ring[2]])
  return out
}
function overlaps(t: Tri, s: Tri, sites: P[]) {
  let shape = t.map((v) => sites[v])
  for (let i = 0; i < 3; i++) {
    const a = sites[s[i]],
      b = sites[s[(i + 1) % 3]]
    shape = clip(shape, (p) => cross(a, b, p))
  }
  return area(shape) > 1e-5
}
function seed(d: Difficulty) {
  const sites: P[] = [
      [42, 294],
      [296, 29],
      [548, 294],
    ],
    faces: Tri[] = [[0, 1, 2]]
  for (let i = 0; i < (d === 'simple' ? 3 : 15); i++) {
    // Subdivide the largest current triangle at an interior barycentric point.
    let k = 0
    for (let j = 1; j < faces.length; j++)
      if (area(faces[j].map((v) => sites[v])) > area(faces[k].map((v) => sites[v]))) k = j
    const t = faces.splice(k, 1)[0],
      [a, b, c] = t.map((v) => sites[v]),
      v = sites.length
    sites.push([0.31 * a[0] + 0.36 * b[0] + 0.33 * c[0], 0.31 * a[1] + 0.36 * b[1] + 0.33 * c[1]])
    faces.push([t[0], t[1], v], [t[1], t[2], v], [t[2], t[0], v])
  }
  return { sites, faces }
}
export function hierarchyFrames(d: Difficulty, queryX = 310): Frame[] {
  const { sites, faces } = seed(d),
    levels: Tri[][] = [faces],
    links: number[][][] = [],
    frames: Frame[] = [],
    q: P = [queryX, 201]
  const vertices = (t: Tri[]) => [...new Set(t.flat())]
  function draw(tris: Tri[], active: Tri[] = [], remove: number[] = []): Mark[] {
    return [
      ...active.map((t) =>
        poly(
          t.map((v) => sites[v]),
          'active',
        ),
      ),
      ...tris.flatMap((t) => t.map((v, i) => line(sites[v], sites[t[(i + 1) % 3]], 'muted'))),
      ...vertices(tris).map((v) =>
        point(
          sites[v],
          remove.includes(v) ? String(v) : '',
          remove.includes(v) ? 'accent' : 'muted',
        ),
      ),
      point(q, 'q', 'accent'),
    ]
  }
  while (vertices(levels[levels.length - 1]).length > 3) {
    const fine = levels[levels.length - 1],
      neighbors = new Map<number, Set<number>>()
    for (const v of vertices(fine)) neighbors.set(v, new Set())
    for (const t of fine)
      for (const v of t) for (const u of t) if (v !== u) neighbors.get(v)!.add(u)
    const removed: number[] = []
    for (const [v, adj] of neighbors)
      if (v >= 3 && adj.size <= 11 && removed.every((w) => !adj.has(w))) removed.push(v)
    if (!removed.length) throw Error('Expected a removable interior vertex.')
    const coarse = fine.filter((t) => removed.every((v) => !t.includes(v)))
    frames.push({
      line: 1,
      key: true,
      message:
        'Select ' +
        removed.length +
        ' independent interior ' +
        (removed.length === 1 ? 'vertex' : 'vertices') +
        ' of degree at most 11. The interiors of their incident triangle stars are disjoint.',
      marks: draw(
        fine,
        fine.filter((t) => removed.some((v) => t.includes(v))),
        removed,
      ),
      values: [
        ['Fine level', String(levels.length - 1)],
        ['Selected vertices', removed.join(' · ')],
      ],
    })
    for (const v of removed) {
      const o = sites[v],
        ring = [...neighbors.get(v)!].sort(
          (a, b) =>
            Math.atan2(sites[a][1] - o[1], sites[a][0] - o[0]) -
            Math.atan2(sites[b][1] - o[1], sites[b][0] - o[0]),
        )
      coarse.push(...triangulateHole(ring, sites))
    }
    const down = coarse.map((t) => fine.flatMap((s, i) => (overlaps(t, s, sites) ? [i] : [])))
    links.push(down)
    levels.push(coarse)
    frames.push({
      line: 2,
      message:
        'Retriangulate each hole and link every coarse triangle to the fine triangles whose interiors it overlaps.',
      marks: draw(coarse),
      values: [
        ['Remaining vertices', String(vertices(coarse).length)],
        ['Max links here', String(Math.max(...down.map((a) => a.length)))],
      ],
    })
  }
  let choice = 0
  for (let l = levels.length - 1; l >= 0; l--) {
    const t = levels[l][choice]
    const candidates = l ? links[l - 1][choice] : []
    frames.push({
      line: l ? 3 : 4,
      key: true,
      message: l
        ? 'Follow overlap links from the containing triangle to its finer candidates.'
        : 'The highlighted fine triangle contains q.',
      marks: draw(levels[l], [t]),
      values: [
        ['Level', String(l)],
        ['Triangle', t.join(' · ')],
        ['Finer candidates', String(candidates.length)],
      ],
    })
    if (l) {
      const next = candidates.find((i) => inside(q, levels[l - 1][i], sites))
      if (next === undefined) throw Error('Broken overlap link.')
      choice = next
    }
  }
  return frames
}
