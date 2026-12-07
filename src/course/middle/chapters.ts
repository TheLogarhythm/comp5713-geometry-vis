import type { Chapter } from '../types'

export const chapters: Chapter[] = [
  {
    number: 10,
    examples: ['voronoi-cells', 'beach-line'],
    sections: [
      {
        title: 'Nearest sites and bisectors',
        pages: '1',
        body: [
          'For distinct planar sites P, V(p) contains every query q with d(q,p) ≤ d(q,s) for every rival s. Squaring both sides turns each comparison into a closed half-plane bounded by the perpendicular bisector of ps. Intersecting those half-planes gives the cell.',
          'A cell is convex and may be unbounded. At the interior of an edge, two sites lie on an empty circle centered at the query. At a vertex, at least three sites lie on one. If no four sites are cocircular, exactly three cells meet there.',
        ],
        proof: [
          'Draw a circle centered at q through one of its nearest sites. The inside is empty because any site inside would be closer to q. If the circle passes through three noncollinear sites, all three tie at q, where their bisectors meet.',
          'To count edges, join the unbounded edges at a vertex at infinity. The drawing then has n cell faces and each ordinary vertex has degree at least three. Counting two ends per edge and applying Euler’s formula gives O(n) edges and vertices. For collinear sites the diagram consists of at most n−1 parallel bisectors.',
        ],
      },
      {
        title: 'The beach line invariant',
        pages: '1–2',
        body: [
          'Sweep a horizontal line downward. For a site already passed, the locus equidistant from the site and the sweep line is a parabola. The lower envelope in Cartesian coordinates forms the beach line. Above it, future sites cannot change the nearest site.',
          'At a breakpoint, the distances to the two sites and to the sweep line are equal. The breakpoint therefore moves along the bisector of the two sites. A site can own several disjoint arcs on the beach.',
        ],
        proof: [
          'Take a point q on one beach arc. The circle centered at q through the arc’s site just touches the sweep line. No processed site is inside it, because the arc is on the lower envelope. Future sites are below the sweep line, so they cannot get inside either.',
          'Move straight up from q and that arc’s site becomes closer than the sweep line, hence closer than any future site. This explains why the region above the beach is settled. A processed cell that still extends below the beach must meet it on the way from its own site.',
        ],
      },
      {
        title: 'Site events, circle events and edge construction',
        pages: '2–3',
        body: [
          'Assume distinct site and event heights for this sweep. A site event after the first splits the arc directly overhead. Two new breakpoints begin at the same location and trace opposite directions of one bisector. A circle event occurs when the middle of three consecutive arcs vanishes. Its circumcenter fixes a Voronoi vertex; the lowest point on the empty circle gives the event height.',
          'Order pending events by sweep height. Keep the ordered arcs in a balanced tree with adjacent site pairs at internal splits. After each insertion or disappearance, update circle candidates near the change and invalidate candidates whose arcs ceased to be consecutive.',
          'Each event changes a constant number of adjacencies. Locating an arc and editing the queue or tree cost O(log n). There are n site events and O(n) genuine circle events, giving O(n log n) time and O(n) space. Remaining open edges leave the diagram as rays.',
        ],
      },
    ],
  },
  {
    number: 11,
    examples: ['voronoi-cells', 'delaunay-lifting', 'delaunay', 'edge-legalization'],
    sections: [
      {
        title: 'A planar dual and empty circumdisks',
        pages: '1',
        body: [
          'Join two sites when their Voronoi cells share an edge. A Voronoi vertex meeting three cells gives one Delaunay triangle. Its circumcenter is the dual vertex, so its open circumdisk contains no other site. Under general position these triangles tile the convex hull.',
          'The supporting lines of dual edges are perpendicular. The finite Voronoi edge and its finite Delaunay dual need not cross. Four cocircular sites can form a nontriangular dual face; either diagonal of a convex cocircular quadrilateral is locally legal.',
        ],
      },
      {
        title: 'Lifting points and tangent planes',
        pages: '1',
        body: [
          'Lift p=(u,v) to (u,v,u²+v²). Its tangent plane is z=2ux+2vy−u²−v². At a query x, the height gap from its lift to that tangent equals the squared planar distance to p. The highest tangent at a query identifies a nearest site. Projecting the upper envelope of tangent planes produces the Voronoi diagram.',
          'A plane through three lifted sites cuts the paraboloid in a curve that projects to their circumcircle. If no four sites are cocircular, the lower facets of the convex hull of the lifts project to Delaunay triangles for noncollinear input. An empty circle through four or more sites instead gives a polygonal lower face.',
        ],
        proof:
          'Write the circumcircle as ‖x−c‖²=r². Expanding the square gives the plane z=2c·x+r²−‖c‖² through its three lifted sites. Now lift any other site x and subtract this plane’s height from ‖x‖². The result is ‖x−c‖²−r², which is negative inside the circle, zero on it and positive outside. Thus an empty open circumdisk is exactly what lets that plane support the lifted hull from below.',
      },
      {
        title: 'Local improvement and termination',
        pages: '2',
        body: [
          'Two adjacent triangles can exchange their diagonal when their union is a convex quadrilateral. If the opposite vertex lies strictly inside its neighbor’s circumcircle, exchange the shared diagonal for the other one. In the lifted surface this replaces a nonconvex fold by a lower surface patch. No immediate reverse flip improves it.',
          'A triangulation is Delaunay exactly when every edge is locally legal. Successive strict flips terminate after O(n²) flips. Delaunay triangulations also maximize the smallest triangle angle; a cocircular tie can leave several maximizers.',
        ],
        proof: [
          'Look at the crossing of the two diagonals of an illegal quadrilateral. The flip lowers the lifted surface there and nowhere raises it. Later flips only lower it further, so the old diagonal can never return at its original height. There are only O(n²) possible diagonals.',
          'When no fold bends inward, a straight walk across the lifted patches has nondecreasing slope. The surface is then convex and equals the lower hull.',
          'For the angle claim, each of four new angles sees a boundary side from inside the old circumcircle, making it larger than the old angle facing that same side. Each of the other two new angles combines two old angles. The smallest angle in the quadrilateral increases, so the smallest angle in the full triangulation cannot decrease.',
        ],
      },
    ],
  },
  {
    number: 12,
    examples: ['delaunay', 'edge-legalization', 'triangle-history'],
    sections: [
      {
        title: 'Initialization and local legality',
        pages: '1',
        body: [
          'Insert sites in uniformly random order inside a dummy triangle. Taking M larger than every absolute input coordinate, the lecture uses d₁=(3M,0), d₂=(0,3M), d₃=(−3M,−3M). Treat d₁ as outside circles through real sites, d₂ as outside circles through real sites and d₁, and d₃ as outside circles through the preceding sites. This symbolic ordering preserves the real-site triangulation. Remove all faces incident to dummy vertices at the end.',
          'A convex-hull edge is locally legal. For an interior edge uv shared by uvp and uvw, test w against the open circumdisk of uvp. The local-to-global theorem makes this predicate sufficient to certify a full triangulation.',
        ],
      },
      {
        title: 'Splitting a face and propagating flips',
        pages: '1–2',
        body: [
          'In general position, p lies strictly inside one current face. Locate it, split it into three, and push its former sides onto a stack. An insertion exactly on an interior edge would split both incident faces. Each pending edge is opposite p in a current triangle. If the adjacent opposite site violates the circumcircle test, flip the edge and push the two newly exposed opposite sides.',
          'Every triangle created during this insertion contains p. A flip can destroy a triangle produced earlier in the same insertion. When the stack empties, the new triangulation is locally legal everywhere. The examples begin with three actual hull sites enclosing all subsequent sites.',
        ],
      },
      {
        title: 'History DAG for point location',
        pages: '2',
        body: [
          'Retain a node for every triangle ever created. A triangle split gives its old node three children. Each triangle retired in a flip links to both replacements. The current triangles are the leaves; the sharing between two parents explains the DAG structure.',
          'Start at the root and choose a child containing the query until reaching a leaf. Old triangles can overlap parts of several children, so containment is tested at each step. A consistent boundary rule resolves edge queries.',
        ],
      },
      {
        title: 'Backward analysis of the history',
        pages: '2–3',
        body: [
          'Condition on the r inserted real sites. Each is equally likely to be last. Including the three outer vertices gives 3r+3 edges. The outer vertices contribute at least nine to the degree sum for r ≥ 1, so the mean real-site degree k is below six. A split followed by k−3 flips creates 2k−3 triangles in this round. Expected structural change is constant per insertion and the history has expected O(n) size.',
          'To bound searches, charge inspected history triangles to circumdisk conflicts with future sites. A newly born triangle has three defining sites, one of which was inserted last. Summing the expected conflict charge over all rounds yields O(n log n) total time.',
        ],
        proof: [
          'Count a conflict whenever a future site lies in a current triangle’s circumdisk. A site inside the triangle certainly conflicts.',
          'Even a temporary triangle on a search path can be counted this way. When it flips away, the old triangle across its edge has a circumdisk containing the inserted vertex and both edge endpoints, hence the whole temporary triangle. That old triangle is retired just once.',
          'First fix the unordered r-site prefix. Each current triangle was born in round r only if one of its three vertices arrived last, with chance at most 3/r. So the expected number of future conflicts charged to newborn triangles is at most 3/r times the total number of future conflicts with all current triangles.',
          'Now average over which sites form the prefix as well. If K counts the old triangles whose circumdisks contain the next site, the expected total of future conflicts is (n−r)E[K]. These K triangles are exactly the old triangles removed by the insertion. Looking backwards from r+1 sites, the last site has constant expected degree, so the split and flips remove O(1) old triangles in expectation. The charge at round r is O((n−r)/r), which sums to O(n log n).',
        ],
      },
    ],
  },
  {
    number: 13,
    examples: ['enclosing-disk'],
    sections: [
      {
        title: 'Support sites and constrained disks',
        pages: '1',
        body: [
          'A minimum enclosing disk is determined by at most three boundary sites. Two sites define a diameter disk. Three noncollinear support sites define a circumdisk. An obtuse triangle’s minimum disk is determined by the endpoints of its longest side.',
          'Write D(P,R) for the smallest disk containing P ∪ R while placing the sites in R on its boundary. If a removed site p violates D(P−{p},R), then p must become a boundary constraint in D(P,R).',
        ],
        proof: [
          'The one-site case is immediate. Otherwise suppose p were strictly inside the full optimum even though the optimum without p misses it. Move the full disk’s center a little toward the center of the optimum without p.',
          'If a boundary site s is required, set the radius to the distance to s. For any other site q, the difference ‖c−q‖²−‖c−s‖² changes linearly as the center c moves. It stays at most zero for common input sites and exactly zero for required boundary sites. The squared radius decreases along a small move toward the other optimum.',
          'With no required site, a disk whose center and radius move the same fraction toward the smaller disk still covers all common sites by the triangle inequality. In either case p stays inside for a small enough move. This would give a smaller feasible full disk, so p must lie on its boundary.',
        ],
      },
      {
        title: 'Randomized boundary recursion',
        pages: '1',
        body: [
          'Process a random permutation recursively. First solve without p. Keep that disk when it already contains p. Otherwise solve again with p added to R. Stop when no sites remain or three boundary sites determine the unique circumdisk. With no remaining sites, return the empty disk for zero boundary sites, a radius-zero disk for one, or the disk with the two required sites as its diameter for two.',
          'If j=3−|R|, a uniformly last site triggers the second recursion with probability at most j/n when no three sites are collinear and no four are cocircular. The expected number of containment checks at the top level is at most 10n.',
        ],
        proof: [
          'Let n count the remaining sites and j the number of boundary places still free. First we solve a problem of size n−1 and do one containment test. A second call is needed only if the last site belongs to the final boundary. At most j of the n sites can do that, and each is equally likely to be last. Thus Tⱼ(n) ≤ Tⱼ(n−1)+1+(j/n)Tⱼ₋₁(n−1).',
          'With no free places there are no tests. With one free place each step adds at most one test. With two it adds at most 1+2(n−1)/n ≤ 3. With three it adds at most 1+9(n−1)/n ≤ 10. Summing over n steps gives the top-level bound of 10n expected tests.',
        ],
      },
    ],
  },
  {
    number: 14,
    examples: ['coreset-ball'],
    sections: [
      {
        title: 'Approximation and boundary witnesses',
        pages: '1',
        body: [
          'For 0 < ε < 1 in ℝᵈ, a (1+ε)-approximate enclosing ball must contain every input site and have radius at most (1+ε)r*, where r* is the optimum. Exact support can involve d+1 sites. An approximate coreset of size O(1/ε²) suffices independently of n and d.',
          'Every closed halfspace containing the optimal center contains an input site at distance r*. Equivalently, the center lies in the convex hull of the sites at maximum distance.',
        ],
        proof:
          'Pass a hyperplane through the optimal center. Suppose that every site on the boundary sphere lies strictly on the same side of that plane. Move the center a short distance perpendicular to the plane toward those sites. Each boundary site gets closer, and all the other sites started strictly inside. With finitely many sites we can make the move small enough to keep every distance below the old radius. That would give a smaller enclosing ball. Thus either closed half-space must contain a boundary site.',
      },
      {
        title: 'The constructive coreset',
        pages: '1',
        body: [
          'Choose x and a farthest site y. Begin with S={x,y}. Compute the exact ball of S. If expanding its radius by 1+ε encloses the full input, return that expanded ball. Otherwise add a farthest violator to S and recompute.',
          'A failed test increases the optimal core radius by at least ε²rᵢ/16. If the diameter is ℓ, the farthest distance from x is at least ℓ/2 by the triangle inequality. Hence r₀ ≥ ℓ/4. All core radii are at most ℓ, so at most 64/ε² additions are needed. Coincident sites already have radius zero.',
        ],
        proof: [
          'Let r be the current core radius. The new site is farther than (1+ε)r from the old center. If the center moves by at most εr/2, that site is still farther than (1+ε/2)r. For a larger move, pick an old boundary site on the side away from the new center. The angle there, measured at the old center, is at least 90°, so its new squared distance is at least r²+(εr/2)².',
          'In both cases the new radius is at least (1+ε²/16)r for 0<ε<1. Since r starts at least one quarter of the diameter, each failure adds at least ε² times the diameter divided by 64. When the test succeeds, the expanded ball covers every site and its unexpanded radius is at most the full optimum.',
        ],
      },
      {
        title: 'Computing the core ball',
        pages: '2',
        body: [
          'Formulate the minimum ball as minimizing r subject to ‖c−pᵢ‖ ≤ r. Each norm bound is a second-order cone constraint. An interior-point method can compute a (1+δ)-approximate core solution.',
          'The lecture’s practical variant solves each core approximately with δ of order ε² and tests a (1+ε/2) expansion. Theorem 2 gives time O(nd/ε + (d²/ε¹·⁵)(1/ε+d) log(1/ε)). The 3D example uses the constructive version with an exact small-core solver, so its stopping certificate can be inspected directly.',
        ],
      },
    ],
  },
  {
    number: 15,
    examples: ['spatial-hull'],
    sections: [
      {
        title: 'Faces, visibility and the horizon',
        pages: '1',
        body: [
          'The convex hull is the least convex set containing the input. With no four sites coplanar in three dimensions, its two-dimensional facets are triangles. Orient each face outward; a positive signed volume identifies a point on its visible side.',
          'Randomly order all sites and use the first four to form the initial tetrahedron. An interior site sees no face. For an exterior site, remove all visible faces. A horizon or silhouette edge is incident to one visible and one surviving face. Connecting the new site to every such edge closes the hull.',
        ],
        proof:
          'Imagine viewing the old hull from the new point p. Every face you see has p outside its supporting plane and must disappear. A hidden face still has all the points, including p, on its inner side, so it survives. Along the outline of the visible patch, each edge borders one face of each kind. Look along such an edge. The two old face planes appear as lines bounding a wedge that contains the hull. The line from the edge to p leaves the whole wedge on its inner side, so the plane through p and the edge supports a new triangle. Joining these triangles around the outline closes the gap. Any new facet must contain p and an old edge along that outline, so this accounts for all of them.',
      },
      {
        title: 'Bidirectional conflict lists',
        pages: '1',
        body: [
          'Store both the future sites that see each facet and the facets visible from each future site. Cross-links let a deletion remove a conflict from its two lists. The next site’s list gives the patch to replace.',
          'A new facet spans one old horizon edge. Every future site that sees it must see at least one of that edge’s two old incident faces. Test only the union of those two conflict lists, then attach valid conflicts to the new facet.',
        ],
      },
      {
        title: 'Expected cost and triangle-pair charging',
        pages: '1–2',
        body: [
          'In reverse random order, the expected number of new facets incident to the last inserted point is O(1) by planar average degree. The sum of expected structural changes is O(n). A single forward insertion can still remove many facets.',
          'Charge conflict work to adjacent pairs of old triangles on the horizon. A pair has at most four defining sites and is retired once. The argument in the lecture bounds expected total list maintenance by O(n log n).',
        ],
        proof: [
          'Give each adjacent triangle pair a weight equal to the number of future sites that see either triangle. A scan when the pair disappears costs at most a constant times its weight at birth, because sites only leave its lists.',
          'Fix the set of r inserted sites. A pair present now was just born only if one of its four vertices came last, with chance at most 4/r. A pair of weight w disappears next with chance w/(n−r), since any of those w sites removes a face. Summing over pairs bounds expected birth weight at r by 4(n−r)/r times the expected number of deaths next round.',
          'Charge each such death at step d at most 4n/(d−1). Its pair was born at some step b≤d−1, so the charge is at most 4n/b. Only O(1) pairs are born per step on average, since a new triangle has three edges and the last site has constant expected degree. Summing n/b over birth steps gives O(n log n), including O(n) to initialize the seed.',
        ],
      },
    ],
  },
]
