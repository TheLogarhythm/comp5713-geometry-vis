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
        proof:
          'The nearest-site inequalities give the empty circle directly. Conversely, the center of an empty circle through three noncollinear sites satisfies all three cells’ defining inequalities. Euler’s relation, linear face count and vertex degree at least three yield O(n) edges and vertices.',
      },
      {
        title: 'The beach line invariant',
        pages: '1–2',
        body: [
          'Sweep a horizontal line downward. For a site already passed, the locus equidistant from the site and the sweep line is a parabola. The lower envelope in Cartesian coordinates forms the beach line. Above it, future sites cannot change the nearest site.',
          'At a breakpoint, two foci and the directrix are equally distant. The breakpoint therefore moves along the bisector of the two sites. A site can own several disjoint arcs on the beach.',
        ],
        proof:
          'Let D be the distance from a beach point to the directrix. The parabola supporting the envelope has a focus at distance D. Every other processed focus is at least D away there. A cell that still reaches the beach must therefore contribute an arc or touch a breakpoint. A processed site with no contact has an already finished cell.',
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
          'A plane through three lifted sites cuts the paraboloid in a curve that projects to their circumcircle. If no four sites are cocircular, the lower facets of the convex hull of all lifts project to Delaunay triangles. An empty circle through four or more sites instead gives a polygonal lower face.',
        ],
        proof:
          'For a circumcircle of center c and radius r, the vertical gap between the paraboloid and the three-point plane at x equals ‖x−c‖²−r². An empty open circumdisk puts every other lift on or above the plane, exactly the lower supporting-plane condition.',
      },
      {
        title: 'Local improvement and termination',
        pages: '2',
        body: [
          'Two adjacent triangles can exchange their diagonal when their union is a convex quadrilateral. If the opposite vertex lies strictly inside its neighbor’s circumcircle, exchange the shared diagonal for the other one. In the lifted surface this replaces a nonconvex fold by a lower surface patch. No immediate reverse flip improves it.',
          'A triangulation is Delaunay exactly when every edge is locally legal. Successive strict flips terminate after O(n²) flips. Delaunay triangulations also maximize the smallest triangle angle; a cocircular tie can leave several maximizers.',
        ],
        proof:
          'A nonconvex lifted triangulation has a nonconvex adjacent dihedral fold. Flipping lowers the piecewise-linear surface and puts the removed edge strictly above the new patch. Since later flips only lower the surface, that edge cannot return. There are O(n²) possible edges. The inscribed-angle comparison for the four vertices shows a strict improving flip increases the local minimum angle, so the global minimum cannot decrease.',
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
        proof:
          'Fix the r-site sample. A current triangle is new only if the last insertion supplied one of its three vertices, with probability at most 3/r. Let k count current faces whose circumdisks contain the uniformly chosen next site. The expected conflict charge of newly born faces is at most 3(n−r)E[k]/r. The insertion removes exactly these old conflicts. A split and each flip replace a constant number of faces, so E[k]=O(1) by the degree bound. Summing the charges gives O(n log n).',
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
        proof:
          'Suppose the optimal full disk kept p strictly inside. Move its center a short distance toward the optimum without p. For a fixed boundary anchor s in R, the other boundary sites impose affine bisector equalities, and containment of q is the linear inequality ‖c−q‖² ≤ ‖c−s‖². The move preserves these constraints and p’s slack, while strictly reducing the squared radius. If R is empty, use the maximum squared distance to the remaining sites, also a strictly convex function of c. Both cases contradict optimality.',
      },
      {
        title: 'Randomized boundary recursion',
        pages: '1',
        body: [
          'Process a random permutation recursively. First solve without p. Keep that disk when it already contains p. Otherwise solve again with p added to R. Stop when no sites remain or three boundary sites determine the unique circumdisk. With no remaining sites, zero, one and two constraints require separate base cases.',
          'If j=3−|R|, a uniformly last site triggers the second recursion with probability at most j/n when no three sites are collinear and no four are cocircular. The expected number of containment checks at the top level is at most 10n.',
        ],
        proof:
          'With T₀(n)=0, condition on the last site to obtain Tⱼ(n) ≤ Tⱼ(n−1)+1+(j/n)Tⱼ₋₁(n−1). Induction gives T₁(n)≤n, T₂(n)≤3n and T₃(n)≤10n. A fixed permutation makes an example reproducible; the expected bound averages over random permutations.',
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
          'If all farthest sites lay strictly to one side of a through-center hyperplane, shifting the center a small distance toward them would reduce their distances simultaneously. The finitely many interior sites have slack. This would reduce the enclosing radius.',
      },
      {
        title: 'The constructive coreset',
        pages: '1',
        body: [
          'Choose x and a farthest site y. Begin with S={x,y}. Compute the exact ball of S. If expanding its radius by 1+ε encloses the full input, return that expanded ball. Otherwise add a farthest violator to S and recompute.',
          'A failed test increases the optimal core radius by at least ε²rᵢ/16. If the diameter is ℓ, the farthest distance from x is at least ℓ/2 by the triangle inequality. Hence r₀ ≥ ℓ/4. All core radii are at most ℓ, so at most 64/ε² additions are needed. Coincident sites already have radius zero.',
        ],
        proof:
          'If the centers move by less than εrᵢ/2, the new farthest site still requires a substantially larger radius. Otherwise a support site on the side opposite the displacement has squared distance at least rᵢ²+‖cᵢ₊₁−cᵢ‖² from the new center. Either case supplies the growth bound. At termination rᵢ ≤ r*, so expansion certifies the requested factor.',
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
          'Start with a tetrahedron and randomly permute the remaining sites. An interior site sees no face. For an exterior site, remove all visible faces. A horizon or silhouette edge is incident to one visible and one surviving face. Connecting the new site to every such edge closes the hull.',
        ],
        proof:
          'An old supporting face survives precisely when the new point is on its inner side. Around the boundary of the visible patch, the new supporting triangles join the inserted point to horizon edges. Together those triangles and all surviving faces bound the new convex hull.',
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
        proof:
          'For a pair present after round r, at most four defining sites could have been inserted last. Averaging its future conflicts over the next random site bounds the expected charge for pairs born at r by (4n/r) times the expected number of pairs destroyed at r+1. A pair born at b ≥ 1 and destroyed at d contributes weight 1/(d−1) ≤ 1/b. Only O(1) pairs are born per round in expectation, and the seed pairs cost O(n). Summing 1/b from 1 to n bounds the total by O(n log n).',
      },
    ],
  },
]
