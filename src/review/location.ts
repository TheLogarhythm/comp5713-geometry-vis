import type { WorkedSolution } from './types'

export const location: Record<number, WorkedSolution> = {
  10: {
    problem:
      'Store a convex n-vertex polygon so that both tangents from an exterior query point x can be found in O(log n) time using a hierarchy.',
    idea: 'A tangent is an extreme viewing direction from x. Halve the polygon repeatedly, then refine its two angular extremes using only their immediate neighbors.',
    steps: [
      'Remove redundant vertices inside straight boundary edges. Number the cyclic list v₀,…,vₘ₋₁ from a chosen start and retain all even-indexed vertices, beginning with v₀. This keeps ⌈m/2⌉ vertices and skips at most one vertex across the wrap. Stop with three or four vertices. Link each coarse edge to the zero or one omitted vertex on its finer boundary arc.',
      'For a query x, find the clockwise and counterclockwise extreme rays through the coarsest vertices. Since x lies outside P, strict separation places every ray to P within an open half-plane. Thus orient(x,a,b)>0 means the ray to b is counterclockwise from the ray to a in that interval.',
      'Refine one level at a time. For each extreme, compare its current contact(s) with the omitted vertices on the two incident coarse edges. Retain the finest extreme direction and all contacts tied on that ray. At most two contacts are possible after straight edges have been simplified. Return the two supporting lines through x.',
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
      'Between the two tangent rays, a ray from x intersects a convex polygon in one interval. Its near and far endpoints traverse the two boundary chains monotonically in angle. The angular sequence around the boundary therefore has a single maximum region and a single minimum region.',
      'The finer maximum lies between two consecutive coarse vertices, unless it already survives. Along the two monotone chains, the first surviving vertices on either side of the finer maximum bracket it. One of those vertices attains the coarse maximum. Its incident edges therefore expose the finer contact. The same argument applies to the minimum. A tie along a supporting edge gives one tangent line through both endpoints.',
    ],
    complexity:
      'The level sizes form a geometric series, giving O(n) construction time and space for vertices supplied in boundary order. At most a constant number of orientations are tested in each of O(log n) levels, giving worst-case O(log n) query time.',
    example:
      'For the square with corners (0,0), (2,0), (2,2), (0,2), the rays from (4,1) touch (2,0) and (2,2). Moving x to (4,0) makes the bottom tangent coincide with a polygon edge.',
  },
  11: {
    problem:
      'Triangulate a straight-line planar subdivision with n vertices in O(n log n) time, retaining every original edge.',
    idea: 'Build one vertical decomposition of the entire embedded graph. A diagonal across each trapezoid partitions every face into monotone pieces, even when a face has holes or several boundary components.',
    steps: [
      'Enclose the subdivision in a triangle, as in Kirkpatrick’s construction. If the output is required only within the input convex hull, add its boundary edges instead. Choose a sweep direction giving distinct vertex projections. Use the subdivision’s elementary edges between successive vertices, and include isolated vertices as sweep events.',
      'Use the deterministic sweep in Review 13 to build the vertical decomposition. Record the original vertex that generates each left or right wall, including a vertex where a wall has zero length. Each cell belongs to a single original face.',
      'In each positive-area trapezoid, join the generating vertices of its left and right walls. Keep this segment when it is a new diagonal, and suppress duplicate edges. Drop the temporary vertical walls and their hit points. Walk the remaining faces by their half-edges.',
      'Triangulate each x-monotone piece by the linear two-chain stack algorithm. Process vertices from left to right. At a chain switch connect to the visible stack vertices and reset the stack. On the same chain pop while the diagonal stays inside. Close the fan at the rightmost vertex. For a straight boundary run, triangulate with its extreme vertices and restore one omitted boundary run at a time, joining its vertices to the opposite corner of the triangle currently incident to that side. Assign the resulting triangles the original face label.',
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
      'Each inserted chord lies in the closure of its trapezoid, so its interior crosses no original edge or chord of another cell. It joins original vertices. The ray-hit points on original edges are temporary.',
      'To see why the pieces are monotone, fix one side of an original edge e and scan along e. The portions between e and the chords of its incident trapezoids fit together at consecutive wall generators. They form the region bounded by e and an x-monotone chain from one end of e to the other. Empty portions add no face. These regions tile the frame. The argument treats each side of every edge separately and applies to holes, disconnected components and bridges.',
      'The sweep produces O(n) cells because each vertex starts at most two walls and a planar straight-line graph has O(n) edges. The resulting monotone pieces have O(n) total boundary occurrences. Each stack vertex is pushed and popped O(1) times.',
    ],
    complexity:
      'The decomposition takes deterministic O(n log n) time. The remaining work and total space are O(n) with half-edge links. No new interior vertex remains. The three frame vertices bound the finite portion of the unbounded face.',
  },
  12: {
    problem:
      'On a nonempty array, recursively remove a uniformly chosen entry x and find the maximum of the remainder. Compare x with that maximum. Only if x is strictly larger, compare it again with every remaining entry. Find the expected number of comparisons.',
    idea: 'A call of size m always spends one comparison after its recursive call. The m−1 extra comparisons occur only when x is the unique maximum.',
    pseudocode: `T(1) = 0
T(m) = T(m−1) + 1 + (m−1)/m        // distinct keys
T(n) = Σ from m=2 to n of (2−1/m)`,
    proof: [
      'For distinct keys, every m-element subproblem has one maximum. Choosing it has probability 1/m, so the expected extra work at that size is (m−1)/m. Summing gives T(n)=2n−1−Hₙ, where Hₙ=1+1/2+⋯+1/n.',
      'With repeated keys, the remaining m entries form a uniformly random m-subset of the labeled entries. Conditional on that subset, the costly branch has probability 1/m if its maximum is unique, and zero otherwise. For any multiset the exact expectation is n−1 + Σₘ ((m−1)/m) Pr[the m-subset has a unique maximum], summed from m=2 to n. The distinct-key value is an upper bound. An all-equal array uses exactly n−1 comparisons.',
    ],
    complexity:
      'For every input the expectation is Θ(n). The exact distinct-key result counts the separate x ≤ x′ test as well as all m−1 comparisons prescribed in the expensive branch.',
    example:
      'With two distinct entries, removing the smaller takes one comparison and removing the larger takes two. Their mean is 3/2.',
  },
  13: {
    problem:
      'Construct the trapezoidal map of n non-crossing line segments in deterministic O(n log n) time.',
    idea: 'Sweep through the endpoint columns. The active segments immediately above and below a vertex are the blockers for its two vertical extensions.',
    steps: [
      'Clip the map to a bounding rectangle. Sort endpoint events by x. Keep the segments that span the current column in a balanced tree ordered by height. Straight segments with disjoint interiors keep their relative order between endpoint events.',
      'At a vertex, remove segments ending there, then find the first strict predecessor and successor of the vertex height among the spanning segments. Draw its two walls to these blockers or the box. Insert the segments beginning there in their order immediately to the right.',
      'To preserve literal vertical walls with tied x values, process the entire column together. Remove its ending segments before querying any vertex. Also compare the nearest vertex above and below in that column with the tree hits. Scan the vertical input intervals together with the ordered column vertices. Split a vertical segment at every vertex lying on it and suppress any ray direction already covered by that segment. Merge coincident wall pieces, then insert all starting nonvertical segments.',
      'For a full subdivision, record each wall hit on its supporting segment. At a T-junction also record the wall origin v as a split point on the spanning segment at y(v), even though the ray searches look strictly above and below v. Sort the split points along each original segment, split its half-edges there, and link the walls and edge fragments around their endpoints.',
    ],
    pseudocode: `status ← empty height-ordered tree
for each endpoint column x, from left to right:
  remove nonvertical segments ending at x
  order the distinct vertices of this column by height
  split vertical input intervals at vertices on them and mark the covered directions
  for each vertex v in the column:
    register v on any spanning segment at exactly its height
    find nearest blockers above and below v from status and column neighbors
    emit each nonzero vertical extension once
  insert nonvertical segments starting at x in right-hand order
split and link the resulting edges`,
    proof: [
      'Every nonvertical segment meeting the open vertical ray either spans the column or has an endpoint in it. Column vertices also account for the first encounter with a vertical segment. Taking the nearest eligible hit therefore gives exactly the defining wall. Non-crossing segments need no order-swap events.',
      'There are at most two walls per distinct endpoint. Their endpoints and the original graph consequently have linear total size. Sorting all endpoint columns and all split-point lists costs O(n log n) altogether.',
    ],
    complexity:
      'O(n log n) worst-case time and O(n) space. The tree performs O(n) logarithmic updates and queries.',
  },
  14: {
    problem:
      'Extend the trapezoidal map to crossing segments by drawing vertical extensions at every intersection. Prove that randomized incremental insertion constructs it in expected O(n log n+k) time for k intersections.',
    idea: 'Use a history DAG to find the start of each segment and a half-edge structure to follow it. Charge every boundary scan to a feature destroyed by the insertion.',
    steps: [
      'Assume proper crossings, no three segments through one point, distinct event x-coordinates, no overlaps and a bounding box. Then k counts both crossing pairs and distinct crossings. Shuffle the n original segments uniformly. Maintain the trapezoids and their full boundary half-edges, including vertices where walls on the opposite side of a segment end.',
      'Locate the new segment’s left endpoint in the history DAG. Trace to the right. For each intersected trapezoid, scan its half-edge boundary to find the exit and cross the twin into the next face. Crossing an old segment this way discovers an intersection in order along the new segment.',
      'Split the visited cells along the segment. Extend walls from its endpoints and the new crossings to their first blockers inside the affected cells. Shorten old walls cut by the segment and merge pieces across obsolete extensions. Link each retired cell to the merged successors covering it. A segment cuts a convex old cell in one interval, giving at most four local pieces before merging.',
    ],
    pseudocode: `T ← bounding box; H ← its history leaf
for s in a uniform random permutation:
  C ← descend H to the cell containing left(s)
  trace s through T by boundary scans and twin links
  split affected cells at s, its endpoints and its crossings
  trim and merge obsolete walls; link retired cells to successors`,
    proof: [
      'Endpoint location. Condition on the identity of the next segment and the set inserted so far. Their earlier order is still uniform. For its fixed left endpoint, the DAG path changes only when its containing cell changes. The top, bottom and at most one additional generator per vertical side define a cell, using at most four segments. At a crossing-generated wall one crossing segment already bounds the cell. In a random j-segment prefix, backwards deletion changes this cell with probability at most 4/j. Constant fan-out makes the expected search cost O(1+Σⱼ 4/j)=O(log n) per insertion.',
      'Boundary scans. A trapezoid’s geometrically straight top or bottom can consist of many half-edges. Count one configuration for each cell and one for each cell paired with an incident vertical extension ending on its top or bottom. The latter adds at most two generators, giving at most six in total. The number of such records for a cell pays for scanning its boundary. All those old records disappear when the new segment cuts that cell. Splitting and merging need only a constant number of passes over these same boundaries.',
      'Random-sample charge. Let Kᵣ be the number of crossings among r sampled segments. Each crossing requires both of its segments, so E[Kᵣ]=k r(r−1)/(n(n−1)). Each endpoint or crossing starts at most two extensions. The DCEL and the cell-extension records together have O(1+r+Kᵣ) size. Condition on the r-element set. A record could be newly present only if the last segment is one of its at most six generators. Consequently the expected number born at step r is O((1+r+E[Kᵣ])/r). Every retired record was born once. Summing over r bounds all boundary scans and updates by O(n+k).',
    ],
    complexity:
      'The n endpoint searches cost expected O(n log n). The scans, splits and merges add expected O(n+k), for expected O(n log n+k) total time. The final map has O(n+k) size.',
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
  },
  15: {
    problem:
      'Bound the number of cells, edges and vertices of the Voronoi diagram of n planar point sites.',
    idea: 'There is one convex cell per distinct site. Count the edges and vertices by adding one vertex at infinity and applying Euler’s formula.',
    proof: [
      'Suppose n≥3 and the sites are noncollinear. Identify all unbounded ends of Voronoi edges with a single point at infinity. The resulting connected graph is embedded on the sphere, with n faces. Let v denote its finite Voronoi vertices and e its edges. Euler gives (v+1)−e+n=2, hence e=v+n−1.',
      'Each finite vertex has degree at least three because its centered empty circle meets at least three nearest sites. The vertex at infinity has degree at least three, one incident end for each outer hull direction. Thus 2e≥3(v+1), giving v≤2n−5 and e≤3n−6.',
      'If no four sites are cocircular and no three are collinear, finite vertices have degree three and infinity has degree h, the number of hull vertices. Solving 2e=3v+h gives v=2n−2−h and e=3n−3−h. Cocircularities can merge vertices. For n collinear distinct sites there are n−1 parallel bisectors, no finite vertices, and n cells. Coincident sites can share a cell after deduplication.',
    ],
    complexity:
      'The total diagram size is Θ(n) for n distinct sites, since the n cells already supply a linear lower bound.',
    example:
      'Three noncollinear sites have one finite vertex and three unbounded edges. Four corners of a square also have one finite vertex, now incident to four rays.',
  },
  16: {
    problem:
      'Two triangles pqr and pqs share a strictly Delaunay-illegal diagonal pq. Prove that immediately after replacing it by rs, the new diagonal is locally legal.',
    idea: 'Compare the two sums of opposite angles in the convex quadrilateral p,r,q,s. They add to 2π.',
    proof: [
      'The inscribed-angle test for pq says that s lies strictly inside the circumcircle of pqr exactly when ∠prq + ∠psq > π. This is the condition for a strict Delaunay-improving flip.',
      'After the flip, the opposite angles for rs are ∠rps and ∠rqs. Their sum is 2π − (∠prq + ∠psq) < π. Thus q lies outside the circumcircle of prs and the reverse flip fails the strict test. For a cocircular quadrilateral both sums equal π, so neither direction gives a strict improvement.',
    ],
    example:
      'Take p=(0,0), r=(2,0), q=(2,2), s=(0,1). The circle of p,r,q has center (1,1) and squared radius 2. The squared distance to s is 1, so pq flips. The circle of p,r,s has center (1,1/2) and squared radius 5/4. Its squared distance to q is 13/4, so rs stays.',
  },
  17: {
    problem:
      'Prove that a Delaunay triangulation maximizes the smallest triangle angle among all triangulations of the same planar point set.',
    idea: 'Start from any triangulation and remove its illegal edges. Each strict flip increases the minimum among the six local angles, so the smallest angle anywhere can never decrease.',
    proof: [
      'Write A,B,C,D in convex cyclic order and suppose AC is illegal. D lies inside the circle ABC and B inside the circle ACD. For points on the same side of a fixed chord, moving from its circle arc into the disk increases the angle subtended by that chord. This follows from the inscribed-angle theorem and the external-angle theorem.',
      'Compare the new angles to old angles that subtend the same boundary chord. For chord AB, ∠ADB>∠ACB. For BC, ∠BDC>∠BAC. For CD, ∠CBD>∠CAD. For DA, ∠ABD>∠ACD. The two other new angles, ∠DAB and ∠BCD, each combine two old positive angles at the same vertex. Thus every new angle exceeds the smaller of the two old triangles’ minimum angles.',
      'Other triangles keep their angles. By the lifting argument, a strict flip lowers the lifted triangulated surface, so a removed edge cannot return. Once the flips stop, every interior edge is locally legal, and the projected lower hull is Delaunay. Its minimum angle is at least that of the arbitrary starting triangulation.',
      'When several sites lie on one empty circle, the Delaunay subdivision has a convex polygonal face. Its triangulations are connected by flips within that polygon, for example by turning each into a fan from one fixed vertex. A cocircular flip satisfies the weak angle inequalities in both directions, preserving the local minimum. All Delaunay refinements therefore attain the same optimum.',
    ],
    example:
      'A flip may improve all locally limiting angles while the smallest angle elsewhere stays fixed. The global minimum is guaranteed to be nondecreasing at each step.',
  },
  18: {
    problem:
      'Modify the planar recursive minimum-enclosing-ball algorithm so that an optimal disk defined by just two input sites is returned correctly.',
    idea: 'Carry a set R of forced boundary sites. When only two constraints remain and there are no unprocessed sites, their diameter disk is the minimum feasible base case.',
    steps: [
      'Shuffle the sites once. In solve(P,R), contain P∪R while requiring every point in R to be on the boundary. Initially R is empty.',
      'If |R|=3, return its circumdisk. If P is empty, return the empty disk for |R|=0, a zero-radius disk for |R|=1, or the diameter disk for |R|=2. For a nonempty remainder and two constraints, continue checking the remaining sites.',
      'Remove p, solve without it, and test containment in the closed disk. When p is outside, repeat that subproblem with p forced onto the boundary. Return the final disk and its defining sites.',
    ],
    pseudocode: `solve(P, R):
  if |R| = 3: return circumdisk(R)
  if P is empty:
    if R is empty: return empty disk
    if R = {a}: return (center a, radius 0)
    let R = {a,b}; return (center (a+b)/2, radius |a−b|/2)
  p ← last site of P; Q ← prefix of P before p
  D ← solve(Q, R)
  if p lies in D: return D
  return solve(Q, R ∪ {p})`,
    proof: [
      'Any disk through a and b has radius at least |a−b|/2. Equality holds precisely at their midpoint, so the two-site base disk is optimal. Three noncollinear forced boundary points fix a unique circle. An unconstrained obtuse triangle has a two-site optimum on its longest side.',
      'If the reduced optimum already contains p, it is feasible and optimal for the full subproblem. If p violates it, the full optimum must put p on its boundary. Otherwise move the full center slightly toward the smaller reduced optimum. With a fixed anchor a in R, other forced sites impose bisector equalities and containment of q gives the affine inequality ‖c−q‖²≤‖c−a‖². The move preserves feasibility and p’s slack while reducing squared radius. For empty R use convexity of the maximum squared distance to the remaining sites. The contradiction justifies the second call and guarantees a feasible forced set. In particular, the recursion never forces three distinct collinear sites onto one circle.',
    ],
    complexity:
      'For a uniform permutation in general position, a random last site is forced with probability at most (3−|R|)/|P|. The usual fixed-dimensional recurrence yields expected O(n) time. Base disks and containment tests take O(1) time.',
    example:
      'For a=(−2,0), b=(2,0), c=(0,1), the diameter disk of a,b has center (0,0) and radius 2, and contains c. Replacing c by (0,3) makes that disk infeasible. The three-site optimum has center (0,5/6) and radius 13/6.',
  },
}
