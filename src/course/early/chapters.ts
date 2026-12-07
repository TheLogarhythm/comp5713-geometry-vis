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
          'Picture stretching a rubber band around pegs driven at the input points P. When you let go, the rubber band snaps tight into the convex hull CH(P)—the smallest convex polygon containing every point of P. We store its boundary by listing the extreme corner vertices in clockwise order.',
          'Every input site lands in one of three places: strictly inside the hull, flat along the interior of an edge, or at a true corner vertex. Keeping this distinction clear matters whenever three points are collinear; the lecture starts with general position (no three collinear) and handles ties afterward.',
        ],
        takeaway:
          'CH(P) is the unique smallest convex set containing P. Knowing whether a problem wants strict corners only or all boundary sites decides whether you pop on orient = 0.',
      },
      {
        title: 'Certifying an edge with orientation',
        pages: '1',
        body: [
          'Given three points p, q, r, the 2D cross product orient(p, q, r) = (qₓ − pₓ)(rᵧ − pᵧ) − (qᵧ − pᵧ)(rₓ − pₓ) tells you which way the path p → q → r turns: positive = left (CCW), negative = right (CW), zero = straight line. Its magnitude is twice the area of △pqr.',
          'With no three points collinear, directed segment pq is a clockwise hull edge if and only if EVERY other point lies strictly to the right of pq. Testing all O(n²) ordered pairs against all n − 2 other points gives a simple O(n³) baseline.',
        ],
        takeaway:
          'Never use angles or trig when a single cross-product sign orient(p, q, r) suffices—it is exact, fast, and standard across all 2D COMP5713 algorithms.',
        proof:
          'Draw the directed line from p to q. If every other site lies on its right, the entire convex hull must stay in that right half-plane too. Thus the hull touches the line along pq, making pq a clockwise hull edge. Conversely, walking clockwise along any hull edge keeps the polygon’s interior—and every other point—on your right.',
      },
      {
        title: 'Maintaining two monotone chains',
        pages: '1–2',
        body: [
          'Andrew’s monotone chain algorithm avoids sorting by polar angle: sort all sites once lexicographically by (x, y), then build the upper boundary and lower boundary in two separate left-to-right stack passes.',
          'On the upper chain, every valid corner must turn clockwise (right). Whenever a new point makes the last three points turn counterclockwise (or straight), the middle point sits below the new roof edge—so pop it immediately and re-test.',
        ],
        takeaway:
          'Sort once in O(n log n), then each point is pushed once and popped at most once → O(n) scan time and O(n log n) overall.',
        proof: [
          'Read the upper chain from left to right. If its last three points make a left turn, the middle point lies strictly below the chord from the first to the third, so it is trapped inside the hull and cannot be an upper corner. Popping until the last three turn clockwise restores the exact upper hull of the points seen so far.',
          'Amortized cost: every site enters the stack once and can be popped at most once across the entire scan, so the scan is O(n) and sorting dominates at O(n log n). Pop on orient ≥ 0 (upper) / ≤ 0 (lower) to omit middle points on straight edges.',
        ],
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
          'Testing every pair of n line segments takes O(n²), even when almost no segments cross. Instead, slide a horizontal sweep line downward across the plane and only check pairs that actually get close.',
          'Assuming no horizontal segments and no triple crossings, segments enter the sweep line at their upper endpoints and leave at their lower endpoints. The crucial insight: two crossing segments MUST become immediate horizontal neighbors along the sweep line right before they cross!',
        ],
        takeaway:
          'You never need to test distant segments: only adjacent neighbors on the sweep line can cross next.',
        proof:
          'Watch the horizontal gap between two crossing segments just above their intersection—it shrinks to zero. If any third segment stayed between them all the way down, it would be forced through the exact same crossing point, violating the no-three-segments assumption. Away from endpoints and crossings, segment order cannot change.',
      },
      {
        title: 'The event queue and sweep status',
        pages: '1–2',
        body: [
          'Two balanced data structures drive the sweep: (1) an event priority queue Q ordered top-to-bottom holding endpoints and discovered future crossings, and (2) a status BST T storing the current left-to-right order of active segments.',
          'At each event, update T and ONLY check the O(1) newly created neighbor pairs: inserting a segment checks its left and right neighbors; deleting a segment checks the two neighbors that just became adjacent; swapping two crossing segments checks each one against its new outer neighbor.',
        ],
        takeaway:
          'Remember the 3 event updates: Upper endpoint (test 2 new pairs), Lower endpoint (test 1 newly adjacent pair), Crossing (swap + test 2 new outer pairs).',
      },
      {
        title: 'Cost of discovering the output',
        pages: '2',
        body: [
          'With n segments and I intersections, there are 2n endpoint events and I crossing events. Each event performs O(1) operations on Q and T at O(log n) apiece, yielding O((n + I) log n) output-sensitive time.',
          'To keep working space O(n) instead of O(n + I), cancel a queued crossing whenever a third segment slips between its two segments—they will become neighbors again before actually crossing.',
        ],
        takeaway:
          'Bentley–Ottmann runs in O((n + I) log n) time and O(n) space (by only keeping intersections of currently adjacent pairs in Q).',
        proof:
          'If A and B are adjacent and their future crossing is queued, but a third segment later moves between them, cancelling that queue entry is safe: before A and B can cross, they must become adjacent again, at which moment the algorithm re-discovers and re-queues their crossing. Since at most n − 1 adjacent pairs exist at any instant, Q holds at most O(n) entries.',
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
          'An orthogonal range query asks for all points inside a d-dimensional axis-aligned box [a₁, b₁] × ⋯ × [a_d, b_d]. Because a query can return anywhere from 0 to all n points, we measure query time as search overhead + O(k), where k is the number of reported points.',
          'We evaluate range structures on three metrics separately: storage space, preprocessing time, and output-sensitive query time.',
        ],
        takeaway:
          'Always separate query time into search overhead (depends on n) plus output cost O(k).',
      },
      {
        title: 'One dimension: a canonical cover',
        pages: '1',
        body: [
          'Store the sorted points at the leaves of a balanced BST, with internal nodes storing the maximum key in their left subtree to route searches. Given [a, b], search for the leftmost and rightmost leaves in range.',
          'Start at their split node (lowest common ancestor) and walk down the two boundary paths: whenever the left path goes left, grab the entire right sibling subtree; whenever the right path goes right, grab the entire left sibling subtree. These O(log n) disjoint "canonical subtrees" cover all matching leaves exactly once.',
        ],
        takeaway:
          'Any 1D interval splits into O(log n) disjoint canonical subtrees—the core building block for higher-dimensional range trees.',
        proof:
          'The matching leaves form one contiguous run in sorted order. Following the left and right boundary paths from their split node takes O(log n) steps and collects every whole subtree strictly between the two paths, plus the valid boundary leaves. Because those subtrees are pairwise disjoint and a binary tree with m leaves has 2m − 1 nodes, dumping all answers takes O(k) total time.',
      },
      {
        title: 'Two dimensions: search inside each catalog',
        pages: '1–2',
        body: [
          'Build the primary range tree on x-coordinates. At EVERY internal node v, attach a secondary sorted array (catalog) storing all points in v’s subtree sorted by y-coordinate.',
          'To answer [x₁, x₂] × [y₁, y₂]: first decompose [x₁, x₂] into O(log n) canonical subtrees on x. Every point in those subtrees already satisfies the x-range, so just binary-search each subtree’s y-catalog for [y₁, y₂]!',
        ],
        takeaway:
          '2D range tree without fractional cascading: O(n log n) space, O(log² n + k) query time (each level stores every point once → O(n) per level × O(log n) levels).',
        proof: [
          'Every point appears in exactly one node per depth of the x-tree, so all y-catalogs at one depth sum to size n. Over O(log n) depths, total space is O(n log n).',
          'A query selects O(log n) disjoint canonical x-subtrees and runs O(log n) binary search in each y-catalog, costing O(log² n) search time plus O(k) to list the hits with zero duplicates.',
        ],
      },
      {
        title: 'A tree on the remaining coordinates',
        pages: '2',
        body: [
          'In fixed dimension d, simply recurse on dimension: each node of the x₁-tree stores a (d − 1)-dimensional range tree on coordinates (x₂, …, x_d) for the points in its subtree.',
          'Each added dimension multiplies space by O(log n) and adds one O(log n) factor to query search overhead: O(n log^(d−1) n) space, O(n log^d n) basic build time, and O(log^d n + k) query time.',
        ],
        takeaway:
          'Compare Range Tree vs k-d Tree: Range trees win on query speed (polylog O(log^d n + k)) at the cost of extra space O(n log^(d−1) n); k-d trees use strictly O(n) space with slower O(n^(1−1/d) + k) queries.',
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
          'When O(n log^(d−1) n) space is too heavy, a k-d tree keeps space strictly linear O(n) by storing each point ONCE at a leaf. Internal nodes alternate splitting the plane vertically (at the median x) and horizontally (at the median y).',
          'How to build in O(n log n) instead of O(n log² n): presort the points once by x and once by y before recursing. At each split, scan the other sorted array once to partition it into left/right subarrays in O(n) time—no re-sorting inside recursion!',
        ],
        takeaway:
          'Linear space O(n) and O(n log n) build time via presorted lists partitioned linearly at each median split.',
        proof:
          'Each level of the recursion partitions all n points across disjoint subproblems, doing O(n) linear scanning work per level. Because median splits halve point counts each time, the tree has depth ⌈log₂ n⌉, giving O(n log n) total build time and exactly n leaves + (n − 1) internal split nodes = O(n) space.',
      },
      {
        title: 'Classifying a query against a cell',
        pages: '2',
        body: [
          'Every tree node owns a rectangular cell carved out by the split lines above it. Against query box R, there are three cases: (1) cell misses R → prune immediately; (2) cell sits completely inside R → report the whole subtree in O(subtree size); (3) cell is partially cut by an edge of R → recurse on both children.',
        ],
        takeaway:
          'Only cells pierced by one of the 4 sides of R cause extra search work—yielding O(√n + k) in 2D and O(n^(1−1/d) + k) in d dimensions.',
        proof: [
          'Follow one vertical query boundary down two levels (one vertical split + one horizontal split). At the vertical split, the boundary goes to AT MOST ONE side; at the horizontal split, it can cross BOTH sides. So every 2 levels, it visits at most 2 of the 4 grandchildren, giving Q(n) = 2Q(n/4) + O(1) = O(√n).',
          'The same O(√n) bound applies to each of the 4 query sides, while dumping fully contained subtrees costs O(k) total.',
        ],
      },
      {
        title: 'Equal coordinates and composite keys',
        pages: '2–3',
        body: [
          'Real point sets often have tied x- or y-coordinates. Instead of nudging points numerically, compare points lexicographically using (pₓ, pᵧ) for vertical splits and (pᵧ, pₓ) for horizontal splits—making every distinct point strictly ordered!',
          'To keep closed query intervals [a, b] exact under composite keys, query using lower bound (a, −∞) and upper bound (b, +∞).',
        ],
        takeaway:
          'Composite keys (x, y) and (y, x) eliminate coordinate ties cleanly without ever perturbing coordinates.',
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
          'Point–line duality turns points into lines and lines into points while preserving incidence and vertical above/below order: point p = (a, b) maps to line p* : y = ax − b, and nonvertical line ℓ : y = mx + c maps to point ℓ* = (m, −c). Applying the map twice returns what you started with.',
          'Why is this so powerful? Asking "find a line passing through two points that splits the remaining n − 2 points in half" becomes asking "find an intersection vertex in the dual line arrangement with half the lines above it and half below it"!',
        ],
        takeaway:
          'Memorize the vertical-order flip: point p lies ABOVE line ℓ in primal space ⇔ dual point ℓ* lies ABOVE dual line p* in dual space (both equal b − (ma + c) > 0)!',
        proof:
          'Check the signed vertical gap directly: in primal space, p = (a, b) sits b − (ma + c) above ℓ : y = mx + c. In dual space, ℓ* = (m, −c) sits (−c) − (am − b) = b − (ma + c) above p* : y = ax − b. The two quantities are algebraically identical—so zero (incidence) and sign (above/below) match exactly!',
      },
      {
        title: 'Vertices, faces and levels',
        pages: '1',
        body: [
          'An arrangement A(L) of n lines slices the plane into O(n²) vertices, edges, and convex faces. The level of a point is the number of lines strictly above it.',
          'Once the arrangement is built, you can compute the level of EVERY vertex in O(n²) total time (beating the naive O(n³) count!): compute the level at the leftmost intersection on each line once in O(n), then walk right along the line updating the count by ±1 at each crossing.',
        ],
        takeaway:
          'Once you have the arrangement, walking along every line computes all vertex levels in O(n²) total time—solving the bisecting-line problem in O(n²)!',
      },
      {
        title: 'Insertion through a zone',
        pages: '1–2',
        body: [
          'To build an arrangement of n lines in optimal O(n²) time (faster than O(n² log n) plane sweep!), start with a bounding box and insert the lines ONE BY ONE.',
          'When inserting the m-th line ℓ, find where ℓ enters the bounding box and simply walk through the faces ℓ cuts (its "zone"), splitting each crossed edge and face along the way. By the Zone Theorem, the total number of edges bounding all faces in ℓ’s zone is only O(m)!',
        ],
        takeaway:
          'Zone Theorem: inserting the m-th line touches only O(m) edges across all faces it cuts, so summing m = 1…n builds the whole arrangement in optimal O(n²) time!',
      },
      {
        title: 'Why zone complexity is linear',
        pages: '2–3',
        body: [
          'Rotate the plane so the newly inserted line ℓ is horizontal and count the upper half of its zone (the lower half is symmetric). Walking clockwise around the upper zone boundary from left to right, tag edges with their line ID (recording the lower-side edge of positive-slope lines and upper-side edge of negative-slope lines).',
          'This captures at least half the upper-zone edges and produces a Davenport–Schinzel sequence of order 2: no two adjacent tags are equal, and no two lines can alternate a … b … a … b (because two lines cross at most once!). Any such sequence on k symbols has length at most 2k − 1.',
        ],
        takeaway:
          'The Zone Theorem proof boils down to one combinatorial fact: no consecutive duplicates + no a…b…a…b alternation ⇒ sequence length ≤ 2k − 1 = O(m).',
        proof: [
          'Pick the first symbol a and slice the sequence just after every copy of a. Because a…b…a…b is forbidden, no other symbol b can appear in two different slices—the remaining k − 1 symbols partition cleanly across the slices!',
          'If a appears r times, at least r − 1 slices are nonempty (since aa is forbidden). By induction, a nonempty slice with j symbols has length ≤ 2j − 1. Summing over all slices gives total length ≤ 2(k − 1) − (r − 1) + r = 2k − 1. Thus both halves of the zone have O(m) complexity.',
        ],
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
          'Planar point location asks: given a straight-line map (subdivision) with n edges, preprocess it so any query point q quickly tells you which face contains it.',
          'The simplest idea—drawing full vertical lines through every vertex to create vertical slabs—answers queries in O(log n) using two binary searches (find the slab by x, then find the edge below q by y). The flaw: a single long segment can cross O(n) slabs, blowing up space to O(n²)!',
        ],
        takeaway:
          'Full vertical slabs give O(log n) query time but O(n²) worst-case space. Stopping vertical rays at the FIRST edge hit fixes the space to O(n)!',
      },
      {
        title: 'Vertical extensions and trapezoids',
        pages: '1–2',
        body: [
          'Instead of extending vertical lines all the way to infinity, shoot one ray UP and one ray DOWN from every vertex and STOP as soon as it hits an existing segment (or the bounding box). This partitions the map into O(n) simple trapezoids (and triangles).',
        ],
        takeaway:
          'Each vertex shoots ≤ 2 vertical walls, so the trapezoidal map always has O(n) vertices, edges, and trapezoids.',
        proof:
          'Each vertical ray stops at its first blocker, splitting at most one edge and creating O(1) new vertices and edges. Across ≤ 2n endpoints, the refined planar graph still has O(n) vertices and edges, so Euler’s formula immediately bounds the number of trapezoid faces by O(n).',
      },
      {
        title: 'A decision DAG over a changing map',
        pages: '2',
        body: [
          'To locate points in the trapezoidal map, we insert segments one by one and record the history of every local split in a search DAG (Directed Acyclic Graph): x-nodes test "left or right of an endpoint?", y-nodes test "above or below a segment?", and leaves point to active trapezoids.',
          'To insert a new segment s: locate its left endpoint using the current DAG, walk rightward through every trapezoid s cuts, and split them along s and its endpoints.',
        ],
        takeaway:
          'Every internal node of the search DAG is a simple O(1) test (x-endpoint or above/below segment), and every leaf is a live trapezoid.',
      },
      {
        title: 'Replacing and sharing leaves',
        pages: '2–3',
        body: [
          'Whenever a new segment cuts an old trapezoid, replace that trapezoid’s leaf in the DAG with a tiny O(1)-size decision subtree for its newly created pieces. When two adjacent fragments merge because an old vertical wall was cut off by s, BOTH old leaves point to the SAME merged leaf—which is why the search structure is a DAG, not a tree!',
        ],
        takeaway:
          'Leaf sharing (merging fragments across trimmed walls) turns the history tree into a DAG while keeping space linear in expectation.',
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
          'In the worst insertion order, the trapezoidal history DAG from Lecture 6 can have linear depth Ω(n) and quadratic size Ω(n²). Randomization fixes this WITHOUT assuming random input geometry: for ANY fixed subdivision and ANY fixed query point q, we simply shuffle the segments uniformly at random before inserting them.',
        ],
        takeaway:
          'Expectations are over the algorithm’s own random permutation—so the O(log n) query and O(n) space bounds hold for EVERY worst-case subdivision!',
      },
      {
        title: 'Backward analysis for one query',
        pages: '1–2',
        body: [
          'How do we bound the expected search depth of a fixed query point q? Look BACKWARDS! Freeze the unordered set S_i of the first i inserted segments. Every segment in S_i was equally likely (probability 1/i) to be the last one inserted.',
          'Imagine deleting that last segment: q’s trapezoid changes ONLY IF the deleted segment defined one of its ≤ 4 boundaries (ceiling, floor, left wall endpoint, or right wall endpoint).',
        ],
        takeaway:
          'Backwards analysis mantra: condition on the unordered first i items → last item is uniform (1/i) → count how many defining items (≤ 4) can affect the answer → sum O(1/i) = O(log n)!',
        proof: [
          'Freeze the unordered set of i segments. The trapezoid Δ(q) containing q depends on at most 4 segments: its top edge, bottom edge, left-wall generator, and right-wall generator. Removing any other segment leaves Δ(q) untouched.',
          'Since each of the i segments is equally likely to have arrived last, the probability that step i changed Δ(q) is at most 4/i. Each change adds at most 3 nodes along q’s search path, so the expected path length is at most Σ_{i=1}^n (12/i) = O(log n).',
        ],
      },
      {
        title: 'Counting structure size and construction cost',
        pages: '2',
        body: [
          'The exact same backwards trick bounds space and build time! After i insertions, there are O(i) trapezoids in the map, and each one was just born at step i with probability ≤ 4/i. Multiplying gives O(i) × (4/i) = O(1) expected new trapezoids and O(1) new DAG nodes per insertion!',
          'Summing over all n insertions gives O(n) expected DAG size, and O(log i) expected left-endpoint lookup + O(1) expected local splits gives O(n log n) expected build time.',
        ],
        takeaway:
          'Randomized trapezoidal point location achieves O(n log n) expected build, O(n) expected space, and O(log n) expected query time.',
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
          'Kirkpatrick’s hierarchy achieves WORST-CASE (deterministic!) O(log n) point location and O(n) space—no randomization needed. First enclose the planar subdivision in a giant outer triangle and triangulate every face (including the exterior) in O(n log n) time (see Review 11).',
          'Each fine triangle remembers which original subdivision face it belongs to.',
        ],
        takeaway:
          'Unlike trapezoidal maps (expected bounds), Kirkpatrick’s hierarchy gives deterministic WORST-CASE O(log n) query time and O(n) space.',
      },
      {
        title: 'Choose an independent set of low-degree vertices',
        pages: '1',
        body: [
          'To coarsen the triangulation rapidly without creating messy overlapping holes, we delete a constant fraction of interior vertices that are (1) low-degree (degree ≤ 11, so each hole is small and retriangulates in O(1) time) and (2) independent (no two deleted vertices share an edge, so their holes never touch!).',
          'By Euler’s formula, every planar graph has average vertex degree < 6. That guarantees at least half of all interior vertices have degree ≤ 11, and greedily picking them yields an independent set of size ≥ n / 24!',
        ],
        takeaway:
          'Memorize the exact counting chain: avg degree < 6 ⇒ ≥ n/2 vertices have deg ≤ 11 ⇒ each pick eliminates ≤ 12 candidates ⇒ ≥ n/24 independent vertices removed each round!',
        proof:
          'If more than half of the n interior vertices had degree ≥ 12, their degrees alone would sum to ≥ 6n, contradicting the planar average-degree bound (< 6). So at least n/2 vertices have degree ≤ 11. Greedily pick one and discard it plus its ≤ 11 neighbors: each pick removes at most 12 candidates, yielding at least (n/2)/12 = n/24 pairwise nonadjacent vertices. Since no two share an edge, their removed star-shaped holes have disjoint interiors.',
      },
      {
        title: 'Sparsification and overlap links',
        pages: '1–2',
        body: [
          'Delete the chosen independent set, retriangulate each ≤ 11-sided hole in O(1) time, and link every newly created coarse triangle to the ≤ 11 fine triangles whose interiors it overlaps. Repeat until only the single outer triangle remains.',
          'Because at most 23/24 of the interior vertices survive each round, the hierarchy has O(log n) levels. To answer a query q, start at the outer triangle and follow the unique overlapping child triangle containing q at each level (testing ≤ 11 triangles per level).',
        ],
        takeaway:
          'Geometric shrinkage (≤ 23/24 remaining per level) simultaneously proves O(log n) depth (query time) AND O(n) total triangles across all levels (space & build time)!',
        proof: [
          'Each round reduces interior vertices by a factor of at most 23/24, so the hierarchy finishes in O(log_{24/23} n) = O(log n) levels. The total number of vertices across all levels forms a geometric series n + (23/24)n + (23/24)²n + ⋯ ≤ 24n = O(n), giving O(n) total space and O(n) construction time after initial triangulation.',
          'At query time, each coarse triangle overlaps at most O(1) fine triangles (at most 11 in each retriangulated hole), so stepping down O(log n) levels takes O(log n) worst-case time.',
        ],
      },
    ],
  },
]
