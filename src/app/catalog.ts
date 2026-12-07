export const EXAM_EXCLUDED = new Set([18, 19, 20])
export const isExamLecture = (n: number) => !EXAM_EXCLUDED.has(n)

export type ExampleId = 'convex-hull' | 'kd-tree' | 'delaunay'
export const examples: {
  id: ExampleId
  lecture: string
  title: string
  method: string
  question: string
}[] = [
  {
    id: 'convex-hull',
    lecture: '01',
    title: '2D Convex Hull',
    method: 'Monotone chain',
    question: 'Which points stay on the upper chain?',
  },
  {
    id: 'kd-tree',
    lecture: '04',
    title: 'k-d Tree Range Search',
    method: 'Orthogonal queries',
    question: 'Which subtrees can the query skip?',
  },
  {
    id: 'delaunay',
    lecture: '11–12',
    title: 'Delaunay Edge Flip',
    method: 'Local triangulation',
    question: 'When should the diagonal flip?',
  },
]

export const groups = [
  'Hulls & range searching',
  'Arrangements & point location',
  'Voronoi & Delaunay',
  'Enclosing balls & 3D hulls',
  'Proximity & geometric graphs',
  'Further topics',
]

type Lecture = {
  number: number
  group: number
  title: string
  file: string
  idea: string
  example?: ExampleId
}
export const lectures: Lecture[] = [
  {
    number: 1,
    group: 0,
    title: 'Planar convex hulls',
    file: '1-cv.pdf',
    idea: 'A turn test tells you whether the middle of three sites can remain on a convex chain. Trace the upper and lower chains separately.',
    example: 'convex-hull',
  },
  {
    number: 2,
    group: 0,
    title: 'Segment intersection',
    file: '2-seg.pdf',
    idea: 'Process endpoints and crossings in sweep order. A pair of crossing segments becomes adjacent just before its crossing.',
  },
  {
    number: 3,
    group: 0,
    title: 'Orthogonal range searching',
    file: '3-range.pdf',
    idea: 'Break a query interval into canonical subtrees, then search associated structures on the remaining coordinates.',
  },
  {
    number: 4,
    group: 0,
    title: 'k-d trees',
    file: '4-kd.pdf',
    idea: 'Alternate the splitting coordinate. A rectangle query can discard a disjoint cell and report every site in a contained cell.',
    example: 'kd-tree',
  },
  {
    number: 5,
    group: 1,
    title: 'Line arrangements and duality',
    file: '5-arr.pdf',
    idea: 'Point–line duality translates incidence into incidence. A question about a set of points can become a question about levels in a line arrangement.',
  },
  {
    number: 6,
    group: 1,
    title: 'Planar point location',
    file: '6-pt.pdf',
    idea: 'Vertical extensions partition a subdivision into trapezoids. Each query asks which trapezoid contains a given point.',
  },
  {
    number: 7,
    group: 1,
    title: 'Randomized point location',
    file: '7-pt2.pdf',
    idea: 'Insert segments in random order and record the changes in a search DAG. Follow its decisions to locate a query.',
  },
  {
    number: 8,
    group: 1,
    title: 'Kirkpatrick’s hierarchy',
    file: '8-kirk.pdf',
    idea: 'Remove independent low-degree vertices from a triangulation. Links between successive levels guide a query from coarse triangles to fine ones.',
  },
  {
    number: 10,
    group: 2,
    title: 'Voronoi diagrams',
    file: '10-vor.pdf',
    idea: 'Each site owns the points for which it is a nearest site. The common boundary of two cells lies on the perpendicular bisector of their sites.',
  },
  {
    number: 11,
    group: 2,
    title: 'Delaunay triangulation I',
    file: '11-del.pdf',
    idea: 'Join sites whose Voronoi cells share an edge. An empty circumdisk characterizes each Delaunay triangle in general position.',
    example: 'delaunay',
  },
  {
    number: 12,
    group: 2,
    title: 'Delaunay triangulation II',
    file: '12-del2.pdf',
    idea: 'Insert a site into the current triangulation, then test nearby edges and restore the local Delaunay condition.',
    example: 'delaunay',
  },
  {
    number: 13,
    group: 3,
    title: 'Minimum enclosing disk',
    file: '13-md.pdf',
    idea: 'Two or three boundary sites can certify the smallest disk. A newly inserted site outside the old disk forces a boundary constraint.',
  },
  {
    number: 14,
    group: 3,
    title: 'Minimum enclosing ball',
    file: '14-meb.pdf',
    idea: 'Add a farthest site to a small subset and recompute its enclosing ball. Stop when the expanded ball covers all sites.',
  },
  {
    number: 15,
    group: 3,
    title: 'Convex hulls in 3D',
    file: '15-conv.pdf',
    idea: 'For each inserted point, find the visible facets. The boundary between visible and surviving facets determines the new faces.',
  },
  {
    number: 16,
    group: 4,
    title: 'Approximate nearest neighbors',
    file: '16-apxnear.pdf',
    idea: 'A controlled distance error lets a query ignore groups of sites. Spatial subdivisions organize the groups at different scales.',
  },
  {
    number: 17,
    group: 4,
    title: 'Well-separated pair decomposition',
    file: '17-well.pdf',
    idea: 'Cover all pairs of sites by pairs of clusters whose separation is large relative to their diameters.',
  },
  {
    number: 18,
    group: 5,
    title: 'Approximate anisotropic shortest paths',
    file: '18-path.pdf',
    idea: 'Travel cost can depend on direction and location. Discretize candidate crossings to approximate a least-cost route.',
  },
  {
    number: 19,
    group: 5,
    title: 'Curve reconstruction',
    file: '19-curve.pdf',
    idea: 'Recover edges from sampled sites. Local feature size relates the required sampling density to the geometry of the underlying curve.',
  },
  {
    number: 20,
    group: 5,
    title: 'Self-improving sorting',
    file: '20-sort.pdf',
    idea: 'Learn from repeated inputs drawn from the same distribution. The learned search structures adapt future comparisons to that distribution.',
  },
]

