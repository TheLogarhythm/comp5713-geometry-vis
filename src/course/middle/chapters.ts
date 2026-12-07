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
          'Given point sites P, the Voronoi cell V(p) is simply p’s "territory"—the region of all points in the plane closer to p than to any other site. Comparing distance to p against one rival s cuts the plane in half along their perpendicular bisector, so V(p) is the intersection of n − 1 half-planes (always convex!).',
          'Empty-circle characterization: a point q sits on a Voronoi edge iff the largest empty circle centered at q touches 2 sites; q is a Voronoi vertex iff that empty circle touches ≥ 3 sites (exact degree 3 in general position).',
        ],
        takeaway:
          'Voronoi cells are convex intersections of half-planes; a cell is unbounded iff its site is a convex hull vertex; total complexity is Θ(n) (v ≤ 2n − 5, e ≤ 3n − 6).',
        proof: [
          'Draw a circle centered at q passing through a nearest site p. No other site can sit strictly inside it (or that site would be closer to q). When 3 noncollinear sites lie on that empty circle, their bisectors meet at q, forming a Voronoi vertex.',
          'To bound the size, attach all unbounded rays to one dummy vertex v∞ at infinity. Euler’s formula (v + 1) − e + n = 2 combined with 2e ≥ 3(v + 1) immediately gives v ≤ 2n − 5 and e ≤ 3n − 6 (with collinear sites giving n − 1 parallel bisectors and v = 0).',
        ],
      },
      {
        title: 'The beach line invariant',
        pages: '1–2',
        body: [
          'You can’t sweep a Voronoi diagram naively with a straight line because a future site BELOW the line might steal territory above the line! Fortune’s clever fix: sweep a horizontal line downward, and for every processed site p above the line, draw the parabola of points equidistant from p and the sweep line.',
          'The lower envelope of these parabolas is the "beach line". Above the beach line, every point is closer to some already-seen site than to the sweep line—so NO future site below the line can ever invade it! The breakpoints where adjacent arcs meet literally trace out the Voronoi edges.',
        ],
        takeaway:
          'Everything above the beach line is permanently settled because points above a parabola are closer to its focus site than to the sweep line (and hence closer than any unseen site below).',
        proof: [
          'Pick a point q on an arc owned by site p. The circle centered at q through p is tangent to the sweep line and contains no seen sites (since p’s arc is lowest) and no unseen sites (all lie below the line).',
          'Moving straight upward from q shrinks the distance to p relative to the sweep line, certifying that p beats every future site everywhere above the beach line.',
        ],
      },
      {
        title: 'Site events, circle events and edge construction',
        pages: '2–3',
        body: [
          'Only two events ever change the combinatorial structure of the beach line: (1) a SITE event, when the sweep line hits a new site p, splitting the arc directly above p into three pieces (adding at most 2 new arcs and starting a new Voronoi edge); and (2) a CIRCLE event, when the middle arc of three consecutive arcs shrinks to zero length—happening right when the sweep line touches the bottom of the circumcircle of those 3 sites, creating a Voronoi vertex!',
          'Store the left-to-right arc sequence in a balanced BST and pending site/circle events in a priority queue. Each of the n site events and O(n) circle events updates O(1) adjacent triples in O(log n) time → O(n log n) time and O(n) space.',
        ],
        takeaway:
          'Site event = splits 1 arc (at most 2n − 1 total arcs on the beach line); Circle event = deletes 1 squeezed arc and stamps out a Voronoi vertex. Total: O(n log n) time, O(n) space.',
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
          'Connect two sites by a straight segment whenever their Voronoi cells share an edge: the resulting straight-line graph is the Delaunay triangulation DT(P) (a subdivision with polygonal faces if 4+ sites are cocircular).',
          'Dual dictionary: every Voronoi vertex (3 equidistant sites on an empty circle) becomes a Delaunay triangle whose open circumdisk contains NO other input site! Dual edges are perpendicular, though a finite Voronoi edge and its Delaunay dual don’t have to cross each other.',
        ],
        takeaway:
          'Empty-circle property: a triangulation is Delaunay iff the open circumdisk of every triangle is completely empty of other input sites.',
      },
      {
        title: 'Lifting points and tangent planes',
        pages: '1',
        body: [
          'Lift every 2D site p = (u, v) straight up onto the 3D paraboloid z = x² + y², landing at p̂ = (u, v, u² + v²). Miraculously, a circle in the 2D plane lifts to the intersection of the paraboloid with a 3D plane!',
          'That single map unifies BOTH diagrams: (1) projecting the LOWER faces of the 3D convex hull of the lifted sites gives the Delaunay triangulation; (2) projecting the UPPER envelope of the tangent planes to the paraboloid at each lifted site gives the Voronoi diagram!',
        ],
        takeaway:
          'Paraboloid lifting z = x² + y²: Lower convex hull → Delaunay triangulation; Upper envelope of tangent planes → Voronoi diagram.',
        proof:
          'Expand the circle equation ‖x − c‖² = r² into x² + y² = 2c·x + r² − ‖c‖². The right-hand side is a linear plane z = H(x) passing through all lifted sites on the circle! For any other site x, the vertical height gap of its lift above that plane is ‖x‖² − H(x) = ‖x − c‖² − r²—negative inside the circle, zero on it, positive outside. Thus an empty circumdisk is literally equivalent to a lower supporting plane of the 3D convex hull!',
      },
      {
        title: 'Local improvement and termination',
        pages: '2',
        body: [
          'An interior edge pq shared by △pqr and △pqs is locally ILLEGAL if s lies strictly inside circumcircle(p, q, r) (equivalently, ∠r + ∠s > 180°). Flipping pq to rs immediately fixes it—and cannot be reversed!',
          'Local-to-Global Theorem: if EVERY edge is locally legal, the entire triangulation is globally Delaunay! Moreover, strict flips always terminate in O(n²) steps, and every Delaunay triangulation maximizes the smallest triangle angle across all triangulations of P.',
        ],
        takeaway:
          'Why flips terminate: every illegal flip strictly lowers the lifted 3D surface over the quadrilateral, so no flipped diagonal can ever reappear!',
        proof: [
          'In 3D lifted coordinates, flipping an illegal diagonal replaces a concave crease with a lower convex crease—strictly lowering the surface height above the diagonals’ crossing. Since height only drops, no triangulation can repeat, and flips halt in ≤ O(n²) steps.',
          'When no illegal edges remain, every fold bends convexly upward, making the lifted surface globally convex—so it MUST be the lower convex hull (Delaunay!).',
          'For max-min angle: in one illegal flip, four new angles see the four quad sides from inside the old circumcircles (making them strictly larger by inscribed angles), and the other two sum two positive old angles. Thus the smallest angle never decreases along any flip sequence.',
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
          'Instead of building a Voronoi diagram first or flipping O(n²) times, we can build DT(P) directly in O(n log n) expected time by inserting sites in random order inside one giant symbolic dummy triangle d₁d₂d₃ enclosing all sites.',
          'Symbolic rules treat d₁, d₂, d₃ as infinitely far away so real-site circles never falsely pull them in. After inserting all n real sites, simply delete all triangles touching d₁, d₂, or d₃.',
        ],
        takeaway:
          'Randomized incremental Delaunay: enclose in a symbolic bounding triangle → insert sites randomly → split containing face → legalize opposite edges.',
      },
      {
        title: 'Splitting a face and propagating flips',
        pages: '1–2',
        body: [
          'When new site p lands inside triangle abc, split abc into three triangles pab, pbc, pca (or split two triangles into four if p lands on an edge). Only edges OPPOSITE p might now be illegal!',
          'Push those opposite edges onto a stack. Pop an edge uv: if the neighbor vertex w across uv lies inside circumcircle(p, u, v), flip uv to pw and push the TWO newly exposed edges uw and wv (both now opposite p!) onto the stack. Every newly created triangle contains p.',
        ],
        takeaway:
          'Key invariant: every triangle created during p’s insertion is incident to p, and legalizing only checks edges opposite p until the stack empties.',
      },
      {
        title: 'History DAG for point location',
        pages: '2',
        body: [
          'Just like Lecture 6’s trapezoidal map, keep a history DAG recording every triangle ever born: a 1-to-3 split gives the old triangle 3 children; a 2-to-2 edge flip links BOTH retired triangles to BOTH replacement triangles (shared children → DAG!).',
          'To locate the next site p, start at the dummy root triangle and step down to a child containing p until hitting a current leaf triangle.',
        ],
        takeaway:
          'History DAG nodes have out-degree ≤ 3 (split) or 2 (flip); current Delaunay triangles are the leaves.',
      },
      {
        title: 'Backward analysis of the history',
        pages: '2–3',
        body: [
          'Why is total structural work O(n) in expectation? Fix the unordered first r real sites: by Euler’s formula, the average vertex degree in a planar triangulation is < 6. So the uniformly random r-th site has expected final degree k < 6, creating only 2k − 3 = O(1) new triangles in that round!',
          'Why is total point-location work O(n log n) in expectation? Charge every visited history triangle to a "circumdisk conflict" with a future site. Backwards analysis shows expected new conflicts created at round r are O((n − r)/r), which sums over r = 1…n to O(n log n)!',
        ],
        takeaway:
          'Expected O(1) new triangles per insertion (avg planar degree < 6) ⇒ O(n) expected DAG space; expected O(n log n) total location work via conflict charging.',
        proof: [
          'Every triangle ever inspected along a future site q’s search path either contains q directly or flips away to a triangle whose old circumdisk contained q—so q conflicts with that triangle’s circumdisk.',
          'Fix the unordered r-site prefix. A current triangle was born at round r only if one of its 3 vertices arrived last (probability ≤ 3/r). Averaging over all prefixes, total conflicts on current triangles equal (n − r)·E[K], where K is the number of old triangles destroyed by step r + 1.',
          'Looking backwards from r + 1 sites, the last site has expected degree < 6, so E[K] = O(1). Thus round r’s expected conflict charge is O((n − r)/r), summing over r = 1…n to O(n log n).',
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
          'The minimum enclosing disk (MED) of a planar point set is unique and is completely pinned down by at most 3 points on its boundary: either 2 points forming a diameter (e.g., an obtuse triangle’s longest side) or 3 points forming a circumcircle.',
          'Welzl’s recursive algorithm solves the generalized subproblem D(P, R): find the smallest disk containing P ∪ R with every point of R forced onto the boundary. The magic Boundary Lemma: if you remove point p and p lands OUTSIDE the optimal disk D(P \\ {p}, R), then p MUST lie on the boundary of D(P, R)!',
        ],
        takeaway:
          'Boundary Lemma: if removing p shrinks the enclosing disk (so p falls outside), then p is guaranteed to sit on the boundary of the full optimal disk!',
        proof: [
          'Suppose for contradiction that p fell outside D(P \\ {p}, R) yet sat strictly INSIDE the full optimum D(P, R). Slide the center of D(P, R) a tiny fraction toward the center of D(P \\ {p}, R) while adjusting the radius linearly.',
          'Every point of P \\ {p} stays covered, every forced boundary site in R stays on the boundary (with strictly smaller radius), and because p started strictly inside, a small enough step keeps p inside too—contradicting optimality of D(P, R)!',
        ],
      },
      {
        title: 'Randomized boundary recursion',
        pages: '1',
        body: [
          'Shuffle P uniformly at random and call D(P, ∅). Base cases: return circumdisk(R) as soon as |R| = 3; or if P is empty, return the empty disk (|R| = 0), radius-0 disk (|R| = 1), or diameter disk (|R| = 2).',
          'Otherwise pop the last point p, solve D(P \\ {p}, R) first, and ONLY make a second recursive call D(P \\ {p}, R ∪ {p}) if p falls outside! Because at most j = 3 − |R| remaining points belong to the final boundary, that expensive second call fires with probability ≤ j / n.',
        ],
        takeaway:
          'Expected O(n) time in 2D! Specifically, solving the 3-level recurrence gives at most 10n expected containment checks at the top level.',
        proof: [
          'Let T_j(n) be the expected checks with n remaining points and j = 3 − |R| free boundary slots. We always solve size n − 1, do 1 check, and recurse with j − 1 slots with probability ≤ j/n: T_j(n) ≤ T_j(n − 1) + 1 + (j/n)T_{j−1}(n − 1).',
          'Unrolling bottom-up: T₀(n) = 0 ⇒ T₁(n) ≤ n ⇒ T₂(n) ≤ 3n ⇒ T₃(n) ≤ 10n. Thus Welzl’s algorithm runs in expected linear O(n) time!',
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
          'In high dimension d, Welzl’s exact algorithm suffers from a d! factor because up to d + 1 points can define the boundary sphere. If we allow a tiny (1 + ε) radius error, a "coreset" of only O(1/ε²) input points—COMPLETELY independent of n and d!—already approximates the minimum enclosing ball!',
          'Key geometric fact (Boundary Witness): pass ANY hyperplane through the optimal ball’s center o. Both closed half-spaces MUST contain at least one boundary input point at distance r* (equivalently, o lies in the convex hull of the boundary points).',
        ],
        takeaway:
          'In ANY dimension d, the optimal center o cannot be nudged in any direction—so every closed half-space through o contains at least one boundary witness at distance r*.',
        proof:
          'If every boundary point sat strictly on one side of a hyperplane through o, nudging o slightly toward that side would bring every boundary point strictly closer while keeping all finitely many interior points inside—producing a strictly smaller enclosing ball, impossible!',
      },
      {
        title: 'The constructive coreset',
        pages: '1',
        body: [
          'Start with any point x and its farthest point y, setting core S = {x, y}. Repeatedly compute the exact MEB of S: if expanding its radius by (1 + ε) already covers all n input points, stop and return it! Otherwise, add a farthest uncovered point to S and repeat.',
          'Why does this stop in ≤ 64/ε² rounds? Every time a point sits farther than (1 + ε)r_i from the current core center, adding it forces the new core radius to jump by a multiplicative factor of at least (1 + ε²/16). Since r₀ ≥ diam/4 and r_i ≤ diam, only O(1/ε²) jumps can happen!',
        ],
        takeaway:
          'Each uncovered violator boosts the core radius by ≥ (1 + ε²/16), capping coreset size at O(1/ε²) regardless of n or d!',
        proof: [
          'Suppose the new violator lies > (1 + ε)r from old center c. Case 1: the new center moves by ≤ εr/2 → by triangle inequality the violator is still > (1 + ε/2)r away, so the new radius jumps big. Case 2: the center moves by > εr/2 → by the Boundary Witness lemma, some old core boundary point b sits behind c (angle ≥ 90°), so by Pythagoras its new distance is ≥ √(r² + (εr/2)²) ≥ (1 + ε²/16)r!',
          'Since r₀ ≥ diam/4, every failure adds at least ε²·diam/64 to the radius, so at most 64/ε² points can ever be added before the (1 + ε)-expanded ball covers everything.',
        ],
      },
      {
        title: 'Computing the core ball',
        pages: '2',
        body: [
          'The minimum enclosing ball is a convex Second-Order Cone Program (SOCP): minimize r subject to ‖c − pᵢ‖ ≤ r. Solving each tiny O(1/ε²)-point core approximately using interior-point methods (with δ = O(ε²)) yields a fast total runtime of O(nd/ε + (d²/ε^1.5)(1/ε + d) log(1/ε)).',
        ],
        takeaway:
          'Compare Lecture 14’s coreset algorithm (SOCP on O(1/ε²) core points) with Review 19’s elementary farthest-point averaging c_{i+1} = (i c_i + p)/(i + 1) (O(nd/ε²) with zero SOCP solver!).',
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
          'To build a 3D convex hull of n points (no 4 coplanar) in O(n log n) expected time, shuffle the points, start with a tetrahedron on the first 4, and add the remaining points one by one.',
          'When an exterior point p arrives, imagine standing at p and looking at the old hull: every triangular face you can "see" (positive signed volume) gets deleted! The loop of edges bordering the visible patch and the hidden surviving faces is the "horizon". Connecting p to every horizon edge stitches a new cone of triangles that closes the hull.',
        ],
        takeaway:
          'One 3D hull insertion = delete all faces visible from p + connect p to every horizon edge (between 1 visible face and 1 hidden face).',
        proof:
          'Slice perpendicular to a horizon edge e: the two old face planes (one visible f, one hidden g) form a wedge containing the old hull, and p sits outside f but inside g. The new plane through e and p still keeps the entire old wedge on its inner side, so triangle ep is a valid supporting facet of the new hull.',
      },
      {
        title: 'Bidirectional conflict lists',
        pages: '1',
        body: [
          'Scanning all faces for every point would take O(n²). Instead, maintain a two-way conflict graph: each current face f stores list L(f) of future points that see it, and each future point q stores the list of current faces it sees (with cross-pointers for O(1) deletion).',
          'When a new triangle h is built on horizon edge e (formerly shared by deleted visible face f and surviving face g), which future points could possibly see h? ONLY points already in L(f) ∪ L(g)! That local union avoids scanning the rest of the point set.',
        ],
        takeaway:
          'Never scan all future points for a new horizon triangle h: every point seeing h MUST already sit in L(f) ∪ L(g) of the two old faces sharing horizon edge e!',
      },
      {
        title: 'Expected cost and triangle-pair charging',
        pages: '1–2',
        body: [
          'By backwards analysis and Euler’s formula (average planar vertex degree < 6), inserting the r-th random point creates only O(1) new faces in expectation—so total structural changes are O(n) across the whole algorithm!',
          'To bound conflict-list scans, charge scanning L(f) ∪ L(g) to the adjacent face pair (f, g) that disappears at the horizon. Since a pair has ≤ 4 defining vertices and its conflict list only shrinks over time, summing birth weights over all steps yields O(n log n) expected total time.',
        ],
        takeaway:
          'Randomized 3D convex hull runs in O(n log n) expected time and O(n) expected faces—and via paraboloid lifting (Lecture 11) and duality (Review 21), it also computes 2D Delaunay triangulations and 3D upper envelopes in O(n log n)!',
        proof: [
          'Assign each adjacent face pair weight w = |L(f) ∪ L(g)|. When it dies on a horizon, scanning it costs O(1 + w), bounded by its weight at BIRTH because future sites are only consumed, never added.',
          'Conditioned on the first r points, a pair was born at step r with probability ≤ 4/r (one of its ≤ 4 vertices came last) and dies at step r + 1 with probability w/(n − r). Charging each death at step d ≤ 4n/(d − 1) ≤ 4n/b (where b is its birth step) and summing over O(1) expected births per step gives O(n Σ 1/b) = O(n log n).',
        ],
      },
    ],
  },
]
