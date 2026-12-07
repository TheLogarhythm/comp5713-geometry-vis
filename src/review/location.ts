import type { WorkedSolution } from './types'

export const location: Record<number, WorkedSolution> = {
  10: {
    problem:
      'Store a convex n-vertex polygon so that both tangents from an exterior query point x can be found in O(log n) time using a hierarchy.',
    tldr: 'Build a chain of coarser polygons by keeping every second vertex; find the tangents on the tiny top polygon, then locally refine each tangent against just 2 skipped neighbors per level.',
    idea: 'From an exterior point x, the polygon looks like two smooth chains (near and far) whose angles from x increase monotonically from the lower tangent to the upper tangent. That monotonicity means the true tangent vertex can never hide far from the coarser level’s tangent—it is either the coarse contact itself or one of the two skipped vertices right next to it!',
    steps: [
      'Clean up any redundant middle vertices on straight edges. Build levels P₀, P₁, …, P_h: to form the next coarser polygon, keep every even-indexed vertex (0, 2, 4, …) in cyclic order and link each coarse edge to the 0 or 1 fine vertex skipped along it. Stop once ≤ 4 vertices remain.',
      'To query exterior point x: on the coarsest polygon (≤ 4 vertices), compare all vertices directly using orient(x, a, b) to find the most clockwise (lower) and most counterclockwise (upper) tangent contacts.',
      'Step down one level at a time. For the current tangent contact (or two contacts if the tangent lay flat along a coarse edge), form a tiny candidate set: the contact(s) plus the skipped vertices on their adjoining coarse edges. Pick the most extreme candidate in viewing angle and repeat until P₀.',
    ],
    pseudocode: `build(V):
  while size(V) > 4:
    C ← [V[0], V[2], …] through the last even index
    link each edge of C to its skipped vertex, if any
    save the level; V ← C

tangents(x):
  lo, hi ← extreme contact sets on the coarsest polygon
  for each level from coarse to fine:
    for each of lo and hi:
      candidates ← contacts plus skipped vertices on their incident edges
      replace contacts by the matching angular extreme of candidates
  return the lines through x and the final contacts`,
    proof: [
      'Why viewing angles are well-ordered: because x is outside the convex polygon, a separating line puts the whole polygon inside one open half-plane from x. Thus rays from x to polygon vertices have a strict angular order tested purely by orient(x, a, b) (no trig needed).',
      'Why local refinement cannot miss the true tangent: suppose the finer tangent vertex v was skipped when building the coarse level. Its two neighbors u and w on the fine boundary ARE retained in the coarse polygon. Walking away from v along either the near chain or the far chain moves viewing angles monotonically inward, so every other retained vertex lies strictly between u and w in angle—meaning u or w MUST be a coarse extreme!',
      'Handling edge ties: if a coarse tangent contains a whole edge, keeping both endpoints ensures we inspect the skipped vertices on both sides of that flat contact.',
    ],
    complexity:
      'Level sizes halve each round (n + ⌈n/2⌉ + ⋯ = O(n)), so preprocessing takes O(n) time and space. There are O(log n) levels and O(1) orientation tests per level, giving O(log n) query time.',
    example:
      'For the square (0,0), (2,0), (2,2), (0,2), rays from x = (4, 1) touch (2, 0) and (2, 2). Moving x to (4, 0) makes the lower tangent follow the entire bottom edge from (2, 0) to (0, 0).',
    examTips: [
      'Highlight WHY the fine tangent must be adjacent to the coarse tangent: monotonicity of viewing angles along the near and far chains.',
      'Use orientation tests orient(x, a, b) rather than atan2 so the algorithm stays exact and algebraic.',
    ],
  },
  11: {
    problem:
      'Triangulate a straight-line planar subdivision with n vertices in O(n log n) time, retaining every original edge.',
    tldr: 'Build the vertical decomposition in O(n log n), join each trapezoid’s left and right wall generators to carve every face (even with holes) into x-monotone polygons, then triangulate each in linear time.',
    idea: 'Directly triangulating an arbitrary planar subdivision with holes and reflex corners is messy. Vertical walls immediately solve this: inside each trapezoid, the left wall’s generator vertex can safely see the right wall’s generator vertex. Connecting those pairs slices every face into simple x-monotone polygons that a single stack pass triangulates in O(n) time.',
    steps: [
      'Enclose the whole subdivision inside a large bounding triangle (handling the exterior face) and rotate axes slightly if needed so all vertices have distinct x-coordinates.',
      'Run the deterministic plane sweep (Review 13) in O(n log n) time to build the trapezoidal (vertical) decomposition of all subdivision edges and isolated vertices.',
      'For every trapezoid cell inside the frame, connect the original vertex that generated its left wall to the original vertex that generated its right wall (skip duplicates and existing edges), then discard all temporary vertical walls.',
      'Every resulting piece is an x-monotone polygon. Triangulate each piece in linear time using the classic left-to-right stack scan: on a chain switch, connect to all visible opposite-chain stack vertices; on the same chain, pop while the new diagonal stays strictly inside. Copy each face’s original label onto its triangles.',
    ],
    pseudocode: `G ← subdivision edges and bounding frame
T ← verticalDecomposition(G)
for each cell C inside the frame:
  u, v ← original generators of the left and right walls of C
  add uv to G if it is a new diagonal
for each bounded piece F in G:
  triangulateMonotone(F)
  retain the original face label on its triangles`,
    proof: [
      'Added diagonals never cross: every trapezoid is convex and empty of original edges in its interior. The segment joining its left and right wall generators lies completely inside that trapezoid, so diagonals from different trapezoids can only meet at shared endpoints.',
      'Why every resulting face is x-monotone: trace one side of any original edge e from left to right. The diagonals added across the consecutive trapezoids bordering e link vertex-to-vertex in strictly increasing x-order, forming an x-monotone chain. Together with e itself, they enclose an x-monotone polygon—and this works cleanly around holes and disconnected components too!',
      'Linear total size: a planar graph on n vertices has O(n) edges, so there are O(n) trapezoids and O(n) diagonals. Summing the monotone-polygon stack algorithm over all pieces pushes and pops each vertex O(1) times → O(n) total triangulation time.',
    ],
    complexity:
      'Vertical decomposition takes O(n log n) time; extracting diagonals and triangulating all monotone polygons takes O(n) time. Total time is O(n log n) and space is O(n).',
    example:
      'Consider a hexagon with a diamond hole inside it. Vertical walls through the hole’s left and right tips create trapezoids whose diagonals bridge the hole tips to the outer boundary, splitting the holed face into simple x-monotone strips.',
    examTips: [
      'This is the exact preprocessing step needed for Kirkpatrick’s point-location hierarchy (Lecture 8)!',
      'Don’t forget the outer bounding triangle—without it, the unbounded exterior face isn’t closed.',
    ],
  },
  12: {
    problem:
      'On a nonempty array, recursively remove a uniformly chosen entry x and find the maximum of the remainder. Compare x with that maximum. Only if x is strictly larger, compare it again with every remaining entry. Find the expected number of comparisons.',
    tldr: 'At size m, we always pay 1 comparison and pay the extra (m − 1) scan only with probability 1/m (when x is the unique maximum)—so each level costs less than 2 comparisons in expectation!',
    idea: 'Even though the fallback scan looks quadratic in the worst case, it triggers ONLY when our random pick x happens to be the single largest element of the current subarray. The bigger the scan (m − 1), the rarer the event (1/m), and the two factors cancel out to (m − 1)/m < 1!',
    pseudocode: `E₁ = 0
Eₘ = Eₘ₋₁ + 1 + (m − 1)/m      for m ≥ 2 (distinct entries)
Eₙ = Σ_{m=2..n} (2 − 1/m) = 2n − 1 − Hₙ`,
    proof: [
      'Distinct entries: at subproblem size m ≥ 2, we always make 1 comparison between x and x′ = max(A′). Because x is chosen uniformly from m distinct entries, x is the maximum (triggering x > x′ and the extra m − 1 comparisons) with probability exactly 1/m.',
      'By linearity of expectation, the expected work at level m is 1 + (1/m)·(m − 1) = 2 − 1/m. Summing from m = 2 to n gives Eₙ = Σ(2 − 1/m) = 2(n − 1) − (Hₙ − 1) = 2n − 1 − Hₙ, where Hₙ = 1 + 1/2 + ⋯ + 1/n is the n-th harmonic number.',
      'What if the array has ties? When we remove random elements one by one, the remaining m entries form a uniformly random m-subset of the input. The strict test x > x′ can trigger ONLY if this m-subset has a UNIQUE maximum (call that event Uₘ), and even then only with probability 1/m. So the exact expectation is n − 1 + Σ_{m=2..n} ((m − 1)/m)·Pr(Uₘ), which lies between n − 1 (all equal) and 2n − 1 − Hₙ (all distinct).',
    ],
    complexity:
      'Every input performs between n − 1 and 2n − 1 − Hₙ expected comparisons—so Θ(n) expected comparisons for ALL inputs (never Θ(n²)).',
    example:
      'For 2 distinct entries [5, 9]: picking 5 (prob 1/2) does 1 comparison (5 ≤ 9); picking 9 (prob 1/2) does 1 + 1 = 2 comparisons. Expected total = 3/2 = 2(2) − 1 − (1 + 1/2).',
    examTips: [
      'This is the cleanest warm-up for backwards analysis: probability 1/m × cost (m − 1) = O(1) expected work per step.',
      'Double-check the off-by-one in the harmonic sum: Σ_{m=2}^n (1/m) = Hₙ − 1 (not Hₙ), which is why 2(n − 1) − (Hₙ − 1) simplifies to 2n − 1 − Hₙ!',
    ],
  },
  13: {
    problem:
      'Construct the trapezoidal map of n non-crossing line segments in deterministic O(n log n) time.',
    tldr: 'Sweep left to right keeping active non-crossing segments sorted by height in a BST; at each endpoint, predecessor and successor queries immediately give the exact upper and lower wall blockers.',
    idea: 'Because the segments never cross, their vertical order along the sweep line NEVER changes between endpoints! That means a simple balanced BST ordered by height at the current x tells us the first segment strictly above and strictly below any endpoint in O(log n) time.',
    steps: [
      'Enclose all segments in a bounding box and sort all endpoint events into columns by increasing x. Keep a balanced BST of active nonvertical segments ordered by their y-value at the current sweep x.',
      'At column x: first delete every nonvertical segment ending at x from the BST.',
      'Sort all distinct vertices in this column by y. For each vertex v, look up the nearest active segment strictly above v and strictly below v in the BST (or the box top/bottom if none). Also check the adjacent column vertices immediately above/below v; the nearer blocker stops each vertical wall (skipping directions already covered by a vertical input segment).',
      'Record each wall hit as a split point on the segment it hits. After handling all queries in the column, insert all nonvertical segments starting at x in their order just to the right of x. Finally, sort split points along each edge and link edges/walls into faces.',
    ],
    pseudocode: `status ← empty height-ordered BST
for each endpoint column x, from left to right:
  remove nonvertical segments ending at x
  sort distinct vertices of column x by y
  for each vertex v in column x:
    find nearest blockers above & below v (from status BST & column neighbors)
    emit upward and downward vertical walls (skip if covered by vertical edge)
    record wall hits on the blocking edges
  insert nonvertical segments starting at x (ordered at x + ε)
split edges at recorded hits and link into trapezoidal map`,
    proof: [
      'Why BST order stays valid: two active segments can only swap vertical order by crossing, which is forbidden here. Therefore comparing two segments at the current sweep x defines a consistent total order between events.',
      'Why blockers are exact: any obstruction directly above or below v must either cross column x (so it is in the status BST) or share column x (so it is checked via sorted column neighbors). Deleting ending segments before querying and inserting starting segments after querying prevents a segment from blocking its own endpoint.',
      'Linear map size: each of the ≤ 2n endpoints shoots at most 2 vertical rays, creating O(n) walls and O(n) split vertices, hence O(n) trapezoids by Euler’s formula.',
    ],
    complexity:
      'Sorting endpoint columns and split hits takes O(n log n). Each segment is inserted once and deleted once, and each endpoint does O(1) BST lookups of O(log n). Total time is deterministic O(n log n) with O(n) space.',
    example:
      'If vertex v = (2, 1) has an active segment crossing x = 2 at y = 4, and another endpoint sits at (2, 3), checking column neighbors catches (2, 3) first so the upward wall stops at y = 3 instead of y = 4.',
    examTips: [
      'State the exact order at an x-coordinate: (1) delete ending segments → (2) query blockers & draw walls → (3) insert starting segments.',
      'Mention why this deterministic sweep achieves O(n log n) directly, whereas Lecture 6’s randomized incremental algorithm builds the search DAG alongside the map in expected O(n log n).',
    ],
  },
  14: {
    problem:
      'Extend the trapezoidal map to crossing segments by drawing vertical extensions at every intersection. Prove that randomized incremental insertion constructs it in expected O(n log n + k) time for k intersections.',
    tldr: 'Insert segments in random order: locating each left endpoint via the history DAG costs O(log n) expected time, and charging long boundary scans to "wall-end records" bounds all walks and repairs by O(n + k) expected time.',
    idea: 'Every crossing acts just like a new endpoint shooting walls up and down. The sneaky difficulty in the proof is that ONE trapezoid’s top or bottom edge can be split into many tiny edges by walls arriving from outside! To pay for scanning all those edges, we count each such wall-end incidence as its own O(1)-defined record and apply backwards analysis.',
    steps: [
      'Assume general position (distinct event x-coordinates, proper crossings, no triple crossings or overlaps) inside a bounding box. Shuffle the n segments uniformly at random.',
      'To insert the next segment s: use the history DAG to locate the trapezoid containing left(s).',
      'Walk along s through the map: scan each visited cell’s boundary edges to find where s exits, and hop via twin half-edges into the next cell. Crossing an existing segment discovers an intersection!',
      'Split traversed cells along s, shoot vertical walls from s’s endpoints and new crossings, trim old walls cut by s, merge obsolete split cells, and link each retired trapezoid in the history DAG to the O(1) new trapezoids covering it.',
    ],
    pseudocode: `T ← bounding box; H ← its history leaf
for s in a uniform random permutation:
  C ← descend H to the cell containing left(s)
  trace s through T by boundary scans and twin links
  split affected cells at s, its endpoints and its crossings
  trim and merge obsolete walls; link retired cells to successors`,
    proof: [
      'Part 1 — Starting searches cost O(n log n): fix a future endpoint q and the unordered set of the first j inserted segments. The trapezoid containing q is defined by O(1) segments: top, bottom, and the ≤ 2 generators of each side wall (even if a wall came from a crossing!). Undoing a uniformly random last segment changes q’s cell with probability O(1/j). Summing O(1/j) over j = 1…n gives O(log n) expected search time per endpoint.',
      'Part 2 — Counting boundary-scan records: a cell can have many half-edges along its top/bottom because walls from neighboring cells terminate there. Define one record for each cell AND one record for each wall-end touching a cell. Every record is still defined by O(1) segments (the cell’s generators + the wall’s generators), and cutting a cell retires its records in O(1) work per record.',
      'Part 3 — Backwards analysis of O(n + k) repairs: after r random insertions, let K_r be the number of crossings present. A crossing appears iff BOTH its segments are among the first r, so E[K_r] = k · r(r−1)/(n(n−1)). Since every endpoint or crossing starts ≤ 2 walls, the size-r map has O(1 + r + K_r) total records.',
      'Conditioned on the unordered first r segments, any present record was born at step r only if the last segment was one of its O(1) generators—probability O(1/r). Summing expected births over r = 1…n gives Σ O((1 + r + E[K_r])/r) = O(n) + O(k/n²)·Σ(r−1) = O(n + k). Every record retired during walks/repairs had to be born first, so total update work is expected O(n + k)!',
    ],
    complexity:
      'Expected O(n log n) for the n left-endpoint DAG lookups + expected O(n + k) for all walks, boundary scans, and structural updates = expected O(n log n + k) time and O(n + k) final map size.',
    references: [
      {
        label:
          'ETH Zürich, Computational Geometry, §§9.3–9.6 · half-edge scans and trapezoids with tails',
        url: 'https://ti.inf.ethz.ch/ew/lehre/CG13/lecture/cg-2012.pdf#page=98',
      },
      {
        label: 'Clarkson and Shor, Theorem 4.2 · expected construction bound',
        url: 'https://kenclarkson.org/rs2m/p.pdf#page=18',
      },
    ],
    examTips: [
      'Remember why E[K_r] = k · r(r−1)/(n(n−1)) works so cleanly: dividing by r leaves (r−1)/(n(n−1)), whose sum over r = 1…n is exactly 1/2!',
      'Don’t skip the wall-end records explanation—without it, walking around a trapezoid with many top/bottom sub-edges wouldn’t be accounted for.',
    ],
  },
  15: {
    problem:
      'Bound the number of cells, edges and vertices of the Voronoi diagram of n planar point sites.',
    tldr: 'Connect all unbounded rays to one dummy vertex v∞ at infinity; Euler’s formula (v + 1) − e + n = 2 plus degree ≥ 3 (2e ≥ 3(v + 1)) immediately gives v ≤ 2n − 5 and e ≤ 3n − 6.',
    idea: 'A planar Voronoi diagram has unbounded edges sticking out to infinity, so Euler’s formula doesn’t apply directly until you close it on a sphere by tying all rays together at one point v∞. Once closed, every vertex has degree at least 3, and two lines of algebra bound everything linearly!',
    proof: [
      'Assume n ≥ 3 noncollinear sites. Add a single vertex v∞ at infinity and attach every unbounded Voronoi ray to it. This creates a connected planar graph with F = n faces (one convex cell per site), V = v + 1 vertices (v finite vertices plus v∞), and E = e edges.',
      'Step 1 (Euler’s formula): (v + 1) − e + n = 2, which rearranges to e = v + n − 1.',
      'Step 2 (Degree bound): every finite Voronoi vertex is equidistant from ≥ 3 sites, so its degree is ≥ 3. Because the sites are not collinear, the convex hull has ≥ 3 edges, producing ≥ 3 unbounded rays—so deg(v∞) ≥ 3 too! Summing degrees gives 2e = Σ deg(u) ≥ 3(v + 1).',
      'Step 3 (Substitute): plugging e = v + n − 1 into 2e ≥ 3(v + 1) gives 2v + 2n − 2 ≥ 3v + 3 ⇒ v ≤ 2n − 5, and hence e = v + n − 1 ≤ 3n − 6. (Edge case: n collinear sites yield n cells, n − 1 parallel bisector lines, and 0 finite vertices.)',
    ],
    complexity:
      'At most n cells, 2n − 5 finite vertices, and 3n − 6 edges → Θ(n) total complexity (linear lower bound comes immediately from the n cells).',
    example:
      'For n = 3 noncollinear sites: v ≤ 2(3) − 5 = 1 finite vertex (the circumcenter), e ≤ 3(3) − 6 = 3 unbounded rays, and 3 cells—both bounds are tight!',
    examTips: [
      'Remember to state the collinear edge case (n − 1 parallel lines, v = 0) before applying deg(v∞) ≥ 3.',
      'Bonus exact formula in general position with h hull vertices: 2e = 3v + h ⇒ v = 2n − 2 − h and e = 3n − 3 − h.',
    ],
  },
  16: {
    problem:
      'Two triangles pqr and pqs share a strictly Delaunay-illegal diagonal pq. Prove that immediately after replacing it by rs, the new diagonal is locally legal.',
    tldr: 'In convex quad prqs, pq is illegal iff ∠r + ∠s > 180°. Since all four angles sum to 360°, the other pair immediately satisfies ∠p + ∠q < 180°, so rs is legal!',
    idea: 'Forget messy circle equations—use the inscribed-angle characterization of Delaunay legality! A diagonal is strictly illegal iff the two angles opposite it add up to more than 180°. Flipping simply swaps which pair of opposite angles you test.',
    proof: [
      'Order the convex quadrilateral’s vertices cyclically as p, r, q, s, so pq is the old diagonal and rs is the new diagonal.',
      'Because pq is strictly illegal, s lies strictly inside the circumcircle of △pqr. By the inscribed-angle theorem, this happens if and only if the two angles facing pq satisfy ∠prq + ∠psq > 180°.',
      'The four interior angles of any quadrilateral sum to exactly 360°. Subtracting gives the opposite-angle sum for the new diagonal rs: ∠rps + ∠rqs = 360° − (∠prq + ∠psq) < 180°.',
      'Therefore q lies strictly outside the circumcircle of △prs, meaning rs is locally Delaunay-legal and cannot be flipped back immediately. (If all 4 points are cocircular, both sums equal 180° and neither flip strictly improves legality.)',
    ],
    example:
      'Take p=(0,0), r=(2,0), q=(2,2), s=(0,1). Circle(p,r,q) has center (1,1) and r² = 2; s is at d² = 1 < 2 (inside → flip pq to rs). After flipping, circle(p,r,s) has center (1, 1/2) and r² = 5/4; q is at d² = 13/4 > 5/4 (outside → rs is legal!).',
    examTips: [
      'The opposite-angle sum proof takes 3 lines and is far cleaner and less error-prone on an exam than expanding a 4×4 incircle determinant!',
      'Note the distinction: rs is still geometrically flippable (the quad stays convex), just NOT Delaunay-illegal.',
    ],
  },
  17: {
    problem:
      'Prove that a Delaunay triangulation maximizes the smallest triangle angle among all triangulations of the same planar point set.',
    tldr: 'Start from ANY triangulation and flip illegal edges until Delaunay: each strict flip replaces the 6 quad angles with 6 strictly larger angles (via inscribed angles), so the global min angle never drops.',
    idea: 'Every triangulation can be transformed into a Delaunay triangulation by a finite sequence of strict illegal-edge flips (proved via paraboloid lifting). If we show a single strict flip NEVER decreases the smallest angle of the two affected triangles, then the final Delaunay triangulation must have a minimum angle at least as large as whatever triangulation we started with!',
    proof: [
      'Step 1 — Compare the 6 new angles against the old minimum m: let convex quad ABCD have illegal diagonal AC, flipped to BD. Because D lies strictly inside circle(ABC) on the same side of chord AB as C, the inscribed-angle theorem says chord AB looks larger from closer inside the circle: ∠ADB > ∠ACB.',
      'Repeating this exact same chord argument on all four boundary sides (using that B is also strictly inside circle(ACD)) gives four strict inequalities: ∠ADB > ∠ACB (chord AB), ∠BDC > ∠BAC (chord BC), ∠CBD > ∠CAD (chord CD), and ∠ABD > ∠ACD (chord DA).',
      'What about the remaining two new angles, ∠DAB and ∠BCD? Each is the SUM of two positive old angles (e.g., ∠DAB = ∠DAC + ∠CAB), so both are strictly larger than m too! Thus ALL SIX new angles strictly exceed the old local minimum m, while all triangles outside ABCD keep their angles unchanged.',
      'Step 2 — Termination & cocircular ties: lifting (x, y) to (x, y, x² + y²) shows every strict flip strictly lowers the lifted terrain over ABCD, so flips cannot cycle and must terminate at a locally legal (hence Delaunay) triangulation. If 4+ sites are cocircular, flips inside a cocircular face preserve the min angle by the exact same argument with weak inequalities (≥) in both directions—so ALL Delaunay triangulations achieve the maximum possible smallest angle.',
    ],
    example:
      'If the two triangles in ABCD have smallest angle 20° while a distant triangle elsewhere has angle 12°, flipping AC strictly improves ABCD’s minimum above 20° while leaving 12° untouched. That’s why we say the global minimum never decreases (it improves lexicographically on the sorted angle vector).',
    examTips: [
      'Don’t fall into the trap of claiming every flip strictly increases the GLOBAL minimum—the global minimum might sit outside the flipped quad! Say "never decreases" (or "strictly improves the sorted angle vector").',
      'Always include both halves: (1) local 6-angle comparison via inscribed angles AND (2) why flips terminate at a Delaunay triangulation (lifting argument + cocircular tie remark).',
    ],
  },
  18: {
    problem:
      'Modify the planar recursive minimum-enclosing-ball algorithm so that an optimal disk defined by just two input sites is returned correctly.',
    tldr: 'Track the forced boundary set R (size 0, 1, 2, or 3): when P is empty and |R| = 2, return the diameter disk of those 2 points; ONLY return early before P is empty when |R| = 3.',
    idea: 'In 2D, the smallest enclosing disk is uniquely determined by either 2 points (forming a diameter) OR 3 points (forming a circumcircle). The key subtlety: when |R| = 2 and unprocessed points still remain in P, you CANNOT stop early—a remaining point might lie outside the diameter disk and force a 3-point circle!',
    steps: [
      'Shuffle P uniformly at random and call solve(P, ∅), where solve(P, R) returns the smallest disk enclosing P that puts every point of R on its boundary.',
      'Base cases: if |R| = 3, return circumdisk(R) immediately (3 boundary points uniquely lock the circle). Otherwise, if P is empty, return: empty disk for |R| = 0; radius-0 disk at a for R = {a}; and the DIAMETER disk (center (a + b)/2, radius ‖a − b‖/2) for R = {a, b}.',
      'Recursive step: pop the last point p from P and recursively compute D = solve(P \\ {p}, R).',
      'If p ∈ D, return D directly. If p ∉ D, the boundary lemma guarantees p MUST lie on the boundary of the optimal disk for P with R, so return solve(P \\ {p}, R ∪ {p}).',
    ],
    pseudocode: `solve(P, R):
  if |R| = 3: return circumdisk(R)
  if P is empty:
    if |R| = 0: return empty disk
    if R = {a}: return (center a, radius 0)
    let R = {a, b}; return (center (a+b)/2, radius ‖a−b‖/2)
  p ← last site of P; Q ← prefix of P before p
  D ← solve(Q, R)
  if p lies in D: return D
  return solve(Q, R ∪ {p})`,
    proof: [
      'Why the diameter disk is optimal for |R| = 2: any disk containing both a and b must have diameter at least ‖a − b‖, hence radius ≥ ‖a − b‖/2. The disk centered at (a + b)/2 achieves this exact lower bound.',
      'Why we cannot stop when |R| = 2 and P ≠ ∅: the diameter disk of {a, b} covers a and b, but may miss another point c ∈ P. Continuing the recursion tests every remaining point; if all lie inside, the diameter disk survives to the base case P = ∅; if some c lies outside, c enters R and triggers the |R| = 3 circumdisk.',
      'Why the boundary lemma still holds: if p lies outside the optimum for (Q, R), then p cannot be strictly inside the optimum for (Q ∪ {p}, R)—otherwise nudging the center slightly toward the smaller (Q, R) optimum would shrink the radius while keeping Q, R, and p valid.',
    ],
    complexity:
      'Backwards analysis is unchanged: with j = 3 − |R| free boundary slots, the random last point triggers the second recursive call with probability ≤ j / |P|, giving O(n) expected time and O(n) stack space.',
    example:
      'For a=(−2,0), b=(2,0), c=(0,1): the diameter disk of a, b has center (0,0) and radius 2, which already contains c → returns the 2-point disk. Move c to (0,3): c lies outside, so c joins R and the algorithm returns the 3-point circumdisk with center (0, 5/6) and radius 13/6.',
    examTips: [
      'Common exam mistake: stopping immediately when |R| = 2! Always check P = ∅ for |R| = 2, and only short-circuit early when |R| = 3.',
      'Mention the base-case table explicitly: |R| = 0 (empty), |R| = 1 (radius 0), |R| = 2 (diameter disk), |R| = 3 (circumdisk).',
    ],
  },
}
