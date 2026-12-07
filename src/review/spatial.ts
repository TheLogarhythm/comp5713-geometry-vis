import type { WorkedSolution } from './types'

const conflictBound = {
  label: '3D hull conflict-list bound · Lemma 11.6, slide 29',
  url: 'https://people.csail.mit.edu/indyk/6.838-old/handouts/lec10.pdf#page=29',
}

export const spatial: Record<number, WorkedSolution> = {
  19: {
    problem:
      'Start with any input point c₁. At step i, choose a point p farthest from cᵢ and move to cᵢ₊₁ = (i cᵢ + p)/(i + 1). Prove that after Θ(1/ε²) steps the ball centered there encloses the input with radius at most (1 + ε) times optimal.',
    tldr: 'Each farthest-point step pulls cᵢ toward the optimal center o with nonpositive dot product u·(p − o) ≤ 0, forcing ‖cᵢ − o‖ ≤ R/√i—so k = ⌈1/ε²⌉ gives radius ≤ (1 + ε)R.',
    idea: 'Let o and R be the true optimal center and radius. You don’t need to track the radius directly—just track the distance Dᵢ = ‖cᵢ − o‖ from our current center to o! Once Dₖ ≤ εR, the triangle inequality guarantees every input point is within R + εR = (1 + ε)R of cₖ.',
    pseudocode: `c ← any input point
k ← ceil(1 / ε²)
for i ← 1 to k − 1:
  p ← an input point farthest from c
  c ← (i·c + p) / (i + 1)
return ball(center = c, radius = max_z ‖z − c‖)`,
    proof: [
      'Step 1 — Boundary witness behind o: set u = cᵢ − o. Some boundary point b of the optimal ball must satisfy u · (b − o) ≤ 0 (sitting in the half-space away from cᵢ). Why? If every boundary point sat strictly on the +u side, nudging o slightly toward +u would shrink distances to all boundary points while keeping all interior points inside—contradicting minimality of R!',
      'Step 2 — Farthest point p also sits behind o: because p = pᵢ₊₁ is farthest from cᵢ, it is at least as far as b: ‖p − cᵢ‖² ≥ ‖b − cᵢ‖² = ‖(b − o) − u‖² = R² + ‖u‖² − 2u·(b − o) ≥ R² + ‖u‖². Now expand the left side as ‖p − o‖² + ‖u‖² − 2u·(p − o). Since ‖p − o‖ ≤ R, cancelling R² + ‖u‖² immediately forces u · (p − o) ≤ 0!',
      'Step 3 — Square the update (cross term vanishes!): rewrite the update as (i + 1)(cᵢ₊₁ − o) = i(cᵢ − o) + (p − o). Taking squared norms gives (i + 1)² Dᵢ₊₁² = i² Dᵢ² + ‖p − o‖² + 2i · u·(p − o) ≤ i² Dᵢ² + R² (since the cross term ≤ 0 and ‖p − o‖ ≤ R).',
      'Step 4 — Induct and finish: since c₁ is an input point, D₁ ≤ R, so 1² D₁² ≤ 1·R². Adding at most R² each step gives i² Dᵢ² ≤ i R², hence Dᵢ ≤ R / √i. Picking k = ⌈1/ε²⌉ gives Dₖ ≤ εR, so every point z satisfies ‖z − cₖ‖ ≤ ‖z − o‖ + Dₖ ≤ (1 + ε)R. (For ε ≥ 1, k = 1 already gives ≤ 2R.)',
    ],
    complexity:
      'Each of the k − 1 iterations scans n points in d dimensions, plus one final scan for the radius: O(nd / ε²) total time for 0 < ε ≤ 1, completely independent of dimension in iteration count!',
    example:
      'For two 1D points −1 and +1 (o = 0, R = 1), start at c₁ = −1 (D₁ = 1). Step 1 picks p = +1 and moves to c₂ = 0 (D₂ = 0 ≤ 1/√2). Step 2 picks either endpoint and moves to ±1/3 (D₃ = 1/3 ≤ 1/√3).',
    examTips: [
      'Memorize the 3-step proof skeleton: (1) witness b with u·(b−o) ≤ 0 ⇒ (2) farthest p has u·(p−o) ≤ 0 ⇒ (3) square (i+1)(cᵢ₊₁−o) = i u + (p−o) so cross term ≤ 0!',
      'Notice how the denominator (i + 1) in cᵢ₊₁ = (i cᵢ + p)/(i + 1) is tailor-made for telescoping (i + 1)² Dᵢ₊₁² ≤ i² Dᵢ² + R².',
    ],
  },
  20: {
    problem:
      'Construct a Delaunay triangulation by inserting the sites in random order. Use conflict lists and bound the expected running time.',
    tldr: 'Lift (x, y) to the paraboloid (x, y, x² + y²) and build the 3D convex hull randomly; each new triangle on a horizon edge only checks future conflicts from the 2 old faces sharing that edge.',
    idea: 'Lifting planar sites onto the bowl z = x² + y² turns empty-circumcircle tests into 3D lower-convex-hull faces. To avoid scanning all future points on every insertion, maintain a two-way conflict graph: each face remembers which future points can see it, and each future point remembers which faces it sees.',
    steps: [
      'Lift each site p = (x, y) to p̂ = (x, y, x² + y²), shuffle the sites randomly, and form the initial tetrahedron from the first 4 lifts (using consistent symbolic tie-breaking for cocircular sites).',
      'Initialize two-way conflict lists: test every remaining point q against the 4 starting faces; whenever q lies strictly outside face f’s supporting plane ("q sees f"), link q ↔ f in both lists.',
      'To insert the next point p: read p’s conflict list to get all visible faces V. If V is empty, p is inside the hull—skip it. Otherwise find the horizon (boundary edges between a visible face f ∈ V and a surviving face g ∉ V).',
      'For each horizon edge e (shared by f and g), create the new triangle h = ep. Test ONLY the remaining points in L(f) ∪ L(g) against h to build h’s conflict list. Delete V and its obsolete links, stitch the new triangles along the horizon, and at the end project all lower-hull faces down to 2D.',
    ],
    pseudocode: `if ≤ 3 distinct sites or all collinear: handle directly
Q ← lifted sites in uniformly random order
H ← tetrahedron on the first four lifts
build bidirectional conflict lists between faces of H and remaining Q
for each remaining lift p:
  V ← faces visible from p
  for each horizon edge e between f ∈ V and g ∉ V:
    h ← new triangle joining e to p
    for each future point q in list(f) ∪ list(g):
      if q sees h: link q ↔ h
  replace V by the new triangles and erase obsolete links
return 2D projections of the lower-hull faces`,
    proof: [
      'Why lifting gives Delaunay: a circle with center a and radius r lifts to the plane z = 2a·(x, y) + r² − ‖a‖². The vertical gap of lifted point p̂ above that plane is exactly ‖p − a‖² − r². Thus a lower supporting face corresponds to a triangle with an empty open circumdisk!',
      'Why testing ONLY L(f) ∪ L(g) never misses a conflict: slice perpendicular to horizon edge e so e becomes a point and the planes of f and g become two lines forming a wedge containing the old hull. The new face plane through e and p stays outside that entire wedge. So any future point that can see the new face MUST lie outside at least one of f or g—meaning it was already in L(f) ∪ L(g)!',
      'Expected O(1) structural change per step: condition on the unordered first r points. By Euler’s formula, the average vertex degree on a 3D convex hull is < 6 (interior points have degree 0). The random r-th point therefore has expected degree < 6, creating O(1) new triangles and O(1) new face adjacencies per step.',
      'Expected O(n log n) total conflict-list scans: give each pair of adjacent hull faces weight w = |L(f) ∪ L(g)|. Scanning L(f) ∪ L(g) happens only when that adjacency dies at a horizon, and its weight only shrinks over its lifetime—so bounding total birth weight suffices! At step r, each present adjacency has ≤ 4 vertices (birth probability ≤ 4/r) and dies at step r + 1 with probability w/(n − r). Charging each death at step d ≤ 4n/(d − 1) ≤ 4n/b (where b is its birth step) and summing over O(1) expected births per step b yields O(n Σ 1/b) = O(n log n).',
    ],
    complexity:
      'O(n) to initialize the 4 seed lists + O(n log n) expected total conflict-list scans and updates = O(n log n) expected time.',
    example:
      'Lift the 4 corners of a square: all 4 sit on one supporting plane (same circumcircle). Symbolic tie-breaking splits the lifted square face along one diagonal, projecting to a valid Delaunay triangulation.',
    references: [conflictBound],
    examTips: [
      'Be able to sketch the 2D cross-section perpendicular to horizon edge e—it proves why L(f) ∪ L(g) suffices in one glance!',
      'Remember the key difference from 2D Delaunay history DAG (Lecture 12): here we work in 3D via lifting and charge conflict work to adjacent face pairs (≤ 4 defining vertices).',
    ],
  },
  21: {
    problem:
      'Construct the upper envelope of n planes z = aᵢx + bᵢy + dᵢ by randomized insertion.',
    tldr: 'Map each plane z = aᵢx + bᵢy + dᵢ to the 3D point vᵢ = (aᵢ, bᵢ, dᵢ), build their 3D convex hull in O(n log n) expected time, and slice each vertex’s outward normal cone with u_z = 1.',
    idea: 'At any location (x, y), the height of plane i is just the dot product (aᵢ, bᵢ, dᵢ) · (x, y, 1). Maximizing a linear dot product over a set of points ALWAYS happens at a vertex of their 3D convex hull! So finding the upper envelope is dual to computing a 3D convex hull.',
    steps: [
      'Convert every input plane z = aᵢx + bᵢy + dᵢ into its 3D coefficient point vᵢ = (aᵢ, bᵢ, dᵢ).',
      'Build the 3D convex hull H of these n points in O(n log n) expected time using Review 20’s randomized incremental conflict-list algorithm (merging coplanar faces afterward if perturbation was used).',
      'Extract envelope vertices: each hull facet with outward normal f = (f_x, f_y, f_z) satisfying f_z > 0 corresponds to the 2D envelope vertex (f_x / f_z, f_y / f_z) where those facet’s planes all tie for highest.',
      'Extract envelope edges and cells: for each hull edge separating facets with outward normals f and g, slice the wedge {λf + μg : λ, μ ≥ 0} with the plane u_z = 1. A nonempty slice gives the segment or unbounded ray separating the two winning regions. Stitch boundaries in hull adjacency order and label each region with its winning plane.',
    ],
    pseudocode: `Q ← coefficient points (aᵢ, bᵢ, dᵢ) of all input planes
H ← randomized 3D convex hull of Q (via Review 20)
for each facet of H with outward normal f and f_z > 0:
  create envelope vertex (f_x / f_z, f_y / f_z)
for each edge of H with incident outward normals f, g:
  slice cone {λf + μg : λ, μ ≥ 0} by u_z = 1 → envelope edge or ray
join boundaries by hull adjacency and label each cell by its vertex vᵢ`,
    proof: [
      'Why hull vertices = winning planes: a vertex vᵢ maximizes v · u for direction u = (x, y, 1) iff (vᵢ − w) · u ≥ 0 for every other point w—which is the exact definition of vᵢ’s outward normal cone! Interior points of the hull can never strictly win any direction.',
      'Why facets give vertices and edges give boundaries: a direction u = (x, y, 1) that exposes an entire facet makes all planes of that facet tie simultaneously at (x, y) (an envelope vertex). A direction exposing a hull edge makes its two endpoint planes tie (an envelope edge or ray).',
      'Handling degenerate inputs: if all coefficient points lie in a single plane or line (lower-dimensional hull), compute the hull in its affine span and include all perpendicular directions in its normal cones before slicing with u_z = 1.',
    ],
    complexity:
      'Building the 3D convex hull takes O(n log n) expected time (Review 20). The hull has O(n) vertices, edges, and facets, so slicing normals and assembling the planar envelope takes O(n) extra time → O(n log n) expected total.',
    example:
      'For z = −x, z = x, and z = y, the coefficient points are (−1,0,0), (1,0,0), and (0,1,0). They all tie at (0, 0). Planes −x and x tie along x = 0, but for y > 0 the plane z = y is higher—so only the downward ray y ≤ 0 appears on the envelope.',
    examTips: [
      'Write the dot-product trick explicitly on line 1: z = aᵢx + bᵢy + dᵢ = (aᵢ, bᵢ, dᵢ) · (x, y, 1). Everything else follows immediately!',
      'Notice the connection to Lecture 11: the Voronoi diagram is literally the upper envelope of tangent planes to the paraboloid!',
    ],
  },
  22: {
    problem:
      'Give n planar sites whose compressed quadtree has height Ω(n).',
    tldr: 'Place (0, 0), (1, 1), and n − 2 shrinking diagonal points at ((3/4)·2⁻ʲ, (3/4)·2⁻ʲ): at every split toward the origin, one point peels off into the upper-right quadrant, so every split has 2 occupied children and survives compression.',
    idea: 'Quadtree compression ONLY removes chains of internal nodes that have a SINGLE occupied child. To force linear height n − 1, simply arrange the points so that at EVERY level along the path to the origin, the square splits into TWO occupied quadrants: one holding a single peeled-off point, and the other holding all remaining points!',
    steps: [
      'Use root square [0, 1]² and include the two corner sites (0, 0) and (1, 1).',
      'For j = 1, 2, …, n − 2, add the diagonal point (t_j, t_j) where t_j = (3/4) · 2⁻ʲ.',
    ],
    proof: [
      'At the root [0, 1]² (split at 1/2): point (1, 1) sits alone in the upper-right quadrant [1/2, 1]², while (0, 0) and every t_j ≤ 3/8 sit in the lower-left quadrant [0, 1/2]². That root node has 2 occupied children, so compression keeps it.',
      'Inductively, inside square [0, 2⁻ʲ]² (which splits at midpoint 2⁻⁽ʲ⁺¹⁾): the coordinate t_j = (3/4)·2⁻ʲ lies strictly between 2⁻⁽ʲ⁺¹⁾ and 2⁻ʲ, putting (t_j, t_j) alone in the upper-right child. Meanwhile, the next point has t_{j+1} = (3/8)·2⁻ʲ < 2⁻⁽ʲ⁺¹⁾, so (0, 0) and all smaller points stay together in the lower-left child.',
      'Every single one of the n − 1 splits along the spine to (0, 0) has TWO occupied children. Compression deletes ZERO of them, leaving a caterpillar tree of height exactly n − 1 = Ω(n) (even though the compressed tree still has only 2n − 1 = O(n) total nodes!).',
    ],
    example:
      'For n = 5, the diagonal coordinates are 0, 3/32, 3/16, 3/8, and 1. Walking down toward (0, 0), the points peel off one by one in order 1 → 3/8 → 3/16 → 3/32, giving 4 branching ancestors (height 4 = n − 1).',
    examTips: [
      'Remember the crucial distinction: compression guarantees O(n) NODES, NOT O(log n) HEIGHT! That is the whole reason Lecture 16 needs centroid decomposition (Review 23) for O(log n) point location.',
      'Quick sanity check on t_j = (3/4)·2⁻ʲ: midpoint is (1/2)·2⁻ʲ, so 3/4 is neatly halfway into the upper-right quadrant (no boundary ties!).',
    ],
  },
  23: {
    problem:
      'Given the centroid decomposition of a compressed quadtree, find the deepest cell containing a query point q in O(log n) time.',
    tldr: 'Treat the centroid tree like binary search on a tree: at centroid v, test box(v) and its ≤ 4 quadtree children to know which adjacent component of the original tree holds the answer, then jump straight to that component’s centroid.',
    idea: 'A compressed quadtree can have linear height Ω(n) (Review 22), so walking top-down is too slow. Removing a centroid splits the remaining tree into pieces of size at most half—and because quadtree boxes nest cleanly, checking just v and its ≤ 4 original children tells us which single piece contains the deepest cell covering q!',
    steps: [
      'Fix a consistent boundary tie-breaking rule (e.g., half-open cells) so q can lie in at most one child of any node. If q misses the root square, immediately return "outside".',
      'At each centroid node v in the centroid decomposition, pre-store a direct pointer from each incident original-quadtree edge (parent edge + up to 4 child edges) to the centroid of the recursive component on the other side of that edge.',
      'Start at the centroid tree’s root v. Repeat: (Case 1) if q ∉ box(v), jump to the centroid of the component reached through v’s original PARENT edge; (Case 2) if q ∈ box(c) for some original child c of v, jump to the centroid of the component reached through child edge (v, c); (Case 3) if q ∈ box(v) but q misses ALL stored children of v, stop and return v!',
    ],
    pseudocode: `if q lies outside quadtree root square: return outside
v ← root of centroid decomposition
repeat:
  if q ∉ square(v):
    u ← original quadtree parent of v
  else:
    u ← original quadtree child of v whose square contains q (if any)
    if no such child exists: return v
  v ← centroid of the component across original edge (v, u)`,
    proof: [
      'Why all three cases route correctly: the cells containing q form a single downward path from the root to the answer a*. If q ∉ box(v), no descendant of v can contain q (descendants sit inside box(v)), so a* must lie in the component beyond v’s parent.',
      'If q ∈ box(c) for a stored child c of v, then c is a deeper cell containing q, so a* must lie in c’s subtree (the component beyond edge (v, c)). Finally, if q ∈ box(v) yet misses every stored child square, q lands in the gap outside all descendants of v—making v itself the exact deepest cell! (Remember: compression can shrink child squares strictly inside v’s quadrant, creating gaps.)',
      'Why O(log n) time: at every step, the invariant "a* is in the current component" holds, and removing centroid v shrinks the active component size by at least a factor of 2. Testing box(v) and ≤ 4 child boxes takes O(1) work per level over O(log n) levels.',
    ],
    complexity:
      'O(1) box checks per centroid level × O(log n) centroid-tree height = O(log n) worst-case query time, with O(n) space for the routing links.',
    examTips: [
      'CRITICAL subtlety: always test the ACTUAL stored child boxes (not just which quadrant of v contains q), because compressed edges can skip levels and leave empty space around a child box!',
      'Clarify that the centroid tree edges do NOT match quadtree parent-child edges—each centroid routes via its original-tree edges to the next component’s centroid.',
    ],
  },
  24: {
    problem:
      'Show that in a sufficiently well-separated pair decomposition, the two sites of a closest pair appear as two singleton clusters.',
    tldr: 'For separation c > 1, the pair (A, B) covering closest pair (x, y) has diam(A), diam(B) ≤ δ/c < δ—so neither cluster can hold a second point without beating the closest-pair distance δ!',
    idea: 'This is a 3-line proof by contradiction. Because the clusters must be tiny compared to the distance between them, squeezing a second point into either cluster would immediately create a pair closer than the global closest pair!',
    proof: [
      'Let (x, y) be a closest pair of distinct sites in S, at distance δ = ‖x − y‖ > 0. By definition of a c-WSPD, some pair (A, B) covers (x, y) with x ∈ A, y ∈ B, and separation dist(A, B) ≥ c · max{diam(A), diam(B)}.',
      'Because x ∈ A and y ∈ B, the minimum distance between clusters satisfies dist(A, B) ≤ ‖x − y‖ = δ.',
      'Choose any separation parameter c > 1. Combining the two inequalities yields max{diam(A), diam(B)} ≤ dist(A, B) / c ≤ δ / c < δ.',
      'Now suppose A contained any second site x′ ≠ x. Then ‖x − x′‖ ≤ diam(A) < δ, contradicting that δ is the closest-pair distance! By symmetry, B cannot contain any second site y′ ≠ y either. Therefore A = {x} and B = {y}. (The exact same proof applies to every tied closest pair.)',
    ],
    examTips: [
      'Notice how weak the requirement on c is: ANY c > 1 strictly suffices (just make sure it’s strict c > 1, not c ≥ 1, because c = 1 would allow diam(A) = δ!).',
      'Watch out for the next problem (Review 25): for a general site’s nearest neighbor (not the global closest pair), only x’s side is forced to be a singleton {x}—the neighbor’s cluster B can still contain multiple points!',
    ],
  },
  25: {
    problem:
      'Given a well-separated pair decomposition (WSPD) of at least two distinct sites, find an exact nearest neighbor for every site.',
    tldr: 'For any site x and its nearest neighbor y, the covering WSPD pair MUST have A = {x} as a singleton—though B can be big! Direct scan checks all ({p}, B) in O(n²); pruning down the quadtree with 16 directional cones per node solves all nearest neighbors in O(n log n).',
    idea: 'Just like Review 24, if y is x’s nearest neighbor, x’s cluster A cannot hold a second point (which would be closer to x than y is), so A = {x}. However, B CAN hold multiple points close to y! That’s why picking an arbitrary representative from B can fail—you either scan B directly (O(n²)) or push candidate queries down the compressed quadtree while keeping only 1 survivor per narrow cone (O(n log n)).',
    steps: [
      'Simple O(n²) method (any c > 1): inspect every WSPD pair of the form ({p}, B) with p ∉ B (check both sides for unordered pairs). Compare p against every point y ∈ B and keep the closest seen for p.',
      'Fast O(n log n) planar method: build the compressed-quadtree WSPD with separation c = 4. For every pair ({p}, B) with p ∉ B, register p in a candidate list stored at quadtree node B.',
      'Traverse the compressed quadtree top-down. At node B, merge B’s registered list with the survivors passed down from B’s parent. Pick any representative b ∈ B and partition the 2π angles around b into 16 equal sectors (angle π/8 each). In each sector, keep ONLY the single candidate p′ closest to b.',
      'Pass the ≤ 16 survivors to every child of B. At each leaf {y}, test y against every surviving candidate p and update nearest[p].',
    ],
    pseudocode: `for each ordered pair ({p}, B) with p ∉ B:
  add p to list[B]
visit(B, incoming):
  b ← any representative site in B
  keep ← closest candidate to b in each of 16 sectors (from incoming ∪ list[B])
  if B is a leaf {y}:
    for each p in keep: update nearest[p] with y
  else:
    for each child C of B: visit(C, keep)
visit(root, empty list)
return nearest`,
    proof: [
      'Why A = {x} is always a singleton: let y be a nearest neighbor of x, and let (A, B) cover (x, y) with c > 1. Then diam(A) ≤ dist(A, B)/c ≤ ‖x − y‖/c < ‖x − y‖. Any second point in A would be strictly closer to x than y is—impossible! Thus A = {x}.',
      'Why B can have > 1 point: on a line, {0} and {10, 11} are 4-well-separated (dist = 10 ≥ 4·1). Site 0’s nearest neighbor is 10, yet B = {10, 11} is NOT a singleton! Choosing representative 11 would miss 10.',
      'Why keeping 1 candidate per π/8 sector is safe: suppose candidate p loses to p′ in the same sector around b ∈ B, so s = ‖p′ − b‖ ≤ r = ‖p − b‖. Because p′ was registered at B or an ancestor of B with c = 4, we have s ≥ 4 diam(B).',
      'Mark point z on ray bp at distance s from b. Since angle(p′bz) ≤ π/8, the chord length satisfies ‖z − p′‖ ≤ 2s sin(π/16) < s/2. By the triangle inequality, ‖p − p′‖ ≤ (r − s) + ‖z − p′‖ < r − s/2 ≤ r − 2 diam(B) < r − diam(B) ≤ ‖p − y‖ for EVERY y ∈ B! In plain English: p′ itself is strictly closer to p than EVERY point inside B, so p’s true nearest neighbor CANNOT live in B—discarding p is 100% safe!',
    ],
    complexity:
      'Direct scan: O(n²). Fast planar algorithm: O(n log n) to build the c = 4 WSPD (which has O(n) nodes and pairs), plus O(n) top-down work since each registration is inspected once and ≤ 16 survivors cross each tree edge → O(n log n) total time and O(n) space.',
    example:
      'On the line, {0} and {10, 11} form a 4-WSPD pair. Testing 0 against the wrong representative 11 gives distance 11 instead of 10; scanning B or descending to leaf {10} finds the exact nearest neighbor 10.',
    examTips: [
      'Know the classic counterexample {0} vs {10, 11} cold! It immediately explains why simply picking one representative per WSPD pair FAILS for exact nearest neighbors.',
      'For the 16-sector proof, remember the magic geometry inequality: s ≥ 4 diam(B) and 2 sin(π/16) < 1/2 ⇒ ‖p − p′‖ < r − s/2 ≤ r − diam(B) ≤ ‖p − y‖.',
    ],
  },
  26: {
    problem:
      'In fixed dimension and for fixed ε > 0, compute a Euclidean spanning tree in O(n log n) time whose total weight is at most (1 + ε) times the minimum.',
    tldr: 'Build a WSPD with c = 4(1 + ε)/ε, add 1 edge between cluster representatives per pair to get an O(n)-edge (1 + ε)-spanner, and run Kruskal’s MST on it!',
    idea: 'Finding an exact Euclidean MST in higher dimensions is tough because there are Θ(n²) possible edges. A WSPD lets us throw away almost all edges and keep only O(n) representative edges that still preserve ALL pairwise distances within factor t = 1 + ε. Replacing every edge of the true EMST with its short spanner detour proves Kruskal’s MST on this sparse graph is within (1 + ε) of optimal!',
    steps: [
      'Set t = 1 + ε and build a c-WSPD of the point set S with separation parameter c = 4t / ε = 4(1 + ε) / ε.',
      'Pick one arbitrary representative point for each cluster. Form a sparse undirected graph G by adding one edge (a, b) of Euclidean weight ‖a − b‖ between the representatives of every WSPD pair (A, B) (ignoring self-loops).',
      'Run Kruskal’s minimum spanning tree algorithm on G and return the resulting tree T.',
    ],
    pseudocode: `t ← 1 + ε
build a c-WSPD with separation c = 4t / ε
G ← graph on S with no edges
choose one representative site per cluster
for each WSPD pair (A, B):
  a, b ← representatives of A and B
  if a ≠ b: add undirected edge (a, b) of weight ‖a − b‖ to G
return KruskalMST(G)`,
    proof: [
      'Part 1 — G is a t-spanner (induction on distance): for any distinct x, y at distance D = ‖x − y‖, take their covering pair (A, B) with representatives a ∈ A and b ∈ B. By separation, ‖x − a‖ ≤ diam(A) ≤ D/c < D and ‖b − y‖ ≤ diam(B) ≤ D/c < D.',
      'Base case: at the smallest positive distance D, x = a and y = b (Review 24 singletons), so edge (x, y) is literally in G with length D ≤ tD. Inductive step: because both legs ‖x − a‖ and ‖b − y‖ are strictly shorter than D, G already contains paths x ⇝ a and b ⇝ y of lengths ≤ t‖x − a‖ and ≤ t‖b − y‖. Joining them with edge ab (whose length is ≤ D + ‖x − a‖ + ‖b − y‖ by triangle inequality) gives total route length:',
      'len(x ⇝ y) ≤ t‖x − a‖ + (D + ‖x − a‖ + ‖b − y‖) + t‖b − y‖ = D + (t + 1)(‖x − a‖ + ‖b − y‖) ≤ D(1 + 2(t + 1)/c). Plugging c = 4t/ε (and using t + 1 ≤ 2t for t ≥ 1) gives 1 + 2(2t)/(4t/ε) = 1 + ε = t, so len(x ⇝ y) ≤ tD!',
      'Part 2 — MST of G is a (1 + ε)-EMST: let T* be a true Euclidean MST of S. Replace every edge xy of T* with its length-≤ t‖x − y‖ path in G. The union of these paths is a connected subgraph H ⊆ G with total weight w(H) ≤ t · w(T*). Removing cycle edges from H leaves a spanning tree of G with weight ≤ t · w(T*). Since Kruskal finds the MINIMUM spanning tree T of G, we get w(T*) ≤ w(T) ≤ w(H) ≤ (1 + ε) w(T*).',
    ],
    complexity:
      'For fixed dimension d and fixed ε > 0, c is constant, so the WSPD builds in O(n log n) time with O(n) pairs → G has O(n) edges. Sorting those O(n) edges and running Kruskal takes O(n log n) time → O(n log n) total time and O(n) space.',
    example:
      'Think of two tight clusters A (around x, a) and B (around b, y) separated by 100 units with diameters ≤ 1. Even if edge xy isn’t in G, walking x → a (≤ 1), crossing ab (≤ 102), and walking b → y (≤ 1) gets from x to y in ≤ 104 units.',
    examTips: [
      'Double-check the exact constant c = 4(1 + ε)/ε so the algebra 1 + 2(t + 1)/c ≤ 1 + ε = t works out cleanly on the exam!',
      'Don’t skip the 3-line Part 2 (replacing each EMST edge with its spanner path → connected subgraph → drop cycles → Kruskal beats it). That’s the bridge from spanner to approximate EMST.',
    ],
  },
}
