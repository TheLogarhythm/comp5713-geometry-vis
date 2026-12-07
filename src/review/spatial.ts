import type { WorkedSolution } from './types'

const conflictBound = {
  label: '3D hull conflict-list bound · Lemma 11.6, slide 29',
  url: 'https://people.csail.mit.edu/indyk/6.838-old/handouts/lec10.pdf#page=29',
}

export const spatial: Record<number, WorkedSolution> = {
  19: {
    problem:
      'Start with any input point c₁. At step i, choose a point p farthest from cᵢ and move to cᵢ₊₁ = (i cᵢ + p)/(i + 1). Prove that after Θ(1/ε²) steps the ball centered there encloses the input with radius at most (1 + ε) times optimal.',
    idea: 'Let o and R be the optimal center and radius. We will show that cᵢ is within R/√i of o. Then the triangle inequality bounds the distance from cᵢ to every input point.',
    pseudocode: `c ← any input point
k ← ceil(1/ε²)
for i ← 1 to k − 1:
    p ← a point farthest from c
    c ← (i·c + p)/(i + 1)
return the ball with center c and radius max over input points z of ‖z − c‖`,
    proof: [
      'First, look at the direction u = cᵢ − o. Some input point b on the boundary of the optimal ball satisfies u · (b − o) ≤ 0. Otherwise a small shift of o in direction u would bring every boundary point strictly closer. The finitely many interior points would still be inside, so a smaller ball would enclose them all.',
      'The chosen point p is at least as far from cᵢ as b is. Squaring gives ‖p − cᵢ‖² ≥ ‖b − cᵢ‖² = R² + ‖u‖² − 2u · (b − o) ≥ R² + ‖u‖². Expanding the left side and using ‖p − o‖ ≤ R shows that u · (p − o) ≤ 0. This holds for any farthest point, even when several tie.',
      'Now write Dᵢ = ‖cᵢ − o‖. Squaring (i + 1)(cᵢ₊₁ − o) = i(cᵢ − o) + (p − o) gives (i + 1)²Dᵢ₊₁² ≤ i²Dᵢ² + R² because the cross term is nonpositive. We start with D₁ ≤ R, so induction gives i²Dᵢ² ≤ iR² and hence Dᵢ ≤ R/√i.',
      'Take k = ⌈1/ε²⌉. Every input point z satisfies ‖z − cₖ‖ ≤ ‖z − o‖ + Dₖ ≤ (1 + ε)R. For ε ≥ 1, k = 1 already suffices because the starting point is within 2R of every input point.',
    ],
    complexity:
      'Each farthest-point search scans n points in d dimensions. Including the final radius scan, the time is O(nd/ε²) for 0 < ε ≤ 1.',
    example:
      'For the two points −1 and 1, start at −1. The first update moves the center to 0. The next update moves it to 1/3 or −1/3, depending on how the tie is broken. The bound Dᵢ ≤ R/√i holds at both steps.',
  },
  20: {
    problem:
      'Construct a Delaunay triangulation by inserting the sites in random order. Use conflict lists and bound the expected running time.',
    idea: 'Lift each site (x,y) to (x,y,x² + y²) and build the convex hull in three dimensions. Looking up from below, the triangles you see project to the Delaunay triangulation.',
    steps: [
      'Shuffle the lifted sites. In general position, the first four form a tetrahedron. A future point sees a face if it lies outside the hull across that face’s plane. Keep two lists so you can look up either the faces a point sees or the future points that see a face. Test each remaining point against the four starting faces.',
      'To insert p, mark the faces on its list. These faces disappear when the hull grows to include p. Walk their edges to find the rim of the patch, called the horizon. Each horizon edge has a marked face f on one side and a surviving face g on the other.',
      'Join p to each horizon edge to form a new triangle. For that triangle, look only at the future points on the lists of f and g. Test each one and record it in both directions if it sees the new triangle. Then erase the marked faces and their links, and join the new triangles around p.',
    ],
    pseudocode: `if there are at most three distinct sites: return their point, segment, chain or triangle
if the sites are collinear: return the chain in sorted order
resolve tied geometric predicates consistently, including for the seed
Q ← lifted sites in uniformly random order
H ← tetrahedron on the first four lifts
build both sets of conflict lists for H
for each remaining lift p:
    V ← list of faces seen by p
    for each edge between a face f in V and a face g outside V:
        h ← triangle joining that edge to p
        for each future point q in list(f) ∪ list(g):
            if q sees h: link q and h
    replace V by the new triangles and erase obsolete links
return the projections of the lower faces`,
    proof: [
      'Why the projection works. A circle with center a and radius r lifts onto the plane z = 2a · (x,y) + r² − ‖a‖². A lifted site lies below the plane exactly when its planar site lies inside the circle. Each lower hull triangle therefore has an empty open circumdisk. Together these triangles cover the planar convex hull.',
      'Why two lists suffice. Look along a horizon edge so it appears as a point. The two old face planes become lines meeting there. Their inner sides form a wedge, and the new supporting line through the edge and p keeps that wedge inside. A future point outside the new face must already have been outside at least one of the two old faces.',
      'To count new triangles, fix the set of the first r points. Each of them is equally likely to have arrived last. The triangles added at the last point are exactly the triangles incident to it. By Euler’s formula the average hull degree is below six, counting interior points as degree zero. Each step therefore creates O(1) triangles and O(1) new face adjacencies in expectation.',
      'To count list tests, pair the two faces at each edge and give the pair a weight w, the number of future points seeing either face. Testing the lists at a horizon edge costs O(1 + w) and destroys that adjacency. Its weight can only decrease after it forms. It suffices to bound the total weight of newly formed adjacencies.',
      'Fix the unordered first r points again. A given adjacency could have just formed only if the last point was one of its four vertices, an event of probability at most 4/r. The chance it disappears at the next step is w/(n − r). Summing over the current adjacencies, their expected new weight at step r is at most 4(n − r)/r times the expected number disappearing at step r + 1.',
      'In the sum over all steps, an adjacency that disappears at step d contributes a factor at most 4n/(d − 1). If it formed at step b, then b ≤ d − 1, so 4n/b also bounds that factor. Only O(1) adjacencies form per step in expectation. Summing O(n/b) over b gives O(n log n). Each conflict link costs constant time to add or remove.',
    ],
    complexity:
      'The four starting lists take O(n) time to initialize. The whole algorithm takes O(n log n) expected time. For ties, use one consistent symbolic perturbation of the planar sites from the start and keep the positive-area triangles in the original coordinates. This triangulates cocircular faces consistently. An entirely cocircular input can also be sorted around the circle and triangulated as a fan.',
    example:
      'Lift the corners of a square. All four lie on one supporting plane because they share a circumcircle. The projected face is the square itself, and either diagonal gives a Delaunay triangulation.',
    references: [conflictBound],
  },
  21: {
    problem:
      'Construct the upper envelope of n planes z = aᵢx + bᵢy + dᵢ by randomized insertion.',
    idea: 'Store each plane as the point vᵢ = (aᵢ,bᵢ,dᵢ). Its height at (x,y) is vᵢ · (x,y,1). So finding the highest plane means finding the coefficient point that maximizes this dot product.',
    steps: [
      'Build the convex hull of the coefficient points using the randomized algorithm from Exercise 20. The same two lists at each horizon edge tell us which future points to test. If a perturbation was used to resolve ties, return to the original coordinates, drop collapsed faces and merge coplanar triangles before reading off the envelope.',
      'For each hull face with outward normal f and f_z > 0, divide f by f_z. The first two coordinates give an envelope vertex (f_x/f_z, f_y/f_z). Its height comes from any plane whose coefficient point belongs to that face.',
      'For each hull edge, let f and g be the outward normals of the two faces that meet there. The directions λf + μg with λ, μ ≥ 0 are exactly the directions in which both edge endpoints maximize the dot product. Intersect these directions with u_z = 1 to get a boundary segment or ray, if there is one. Join the boundaries in hull order and label each region with its winning plane.',
    ],
    pseudocode: `Q ← coefficient points (a, b, d) of the input planes
H ← randomized convex hull of Q, computed in its affine span
for each vertex v of H:
    take the directions u for which v maximizes the dot product
    intersect those directions with u_z = 1, using incident hull faces and edges
    label the resulting cell with the plane for v
return the labeled cells and their shared boundaries`,
    proof: [
      'A linear function on a convex hull reaches its maximum at a vertex. For a vertex v, the directions in which it wins satisfy (v − w) · u ≥ 0 for every other vertex w. This set is its outward normal cone. Taking u = (x,y,1) gives exactly the points (x,y) where the plane for v is highest.',
      'Two adjacent winning regions tie along their shared boundary because the direction exposes their common hull edge. Where several regions meet, the direction exposes a whole face. Slicing the edge and face directions therefore finds the ties as well as the regions that extend to infinity.',
      'If the coefficient points lie in a plane or line, build their polygon or segment there. Add every direction perpendicular to that affine span to its relative normal cones before slicing. With just one coefficient point, its plane wins everywhere. Coincident input planes can share a label.',
    ],
    complexity:
      'Exercise 20 gives O(n log n) expected time for the hull. It has O(n) edges, each contributing at most one boundary in constant time. Joining them in hull order takes O(n) more time.',
    example:
      'For z = x, z = −x and z = y, the first two heights tie at zero all along x = 0. Only the ray y ≤ 0 appears on the envelope. On the other ray the third plane is higher.',
    references: [conflictBound],
  },
  22: {
    problem:
      'Give n planar sites whose compressed quadtree has height Ω(n).',
    idea: 'Make one point branch off at a time on the path to the origin. Every split on that path then has two occupied children and survives compression.',
    steps: [
      'Take (0,0) and (1,1) in the root square [0,1]². Add (tⱼ,tⱼ) for j = 1,…,n − 2, where tⱼ = (3/4)·2⁻ʲ. The added points lie along the diagonal. Each successive coordinate is half the preceding one.',
    ],
    proof: [
      'At the root, (1,1) is alone in the upper-right quadrant. All the other points go into the lower-left quadrant. At the next split, (3/8,3/8) is alone in the upper right while the smaller points stay with the origin.',
      'In general, the square [0,2⁻ʲ]² splits at coordinate 2⁻⁽ʲ⁺¹⁾. The point with coordinate tⱼ lies above that split in both coordinates. All smaller sites lie below it because tⱼ₊₁ = tⱼ/2 < 2⁻⁽ʲ⁺¹⁾. Thus there are n − 1 branching nodes on the path to the origin. Compression keeps them all, so the height is n − 1 edges. The whole tree still has O(n) nodes.',
    ],
    example:
      'For n = 5, use the diagonal coordinates 0, 3/32, 3/16, 3/8 and 1. Following the origin’s path, the other points branch off in the order 1, 3/8, 3/16 and 3/32.',
  },
  23: {
    problem:
      'Given the centroid decomposition of a compressed quadtree, find the deepest cell containing a query point q in O(log n) time.',
    idea: 'A centroid splits the remaining tree into pieces of at most half its size. The square at the centroid and the squares of its quadtree children tell us which piece contains the answer.',
    steps: [
      'Assign split boundaries consistently so q belongs to at most one child at each split. Return “outside” if q misses the root square. At each centroid, store which recursive component lies beyond each incident quadtree edge in the current component.',
      'At centroid v, first test its square. If q is outside, follow the component reached through v’s quadtree parent. If q is inside, test the squares of its quadtree children. Follow the component for the child containing q, or return v if every child misses q. Use the actual stored child squares, since a compressed edge can skip several levels.',
    ],
    pseudocode: `if q lies outside the quadtree root: return outside
v ← root of the centroid decomposition
repeat:
    if q lies outside the square of v:
        u ← quadtree parent of v
    else:
        u ← quadtree child of v whose square contains q, if one exists
        if no such child exists: return v
    v ← centroid of the component reached through edge (v,u)`,
    proof: [
      'All descendants have squares inside their ancestor’s square. If q misses v, the path from v to the answer must start toward its parent. If q lies inside a child, the answer is in that child’s subtree. If q lies inside v and misses every child, it misses all deeper descendants, making v the answer.',
      'The current component contains both v and the answer. In either case that continues the search, the chosen edge starts the path between them in the original quadtree. Removing v leaves the answer in exactly the component we follow.',
    ],
    complexity:
      'A planar quadtree node has at most four children. Each step takes constant time and at least halves the number of remaining nodes, giving O(log n) worst-case query time. The routing links use O(n) space.',
  },
  24: {
    problem:
      'Show that in a sufficiently well-separated pair decomposition, the two sites of a closest pair appear as two singleton clusters.',
    idea: 'If a cluster contained a second site, the cluster’s diameter would put that site closer than the global closest-pair distance.',
    proof: [
      'Let x and y be a closest pair of distinct sites, at distance δ > 0. Take the WSPD pair (A,B) that covers them, with x in A and y in B. The minimum distance dist(A,B) between the two clusters is at most δ because x and y are one possible choice.',
      'With separation factor c > 1, the WSPD guarantees dist(A,B) ≥ c max{diam A, diam B}. Both diameters are therefore at most δ/c < δ. A second site in A would lie strictly closer than δ to x, and a second site in B would lie strictly closer than δ to y. Hence A = {x} and B = {y}. The same argument applies to every tied closest pair.',
    ],
  },
  25: {
    problem:
      'Given a well-separated pair decomposition (WSPD) of at least two distinct sites, find an exact nearest neighbor for every site.',
    idea: 'If y is a nearest neighbor of x, the WSPD pair covering them must have {x} on one side. The cluster containing y may still have several sites, so we need a way to choose among them.',
    steps: [
      'For a direct solution, visit every pair ({p},B) with p outside B. Compare p with every site in B and keep the closest one seen for p. Skip self-pairs and visit an unordered pair in both directions. Any separation factor c > 1 suffices.',
      'For a faster planar solution, use the compressed-quadtree WSPD with c = 4. For each pair ({p},B) with p outside B, record p at tree node B. This means a site below B is a possible neighbor of p. Visit the tree from the root down.',
      'At node B, combine the sites recorded there with the candidates passed down by its parent. Choose a representative b in B and split the directions around b into 16 equal sectors. In each sector keep just the candidate closest to b. Pass these survivors to every child. At a leaf {y}, compare y with each survivor’s best neighbor so far.',
    ],
    pseudocode: `for each ordered pair ({p}, B) with p outside B:
    add p to the list at B
visit(B, incoming):
    b ← representative of B
    keep ← closest site to b in each sector among incoming and the list at B
    if B is the leaf {y}:
        for each p in keep: update nearest[p] using y
    else:
        for each child C of B: visit(C, keep)
visit(root, empty list)
return nearest`,
    proof: [
      'Why the direct scan finds y. For the pair (A,B) covering x and its nearest neighbor y, diam A ≤ ‖x − y‖/c < ‖x − y‖. A second site in A would be closer to x than y is. Thus A = {x}, and the scan for x tests y. The ordered WSPD pairs cover each ordered pair of distinct sites exactly once, so there are at most n(n − 1) comparisons.',
      'Why a sector can discard a candidate. Suppose p loses to p′ in the same sector at B. We will show that p′ is closer to p than every site in B. Then p has no reason to search below this node. Every candidate is at least 4 diam B from B because of the separation at the node where it was recorded. This inequality stays true in a smaller descendant cluster.',
      'Write r = ‖p − b‖ and s = ‖p′ − b‖, so s ≤ r. Mark z on the ray from b through p at distance s from b. The angle at b between z and p′ is at most π/8, so ‖z − p′‖ ≤ 2s sin(π/16) < s/2. Going from p through z to p′ gives ‖p − p′‖ < r − s/2.',
      'By separation, s ≥ 4 diam B. For any y in B, the triangle inequality gives ‖p − y‖ ≥ r − diam B ≥ r − s/2. Thus p′ really is closer to p than y is, even if p and p′ tied in distance to b. A site with a true nearest neighbor below B survives every such test down to that neighbor’s leaf.',
    ],
    complexity:
      'The direct scan takes O(n²) time. The planar WSPD for c = 4 has O(n) pairs and nodes and takes O(n log n) time to build. After that, read each recorded site once and pass at most 16 candidates down each tree edge, for O(n) additional time and space. In any fixed dimension, a constant number of cones with angular diameter at most π/8 gives the same bounds.',
    example:
      'On the line, {0} and {10,11} form a well-separated pair for c = 4. For site 0, the direct scan compares distances 10 and 11 and returns 10. Picking an arbitrary representative from {10,11} could give the wrong neighbor.',
  },
  26: {
    problem:
      'In fixed dimension and for fixed ε > 0, compute a Euclidean spanning tree in O(n log n) time whose total weight is at most (1 + ε) times the minimum.',
    idea: 'Join one pair of representatives for every well-separated pair. These few edges give a short route between any two sites. Running Kruskal’s algorithm on them then gives the required tree.',
    pseudocode: `t ← 1 + ε
build a WSPD with separation c = 4t/ε
start with an empty graph on all sites
choose one representative site for each cluster
for each WSPD pair (A,B):
    a, b ← representatives of A and B
    if a ≠ b: add undirected edge (a,b) of weight ‖a − b‖
return Kruskal’s minimum spanning tree of this graph`,
    proof: [
      'First bound the length of a route between sites x and y. Write D = ‖x − y‖ and take their covering pair (A,B), with representatives a and b. Separation gives ‖x − a‖ ≤ D/c and ‖b − y‖ ≤ D/c. Both distances are smaller than D.',
      'Induct on the distinct positive distances between sites. For the smallest distance D, both shorter legs have length zero and the representative edge joins x to y. For larger D, use the shorter paths already proved to exist from x to a and from b to y, and join them with the edge ab.',
      'The middle edge has length at most ‖x − a‖ + D + ‖b − y‖. The whole route therefore costs at most D + (t + 1)(‖x − a‖ + ‖b − y‖) ≤ D(1 + 2(t + 1)/c) ≤ tD. The last inequality follows from c = 4t/ε and t ≥ 1.',
      'Now take a Euclidean minimum spanning tree and replace each edge by one of these routes. Their union still connects every site and costs at most t times the optimal weight. Removing cycles gives a spanning tree of at most that weight. Kruskal’s tree is at least as light.',
    ],
    complexity:
      'For fixed dimension and ε, the WSPD takes O(n log n) time to build and gives O(n) edges. Sorting the edges and running Kruskal also takes O(n log n) time.',
  },
}
