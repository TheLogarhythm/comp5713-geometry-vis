import type { WorkedSolution } from './types'

export const location: Record<number, WorkedSolution> = {
  10: {
    problem:
      'Store a convex n-vertex polygon so that both tangents from an exterior query point x can be found in O(log n) time using a hierarchy.',
    idea: 'Look from the query point x toward the polygon. The first and last rays that hit it are the two tangents. Find these rays on a small polygon, then restore the omitted vertices a level at a time.',
    steps: [
      'Remove intermediate vertices on straight sides. Number the remaining vertices in cyclic order and keep vertices 0,2,4,…, including the last one if its index is even. Link every edge of the smaller polygon to the vertex skipped along that side, if there is one. Repeat until at most four vertices remain.',
      'Find the two extreme ray directions from x on the smallest polygon by direct comparison. Because x is exterior, a line strictly separates x from the polygon. All rays to its vertices therefore lie in one open half-plane, where the sign of orient(x,a,b) tells which of two rays is farther counterclockwise.',
      'To refine one tangent, compare its contact with the skipped vertices on the two adjoining coarse edges. If the tangent follows a whole coarse edge, keep both contact vertices and inspect all their adjoining edges. Repeat for the other tangent and continue until the original vertices have been restored.',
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
      'Between the extreme rays, every ray from x cuts the polygon in one interval. As the ray turns, its near and far endpoints run along two boundary chains. Along each chain the vertices occur in viewing-angle order.',
      'Suppose a finer extreme vertex was skipped. The first retained vertices on either side of it are its neighbors. Every retained vertex farther down either chain has a viewing angle no more extreme than the neighbor on that chain. Thus at least one neighbor is a coarse contact, and inspecting its adjoining edges reaches the skipped vertex. A tie along a side gives two contacts on the same supporting line.',
    ],
    complexity:
      'Starting with vertices in cyclic order, the level sizes n, ⌈n/2⌉, … sum to O(n). Construction takes O(n) time and space. Each query compares a constant number of rays per level and returns both tangent lines in O(log n) time.',
    example:
      'For the square with corners (0,0), (2,0), (2,2), (0,2), the rays from (4,1) touch (2,0) and (2,2). Moving x to (4,0) makes the bottom tangent coincide with a polygon edge.',
  },
  11: {
    problem:
      'Triangulate a straight-line planar subdivision with n vertices in O(n log n) time, retaining every original edge.',
    idea: 'Use vertical walls to break up a complicated face, including a face with a hole. The walls tell us which original vertices we can join to make monotone polygons. Every one of those polygons can then be triangulated in linear time.',
    steps: [
      'Enclose the subdivision in a triangle to give the outer face a finite boundary. Choose a sweep direction with distinct vertex projections. Use the sweep in Review 13 to build the vertical decomposition, including isolated input vertices as events. Treat the segments between successive input vertices as the original edges.',
      'In each trapezoid, find the vertices that generated its left and right walls. When a side narrows to a corner, that vertex is its generator. Join the two generators inside the cell. Keep each new diagonal once, then remove the temporary walls and their hit points.',
      'Walk the resulting monotone polygons. For each, merge its upper and lower chains into left-to-right order and keep the exposed vertices on a stack. On a chain switch, join the new vertex to the vertices across from it and restart with the previous and current vertices. On the same chain, pop vertices while the next diagonal lies inside. Finish the last fan at the rightmost vertex.',
      'Keep the original face label on each triangle. If a piece has a straight run of boundary vertices, triangulate it first with the two extreme vertices of the run. Restore the intervening vertices by joining them to the opposite corner of the triangle currently on that side. Repeat for each simplified side.',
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
      'A segment between two wall generators stays in their trapezoid. It can coincide with an existing side, but its interior cannot cross an original edge or a diagonal from a different cell.',
      'Follow one side of an original edge e from its left end to its right. The diagonals in the successive cells incident to e meet at the vertices generating their shared walls. Together they give an x-monotone chain. The region between the chain and e is therefore monotone. Doing this on both sides of every edge covers the frame, including the portions around holes and disconnected components.',
      'The subdivision has O(n) edges by planarity, and each vertex starts at most two walls. The resulting pieces have O(n) boundary occurrences in all. A stack vertex is pushed and popped only a constant number of times.',
    ],
    complexity:
      'The vertical decomposition costs O(n log n) time. Walking and triangulating the pieces takes another O(n), with O(n) total space. Only the three frame vertices are added to the final vertex set.',
  },
  12: {
    problem:
      'On a nonempty array, recursively remove a uniformly chosen entry x and find the maximum of the remainder. Compare x with that maximum. Only if x is strictly larger, compare it again with every remaining entry. Find the expected number of comparisons.',
    idea: 'At size m, the algorithm always compares the removed value x with the maximum of the other m−1 entries. It pays for the extra scan only when x is strictly larger than all of them.',
    pseudocode: `E₁ = 0
Eₘ = Eₘ₋₁ + 1 + (m−1)/m      for m ≥ 2, distinct entries
Eₙ = (2−1/2) + (2−1/3) + ⋯ + (2−1/n)`,
    proof: [
      'With distinct entries, each subproblem of size m has one maximum. It is chosen with probability 1/m. The scan costs m−1 comparisons when it occurs, so this level contributes 1+(m−1)/m = 2−1/m comparisons on average. Summing from m=2 through n gives Eₙ=2n−1−Hₙ, where Hₙ=1+1/2+⋯+1/n.',
      'With ties, the m entries left at this stage form a uniformly random m-element subset of the labeled input. Let Uₘ be the event that this subset has a unique maximum. Given a unique maximum its removal has probability 1/m. Given a tie for largest, the extra scan cannot occur. The exact expectation is n−1 + Σₘ₌₂ⁿ ((m−1)/m) Pr(Uₘ).',
    ],
    complexity:
      'Every input needs at least the n−1 comparisons with the recursive maxima. Distinct entries attain the upper bound of 2n−1−Hₙ, so the expected number is Θ(n) for every input. Equal entries throughout use exactly n−1 comparisons.',
    example:
      'With two distinct entries, removing the smaller takes one comparison and removing the larger takes two. Their mean is 3/2.',
  },
  13: {
    problem:
      'Construct the trapezoidal map of n non-crossing line segments in deterministic O(n log n) time.',
    idea: 'Stand on an endpoint and look straight up and down. The first segment or frame edge in each direction stops that vertical wall. A sweep keeps the segments in height order so these neighbors are quick to find.',
    steps: [
      'Put the segments inside a rectangle and sort their endpoint columns by x. Keep a balanced tree of nonvertical segments crossing the sweep line, ordered by height there. At a column remove the segments ending there before looking for blockers.',
      'For each endpoint, find the closest spanning segment strictly above it and the closest strictly below. Use the box if there is no segment in that direction. For several vertices in one column, sort them by height and also consider the next vertex in each direction. The nearer of the tree hit and column hit stops the wall.',
      'Split vertical input edges at vertices on them. At a vertex on such an edge, omit the extension in any direction already covered by that edge. Keep a wall between two column vertices only once. After all queries in the column, insert the starting nonvertical segments in their order just to the right.',
      'Record wall hits on the edges they reach. If an endpoint lies on a spanning edge, also record that endpoint as a split point on the edge. Sort each edge’s split points along it and link the edge fragments and walls around each vertex.',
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
      'Between endpoint columns, two active segments cannot exchange vertical order without a crossing. At a column, a possible blocker either spans the column or meets it at an endpoint. For a vertical input edge, its nearest endpoint gives the first encounter from outside that edge. The height search and the adjacent column vertices therefore account for the first obstruction in each open direction.',
      'Each distinct endpoint creates at most two extensions. Splitting an edge at a wall hit adds one vertex, so the map and its lists have O(n) total size.',
    ],
    complexity:
      'Sorting endpoint columns and all split points takes O(n log n) altogether. Each segment enters and leaves the tree once, and each endpoint needs a constant number of O(log n) searches. Total time is O(n log n) in the worst case, with O(n) space.',
    example:
      'Suppose the current vertex is at (2,1), a spanning segment crosses the column at y=4 and another endpoint lies at (2,3). The upward wall stops at (2,3). Processing the whole column together finds that nearer obstruction.',
  },
  14: {
    problem:
      'Extend the trapezoidal map to crossing segments by drawing vertical extensions at every intersection. Prove that randomized incremental insertion constructs it in expected O(n log n+k) time for k intersections.',
    idea: 'Insert the segments in random order. Find the left endpoint of the next segment in the history of the map, then walk along it to discover its crossings. Count the searches separately from the work of replacing the cells it cuts.',
    steps: [
      'Assume proper crossings, no triple crossings or overlapping segments, distinct event x-coordinates and a fixed enclosing box. Then k counts both crossing pairs and crossing points. Keep the current cells with their directed boundary edges. Each directed edge has a twin on the other side.',
      'Locate the new segment’s left endpoint by following the history DAG from the box to its current cell. Walk along the segment. Scan each cell boundary to find the exit and use its twin to enter the next cell. Exiting across an old segment discovers a crossing.',
      'Cut the visited cells along the new segment. Extend vertical walls from its endpoints and crossings to the first blockers. Trim old walls where they hit the new segment and merge pieces where a wall has disappeared. Link each replaced cell to the new cells covering it. A straight segment cuts a convex cell in one interval, with only constantly many local pieces.',
    ],
    pseudocode: `T ← bounding box; H ← its history leaf
for s in a uniform random permutation:
  C ← descend H to the cell containing left(s)
  trace s through T by boundary scans and twin links
  split affected cells at s, its endpoints and its crossings
  trim and merge obsolete walls; link retired cells to successors`,
    proof: [
      'For a starting search, fix a future endpoint q and the set of j segments already inserted. Consider running the last insertion backwards. The cell containing q is determined by its top, its bottom and the segments generating its two walls. Even a wall from a crossing needs only two generators. Removing any other segment leaves this cell in place. The last insertion is uniform among the j segments, so the probability of a change is O(1/j). Following one change costs constant time. Summing over j gives O(log n) expected time per endpoint.',
      'A cell may have many boundary edges along a straight side because vertical walls can end on that side from the neighboring cells. Count a record for each cell and another for each such wall ending on it. These records pay for scanning its entire boundary. When an insertion cuts the cell it retires the old records. Local cuts and joins take a constant number of passes over the records touched or created.',
      'At size r, let Kᵣ count the crossings present. A crossing is present just when both its segments are in the sample, so E[Kᵣ]=k r(r−1)/(n(n−1)) for n≥2. Since an endpoint or crossing starts at most two walls, the size-r map has O(1+r+Kᵣ) records. Each record depends on only constantly many segments defining its cell and its wall. Given the unordered sample, a present record could be new only if the last segment was one of those generators. Its chance of being new is O(1/r).',
      'Sum O((1+r+E[Kᵣ])/r) over the insertions. The constant contribution per insertion sums to O(n), and the crossing contribution sums to O(k). Every retired record was created earlier, so O(n+k) expected work pays for both creation and retirement, including the scans of long boundaries.',
    ],
    complexity:
      'The n starting searches cost O(n log n) in expectation. The walks and repairs cost O(n+k) in expectation, giving O(n log n+k) expected time overall. The finished map has O(n+k) size.',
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
    idea: 'Each distinct site has a convex Voronoi cell. To count the remaining features, close the unbounded edges with a single vertex at infinity. Euler’s formula then relates the three counts.',
    proof: [
      'Take n≥3 noncollinear sites. After adding the point at infinity, the diagram is a connected graph on a sphere with n faces. Write v for the number of finite vertices and e for the number of edges. Euler’s formula gives (v+1)−e+n=2, so e=v+n−1.',
      'At least three nearest sites tie at any finite vertex, giving degree at least three. The convex hull has at least three sides, each giving an unbounded direction in the diagram, so infinity also has degree at least three. Counting both ends of every edge gives 2e ≥ 3(v+1). Substitute e=v+n−1 to obtain v ≤ 2n−5 and e ≤ 3n−6.',
      'In general position, every finite vertex has degree three. If the hull has h vertices, precisely h edge ends reach infinity. Now 2e=3v+h gives the exact counts v=2n−2−h and e=3n−3−h. For n collinear distinct sites, the boundaries are the n−1 parallel bisectors of consecutive sites, with no finite vertices. Coincident inputs can share one site label list and cell.',
    ],
    complexity:
      'The bounds give O(n) total features, and the n cells give the matching lower bound. The diagram therefore has Θ(n) size for distinct sites.',
    example:
      'Three noncollinear sites have one finite vertex and three unbounded edges. Four corners of a square also have one finite vertex, now incident to four rays.',
  },
  16: {
    problem:
      'Two triangles pqr and pqs share a strictly Delaunay-illegal diagonal pq. Prove that immediately after replacing it by rs, the new diagonal is locally legal.',
    idea: 'Label the quadrilateral p,r,q,s in boundary order. The test for the diagonal pq uses the angles at r and s. After the flip, the test for rs uses the other two angles of that same quadrilateral.',
    proof: [
      'Since pq is strictly illegal, s is inside the circumcircle through p,r,q. By the inscribed-angle theorem this says ∠prq + ∠psq > 180°. These are the angles subtended by pq from opposite sides.',
      'The four interior angles of the convex quadrilateral add to 360°. Therefore the angles opposite the new diagonal satisfy ∠rps + ∠rqs = 360° − (∠prq + ∠psq) < 180°. The new edge rs is locally legal. If all four points lie on the circle, both sums are exactly 180° and either diagonal is legal.',
    ],
    example:
      'Take p=(0,0), r=(2,0), q=(2,2) and s=(0,1). The circle through p,r,q has center (1,1) and squared radius 2. The squared distance from s to its center is 1, which triggers the flip. For p,r,s the new center is (1,1/2) and the squared radius is 5/4. The squared distance from q is 13/4, so q lies outside.',
  },
  17: {
    problem:
      'Prove that a Delaunay triangulation maximizes the smallest triangle angle among all triangulations of the same planar point set.',
    idea: 'Start with any triangulation and flip a strictly illegal edge. Only two triangles change. Compare their six old angles with the six new angles, then follow the flips to a Delaunay triangulation.',
    proof: [
      'Let A,B,C,D be the quadrilateral in boundary order, with illegal diagonal AC. Let m be the smallest angle of triangles ABC and ACD. D lies inside the circle ABC, on the same side of chord AB as C. The inscribed-angle theorem then gives ∠ADB > ∠ACB. Both angles see the same chord, and the angle from the interior point is larger.',
      'Applying this argument to BC gives ∠BDC > ∠BAC. The illegal-edge test also puts B inside circle ACD. Applying the chord comparison to CD and DA gives ∠CBD > ∠CAD and ∠ABD > ∠ACD. Each remaining new angle, ∠DAB or ∠BCD, is the sum of two positive old angles. Thus every new angle exceeds m.',
      'A flip can only increase or preserve the global minimum, because every triangle outside this quadrilateral keeps its angles. To see why the flips end, lift (x,y) to (x,y,x²+y²). Each strict flip lowers the lifted surface over the quadrilateral. There are finitely many triangulations, so this process stops. At that point all interior edges are locally legal, the lifted surface is convex and its projection is Delaunay.',
      'For cocircular sites, a face of the Delaunay subdivision may admit several triangulations. They are connected by flips inside the face, since each can be changed to a fan at a fixed vertex. In a cocircular flip the chord comparisons hold with equality and the same weak bounds apply in either direction. Such a flip preserves the smallest angle. Every Delaunay triangulation therefore attains the optimum reached from an arbitrary starting triangulation.',
    ],
    example:
      'Suppose the smallest angle in the two old triangles is 20° and a triangle elsewhere has an angle of 12°. A strict flip improves the 20° local minimum, while the 12° angle stays where it is. The proof needs only that the global minimum never decreases.',
  },
  18: {
    problem:
      'Modify the planar recursive minimum-enclosing-ball algorithm so that an optimal disk defined by just two input sites is returned correctly.',
    idea: 'Two points can determine the whole enclosing disk. If a and b are the only required boundary points and there is nothing left to test, return the disk with diameter ab. If unprocessed points remain, one of them can still force a larger disk.',
    steps: [
      'Shuffle the sites. Let solve(P,R) return the smallest disk containing P with all sites of R on its boundary. Start with R empty. The empty disk used in the base case contains no sites.',
      'When P is empty, return the smallest disk through R. With zero required sites use the empty disk, with one use radius zero, and with two use their diameter disk. Three feasible distinct boundary sites fix their circumdisk, so a call with three can return immediately.',
      'Otherwise remove the last site p and solve for the remaining prefix with R. If that closed disk contains p, keep it. If p lies outside, solve the prefix again with p added to R. Keep the defining sites along with the disk.',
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
      'A disk containing a and b has radius at least |a−b|/2. The disk centered at their midpoint attains that radius, so it is the optimal two-site answer. Another point can enlarge it only if that point lies outside.',
      'If the optimum for the prefix already covers p, adding p preserves its optimality. If it misses p, the boundary lemma forces p onto the new optimal circle. To see why, suppose p were strictly inside the full optimum. Move its center a little toward the optimum for the prefix. For nonempty R, choose a fixed boundary site a. Equidistance from the remaining forced sites is a linear condition on the center c, and each containment inequality |c−q|² ≤ |c−a|² is linear after expansion. The move preserves those conditions, decreases the radius and keeps p inside for a sufficiently small move. This contradicts optimality.',
      'With R empty and a nonempty prefix, the maximum distance to its sites is a convex function of the center. A small move toward the prefix optimum again allows a smaller disk while p remains inside. If the prefix is empty, its first site gives a radius-zero disk directly. The recursion therefore keeps its boundary constraints feasible. Three distinct collinear points can never all be forced onto one circle.',
    ],
    complexity:
      'In general position, at most 3−|R| of the remaining sites are needed to define the optimum in addition to R. The uniformly random last site triggers the second call with probability at most (3−|R|)/|P|. The fixed-dimensional recursion takes O(n) expected time.',
    example:
      'For a=(−2,0), b=(2,0) and c=(0,1), the diameter disk of a and b already contains c. Its center is (0,0) and its radius is 2. Moving c to (0,3) puts it outside. The new optimum passes through all three sites, with center (0,5/6) and radius 13/6.',
  },
}