export type Exercise = { id: string; title: string; group: number; hint: string; example?: ExampleId }
type Entry = [string, number, string, ExampleId?]
const review: Entry[] = [
  [
    'Divide-and-conquer hull',
    0,
    'Sort once, split by x, and find both common tangents when merging the two hulls.',
  ],
  [
    'Intersecting unit squares',
    0,
    'Sweep the x-intervals and account for every reported pair in the time bound.',
  ],
  [
    'Intersecting unit disks',
    0,
    'A pair intersects when the distance between its centers is at most two. Track output size explicitly.',
  ],
  [
    'Point stabbing',
    0,
    'On the search path for a point, inspect the canonical lists stored at its ancestors.',
  ],
  [
    'Interval intersection',
    0,
    'Separate intervals containing the left query endpoint from those starting inside the query.',
  ],
  [
    'Rectangle intersection',
    0,
    'At a left edge, query the active y-intervals before inserting the new one. Decide how to handle endpoint ties.',
  ],
  [
    'k-d tree range queries',
    0,
    'Classify a node cell as disjoint, contained, or partially covered. Count the sites reported separately.',
    'kd-tree',
  ],
  [
    'Line arrangement',
    1,
    'Every pair of nonparallel lines has at most one crossing event. Consider the cost of processing each event.',
  ],
  [
    'Minimum-width strip',
    1,
    'For a fixed normal, project all sites onto it and inspect consecutive windows of k sites.',
  ],
  [
    'Tangents from an exterior point',
    1,
    'Use coarse-to-fine information to narrow the candidate vertices of a convex polygon.',
  ],
  [
    'Triangulating a subdivision',
    1,
    'Consider a decomposition into monotone pieces before triangulating each piece.',
  ],
  [
    'Randomized recursive maximum',
    1,
    'An expensive scan occurs only when the removed entry exceeds the recursive maximum.',
  ],
  [
    'Trapezoids of noncrossing segments',
    1,
    'At an endpoint, inspect the two neighboring active segments to determine the vertical extensions.',
  ],
  [
    'Trapezoids with crossings',
    1,
    'Treat a crossing as a vertex. Keep track of the cost of the additional output.',
  ],
  [
    'Voronoi diagram complexity',
    2,
    'Relate vertices, edges and faces with Euler’s formula. Account for unbounded rays.',
  ],
  [
    'No immediate reverse flip',
    2,
    'For each diagonal, look at the two opposite angles. What do their sums add up to in the quadrilateral?',
    'delaunay',
  ],
  [
    'Maximizing the minimum angle',
    2,
    'Compare the angles before and after one Delaunay-improving flip.',
  ],
  [
    'Two-point defining set',
    3,
    'Test whether the disk whose diameter joins two sites already contains the other sites.',
  ],
  [
    'Farthest-point iteration',
    3,
    'Track the squared distance from the moving center to an optimal center.',
  ],
  [
    'Delaunay conflict lists',
    2,
    'Lift the sites onto the paraboloid. For each hull face, keep a list of the uninserted sites that can see it.',
  ],
  [
    'Upper envelope of planes',
    3,
    'Write the plane height as (a,b,c) · (x,y,1). Which coefficient points can maximize this expression?',
  ],
  [
    'Tall compressed quadtrees',
    4,
    'Try nested clusters at rapidly decreasing distances. Compression removes only unary chains.',
  ],
  [
    'Point location by centroid decomposition',
    4,
    'Determine which component of the original tree contains the query after removing its centroid.',
  ],
  [
    'Closest pair as singletons',
    4,
    'Compare the closest-pair distance with the diameter permitted inside each cluster.',
  ],
  [
    'All nearest neighbors',
    4,
    'Identify which endpoint cluster must be a singleton for a nearest-neighbor pair.',
  ],
  [
    'Approximate Euclidean MST',
    4,
    'Replace every edge of an optimal tree with a short path in a geometric spanner.',
  ],
]
const companion: Entry[] = [
  [
    'Trace both monotone chains',
    0,
    'For A(0,0), B(1,3), C(2,1), D(3,4), E(4,0), predict the upper stack just before D is pushed.',
    'convex-hull',
  ],
  [
    'Closed rectangles and sweep ties',
    0,
    'At a common x-coordinate, processing a start before an end preserves boundary contacts.',
  ],
  [
    'From stabbing to intersection',
    0,
    'Store the left endpoints in order and choose the second reporting range to avoid duplicates.',
  ],
  [
    'Range trees in fixed dimension',
    0,
    'Begin with one sorted array. Account for the copies of a point along each search path.',
  ],
  [
    'Minimum width at a free orientation',
    1,
    'Between consecutive swaps, each window keeps the same extreme sites in projection.',
  ],
  [
    'Kirkpatrick’s shrinkage factor',
    1,
    'Use the degree sum to count low-degree vertices, then bound how many each greedy choice blocks.',
  ],
  [
    'Deterministic trapezoidal decomposition',
    1,
    'Check the sweep order just to the appropriate side of a segment endpoint.',
  ],
  [
    'Unbounded Voronoi cells',
    2,
    'Compare an unbounded ray of a cell to a support line of the convex hull.',
  ],
  [
    'Incircle test and an edge flip',
    2,
    'Start with AC in A(0,0), B(2,0), C(2,2), D(0,1). Locate D relative to the circumcircle of ABC.',
    'delaunay',
  ],
  [
    'Farthest-point iteration',
    3,
    'Use the convex combination of support sites to bound the improvement toward the optimum.',
  ],
  [
    'Visible faces and the horizon',
    3,
    'Count the removed facets, then count one new facet per horizon edge.',
  ],
  [
    'Packing for approximate nearest neighbors',
    4,
    'Relate the diagonal of a grid cell to the allowed distance error.',
  ],
  [
    'A spanner and an approximate MST',
    4,
    'The union of replacement paths is connected, so it contains a spanning tree.',
  ],
  [
    'One-sided nearest neighbors',
    4,
    'Test whether a representative in a nonsingleton cluster must be the exact nearest site.',
  ],
]
export const exercises: Exercise[] = [review, companion].flatMap((list, set) =>
  list.map(([title, group, hint, example], i) => ({
    id: set ? 'E' + (i + 1) : 'Review ' + String(i + 1).padStart(2, '0'),
    title,
    group,
    hint,
    example,
  })),
)
