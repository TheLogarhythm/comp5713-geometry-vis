import type { CourseExample } from '../types'
import { supportingEdges } from './hull-edges'
import hullSource from './hull-edges.ts?raw'
import { divideHull } from './merge-hull'
import mergeSource from './merge-hull.ts?raw'
import { sweepFrames } from './sweep'
import sweepSource from './sweep.ts?raw'
import { rangeTreeFrames } from './range-tree'
import rangeSource from './range-tree.ts?raw'
import { kdBuild } from './kd-build'
import kdSource from './kd-build.ts?raw'
import { dualFrames } from './duality'
import dualSource from './duality.ts?raw'
import { zoneFrames } from './zone'
import zoneSource from './zone.ts?raw'
import { slabFrames } from './slabs'
import slabSource from './slabs.ts?raw'
import { mapFrames, backwardFrames } from './trapezoids'
import mapSource from './trapezoids.ts?raw'
import { hierarchyFrames } from './hierarchy'
import hierarchySource from './hierarchy.ts?raw'
import graphicsSource from './graphics.ts?raw'
import siteSource from './sites.ts?raw'
import segmentSource from './segments.ts?raw'

import { standaloneSource } from '../middle/source'
import sharedTypes from '../types.ts?raw'

// Inline the frame and drawing types used by the runner, followed by its geometric helpers.
const frameTypes = sharedTypes.split('export interface CourseExample')[0]
function traceSource(entryPoint: string, implementation: string, ...inputs: string[]) {
  const source = standaloneSource(implementation, frameTypes, graphicsSource, ...inputs)
  return source + '\n\nconsole.log(' + entryPoint + "('simple').at(-1)?.values)"
}

export { chapters } from './chapters'

