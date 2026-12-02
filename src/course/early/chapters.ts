import type { Chapter } from '../types.ts'

export const chapters: Chapter[] = [
  {
    number: 1,
    examples: ['convex-hull', 'supporting-edges', 'divide-conquer-hull'],
    sections: [
      {
        title: 'The hull and its vertices',
        pages: '1',
        body: [
          'A set is convex if it contains the closed segment joining any two of its points. The convex hull CH(P) is the smallest such set containing P. Store a planar polygon by listing its extreme vertices in clockwise order.',
          'A site can lie inside the hull, on the relative interior of an edge, or at a vertex. The distinction matters when three input sites share a line. The lecture first assumes that no three are collinear.',
        ],
      },
      {
        title: 'Certifying an edge with orientation',
        pages: '1',
        body: [
          'For directed pq, compute orient(p,q,r) = (qₓ−pₓ)(rᵧ−pᵧ) − (qᵧ−pᵧ)(rₓ−pₓ). Its sign gives the turn in Cartesian coordinates. Its absolute value is twice the triangle area.',
          'For a nondegenerate hull with no three sites collinear, p and q are consecutive clockwise hull vertices exactly when every other site lies to the right of pq. Testing all ordered pairs takes O(n³) time.',
        ],
        proof:
          'If all sites lie on the right, the line through pq supports the hull. The noncollinearity assumption leaves only p and q on that line. Conversely, convexity places every hull site on the interior side of each boundary edge.',
      },
      {
        title: 'Maintaining two monotone chains',
        pages: '1–2',
        body: [
          'Split the boundary at its leftmost and rightmost sites. Sort sites lexicographically by x then y and scan. On the upper chain, remove trailing vertices until the segment to the incoming site is a supporting tangent. Add the site and continue. Construct the lower chain analogously and join them.',
        ],
        proof:
          'Each site enters a stack once and can leave it only once. Charge each unsuccessful turn test to the removed vertex, and the last test to the insertion. Both scans take O(n) time after the O(n log n) sort. Choose strict or non-strict tests according to the required collinear-boundary policy.',
      },
    ],
  },
  {
    number: 2,
    examples: ['segment-sweep'],
    sections: [
      {
        title: 'Events in a downward sweep',
        pages: '1',
        body: [
          'Report each intersection point together with its incident segment pair. The lecture assumes nonhorizontal segments, pairwise intersections of at most one point, and no three segments through the same point. The examples use proper crossings and distinct event heights.',
          'As a horizontal line descends, segments enter at upper endpoints and leave at lower endpoints. Their order changes only at a crossing. Just before two segments cross, they must be adjacent on the line.',
        ],
        proof:
          'If a third segment separated the crossing pair arbitrarily close to their intersection, continuity would force all three to pass through the same point. Between event heights the active membership and order are fixed.',
      },
      {
        title: 'The event queue and sweep status',
        pages: '1–2',
        body: [
          'A priority queue orders pending endpoints and discovered crossings by sweep time. A balanced search tree stores the current left-to-right order. The sweep invariant says all crossings in the region already swept have been reported.',
          'Insert a new segment between its neighbors and test both new adjacencies. Deleting a segment exposes a new neighbor pair. At a crossing, report the pair, swap its order, and test the new outside adjacencies. Only enqueue future intersections and deduplicate events.',
        ],
      },
      {
        title: 'Cost of discovering the output',
        pages: '2',
        body: [
          'For I crossings there are 2n endpoint events and I reports. Constantly many tree and queue operations per event give O((n + I) log n) time. Storing pending events gives O(n + I) space.',
        ],
        proof:
          'A linear-space queue is possible by canceling a queued crossing when its segments stop being neighbors. With output streamed, only O(n) working space is needed. There are at most n−1 adjacent pairs at any instant. If the pair becomes adjacent again, its still-future crossing can be reinserted.',
      },
    ],
  },
  {
    number: 3,
    examples: ['range-tree'],
    sections: [
      {
        title: 'Closed boxes and output sensitivity',
        pages: '1',
        body: [
          'A d-dimensional record is a point and a query is the product of d closed intervals. Let k denote the number of reported records. Analyze storage, preprocessing and query time separately. A query that reports all n records already needs Ω(n) output time.',
        ],
      },
      {
        title: 'One dimension: a canonical cover',
        pages: '1',
        body: [
          'Store the sorted keys at the leaves of a balanced binary tree. At an internal node, the maximum left key separates its two child ranges. Search for the first and last eligible leaves.',
          'Include the two eligible endpoint leaves, counting a shared leaf once. From their lowest common ancestor, follow the two boundary paths and collect the sibling subtrees strictly between them. Together these pieces cover every eligible leaf exactly once. An empty range has no pieces.',
        ],
        proof:
          'There are at most two boundary paths of logarithmic length. Every accepted subtree is reported by visiting its leaves and internal nodes. A full binary tree has fewer than twice as many nodes as leaves. This gives O(log n + k) query time, O(n) space and O(n log n) construction.',
      },
      {
        title: 'Two dimensions: search inside each catalog',
        pages: '1–2',
        body: [
          'Build the main tree on x. At each node store its subtree points in a secondary structure ordered by y. Select canonical subtrees for the x interval, then query each y catalog. Sorted arrays with two binary searches work for a static catalog.',
          'The construction in the lecture costs O(n log² n) time and O(n log n) space. Each tree level stores O(n) associated entries. Separate y searches in O(log n) canonical subtrees cost O(log² n + k).',
        ],
        proof:
          'A point is reported only by the unique canonical x-subtree that owns it. Summing the output terms across all y searches therefore contributes k.',
      },
      {
        title: 'A tree on the remaining coordinates',
        pages: '2',
        body: [
          'For fixed d, attach a (d−1)-dimensional structure to each node of the first-coordinate tree. Repeat canonical decomposition on the remaining coordinates. The stated construction takes O(n logᵈ n) time, O(n logᵈ⁻¹ n) space, and O(logᵈ n + k) query time. The lecture first uses distinct coordinate keys.',
        ],
      },
    ],
  },
  {
    number: 4,
    examples: ['kd-build', 'kd-tree'],
    sections: [
      {
        title: 'Median subdivision and two sorted lists',
        pages: '1–2',
        body: [
          'A range tree uses a catalog for each remaining coordinate and has O(logᵈ n) search overhead. As dimension grows, those catalogs and repeated searches become expensive. A two-dimensional k-d tree recursively splits a cell by alternating vertical and horizontal median lines. Internal nodes store the split and leaves own individual points. Use a consistent convention for sites on the line.',
          'Presort the references by x and by y. Split one order at its median, then stably partition the other order using the same memberships. Both children inherit sorted arrays.',
        ],
        proof:
          'For a balanced split, the recurrence is T(n) = 2T(n/2) + O(n). Preprocessing takes O(n log n) time. The full binary tree has n leaves and n−1 interior nodes, so its final storage is O(n).',
      },
      {
        title: 'Classifying a query against a cell',
        pages: '2',
        body: [
          'Compare a query rectangle R with the region of each visited node. Disjoint regions can be discarded. If a region lies in R, report all its leaves. A partially covered region needs child tests and a partially covered leaf needs a point test.',
        ],
        proof:
          'Charge fully contained subtrees to their output. For a vertical boundary line, a vertical split intersects at most one child interior, while a horizontal split can intersect both. Across two levels Q(n) ≤ 2Q(n/4) + O(1), yielding O(√n) boundary work. Four boundary lines and k reports give O(√n + k).',
      },
      {
        title: 'Equal coordinates and composite keys',
        pages: '2–3',
        body: [
          'Order a site p by (pₓ,pᵧ) on the x axis and by (pᵧ,pₓ) on the y axis, using lexicographic order. Distinct sites then have distinct composite keys even if they share an x or y coordinate.',
          'For a closed x interval [a,b], compare against (a,−∞) and (b,+∞), and apply the analogous rule on y. This preserves boundary membership. Implement the order as comparisons without constructing perturbed points.',
        ],
      },
    ],
  },
  {
    number: 5,
    examples: ['point-line-duality', 'line-zone'],
    sections: [
      {
        title: 'Duality and bisecting a finite point set',
        pages: '1',
        body: [
          'Map a site (a,b) to the line y = ax − b and a nonvertical line y = mx + c to the point (m,−c). Applying the transform twice recovers the input. A rigid change of axes can avoid a vertical candidate direction for a finite input.',
          'Assume no three sites are collinear. A line through two sites becomes the vertex where their dual lines meet. A bisecting line leaves floor((n−2)/2) sites on one side and ceil((n−2)/2) on the other. Search for that balance at a dual vertex.',
        ],
        proof:
          'The sign of b − ma − c is also the sign of (−c) − (am − b). Thus a primal site above a line corresponds to a dual point above the dual line of that site. Incidence follows by setting the residual to zero.',
      },
      {
        title: 'Vertices, faces and levels',
        pages: '1',
        body: [
          'An arrangement subdivides the plane into vertices at intersections, edges along the input lines, and faces between them. The level convention here counts lines strictly above a point. From the level of a vertex in general position, the number below is n−2 minus its level.',
          'A direct count for all pairs of primal sites takes O(n³). In the dual arrangement, first count at the leftmost intersection on each line in O(n) time. Along a line, crossing a second line changes the count on the open intervals by one. At a vertex omit both incident lines. Once the ordered arrangement is available, scanning all lines computes all vertex levels in O(n²) time.',
        ],
      },
      {
        title: 'Insertion through a zone',
        pages: '1–2',
        body: [
          'Place a bounding box around the finite intersections. Insert one line at a time. Walk through its crossed faces, splitting the crossed edges and faces and maintaining their incidence information. The crossed faces form the zone.',
          'In an arrangement of m lines, the total boundary complexity of a new line’s zone is O(m). Summing over all insertions gives O(n²) worst-case construction, matching the quadratic worst-case output.',
        ],
      },
      {
        title: 'Why zone complexity is linear',
        pages: '2–3',
        body: [
          'For the proof, turn the inserted line horizontal and consider the upper and lower parts separately. For the upper zone, walk clockwise from left to right. Record the lower-side tag on a line of positive slope and the upper-side tag on a line of negative slope. This records at least half of the upper boundary edges. The resulting sequence has at most 2m distinct tags, no consecutive equal tags and no alternating subsequence a,b,a,b.',
        ],
        proof:
          'Let the first tag appear r times. The r blocks following these occurrences have disjoint alphabets, since a repeated tag in two blocks would alternate with the first tag. At least r−1 blocks are nonempty. By induction on the number k of distinct tags, their total length is at most 2(k−1)−(r−1). Restoring the r occurrences gives at most 2k−1. Apply the same bound below the line.',
      },
    ],
  },
  {
    number: 6,
    examples: ['slab-location', 'trapezoid-history'],
    sections: [
      {
        title: 'Point location and vertical slabs',
        pages: '1',
        body: [
          'A straight-line planar subdivision has edges with disjoint interiors, labeled incident regions, and possibly holes or isolated edges. A query can meet a vertex, an edge, or a face. Distinguish boundary queries when the application needs a unique type.',
          'Vertical lines through all vertices form slabs. Search the sorted x cuts, then binary-search the vertical order of crossing edges inside the chosen slab. This gives O(log n) query time but O(n²) worst-case storage if all edge lists are materialized.',
        ],
      },
      {
        title: 'Vertical extensions and trapezoids',
        pages: '1–2',
        body: [
          'Shoot rays up and down from each vertex until the first edge or the bounding box. These extensions divide the domain into trapezoids, including triangular degeneracies. The usual presentation assumes distinct vertex x-coordinates.',
        ],
        proof:
          'Each original vertex contributes at most two new wall endpoints. The resulting planar graph has O(n) vertices and edges. Euler’s relation then bounds the number of faces by O(n).',
      },
      {
        title: 'A decision DAG over a changing map',
        pages: '2',
        body: [
          'An x-node compares a query with an endpoint’s x-coordinate. A segment node tests which side of an edge contains the query. Each leaf points to one current trapezoid. An internal node stores a comparison. Several history paths can reach the same node, and a current trapezoid is represented at a leaf.',
          'Locate the left endpoint of a new edge and walk along its zone from left to right. An edge entirely inside one cell creates up to two endpoint caps and one cell on either side of the segment.',
        ],
      },
      {
        title: 'Replacing and sharing leaves',
        pages: '2–3',
        body: [
          'Replace each destroyed leaf by the local x- and segment decisions required for that portion of the inserted edge. Use an endpoint test only when that endpoint creates a new vertical boundary inside the old cell. An endpoint shared with an earlier edge may already have its wall. Merge neighboring fragments on a side when no vertical wall separates them.',
          'Merged fragments from several old cells use one new leaf. Its multiple incoming links explain why the structure is a directed acyclic graph. Queries follow one path to the current cell.',
        ],
      },
    ],
  },
  {
    number: 7,
    examples: ['backward-analysis', 'trapezoid-history'],
    sections: [
      {
        title: 'Which quantity is random?',
        pages: '1',
        body: [
          'Fix the subdivision and a query q. Insert the segments in a uniformly random permutation. A poor order can build a long search path even on simple noncrossing input. Expectations below concern the algorithm’s permutation.',
        ],
      },
      {
        title: 'Backward analysis for one query',
        pages: '1–2',
        body: [
          'Condition on the unordered set of the first i inserted segments. Its last arrival is uniform among those i choices. Consider deleting that edge from the current map. The cell of q can change only when the deleted segment defines its ceiling, floor, left wall or right wall.',
        ],
        proof:
          'A wall can disappear only if its defining endpoint disappears with the deleted edge. If another edge shares that endpoint, its extension survives. At most four candidates can matter, so the probability of changing this cell is at most 4/i. Each insertion contributes at most three new decisions to a fixed path. By linearity of expectation, the expected number of decisions is at most 12 times the harmonic sum Hₙ, hence O(log n). This is a bound on a fixed query’s expected path.',
      },
      {
        title: 'Counting structure size and construction cost',
        pages: '2',
        body: [
          'There are O(i) cells after i insertions. Apply the same backwards deletion argument to each current cell. Its probability of being destroyed is O(1/i), giving O(1) expected new cells per forward insertion.',
          'The number of new decision nodes is proportional to the number of replacement cells. Summing over all steps yields O(n) expected space. Expected O(log i) endpoint location plus expected O(1) local changes gives O(n log n) expected construction time.',
        ],
      },
    ],
  },
  {
    number: 8,
    examples: ['kirkpatrick-hierarchy'],
    sections: [
      {
        title: 'Triangulate the subdivision',
        pages: '1',
        body: [
          'Enclose the input in an outer triangle and triangulate its interior, including the complement of the original subdivision. Keep a link from each fine triangle to its original region. The initial triangulation can be constructed by a plane sweep in O(n log n) time.',
        ],
      },
      {
        title: 'Choose an independent set of low-degree vertices',
        pages: '1',
        body: [
          'Keep the three outer vertices. The average degree of the interior vertices is below six, so at least half have degree at most 11. Greedily choose a low-degree vertex and exclude its neighbors from this round.',
        ],
        proof:
          'Each choice blocks at most twelve candidates including itself. At least n/24 interior vertices can therefore be chosen. Their stars have disjoint interiors, allowing their local holes to be retriangulated independently.',
      },
      {
        title: 'Sparsification and overlap links',
        pages: '1–2',
        body: [
          'Removing the chosen vertices creates holes with at most 11 sides. Retriangulate each bounded-size hole. Link every new coarse triangle to the fine triangles whose interiors overlap it. An unchanged triangle needs one link. A replacement meets at most 11 old triangles.',
          'Repeat until the final triangulation has constant size. At most 23/24 of the interior vertices survive one round. Construction over all rounds costs O(n) time after triangulation, and all levels together use O(n) space.',
        ],
        proof:
          'The sizes form a geometrically decreasing sum. To locate q, choose its containing coarse triangle and test the constant number of candidates one level finer. After O(log n) levels the fine triangle gives the region in worst-case O(log n) time.',
      },
    ],
  },
]
