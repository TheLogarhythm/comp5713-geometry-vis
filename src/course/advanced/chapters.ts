import type { Chapter } from '../types'

export const chapters: Chapter[] = [
  {
    number: 16,
    examples: ['compressed-quadtree', 'approximate-neighbor'],
    sections: [
      {
        title: 'From exact to approximate neighbors',
        pages: '1',
        body: [
          'Given a query q with true nearest distance d*, a (1 + ε)-approximate nearest neighbor (ANN) is any site within distance (1 + ε)d*. In 2D, a Voronoi diagram + point location finds the EXACT nearest neighbor in O(log n) time and O(n) space.',
          'Why do we need approximation in higher dimensions d? Because a d-dimensional Voronoi diagram can explode to Θ(n^⌈d/2⌉) space! Allowing a small ε distance slack lets a simple quadtree-based index keep O(n) space.',
        ],
        takeaway:
          'Exact nearest neighbor in ℝᵈ suffers from Θ(n^⌈d/2⌉) Voronoi size; (1 + ε)-ANN keeps linear O(n) space using compressed quadtrees.',
      },
      {
        title: 'Compress a spatial subdivision',
        pages: '1',
        body: [
          'Put all points in a bounding square and recursively split any square with ≥ 2 points into 4 equal subsquares (2ᵈ in ℝᵈ). Empty children are discarded. Because two very close points could cause arbitrarily deep unary chains, we COMPRESS the tree by bypassing every internal node that has only 1 occupied child!',
          'Each surviving branching node and leaf stores its exact original square box. Compression guarantees at most 2n − 1 total nodes (O(n) space), though the height can still be Ω(n) in the worst case (see Review 22)!',
        ],
        takeaway:
          'Compression guarantees O(n) NODES (every internal node has ≥ 2 children ⇒ ≤ n − 1 internal nodes), NOT O(log n) height! Use centroid decomposition (Review 23) for O(log n) point location.',
        proof:
          'With n leaves and I internal nodes, a tree has n + I − 1 edges. Since every internal node in a compressed quadtree has ≥ 2 children, there are at least 2I edges, giving 2I ≤ n + I − 1 ⇒ I ≤ n − 1. Height is NOT bounded by log n: peeling off one point per level along a diagonal leaves n − 1 branching nodes in a single chain.',
      },
      {
        title: 'Search by distance to a box',
        pages: '1–2',
        body: [
          'Run best-first search with a min-heap ordered by the Euclidean distance from q to each unvisited box. Pop the closest box, test its stored representative site to tighten the best distance D found so far, and push its occupied children.',
          'Early stopping rule: let R be the smallest box distance left in the heap. As soon as D ≤ (1 + ε)R, STOP and return your current best site! Every unvisited site sits inside some queued box at distance ≥ R, so d* ≥ R ⇒ D ≤ (1 + ε)d*!',
        ],
        takeaway:
          'Stopping certificate: D ≤ (1 + ε)R immediately proves D ≤ (1 + ε)d* because the true nearest site (if not yet seen) must lie inside some box still in the heap at distance ≥ R.',
        proof:
          'Track the true nearest site p* (at distance d*). Whenever its box is popped, either we just checked p* itself (so D = d*), or one of its pushed children still contains p*—meaning that child’s box distance is ≤ d*, forcing the heap minimum R ≤ d*. Therefore D ≤ (1 + ε)R ≤ (1 + ε)d*.',
      },
      {
        title: 'Why the dimension appears in the bound',
        pages: '2',
        body: [
          'How many boxes can be popped before stopping? By a volume-packing argument, at most O(1/εᵈ) maximal disjoint boxes can touch the radius-R ball around q without already triggering the stopping condition—and each has at most h ancestors, giving O(h / εᵈ) cell visits (or O((1/εᵈ) log n) with balanced tree height)!',
        ],
        takeaway:
          'Volume packing argument: every popped box before stopping must span width ≥ εR inside a radius-O(R) ball, so at most O(1/εᵈ) disjoint boxes fit!',
        proof: [
          'Let R be the distance to the last opened box. Every earlier opened box touched the ball B(q, R), yet its representative was farther than (1 + ε)R (or we would have stopped!). Thus each earlier box must cross the shell of thickness εR, containing a sub-cube of side Ω(εR) inside B(q, (1 + ε)R).',
          'Consider only the maximal (deepest opened) such boxes: their interiors are pairwise disjoint, so dividing the outer ball’s volume O(Rᵈ) by one sub-cube’s volume Ω((εR)ᵈ) bounds them by O(1/εᵈ). Adding their ≤ h ancestors gives O(h / εᵈ) total visits.',
        ],
      },
    ],
  },
  {
    number: 17,
    examples: ['well-separated-pairs', 'geometric-spanner'],
    sections: [
      {
        title: 'One pair represents many connections',
        pages: '1',
        body: [
          'There are Θ(n²) pairs of sites in a point set—too many to inspect one by one! A c-Well-Separated Pair Decomposition (c-WSPD) compresses ALL Θ(n²) pairs into just O(cᵈ n) cluster pairs (A, B) such that (1) every ordered pair of distinct sites (x, y) is covered by exactly one pair (A, B), and (2) the two clusters are far apart compared to their sizes: dist(A, B) ≥ c · max{diam(A), diam(B)}.',
          'Intuitively, from any point in A, the entire cluster B looks like one tiny distant dot—so a single edge between representatives approximates all |A|·|B| connections at once!',
        ],
        takeaway:
          'WSPD compresses Θ(n²) point pairs into O(n) cluster pairs (for fixed c, d) with dist(A, B) ≥ c · max{diam(A), diam(B)}.',
      },
      {
        title: 'Extract pairs from a compressed quadtree',
        pages: '1–2',
        body: [
          'Build a compressed quadtree on P (storing tight bounding squares at each node) and run a simple recursive pairing routine starting at (root, root): ignore a singleton paired with itself; if the pair (u, v) is already well-separated, output (u, v); otherwise split whichever side has the LARGER square into its children and recurse!',
          'Because we always split the larger side, both sides stay balanced in scale, and distinct singletons have diameter 0 so they are automatically accepted.',
        ],
        takeaway:
          'WSPD extraction rule: if (u, v) isn’t well-separated yet, ALWAYS split the cluster with the LARGER diameter/box!',
        proof:
          'Follow any specific ordered pair (x, y) from (root, root). Every time the cluster holding x splits, x falls into exactly one child; same for y. So (x, y) follows one unique recursion branch until it is accepted (at latest when both clusters shrink to singletons {x}, {y}). Thus every ordered pair is covered exactly once.',
      },
      {
        title: 'Size and construction time',
        pages: '1–2',
        body: [
          'Why are there only O(c² n) pairs in 2D (and O(cᵈ n) in ℝᵈ)? Charge each emitted pair to the failed split right before it. When a square u of side ℓ fails the separation test against partner v (of side ≤ ℓ), v must sit within distance O(cℓ) of u—and a grid-packing argument proves only O(c²) such partners can ever be tested against u!',
          'Summing O(c²) partners over the ≤ 2n − 1 nodes of the compressed quadtree gives O(c² n) total pairs, built in O(n log n + c² n) time.',
        ],
        takeaway:
          'For fixed separation c and fixed dimension d, a WSPD has O(n) pairs and builds in O(n log n) time.',
        proof: [
          'Whenever square u of side ℓ is split against partner v, we have side(v) ≤ ℓ and dist(u, v) < √2 cℓ, so v lies inside an O(cℓ)-wide neighborhood around u.',
          'If side(v) < ℓ, then v’s parent had side ≥ ℓ (because we always split the larger side!), so distinct smaller partners cannot share the same grid cell of side ℓ/2. Only O(c²) cells of side ℓ or ℓ/2 fit in the O(cℓ) neighborhood around u. Thus each of the O(n) quadtree nodes splits against O(c²) partners, creating O(c² n) pairs total.',
        ],
      },
      {
        title: 'Build a Euclidean spanner',
        pages: '2–3',
        body: [
          'Choose separation c = 4(1 + ε)/ε and connect ONE arbitrary representative a ∈ A to ONE representative b ∈ B for every WSPD pair (A, B). This sparse graph has only O(n) edges, yet between EVERY pair of sites (x, y) it contains a path of length ≤ (1 + ε)‖x − y‖!',
          'Running Kruskal’s MST on this O(n)-edge spanner immediately computes a (1 + ε)-approximate Euclidean MST in O(n log n) time (Review 26).',
        ],
        takeaway:
          'Set c = 4(1 + ε)/ε + 1 representative edge per WSPD pair ⇒ O(n)-edge (1 + ε)-spanner ⇒ Kruskal gives a (1 + ε)-approximate EMST in O(n log n)!',
        proof: [
          'Induct on the distance D = ‖x − y‖. Take the pair (A, B) covering (x, y) with representatives a ∈ A, b ∈ B. By separation, ‖x − a‖ ≤ D/c < D and ‖b − y‖ ≤ D/c < D, so by induction G has paths x ⇝ a and b ⇝ y of stretch ≤ t = 1 + ε.',
          'Concatenating x ⇝ a — b ⇝ y and using ‖a − b‖ ≤ D + ‖x − a‖ + ‖b − y‖ gives total length ≤ D + (t + 1)(2D/c) ≤ D(1 + 4t/c) = (1 + ε)D for c = 4t/ε. At the smallest distance D, Review 24 forces singletons (x = a, y = b), anchoring the base case.',
        ],
      },
    ],
  },
  {
    number: 18,
    examples: ['directional-shortest-path', 'elliptic-steiner-spacing'],
    sections: [
      {
        title: 'Travel time inside a face',
        pages: '1',
        body: [
          'A triangulated free region can contain polygonal obstacles. In triangle f, a compact convex set Bf contains the origin in its interior and describes displacements achievable in one unit of time. The cost from p to q is the smallest λ ≥ 0 with q − p in λBf.',
          'The gauge satisfies the triangle inequality and can distinguish forward from reverse travel. When one face gauge prices every segment, a direct chord minimizes travel cost by the triangle inequality. On a shared edge, take the smaller of the two incident-face costs. With a radius-1/ρ disk inside Bf and Bf inside the unit disk, ‖pq‖ ≤ cost(pq) ≤ ρ‖pq‖.',
        ],
        proof:
          'Suppose the old chord runs from q to r and the rounded chord from p to s in the same triangle. Traveling p→q→r→s costs at most ρ‖p−q‖ + cost(qr) + ρ‖r−s‖ in that face. The straight chord p→s costs at most this by the triangle inequality. If both links run along one shared edge, use the incident face that prices q→r most cheaply. The boundary cost for p→s is at most what that face charges. This keeps the directions of all four points in the comparison.',
      },
      {
        title: 'Restrict an approximately optimal path',
        pages: '1–2',
        body: [
          'A k-link path has at most k links, each a triangle chord or an edge-contained segment. Let n be the number of triangulation vertices, k ≥ 2n − 4 and L the Euclidean geodesic length between source and destination. Use triangulation vertices as endpoints (split a containing face if needed). The benchmark is the infimum of the costs of admissible k-link paths.',
          'For 0 < ε < 1, a path within 1 + ε/3 of the k-link infimum has cost at most 4ρL/3. It lies inside the ellipse with the endpoints as foci and sum of focal distances at most 4ρL/3.',
        ],
        proof: [
          'Choose a shortest Euclidean path with as few links as possible after splitting at triangle edges. If it used the same triangle twice, the segment joining its first entry to its last exit would stay in that triangle. This shortcut is no longer and uses fewer links.',
          'Thus the path needs at most one link per triangle, hence at most 2n−4 links. Its cost is at most ρL, so the chosen near-optimal path costs at most (1+ε/3)ρL ≤ 4ρL/3. At any point x along it, the straight distances from the source to x and from x to the destination sum to at most the path length. That length is at most its cost, putting x inside the stated ellipse.',
        ],
      },
      {
        title: 'Sample edge crossings and search a directed graph',
        pages: '2–3',
        body: [
          'Use spacing δ = εL/(6ρk) on edge portions inside the ellipse. Include triangulation vertices and enough interior samples that every relevant nonvertex crossing lies within δ of a sample on the same edge. Within each face connect every ordered pair of boundary nodes with a directed edge of the appropriate travel cost. Run Dijkstra from source to destination.',
          'Uniform sampling gives O(nkρ²/ε) graph vertices and O(nk²ρ⁴/ε²) edges. The shortest graph path costs at most (1 + ε) times the cost of every k-link competitor. The graph optimum may itself use more than k links.',
        ],
        proof: [
          'Round each nonvertex crossing to an interior sample on the same edge, within δ. Keep the original vertices. Consecutive rounded points can still be joined in the same triangle or along the same edge. Moving the two ends of one directed link adds at most 2ρδ to its cost. Over at most k links, the total increase is at most 2ρkδ=εL/3.',
          'Let C be the best k-link cost. Every such path has length at least L and cost at least its length, so L≤C. The rounded path costs at most (1+ε/3)C+εC/3 ≤ (1+ε)C, and Dijkstra can only improve on it.',
        ],
      },
      {
        title: 'Space Steiner points by elliptic band',
        pages: '3',
        body: [
          'Nest ellipses Eᵢ with focal-distance bound 4ρL/(3·2ⁱ), through i = ⌈log₂ρ⌉. Insert every edge–ellipse crossing. In Eᵢ outside Eᵢ₊₁, use spacing δᵢ = εL/(2ⁱ⁺¹·6k). The outer bands tolerate larger gaps.',
          'Using log(2ρ) to include ρ = 1, the refined graph has O(nkρ log(2ρ)/ε) vertices and O(nk²ρ² log²(2ρ)/ε²) edges. A heap-based shortest path search costs O(E log V).',
        ],
        proof: [
          'Let j be the deepest ellipse containing the whole near-optimal path. Every crossing can be rounded within δⱼ because the deeper bands use even closer samples. Summing over the links adds at most 2ρkδⱼ=ερL/(3·2ʲ⁺¹).',
          'If a point of the path is outside the next ellipse, the sum of its distances to the endpoints exceeds 4ρL/(3·2ʲ⁺¹). The path costs at least that much, so the added cost is at most ε/4 of its cost. In the innermost band use cost ≥ L and 2ʲ ≥ ρ instead. Multiplying the rounding factor by the initial factor 1+ε/3 gives at most 1+ε.',
          'For the size bound, an edge has length O(ρL/2ⁱ) in band i and spacing proportional to εL/(2ⁱk), so that band needs O(kρ/ε) samples on the edge.',
        ],
      },
    ],
  },
  {
    number: 19,
    examples: ['nn-crust'],
    sections: [
      {
        title: 'When do point samples determine a curve?',
        pages: '1',
        body: [
          'The unknown object is a collection of disjoint smooth closed planar curves. Reconstruction must join precisely the consecutive sample pairs on each component. A narrow gap or a sharp bend can make sparse samples ambiguous.',
          'An empty medial ball touches the curves in at least two places and contains no curve point in its interior. The centers form the medial axis. At a curve point x, the local feature size f(x) is its distance to that axis. An ε-sample supplies some site within εf(x) of every curve point.',
          'Sampling density is a hypothesis about the underlying curves. A finite reconstruction does not establish the hypothesis by itself.',
        ],
      },
      {
        title: 'NN-Crust in two passes',
        pages: '2',
        body: [
          'First form an undirected edge from each sample to its nearest neighbor. Freeze this edge set N. For every site of degree one in N, find its nearest site making an angle strictly greater than 90° with its incident ray. Add this second edge, then take the union.',
          'The obtuse-angle test is a negative dot product. Brute-force candidate scans take O(n²) time. The lecture also gives an O(n log n) bound using Voronoi and Delaunay techniques.',
        ],
      },
      {
        title: 'Feature size controls distances and tangents',
        pages: '2–3',
        body: [
          'Local feature size is 1-Lipschitz, so |f(p) − f(q)| ≤ ‖p − q‖. If a disk meets the curve in more than one connected arc, the disk reaches the medial axis. These properties bound the distance between adjacent samples by [2ε/(1 − ε)] min{f(p), f(q)}.',
          'In the reconstruction regime 0 < ε < 1/3, a chord joining adjacent samples makes an angle at most arcsin(ε/(1 − ε)) with a tangent direction at its endpoint.',
        ],
        proof: [
          'Moving from p to x can change the distance to the medial axis by at most ‖p−x‖, by the triangle inequality. On the sample-free arc between adjacent p and q, choose x equally far from both. The disk centered at x reaching its nearest sample has radius at most εf(x). It misses the medial axis, so it meets just one local arc. To reach a sample on that arc it must reach p or q, hence both, at distance d≤εf(x).',
          'Thus f(p) and f(q) are at least f(x)−d≥(1−ε)f(x), and ‖p−q‖≤2d gives the chord bound.',
          'For the angle θ to the tangent at p, the empty tangent ball of radius f(p) on the side of the tangent containing q gives 2f(p)sin θ≤‖p−q‖. Substitution gives the stated angle.',
        ],
      },
      {
        title: 'Why the obtuse neighbor is the other neighbor',
        pages: '3',
        body: [
          'For an ε-sample with 0 < ε < 1/3, NN-Crust connects precisely the adjacent samples. First-pass edges are short enough to stay within the local arc. At a site with one known neighbor, the other true neighbor makes an eligible obtuse angle.',
        ],
        proof: [
          'At p each true neighbor is closer than f(p), since 2ε/(1−ε)<1. A disk centered at p of radius less than f(p) meets only one local arc. In the first pass, reaching any nonadjacent sample on that arc would require reaching an intervening sample first.',
          'In the second pass, the two true neighbors lie near opposite tangent directions. The angle between their chords is at least π−2 arcsin(ε/(1−ε)), greater than 90°. The missing neighbor therefore qualifies. Within its distance, points on the known neighbor’s side lie in the same narrow tangent cone and make an acute angle with the known chord. On the other side the local arc reaches the missing neighbor first. Thus the nearest eligible site supplies the other true edge.',
        ],
      },
    ],
  },
  {
    number: 20,
    examples: ['learned-bucket-sort'],
    sections: [
      {
        title: 'Sorting repeated product-distribution inputs',
        pages: '1',
        body: [
          'Each coordinate xᵢ is drawn independently from its own fixed but unknown distribution. Training uses independent instances from this product distribution. Let Hₛ be the entropy of the permutation induced by sorting the labeled coordinates.',
          'Identifying the permutation requires at least Hₛ binary comparisons on average. Reading and emitting n items also costs Ω(n) time, so the expected time lower bound is Ω(n + Hₛ). A self-improving algorithm spends extra time during training, then aims for this bound in its operation phase. Assume distinct keys, or order equal numerical values by their input indices consistently in training and operation.',
        ],
      },
      {
        title: 'Train intervals and coordinate-specific search trees',
        pages: '1',
        body: [
          'Pool about ln n instances, sort their values, and take every ln n-th value to form n thresholds. With the two infinite sentinels these define n + 1 left-closed, right-open intervals.',
          'In another n instances, count how frequently xᵢ lands in each interval r. Give that interval weight fᵢᵣ + 1 in the ordered search tree for coordinate i. Smoothing assigns weight even to intervals missed in training.',
        ],
      },
      {
        title: 'Distribute, sort locally, concatenate',
        pages: '1–2',
        body: [
          'On a new instance, search the appropriate coordinate’s tree for each xᵢ. Sort each bucket internally and concatenate the buckets in interval order. This last scan costs O(n).',
          'With high probability over training, every bucket has constant expected occupancy. Independence also gives a constant second moment, so even quadratic local sorting has O(n) expected total cost.',
        ],
        proof: [
          'Each bucket spans about ln n entries of the pooled training sample. If an interval had large expected occupancy in one new input, it would usually see far more than ln n entries across the training inputs. To make this precise, fix two candidate training endpoints and leave out the inputs that supplied them. The remaining counts are sums of independent indicators. A Chernoff bound makes a large shortfall unlikely even after allowing for all candidate endpoint pairs.',
          'Now fix the trained buckets. If X counts new sites in one bucket and μ=E[X], expanding X² counts single sites and pairs. The pair probabilities multiply by independence, giving E[X²]≤μ+μ²=O(1). Even a quadratic sort therefore costs O(1) on average per bucket and O(n) altogether.',
        ],
      },
      {
        title: 'Entropy and the limiting complexity',
        pages: '2',
        body: [
          'If Hᵢ is the entropy of xᵢ’s bucket, the weighted search trees use O(1 + Hᵢ) comparisons in expectation after favorable training. Concentration controls frequent buckets, while rare buckets can afford a logarithmic-depth search.',
          'The lecture’s algorithm uses O(n) training instances and O(n² log n) training time. With probability at least 1 − 1/n over training, expected operation time is O(n + Hₛ). The example instead uses an O(n³) dynamic program for each of n optimal ordered trees, giving O(n⁴) training time.',
        ],
        proof: [
          'Fix the trained thresholds. Because the input coordinates are independent, so are their bucket labels, and the joint entropy of those labels is ΣHᵢ.',
          'Imagine someone gives you the sorted permutation. Scan the input in that order alongside the ordered thresholds. Each comparison advances one of the two lists, so O(n) yes-or-no answers recover the bucket of every labeled item. Thus the permutation and O(n) additional bits describe all the bucket labels, giving ΣHᵢ≤Hₛ+O(n). Adding the O(n) expected cost of sorting and joining the buckets yields O(n+Hₛ).',
        ],
      },
    ],
  },
]
