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
    question: 'Which cells survive when empty branches and unary chains disappear?',
    cases: {
      simple: 'Separate five sites, then identify the first occupied quadrants.',
      challenge: 'Trace nested clusters of fourteen sites and look for omitted unary levels.',
    },
    pseudocode: [
      'if a cell has one site: keep a leaf',
      'partition sites at the horizontal and vertical midlines',
      'bypass every unary chain; visit the occupied children',
    ],
    source: displayedSource('traceTree', annSource, treeSource),
    run: traceTree,
    actionLabel: 'Next branching cell',
    notes: [
      {
        title: 'Cell depth',
        body: 'Depth refers to the uncompressed spatial subdivision. Two consecutive retained nodes can have depths differing by more than one.',
      },
      {
        title: 'Size',
        body: 'With n distinct point leaves and at least two children at each internal node, at most 2n − 1 nodes survive.',
      },
    ],
  },
  {
    id: 'approximate-neighbor',
    title: 'Approximate Nearest Neighbor',
    lecture: 16,
    question: 'When does the frontier prove that the current candidate is close enough?',
    cases: {
      simple: 'Watch a query between two occupied regions acquire its first distance certificate.',
      challenge:
        'Several nearby clusters compete with a farther incumbent. Vary ε and compare the stop decision.',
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
        body: 'D is the best measured point distance. R lower-bounds distances to every unexamined site. If the frontier is empty, use R = ∞.',
      },
      {
        title: 'Cost',
        body: 'The planar packing bound visits O(h/ε²) cells in a compressed tree of height h. This trace sorts its small frontier explicitly.',
      },
    ],
  },
  {
    id: 'well-separated-pairs',
    title: 'Well-Separated Pairs',
    lecture: 17,
    question: 'When can two entire clusters stand in for all their cross pairs?',
    cases: {
      simple: 'Separate two compact groups and an isolated site.',
      challenge:
        'Nested clusters split repeatedly before their tight bounding boxes satisfy the separation test.',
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
        body: 'Each unordered site pair belongs to two different children of exactly one lowest common ancestor. Splitting one child product partitions it without duplication.',
      },
      {
        title: 'Bounds',
        body: 'The tiny padding around drawn boxes helps reveal degenerate boxes. Computations use their exact, unpadded coordinates. The lecture gives the O(c²n) output bound for its dyadic construction.',
      },
    ],
  },
  {
    id: 'geometric-spanner',
    title: 'Representative-Edge Spanner',
    lecture: 17,
    question: 'How far can a sparse representative graph stretch a route?',
    cases: {
      simple: 'Build the representative graph for five sites and check its largest distance ratio.',
      challenge:
        'Compare a clustered graph against all 91 direct pairs and inspect its longest detour.',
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
        body: 'The first indexed site in each cluster is its representative. The stretch proof allows any representative.',
      },
      {
        title: 'Measured stretch',
        body: 'The final frame compares every graph distance with its Euclidean counterpart. This exhaustive diagnostic supplements the general separation proof.',
      },
    ],
  },
  {
    id: 'directional-shortest-path',
    title: 'Directional Shortest Paths',
    lecture: 18,
    question: 'Which directed route through sampled face boundaries costs the least?',
    cases: {
      simple:
        'Cross a two-cell strip with four triangular faces and different preferred directions.',
      challenge:
        'Route around an obstacle. Compare the cheapest outward and return trips and change the sampling resolution.',
    },
    control: { label: 'Steiner sites per edge', min: 0, max: 5, step: 1, initial: 2 },
    pseudocode: [
      'construct the triangulation and each face gauge',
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
        body: 'Dijkstra gives the exact optimum of the displayed finite graph. The slider chooses a sample count for inspection. The lecture’s continuum approximation guarantee requires its ε-, k-, and ρ-dependent spacing.',
      },
    ],
  },
  {
    id: 'elliptic-steiner-spacing',
    title: 'Elliptic Steiner Spacing',
    lecture: 18,
    question: 'How does distance from the endpoints change the permitted sampling pitch?',
    cases: {
      simple: 'Follow one edge across the nested bands for ρ = 2 and k = 8.',
      challenge: 'Inspect additional bands at ρ = 6, k = 20, then tighten the desired error.',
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
        body: 'The source and destination are one unit apart and their direct segment is feasible, so the geodesic length L is one. Axes use equal horizontal and vertical scales.',
      },
      {
        title: 'Display density',
        body: 'The counter gives the number of intervals actually required. For legibility, each frame displays at most fifteen of their sample positions per piece.',
      },
    ],
  },
  {
    id: 'nn-crust',
    title: 'NN-Crust Curve Reconstruction',
    lecture: 19,
    question: 'Can local nearest-neighbor and angle tests recover cyclic adjacency?',
    cases: {
      simple:
        'Connect uneven samples of one circle. Inspect the missing second edges after the first pass.',
      challenge:
        'Two nearby circles compete for nearest neighbors across a narrow gap. Increase density to recover their within-component adjacency.',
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
        body: 'The reconstruction sees only the point set. Its comparison against the generating circles happens after both passes.',
      },
      {
        title: 'Sampling theorem',
        body: 'For an ε-sample of smooth closed curves with ε < 1/3, NN-Crust recovers cyclic adjacency. A fixed number of samples per circle can undersample the gap.',
      },
    ],
  },
  {
    id: 'learned-bucket-sort',
    title: 'Self-Improving Sorting',
    lecture: 20,
    question: 'How do learned bucket frequencies change the search for each input?',
    cases: {
      simple: 'Train with four input coordinates and watch each find its interval.',
      challenge:
        'Eight overlapping coordinate distributions create more possible search paths and bucket collisions. Change the operation instance while keeping training fixed.',
    },
    control: { label: 'Operation instance', min: 1, max: 12, step: 1, initial: 1 },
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
        body: 'A seeded sampler makes repeated trials reproducible. Different coordinates have different distributions. Batch one learns breakpoints; an independent batch estimates interval frequencies.',
      },
      {
        title: 'Visible scale',
        body: 'Columns represent bucket rank with equal widths. Boundary labels give the numerical values. The training strip above the columns uses the numerical input scale from 0 to 100.',
      },
      {
        title: 'Implementation',
        body: 'Dynamic programming finds a minimum-weight alphabetic binary decision tree for each small histogram. The operation phase searches those trees and sorts values within each reached interval.',
      },
    ],
  },
]