export const examples: CourseExample[] = [
  {
    id: 'supporting-edges',
    lecture: 1,
    title: 'Supporting edges',
    question: 'Which pair of sites has the entire point set on one side?',
    cases: {
      simple: 'Four sites, including an interior site.',
      challenge: 'Nine sites with several plausible interior edges.',
    },
    run: supportingEdges,
    source: traceSource('supportingEdges', hullSource),
    actionLabel: 'Next hull edge',
    pseudocode: [
      'for each pair of distinct sites p, q:',
      '    classify all remaining sites by orient(p, q, r)',
      '    if all signs agree: accept the supporting edge',
      '    otherwise: reject the interior segment',
      'return all accepted edges',
    ],
    notes: [
      {
        title: 'Certificate',
        body: 'A single witness on each side disproves a boundary edge. The presets contain no three collinear sites.',
      },
      {
        title: 'Cost',
        body: 'Each of O(n²) unordered pairs scans O(n) sites. The clockwise order follows by orienting accepted edges consistently.',
      },
    ],
  },
  {
    id: 'divide-conquer-hull',
    lecture: 1,
    title: 'Divide-and-conquer hull',
    question: 'Which parts of the two smaller hulls survive a merge?',
    cases: {
      simple: 'Eight sites and their first small merges.',
      challenge: 'Twenty sites with internal chain vertices disappearing at successive levels.',
    },
    run: divideHull,
    source: traceSource('divideHull', mergeSource, siteSource),
    actionLabel: 'Next tangent pair',
    pseudocode: [
      'sort sites once by x; a singleton gives two trivial chains',
      'recursively divide the x order into two halves',
      'read the upper and lower chains of each half',
      'scan each pair of chains; pop incorrect turns and keep both tangents',
    ],
    notes: [
      {
        title: 'Why chains suffice',
        body: 'A site inside a child hull stays inside the hull of the union. Only the child boundaries can supply vertices to the merged boundary.',
      },
      {
        title: 'Review 01',
        body: 'Each merge scans the ordered boundary sites in linear time. Summed over one recursion level this is O(n), giving O(n log n) including the initial sort.',
      },
    ],
  },
  {
    id: 'segment-sweep',
    lecture: 2,
    title: 'Segment intersection sweep',
    question: 'Which neighbor test discovers the next crossing?',
    cases: {
      simple: 'Three segments and a short event queue.',
      challenge: 'Seven segments produce several swaps and newly exposed neighbors.',
    },
    run: sweepFrames,
    source: traceSource('sweepFrames', sweepSource),
    actionLabel: 'Next crossing',
    pseudocode: [
      'queue all upper and lower endpoints',
      'at a start: insert; test newly adjacent pairs',
      'at a finish: remove; test the exposed pair',
      'at a crossing: report, swap and test new neighbors',
      'finish when the queue is empty',
    ],
    notes: [
      {
        title: 'Sweep direction',
        body: 'The horizontal line descends. A plus sign marks the upper endpoint, a minus sign the lower endpoint, and × a proper crossing.',
      },
      {
        title: 'Representation',
        body: 'Sorted arrays expose the queue and status for inspection. Balanced structures support the lecture’s O((n + I) log n) output-sensitive time bound.',
      },
    ],
  },
  {
    id: 'range-tree',
    lecture: 3,
    title: 'Canonical range search',
    question: 'How can a 2D range tree avoid inspecting every site with a matching x?',
    cases: {
      simple: 'Eight sites and a small set of y catalogs.',
      challenge: 'Twenty sites distribute matches across several disjoint canonical subtrees.',
    },
    run: rangeTreeFrames,
    source: traceSource('rangeTreeFrames', rangeSource, siteSource),
    actionLabel: 'Next catalog search',
    control: { label: 'Query left edge', min: 48, max: 279, step: 1, initial: 118 },
    pseudocode: [
      'build a balanced x-tree with sorted y catalogs',
      'if the node x interval is disjoint: return',
      'if fully inside: select this catalog',
      '    binary search its y limits and emit the slice',
      'otherwise visit both children',
      'return all sites reported',
    ],
    notes: [
      {
        title: 'Disjoint ownership',
        body: 'Colored sites are the current node’s members or points already emitted. Canonical subtrees never share a leaf.',
      },
      {
        title: 'Cost',
        body: 'Each accepted catalog contributes two binary searches. Across O(log n) catalogs, the query takes O(log² n + k) time.',
      },
    ],
  },
  {
    id: 'kd-build',
    lecture: 4,
    title: 'Building a k-d tree',
    question: 'How do alternating median cuts partition the same point set?',
    cases: {
      simple: 'Eight sites with three balanced splitting levels.',
      challenge: 'Twenty unevenly spaced sites show differently shaped cells at the same depth.',
    },
    run: kdBuild,
    source: traceSource('kdBuild', kdSource, siteSource),
    actionLabel: 'Next median split',
    pseudocode: [
      'sort sites independently by x and y',
      'if one site remains: create a leaf',
      'split on the median of the current axis',
      'partition both sorted orders; recurse with the other axis',
      'finish when each leaf contains one site',
    ],
    notes: [
      {
        title: 'Ownership',
        body: 'The median belongs to the first subset. The split is clipped to the current rectangular cell and counts each site once.',
      },
      {
        title: 'Build cost',
        body: 'Each level scans O(n) ordered references. Balanced subdivision gives O(n log n) preprocessing and O(n) final tree space.',
      },
    ],
  },
  {
    id: 'point-line-duality',
    lecture: 5,
    title: 'Point–line duality',
    question: 'How does a bisecting line become a balanced arrangement vertex?',
    cases: {
      simple: 'Compare pairs from four primal sites.',
      challenge: 'Search visible vertices among the dual lines of eight sites.',
    },
    run: dualFrames,
    source: traceSource('dualFrames', dualSource),
    actionLabel: 'Next bisector',
    control: { label: 'Move site A vertically', min: -35, max: 35, step: 1, initial: 0 },
    pseudocode: [
      'dualize (a,b) to y = ax − b',
      'visit dual intersections in the displayed window',
      'count primal sites above and below the corresponding line',
      'mark a bisector when the two counts differ by at most one',
    ],
    notes: [
      {
        title: 'Coupled views',
        body: 'The left view highlights a primal pair and its connecting line. Their two dual lines meet at the marked vertex on the right. Moving A changes both pictures.',
      },
      {
        title: 'Levels',
        body: 'This small verification counts sites directly. With the completed arrangement, the lecture computes levels along each line in linear time, or O(n²) for all lines.',
      },
    ],
  },
  {
    id: 'line-zone',
    lecture: 5,
    title: 'The zone of an inserted line',
    question: 'Which faces need new edges when one line enters an arrangement?',
    cases: {
      simple: 'Insert three lines into a bounded window.',
      challenge: 'Seven crossing lines produce a denser arrangement with unaffected faces.',
    },
    run: zoneFrames,
    source: traceSource('zoneFrames', zoneSource),
    actionLabel: 'Next zone',
    pseudocode: [
      'start with the rectangular face',
      'find all faces whose interiors the incoming line crosses',
      'clip each crossed face into two and preserve the others',
    ],
    notes: [
      {
        title: 'Zone',
        body: 'The highlighted faces form the zone. The counter sums their vertex counts, including repeated incidences across faces and the window edges.',
      },
      {
        title: 'Implementation',
        body: 'The example scans and clips small convex polygons. The lecture uses adjacency to walk through the zone in O(m) time per insertion into m lines.',
      },
    ],
  },
  {
    id: 'slab-location',
    lecture: 6,
    title: 'Point location in slabs',
    question: 'How do two binary searches find the region around a query point?',
    cases: {
      simple: 'Three disjoint segments define a few vertical slabs.',
      challenge: 'Seven segments generate more cuts and longer slab catalogs.',
    },
    run: slabFrames,
    source: traceSource('slabFrames', slabSource, segmentSource),
    actionLabel: 'Next search phase',
    control: { label: 'Query x', min: 50, max: 530, step: 1, initial: 340 },
    pseudocode: [
      'draw all vertical endpoint cuts; catalog crossing edges',
      'binary search the sorted x cuts',
      'load the containing slab’s vertical edge order',
      'binary search that order at the query x',
      'return the interval between the neighboring edges',
    ],
    notes: [
      {
        title: 'Query convention',
        body: 'The displayed point slides along a fixed horizontal line. At an endpoint x, the right-hand slab owns the cut.',
      },
      {
        title: 'Space trade-off',
        body: 'A single long edge can be copied into many slab catalogs. Queries need O(log n) time while total storage can reach O(n²).',
      },
    ],
  },
  {
    id: 'trapezoid-history',
    lecture: 6,
    title: 'Trapezoidal search history',
    question: 'How can several past search paths lead to the same current cell?',
    cases: {
      simple: 'Insert three edges in a reproducible shuffled order.',
      challenge:
        'Seven disjoint edges cross old walls, requiring splits, merges and shared leaves.',
    },
    run: mapFrames,
    source: traceSource('mapFrames', mapSource, segmentSource),
    actionLabel: 'Next map change',
    control: { label: 'Query x', min: 62, max: 522, step: 1, initial: 353 },
    pseudocode: [
      'start with one cell and one leaf',
      'find the cells crossed by the next segment',
      'split crossed cells; merge fragments; redirect old leaves',
      'follow endpoint and segment tests for q',
      'return the reached leaf’s trapezoid',
    ],
    notes: [
      {
        title: 'Shared leaves',
        body: 'The vertical dashed lines show the active cell boundaries. A merged cell has one leaf, regardless of how many incoming history pointers reference it.',
      },
      {
        title: 'Trace cost',
        body: 'The scene enumerates current cells to expose each insertion zone. The lecture’s expected O(n log n) construction uses a DAG search for the first cell and an adjacency walk for the rest.',
      },
    ],
  },
  {
    id: 'backward-analysis',
    lecture: 7,
    title: 'Backward analysis of a query cell',
    question: 'Which possible last insertion could have changed the cell of q?',
    cases: {
      simple: 'Test every possible last edge among three segments.',
      challenge: 'Test seven segments and move q to change the set of critical edges.',
    },
    run: backwardFrames,
    source: traceSource('backwardFrames', mapSource, segmentSource),
    actionLabel: 'Next critical edge',
    control: { label: 'Query x', min: 62, max: 522, step: 1, initial: 353 },
    pseudocode: [
      'fix a set S of i edges and the query q',
      'for each equally likely last edge e: reconstruct S without e',
      '    if the cell changes: count e as critical',
      '    otherwise: count e as irrelevant to q',
      'divide the critical count by i',
    ],
    notes: [
      {
        title: 'Conditioning',
        body: 'Each trial removes one candidate from the same full set. The dashed segment is absent in that trial.',
      },
      {
        title: 'Four defining features',
        body: 'A ceiling, floor, left wall or right wall can change the cell. At most four last edges can be critical, giving probability at most 4/i.',
      },
    ],
  },
  {
    id: 'kirkpatrick-hierarchy',
    lecture: 8,
    title: 'Kirkpatrick point location',
    question: 'How does a coarse triangle limit the search in the next finer level?',
    cases: {
      simple: 'Remove three interior sites from a small triangulation.',
      challenge:
        'Fifteen interior sites create multiple independent removals and branching overlap links.',
    },
    run: hierarchyFrames,
    source: traceSource('hierarchyFrames', hierarchySource),
    actionLabel: 'Next hierarchy decision',
    control: { label: 'Query x', min: 173, max: 397, step: 1, initial: 310 },
    pseudocode: [
      'enclose the fine triangulation in a fixed triangle',
      'select independent interior vertices with degree ≤ 11',
      'remove their stars, retriangulate holes, and link overlaps',
      'locate q in the next finer level via these links',
      'return the containing triangle of the original subdivision',
    ],
    notes: [
      {
        title: 'Interior overlap',
        body: 'Touching a common edge alone creates no pointer. Each coarse triangle points to fine triangles with positive-area overlap.',
      },
      {
        title: 'Construction and lookup',
        body: 'Enumeration of fine triangles makes link construction inspectable. Local link construction inside bounded-size holes gives linear space and, after triangulation, linear preprocessing. Fixed queries take worst-case O(log n) time.',
      },
    ],
  },
]
