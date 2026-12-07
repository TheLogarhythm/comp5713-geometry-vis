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
      simple: 'Test six pairs from four sites. One site is inside the hull.',
      challenge: 'Test 36 pairs from nine sites and reject the segments that have sites on both sides.',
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
        body: 'Direct the line from the first site to the second. An orientation test identifies which side each remaining site lies on. One site on each side rules out the pair.',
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
      simple: 'Merge eight sites from singletons up to one hull.',
      challenge: 'Merge twenty sites and watch some child boundary sites disappear from the parent hull.',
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
        title: 'Merge cost',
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
      simple: 'Sweep three segments and watch how endpoint events add crossing events to the queue.',
      challenge: 'Sweep seven segments and follow the neighbor changes after successive crossings.',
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
        body: 'The horizontal line descends. In the event list, + means an upper endpoint, − a lower endpoint, and × a crossing.',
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
      simple: 'Search eight sites. Compare a rejected x interval with one whose entire y catalog can be searched.',
      challenge: 'Search twenty sites. Move the query rectangle to change which x subtrees supply matches.',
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
        body: 'Shading marks the x interval of the active node. Highlighted sites have already been reported. A fully covered subtree owns all its leaves, and the search skips its children.',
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
      simple: 'Split eight sites with vertical, horizontal, then vertical median cuts.',
      challenge: 'Split twenty sites. Compare cells with different shapes at the same depth.',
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
        body: 'The median site goes into the left child at an x cut or the upper child at a y cut. A cut stops at the edge of its parent rectangle.',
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
      simple: 'Follow pairs from four primal sites to the corresponding intersections on the right.',
      challenge: 'Drag A among eight primal sites and watch which candidate lines leave equal counts above and below.',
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
        body: 'A primal site above the connecting line gives a dual line below its intersection. The demo counts sites directly. In the full arrangement, scanning each dual line gives all levels in O(n²) total time.',
      },
    ],
  },
  {
    id: 'line-zone',
    lecture: 5,
    title: 'The zone of an inserted line',
    question: 'Which faces need new edges when one line enters an arrangement?',
    cases: {
      simple: 'Insert three lines and watch the number of crossed faces grow.',
      challenge: 'Insert seven lines and distinguish shaded faces that split from their neighbors.',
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
        body: 'The zone contains every face whose interior the new line crosses. The boundary count adds the number of sides of each shaded face, so a side shared by two shaded faces counts twice.',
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
      simple: 'Search the endpoint cuts of three segments, then inspect the edge list in the selected slab.',
      challenge: 'Search seven segments and move q across vertical cuts to compare neighboring edge lists.',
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
      simple: 'Insert three edges and watch old leaves turn into search decisions.',
      challenge:
        'Insert seven disjoint edges. Look for multiple arrows into one cell when fragments merge across an old wall.',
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
        body: 'Dashed vertical walls bound the map cells. Arrows from different decisions can lead to the same leaf when two fragments merge.',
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
      simple: 'Remove each of three segments in turn and compare the resulting cell around q.',
      challenge: 'Move q among seven segments to see which removals change its cell.',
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
        body: 'Every trial starts with the same full set. The highlighted dashed segment is the one removed. When the cell changes, a dark dashed outline shows the full-map cell for comparison.',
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
      simple: 'Remove three interior sites and follow the overlap arrows back to the fine triangle containing q.',
      challenge:
        'Remove fifteen interior sites across several levels. Compare how many finer candidates each highlighted triangle sends to the search.',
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
        body: 'Each arrow leads to a finer triangle that shares positive area with the coarse triangle. Triangles that only touch at a vertex or edge have no arrow between them.',
      },
      {
        title: 'Construction and lookup',
        body: 'Enumeration of fine triangles makes link construction inspectable. Local link construction inside bounded-size holes gives linear space and, after triangulation, linear preprocessing. Fixed queries take worst-case O(log n) time.',
      },
    ],
  },
]
