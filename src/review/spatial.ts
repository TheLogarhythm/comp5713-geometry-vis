import type { WorkedSolution } from './types'

const conflictBound = {
  label: '3D hull conflict-list bound · Lemma 11.6, slide 29',
  url: 'https://people.csail.mit.edu/indyk/6.838-old/handouts/lec10.pdf#page=29',
}

export const spatial: Record<number, WorkedSolution> = {
  19: {
    problem:
      'Start at any input point c₁. At step i choose a farthest input point p and set cᵢ₊₁ = (i cᵢ + p)/(i + 1). Prove that a center obtained after Θ(1/ε²) steps gives an enclosing radius within a factor 1 + ε of optimal.',
    idea: 'A farthest point always lies in the half-space through the optimal center opposite the current displacement. This makes the squared distance to the optimal center easy to bound.',
    steps: [
      'For 0 < ε ≤ 1 take k = ⌈1/ε²⌉. Starting at c₁, perform k − 1 updates. Return the ball centered at cₖ with radius maxₚ ‖p − cₖ‖. For ε > 1 the starting point already has covering radius at most 2R, where R is the optimum.',
    ],
    pseudocode: `c ← any input point
k ← ceil(1 / ε²)
for i ← 1 to k − 1:
    p ← argmax over P of ‖p − c‖
    c ← (i·c + p) / (i + 1)
return (c, max over P of ‖p − c‖)`,
    proof: [
      'Let o and R be the center and radius of a minimum enclosing ball. If R = 0, all iterates equal o. Otherwise o belongs to the convex hull of the input points on its boundary. If it lay outside, strict separation would give a direction from o toward all boundary points. A sufficiently small shift in that direction would strictly reduce their distances, while all finitely many interior points would remain strictly within radius R. This contradicts minimality.',
      'Write u = cᵢ − o. Because the boundary points have o as a convex combination, some boundary point b satisfies u · (b − o) ≤ 0. A farthest choice p therefore satisfies ‖p − cᵢ‖² ≥ ‖b − cᵢ‖² ≥ R² + ‖u‖². Expanding the left side and using ‖p − o‖ ≤ R gives u · (p − o) ≤ 0. Ties between farthest points cause no difficulty.',
      'Put Dᵢ = ‖cᵢ − o‖. Squaring the update gives (i + 1)² Dᵢ₊₁² ≤ i² Dᵢ² + R². Since D₁ ≤ R, induction yields i² Dᵢ² ≤ i R², hence Dᵢ ≤ R/√i. Every input point is within R + Dₖ ≤ (1 + ε)R of cₖ. This proves the bound at the specified iterate.',
    ],
    complexity:
      'Scanning n points in d dimensions costs O(nd) per farthest-point query. Including the final radius scan, the time is O(nd/ε²) for 0 < ε ≤ 1.',
    example:
      'For the endpoints −1 and 1 on a line, starting at −1 gives c₂ = 0. Either farthest choice then gives |c₃| = 1/3. The distance bound holds even when an iterate moves away from the optimum.',
  },
  20: {
    problem:
      'Construct a Delaunay triangulation by randomized insertion with conflict lists, and bound its expected running time.',
    idea: 'Lift (x,y) to (x,y,x² + y²). Maintain the complete 3D convex hull under insertion. Its lower faces project to the Delaunay triangulation.',
    steps: [
      'With at most three distinct sites, return the sites and their segment, triangle, or collinear chain as applicable. For larger inputs first assume no three sites are collinear and no four are cocircular. Shuffle the lifts uniformly and form a tetrahedron from the first four. Store facet adjacency and every conflict in both directions. An uninserted point conflicts with a facet exactly when it lies strictly on its exterior side. Test all remaining lifts against the four seed facets.',
      'For the next point p, its list gives the visible faces. If empty, skip p. Otherwise mark the visible patch. Its horizon consists of edges shared by one visible face f and one surviving face g. For each such edge e create the triangle joining e to p and orient it outward.',
      'Before discarding the old lists, test every future point in conflict(f) ∪ conflict(g) against the new triangle and link each actual conflict in both directions. Remove the visible faces and their conflict links, remove p from the graph, and reconnect the new facets around the horizon. Finally project all lower facets.',
    ],
    pseudocode: `if at most three sites or all sites collinear: return their direct triangulation
if all sites are cocircular: return a fan in cyclic order
Q ← shuffle([(x, y, x² + y²) for each distinct site (x, y)])
use consistent symbolic tie-breaking for zero hull predicates from the seed onward
H, conflicts ← tetrahedron(Q[1..4]), initialize both conflict directions
for p in Q[5..n]:
    V ← conflicts[p]
    for each horizon edge e of V with old faces f, g:
        h ← outward triangle over e and p
        for q in (conflicts[f] ∪ conflicts[g]) excluding p:
            if q sees h: link q and h
    replace V by the new faces and unlink deleted conflict records
recover the lower faces in the original coordinates and triangulate tied faces consistently
return their positive-area planar triangles, retaining sites along subdivided edges`,
    proof: [
      'An old supporting facet survives exactly when p lies on its inner side. Coning p to the horizon closes the exposed patch with the new supporting facets. If a future point sees one of these facets through e, it violated at least one old supporting half-space at e. In a section perpendicular to e, the new supporting normal lies in the cone of the two old outward normals. A point satisfying both old inequalities also satisfies the new one. Testing the union therefore restores every conflict.',
      'For a circle with center a and radius r, the plane through the lifts of three points on the circle has height 2a · x + r² − ‖a‖² at x. The vertical gap from that plane to a lift is ‖x − a‖² − r². Thus a lower supporting facet projects to a triangle with empty open circumdisk. The lower hull projects over the planar convex hull, giving all triangles.',
      'Condition on the unordered first r lifts. The last one is uniform in that set. A new hull vertex creates as many faces as its degree. The degree sum of a triangulated convex hull is at most 6r − 12, counting interior points with degree zero. Hence O(1) faces are created per round in expectation, and each deleted face is charged once to its creation.',
      'For list maintenance, a configuration is a pair of adjacent old facets. Its weight is the number of future points seeing either facet. It dies when a point seeing either is inserted. Each horizon-edge scan charges its configuration once, for at most its birth weight. The seed costs O(n).',
      'Here is the sampling argument from Lecture 15, pp. 1–2. Given an unordered r-point sample, an existing configuration could have been born in round r only if the last point was one of its four defining vertices (probability ≤ 4/r). Its weight divided by n − r is the probability it dies in the next round. Thus expected birth weight at round r is at most 4(n − r)/r times the expected number of configurations dying at r + 1, for r < n.',
      'In the sum of these bounds, charge each death in round d at most 4n/(d − 1). A configuration born in round b and dying in round d satisfies b ≤ d − 1, so this charge is at most 4n/b. Each new configuration touches a new facet, and each facet has three edges. Thus O(1) configurations are born per round in expectation. The total is O(n Σᵦ 1/b) = O(n log n). Scanning both incident lists costs at most twice the union size, and each conflict link is inserted and removed in constant time.',
    ],
    complexity:
      'O(n log n) expected time over the insertion order. For cocircular sites, triangulate each polygonal lower face consistently. Equivalently, break zero predicates by a consistent symbolic perturbation and recover a refinement of the unperturbed lower hull. If the entire noncollinear input is cocircular, sort the sites around their common circle and triangulate the resulting polygon with a fan. An entirely collinear input gives the sorted one-dimensional chain.',
    references: [conflictBound],
  },
  21: {
    problem:
      'Construct the upper envelope of n planes z = aᵢx + bᵢy + dᵢ by randomized incremental construction.',
    idea: 'Represent each plane by its coefficient point Pᵢ = (aᵢ,bᵢ,dᵢ). At (x,y) the envelope height is the largest dot product Pᵢ · (x,y,1), so its planar cells are slices of the hull’s outward normal cones.',
    steps: [
      'Randomly permute the coefficient points. In full-dimensional general position initialize the convex hull from four points. Connect every future point to each seed facet it sees, with a reverse link from that facet. Keep facet adjacency.',
      'Read the next point’s list to find its visible faces. At every edge between a visible and a surviving facet, form a new triangle with the inserted point. Test the union of the two old incident facets’ lists against this triangle. Add the surviving conflicts, remove the visible faces and obsolete links, then stitch the new triangles together. An empty point list requires no hull update.',
      'For each hull vertex v, the directions in which v maximizes the dot product form its normal cone. Intersect these cones with the plane u_z = 1 and read (u_x,u_y) as (x,y). Each resulting cell is labeled by v’s input plane. The cell boundaries come from hull edges. For an edge with incident facet normals f and g, intersect {λf + μg : λ, μ ≥ 0} with u_z = 1. Keep its segment or ray when nonempty. Hull adjacency supplies the boundary order.',
    ],
    pseudocode: `Q ← shuffle([(a, b, d) for each plane z = ax + by + d])
if affine dimension(Q) < 3: slice the lower-dimensional hull’s normal fan
    and return its labeled cells
use consistent symbolic tie-breaking from the first tetrahedron onward
initialize the tetrahedron hull and both conflict directions
for p after the first four points:
    V ← visible faces in p's conflict list
    for each horizon edge with old incident faces f and g:
        h ← cone the edge to p
        link h to each future q in lists[f] ∪ lists[g] that sees h
    replace V by the new faces and remove obsolete links
restore the original hull, discard collapsed faces, and merge coplanar facets
slice the restored hull's outward normal fan by u_z = 1
return the planar cells labeled by maximizing input planes`,
    proof: [
      'Every linear functional attains its maximum on an exposed face of a convex hull. A maximizing coefficient vertex gives the active plane, a tie along an exposed hull edge gives an envelope boundary, and an exposed facet gives an envelope vertex if its outward normal can be scaled to height 1. This construction also represents cells that extend to infinity.',
      'The hull invariant follows from visibility. An old supporting facet survives an insertion when the new point lies on its inner side. The visible patch is replaced by cones over its horizon. At each horizon edge the two old supporting inequalities imply the new one, so every actual new conflict is found in the two tested lists.',
      'The expected number of new triangles at insertion r is at most the total hull degree divided by r, which is below six. Each deleted facet was created once. For adjacent-facet configurations, apply the birth-weight bound proved in Exercise 20 (COMP5713 Lecture 15, pp. 1–2). A configuration killed at d is charged at most 4n/(d − 1) in that bound, hence at most 4n/b if born at b. The O(1) expected births per round give the harmonic sum O(n log n). Each conflict link is deleted at most once. Finally, slicing the normal cone of each hull edge costs O(1), for O(n) total extraction time.',
    ],
    complexity:
      'O(n log n) expected time. Coincident planes can share a label. Determine affine dimension first. In dimension two, compute the planar convex hull in its span. In dimensions one and zero use the two extremes or the single coefficient point. In each case extend the relative normal cones by all directions perpendicular to the affine span before slicing. For a full-dimensional hull with coplanar faces, use consistently perturbed orientation tests, remove collapsed faces, and merge coplanar triangles in the original coordinates before extracting the normal fan.',
    example:
      'For z = x, z = −x and z = y, the first two planes tie along x = 0. Only the ray y ≤ 0 belongs to the upper envelope. On the other ray z = y is higher.',
    references: [conflictBound],
  },
  22: {
    problem: 'Give n planar sites whose compressed quadtree has height Ω(n).',
    idea: 'Arrange for each nested square on one root-to-leaf path to have two occupied quadrants. Compression can only bypass nodes with one occupied child.',
    steps: [
      'Take the root [0,1]² and include (0,0) and (1,1). For j = 1,…,n − 2 also include (tⱼ,tⱼ) with tⱼ = (3/4)2⁻ʲ. Use any consistent split-boundary convention. The interior sites avoid the split lines where they branch.',
    ],
    proof: [
      'The root separates (1,1) from all smaller sites. For j = 1,…,n − 2, the square [0,2⁻ʲ]² contains the origin and tⱼ,tⱼ₊₁,… on the diagonal. Its upper-right child contains tⱼ and its lower-left child contains the origin and any remaining smaller sites, since 2⁻⁽ʲ⁺¹⁾ < tⱼ < 2⁻ʲ and tⱼ₊₁ < 2⁻⁽ʲ⁺¹⁾.',
      'All n − 1 branching nodes on the path to the origin survive compression. The height is n − 1 edges, while the total tree size is still O(n).',
    ],
    example:
      'For n = 5 the diagonal coordinates are 0, 3/32, 3/16, 3/8 and 1. The origin passes through four branching squares.',
  },
  23: {
    problem:
      'Using a centroid decomposition, locate the deepest cell of a compressed quadtree containing a query point q in O(log n) time.',
    idea: 'At a centroid v, test its box and its original children’s boxes. These tests identify the first original-tree edge on the path to the answer, which selects one centroid-decomposition component.',
    steps: [
      'Fix split-boundary ownership so that cells containing q form one root-to-node chain. Return “outside” if q misses the original root. When constructing the centroid decomposition, store at each centroid a map from each incident original edge within the current component to the centroid child representing that component after removal.',
      'At a centroid v, if q is outside its box, follow the component indexed by the original edge toward v’s parent. Otherwise test the boxes of its original quadtree children. If one contains q, follow the component indexed by that child’s original edge. If none contains q, return v. Use the stored boxes of the actual compressed children, including jumps across skipped levels.',
    ],
    pseudocode: `if q lies outside the original root: return outside
v ← root of centroid decomposition
repeat:
    if q lies outside box(v): u ← original parent(v)
    else:
        u ← original child of v whose box contains q, if any
        if no such child: return v
    v ← centroid child indexed by the original edge (v,u)`,
    proof: [
      'Maintain that the target t belongs to the current connected component. If q misses v, no descendant of v contains q, so the path from v to t starts through the original parent. If q lies in a child’s box, t belongs to that child’s subtree. In either case the selected edge lies inside the current component because it is on the path between two component vertices.',
      'If q lies in v but in no stored child, no deeper cell contains q, even if q lies in a gap left by compression. Thus returning v is correct. Each other test selects exactly the component containing t after removal of v.',
    ],
    complexity:
      'In the plane there are at most four children and one parent per original node. A query spends O(1) per centroid and the component size at least halves each time. Query time is O(log n), with O(n) stored routing entries.',
  },
  24: {
    problem:
      'Show that a closest pair of distinct sites is represented by two singleton sets in a sufficiently well-separated pair decomposition.',
    idea: 'A second site on either side of the representing pair would be strictly closer than the global closest-pair distance.',
    proof: [
      'Use the lecture convention dist(A,B) ≥ c max{diam A, diam B} with c > 1. Let x,y be any closest pair, δ = ‖x − y‖ > 0, and orient its covering pair so x ∈ A, y ∈ B. The cross-set minimum dist(A,B) is at most δ. Therefore diam A and diam B are at most δ/c < δ.',
      'If A contained a second site, its distance to x would be less than δ. The same argument at y rules out a second site in B. Thus the representing pair is ({x},{y}), including when several closest pairs tie.',
    ],
  },
  25: {
    problem:
      'Given a WSPD, find a nearest neighbor for every site. Assume at least two distinct sites.',
    idea: 'If y is a nearest neighbor of x, the representing cluster on x’s side must be the singleton {x}. The opposite cluster can contain many sites.',
    steps: [
      'Use ordered pairs as in Lecture 17. Ignore diagonal pairs ({p},{p}): a site cannot be its own neighbor. For an unordered WSPD, visit each disjoint pair in both orientations. The simple algorithm works for any c > 1: for each remaining pair ({p},B), scan B and offer its points to p. Return the closest offer for each site.',
      'For the faster version use the lecture’s compressed-quadtree WSPD with c = 4 and one representative b ∈ B per tree node B. Whenever ({p},B) occurs, register p at node B. Process the tree top down. At each node combine the local registrations with the candidates passed by its parent.',
      'Partition the directions from b into 16 fixed planar cones of opening π/8. In each cone retain the candidate closest to b (resolve ties arbitrarily). At an internal node pass the survivors to each child. At a singleton leaf {y}, offer y to each survivor as a possible nearest neighbor and update that survivor’s best record.',
    ],
    pseudocode: `for each ordered pair ({p}, B) with p ∉ B: register p at B
visit(B, incoming):
    b ← representative of B
    keep ← closest p to b per cone among incoming and registered[B]
    if B is the leaf {y}:
        for each p in keep: update answer[p] with y
    else:
        for each child C of B: visit(C, keep)
visit(root, ∅)
return answer`,
    proof: [
      'For the pair (A,B) covering x,y with x ∈ A, diam A ≤ ‖x − y‖/c. Any second member of A would be closer to x than y is. Thus {x} is registered at the opposite cluster containing y. The simple scan tests y directly. The ordered products A × B cover each ordered pair of distinct sites exactly once. The simple scan examines at most n(n−1) candidates in total.',
      'A candidate p at node B satisfies dist({p},B) ≥ 4 diam B. This holds where p registers and remains true for every descendant because distance to a subset can only increase while diameter can only decrease.',
      'Suppose p loses to a distinct p′ in the same cone. Set r = ‖p − b‖ and s = ‖p′ − b‖ ≤ r. Place a point on the ray bp at distance s from b. Its distance from p′ is at most 2s sin(π/16) < s/2, giving ‖p − p′‖ < r − s/2. Since s ≥ 4 diam B and s > 0, this is strictly less than r − diam B ≤ ‖p − y‖ for every y ∈ B. Consequently a discarded candidate cannot have a nearest neighbor anywhere in this subtree.',
      'A candidate with a true nearest neighbor y in B survives at every node on the path to {y}. At its leaf y is offered back to that candidate. Taking the shortest offer gives an exact nearest neighbor, also in the presence of distance ties.',
    ],
    complexity:
      'The simple scan costs O(n²) time after obtaining the WSPD. For fixed dimension and c = 4, the tree-based WSPD has O(n) nodes and pairs and takes O(n log n) time to construct. Each registration is read once, and only constantly many survivors cross each tree edge. The extra time and space are O(n). In fixed higher dimension replace the 16 sectors by a fixed partition of directions with angular diameter at most π/8.',
    example:
      'On a line take S = {0,10,11}. The pair ({0},{10,11}) satisfies c = 4, and 10 is nearest to 0. Both 10 and 11 lie on the opposite side of that WSPD pair.',
  },
  26: {
    problem:
      'Compute a Euclidean spanning tree with total weight at most (1 + ε) times the minimum in O(n log n) time for fixed dimension and fixed ε > 0.',
    idea: 'Construct a sparse Euclidean spanner from the WSPD, then compute an ordinary minimum spanning tree of that graph.',
    steps: [
      'Set t = 1 + ε and c = 4t/ε. Build a c-WSPD on the sites. For each cluster pair (A,B), add one undirected edge joining chosen representatives a ∈ A and b ∈ B, weighted by Euclidean distance. Run Kruskal’s algorithm on these edges.',
    ],
    pseudocode: `t ← 1 + ε
pairs ← WSPD(S, 4t / ε)
edges ← empty list
for each (A,B) in pairs:
    a, b ← representative(A), representative(B)
    if a ≠ b: append undirected edge (a,b) of weight ‖a − b‖
return Kruskal(S, edges)`,
    proof: [
      'To see the stretch bound, induct on the distance D between distinct sites x ∈ A and y ∈ B in their representing pair. Separation gives ‖x − a‖, ‖b − y‖ ≤ D/c < D. By induction the graph can route those two legs with stretch t (zero legs cost nothing). The middle edge has length at most D + ‖x − a‖ + ‖b − y‖. The whole route costs at most D[1 + 2(t + 1)/c] ≤ tD. The shortest distance class has zero legs, so the induction also handles tied distances.',
      'Replace every edge of a Euclidean MST by its path in the spanner. Their union is connected and its total weight is at most t times the optimal tree weight, since summing all paths can only overcount edges. Removing cycles yields a spanning tree of no greater weight. Kruskal returns a tree at least as light as this one.',
    ],
    complexity:
      'For fixed dimension and ε the WSPD has O(n) pairs and takes O(n log n) time to build. Sorting the O(n) edges for Kruskal takes O(n log n). The constant depends on the dimension and ε.',
  },
}
