import { incirclePosition } from '../../geometry/incircle.ts'
import type { CirclePosition } from '../../geometry/incircle.ts'
import { insideTriangle, orient } from './planar.ts'
import type { P2, Triangle } from './planar.ts'
export interface HistoryNode {
  tri: Triangle
  children: number[]
}
export interface InsertionEvent {
  action: 'locate' | 'split' | 'test' | 'flip' | 'done'
  site: number
  faces: Triangle[]
  local?: Triangle
  edge?: [number, number]
  opposite?: number
  position?: CirclePosition
  pending: number
  path: number[]
  queue: [number, number][]
}

// The first three real sites enclose the others. Presets avoid edge hits and circle ties.
export function insertSites(sites: P2[]) {
  if (sites.length < 3 || orient(sites[0], sites[1], sites[2]) === 0)
    throw Error('The seed must contain three noncollinear sites.')
  const history: HistoryNode[] = [{ tri: [0, 1, 2], children: [] }]
  const live = new Set([0])
  const events: InsertionEvent[] = []
  const locate = (q: P2) => {
    if (!insideTriangle(q, history[0].tri, sites))
      throw Error('Query lies outside the enclosing triangle.')
    const path = [0]
    while (history[path[path.length - 1]].children.length) {
      const next = history[path[path.length - 1]].children.find((id) =>
        insideTriangle(q, history[id].tri, sites),
      )
      if (next === undefined) throw Error('Query escaped the history triangulation')
      path.push(next)
    }
    return path
  }
  function replace(parents: number[], triangles: Triangle[]) {
    const added = triangles.map((tri) => {
      const id = history.length
      history.push({ tri, children: [] })
      live.add(id)
      return id
    })
    for (const id of parents) {
      history[id].children = added
      live.delete(id)
    }
  }
  for (let p = 3; p < sites.length; p++) {
    const queue: [number, number][] = []
    const path = locate(sites[p])
    const save = (action: InsertionEvent['action'], extra: Partial<InsertionEvent> = {}) => {
      events.push({
        action,
        site: p,
        faces: Array.from(live, (id) => history[id].tri),
        pending: queue.length,
        path,
        queue: [...queue],
        ...extra,
      })
    }
    const parent = path[path.length - 1]
    const tri = history[parent].tri
    if (tri.some((vertex, i) => orient(sites[vertex], sites[tri[(i + 1) % 3]], sites[p]) === 0))
      throw Error('Insertion on an existing edge needs a separate edge split.')
    save('locate', { local: tri })
    const split: Triangle[] = []
    for (let e = 0; e < 3; e++) {
      const u = tri[e],
        v = tri[(e + 1) % 3]
      split.push([p, u, v])
      queue.push([u, v])
    }
    replace([parent], split)
    save('split')
    while (queue.length) {
      const [u, v] = queue.pop()!
      const neighbors = Array.from(live).filter(
        (id) => history[id].tri.includes(u) && history[id].tri.includes(v),
      )
      if (neighbors.length !== 2) continue // hull edge
      const near = neighbors.find((id) => history[id].tri.includes(p))
      if (near === undefined) continue
      const far = neighbors.find((id) => id !== near)!
      const w = history[far].tri.find((i) => i !== u && i !== v)!
      const position = incirclePosition(sites[p], sites[u], sites[v], sites[w])
      save('test', { local: [p, u, v], edge: [u, v], opposite: w, position })
      if (position !== 'inside') continue
      replace(
        [near, far],
        [
          [p, w, u],
          [p, w, v],
        ],
      )
      queue.push([u, w], [w, v])
      save('flip', { edge: [u, v], opposite: w })
    }
    save('done')
  }
  return { history, events, locate, faces: Array.from(live, (id) => history[id].tri) }
}
