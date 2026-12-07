import type { CourseExample } from '../types'
import { standaloneSource } from '../middle/source'
import sharedTypes from '../types.ts?raw'
import drawingHelpers from './draw.ts?raw'
import { traceTree, traceANN } from './ann'
import { tracePairs, traceSpanner } from './wspd'
import { tracePath } from './paths'
import { traceSpacing } from './spacing'
import { traceCrust } from './crust'
import { traceSorting } from './sort'
import treeSource from './tree.ts?raw'
import annSource from './ann.ts?raw'
import wspdSource from './wspd.ts?raw'
import pathSource from './paths.ts?raw'
import spacingSource from './spacing.ts?raw'
import crustSource from './crust.ts?raw'
import sortSource from './sort.ts?raw'
export { chapters } from './chapters'

// The diagram trace, its geometric helpers and type declarations travel together.
const diagramTypes = sharedTypes.split('export interface CourseExample')[0]
function displayedSource(entry: string, implementation: string, ...dependencies: string[]) {
  return standaloneSource(
    '// Try ' + entry + "('simple') or " + entry + "('challenge').",
    implementation,
    ...dependencies,
    drawingHelpers,
    diagramTypes,
  )
}

export const examples: CourseExample[] = [
  {
    id: 'compressed-quadtree',
    title: 'Compressed Quadtree',
    lecture: 16,
    question: 'Which squares become nodes when you build a compressed quadtree for these points?',
    cases: {
      simple: 'Five sites form two close pairs and one isolated point. Watch the tree branch to separate each pair.',
      challenge: 'Fourteen sites form several clusters. Look for the dashed squares skipped before a cluster branches.',
    },
    pseudocode: [
      'if a cell has one site: keep a leaf',
      'partition sites at the horizontal and vertical midlines',
      'bypass every unary chain; visit the occupied children',
    ],
    source: displayedSource('traceTree', annSource, treeSource),
    run: traceTree,
    actionLabel: 'Next split or skipped square',
    notes: [
      {
        title: 'Cell depth',
        body: 'Depth counts every halving of the square. A tree edge can span several depths when all the sites keep falling in one quadrant.',
      },
      {
        title: 'Size',
        body: 'For n sites, there are n leaves. Every internal node has at least two children, so the tree has at most 2n − 1 nodes.',
      },
    ],
  },
  {
    id: 'approximate-neighbor',
    title: 'Approximate Nearest Neighbor',
    lecture: 16,
    question: 'When can the query stop and return a site within a factor of 1 + ε of the nearest distance?',
    cases: {
      simple: 'Follow q between the clusters. Watch the best measured distance and the closest queued square.',
      challenge:
        'Several clusters are near q. Change ε to see when the same query stops and which site it returns.',
    },
    control: { label: 'Approximation ε', min: 0.05, max: 0.95, step: 0.05, initial: 0.4 },
    pseudocode: [
      'pop the cell closest to q',
      'test its representative; enqueue its occupied children',
      'stop when D ≤ (1 + ε) · min pending box distance',
    ],
    source: displayedSource('traceANN', annSource, treeSource),
    run: traceANN,
    actionLabel: 'Next bound check',
    notes: [
      {
        title: 'Certificate',
        body: 'D is the distance to the best site measured so far. R is the distance to the closest queued square. Every unexamined site is at least R away. An empty queue gives R = ∞.',
      },
      {
        title: 'Cost',
        body: 'The lecture bounds cell visits by O(h/ε²) for a planar tree of height h. This example sorts the queued cells by square distance before each visit.',
      },
    ],
  },
  {
    id: 'well-separated-pairs',
    title: 'Well-Separated Pairs',
    lecture: 17,
    question: 'When can one well-separated cluster pair represent every pair of points across those clusters?',
    cases: {
      simple: 'Compare two groups of two sites and one isolated site.',
      challenge:
        'Follow the highlighted clusters as the algorithm splits them. Increase c to require a larger gap.',
    },
    control: { label: 'Separation c', min: 1, max: 5, step: 0.25, initial: 2 },
    pseudocode: [
      'start a comparison for each pair of sibling subtrees',
      'if box gap ≥ c · larger box diagonal: emit cluster pair',
      'otherwise split the larger bound and compare its children',
    ],
    source: displayedSource('tracePairs', wspdSource, treeSource),
    run: tracePairs,
    actionLabel: 'Next accepted pair',
    notes: [
      {
        title: 'Coverage',
        body: 'Two sites first share a node at their lowest common ancestor. They lie in different children of that node. Each split divides the cross pairs into disjoint groups, so each site pair is counted once.',
      },
      {
        title: 'Bounds',
        body: 'The plot pads each box so you can see even a one-point box. The gap test uses the exact bounding boxes. The lecture gives an O(c²n) pair bound for its dyadic construction.',
      },
    ],
  },
  {
    id: 'geometric-spanner',
    title: 'Representative-Edge Spanner',
    lecture: 17,
    question: 'How much longer is the worst shortest route along the spanner than a direct line?',
    cases: {
      simple: 'Build the graph for five sites and compare its worst route with the direct segment.',
      challenge:
        'For fourteen sites, look for one edge serving several cross pairs. The last step compares routes for all 91 site pairs.',
    },
    control: { label: 'Stretch tolerance ε', min: 0.2, max: 1, step: 0.05, initial: 0.65 },
    pseudocode: [
      'decompose the sites with c = 4(1 + ε)/ε',
      'connect one representative from each accepted cluster',
      'measure shortest paths and compare with direct distances',
    ],
    source: displayedSource('traceSpanner', wspdSource, treeSource),
    run: traceSpanner,
    actionLabel: 'Next cluster bridge',
    notes: [
      {
        title: 'Edge choice',
        body: 'The trace connects the first site in input order from each accepted cluster. The proof works with any choice of one site per cluster.',
      },
      {
        title: 'Measured stretch',
        body: 'The last step checks every site pair and highlights the route with the largest shortest-path distance divided by direct distance. The separation proof gives the upper bound 1 + ε.',
      },
    ],
  },
  {
    id: 'directional-shortest-path',
    title: 'Directional Shortest Paths',
    lecture: 18,
    question: 'Which route from s to t costs the least when each triangle favors a direction of travel?',
    cases: {
      simple:
        'Cross four triangles with arrows pointing in different directions.',
      challenge:
        'Go around the hole in the mesh. Change the number of edge samples and compare the costs from s to t and from t to s.',
    },
    control: { label: 'Extra sites per edge', min: 0, max: 5, step: 1, initial: 2 },
    pseudocode: [
      'build the triangles and assign a direction-dependent cost to each',
      'sample every edge; connect boundary pairs using directed costs',
      'settle the lowest-cost unsettled vertex; relax outgoing edges',
      'trace predecessors from destination to source',
    ],
    source: displayedSource('tracePath', pathSource),
    run: tracePath,
    actionLabel: 'Next path',
    notes: [
      {
        title: 'Gauge',
        body: 'In each face a segment of displacement v costs a‖v‖ + b·v, with a ≥ 1 + ‖b‖. Moving with the arrow costs less than reversing that move.',
      },
      {
        title: 'Guarantee',
        body: 'Dijkstra finds the cheapest path using the graph’s sampled sites. The lecture relates the error for continuous paths to a sampling rule based on ε, k, and ρ.',
      },
    ],
  },
  {
    id: 'elliptic-steiner-spacing',
    title: 'Elliptic Steiner Spacing',
    lecture: 18,
    question: 'How does the allowed gap between samples change as a mesh edge approaches s and t?',
    cases: {
      simple: 'Follow one edge across the ellipse bands with cost ratio ρ = 2 and link budget k = 8.',
      challenge: 'Use ρ = 6 and k = 20 to see more bands. Lower ε to make each segment use closer samples.',
    },
    control: { label: 'Relative error ε', min: 0.15, max: 0.95, step: 0.05, initial: 0.6 },
    pseudocode: [
      'construct ellipses with focal-distance cap 4ρL/(3·2ⁱ)',
      'partition the edge at all ellipse crossings',
      'sample each band piece at pitch ≤ εL/(2ⁱ⁺¹·6k)',
    ],
    source: displayedSource('traceSpacing', spacingSource),
    run: traceSpacing,
    actionLabel: 'Next sampled band',
    notes: [
      {
        title: 'Common scale',
        body: 'The direct segment from s to t is available and one unit long, so L = 1. Both plot axes use the same scale.',
      },
      {
        title: 'Display density',
        body: 'The counter gives the full interval count. The plot shows at most fifteen of those sample positions on each piece.',
      },
    ],
  },
  {
    id: 'nn-crust',
    title: 'NN-Crust Curve Reconstruction',
    lecture: 19,
    question: 'Can nearest points and angles recover which samples are adjacent on the circles?',
    cases: {
      simple:
        'Connect unevenly spaced samples on one circle. Look for sites with just one edge after the first pass.',
      challenge:
        'Two circles sit close together. Increase the sample count to see whether the connections across the gap disappear.',
    },
    control: { label: 'Samples per circle', min: 8, max: 24, step: 1, initial: 12 },
    pseudocode: [
      'connect every sample to its nearest distinct sample',
      'freeze the first-pass graph N',
      'for each degree-one vertex in N: add the nearest strictly obtuse neighbor',
      'return the union and check against the sampled circles',
    ],
    source: displayedSource('traceCrust', crustSource),
    run: traceCrust,
    actionLabel: 'Next completion edge',
    notes: [
      {
        title: 'Unknown curve',
        body: 'Both passes use only the sample positions. The last step compares the result with the known circle neighbors.',
      },
      {
        title: 'Sampling theorem',
        body: 'NN-Crust recovers adjacency when the samples meet the lecture’s local density condition with ε < 1/3. The gap between nearby circles can require denser samples.',
      },
    ],
  },
  {
    id: 'learned-bucket-sort',
    title: 'Self-Improving Sorting',
    lecture: 20,
    question: 'How does training change the comparisons used to place each input value in a bucket?',
    cases: {
      simple: 'Train a tree for each of four input positions, then follow each new value to its bucket.',
      challenge:
        'With eight input positions, several values can land in the same bucket. Change the test input to reuse the same trained trees on different values.',
    },
    control: { label: 'Test input', min: 1, max: 12, step: 1, initial: 1 },
    pseudocode: [
      'sort pooled training values; select quantile boundaries',
      'build one ordered tree from each coordinate’s smoothed bucket counts',
      'search the tree for this coordinate',
      'append the value to the reached bucket',
      'sort each bucket and concatenate in interval order',
    ],
    source: displayedSource('traceSorting', sortSource),
    run: traceSorting,
    actionLabel: 'Next placed value',
    notes: [
      {
        title: 'Deterministic replay',
        body: 'The first training batch chooses bucket boundaries. A separate batch counts how often each input position falls in each bucket. Both batches repeat exactly when the example is rerun.',
      },
      {
        title: 'Visible scale',
        body: 'Columns have equal widths and show bucket order. Numbers below them give the actual boundaries. The training dots are evenly spaced by rank. The highlighted dots mark the ranks used as boundaries.',
      },
      {
        title: 'Implementation',
        body: 'For each input position, dynamic programming builds a comparison tree that minimizes the weighted number of tests and keeps bucket order. The sort follows the trees, sorts values within each bucket, then reads the buckets in order.',
      },
    ],
  },
]
