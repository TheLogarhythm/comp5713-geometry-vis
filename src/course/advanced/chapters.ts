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
          'For a query q, let d* be the distance to its closest stored site. A (1 + ε)-approximate neighbor is any stored site within (1 + ε)d*. An exhaustive search costs O(n) per query.',
          'In the plane, construct a Voronoi diagram and a point-location structure in O(n log n) time and O(n) space. Locating q in O(log n) time identifies an exact nearest site. In dimension d, the diagram can have Θ(n^⌈d/2⌉) complexity, which motivates a different index.',
        ],
      },
      {
        title: 'Compress a spatial subdivision',
        pages: '1',
        body: [
          'Start with an axis-aligned square containing the sites and the query region. Split an occupied square into four equal children while it contains multiple distinct sites. Use a consistent convention on split boundaries.',
          'Discard empty children and bypass each chain of internal nodes with only one occupied child. The surviving branching cells and leaves store their original boxes, even across a skipped level.',
        ],
        proof:
          'Count the edges in the compressed tree. With n leaves and I internal nodes there are n+I−1 edges. Every internal node has at least two children, so the same edge count is at least 2I. Hence I≤n−1. Height is a different count. Imagine placing one site in a separate quadrant at every split while all the others continue into the same child. Every split has two occupied children and survives compression. The last site can still have n−1 ancestors.',
      },
      {
        title: 'Search by distance to a box',
        pages: '1–2',
        body: [
          'A priority queue orders unexamined cells by their minimum Euclidean distance to q. From the nearest cell, inspect a stored representative, improve the incumbent distance D if possible, and enqueue its occupied children.',
          'If R is the smallest pending lower bound, stop once D ≤ (1 + ε)R. Emptying the queue or finding a site at distance zero also certifies the result. The example displays R after enqueuing the children, so this bound applies to the next pending cell.',
        ],
        proof:
          'Follow a true nearest site through the queue. It begins inside the root. When its cell is opened, either we examine the site or one of the queued children still contains it. In the second case the distance to that child’s box is at most d*, so the smallest queued distance R is at most d* too. The stopping test gives D≤(1+ε)R≤(1+ε)d*. In the first case we already have a site at distance d*. If the queue empties, every leaf has been examined.',
      },
      {
        title: 'Why the dimension appears in the bound',
        pages: '2',
        body: [
          'For 0 < ε < 1, the lecture bounds the cell visits by O(h/ε²) in two dimensions for a compressed tree of height h (counting levels). In fixed dimension d the packing factor becomes O(1/εᵈ). A modified tree can give logarithmic height.',
          'The example explicitly sorts its frontier and stores subtree membership lists and replay frames. The node and cell-visit bounds describe the geometric structure and search; these additional operations have their own costs.',
        ],
        proof: [
          'Let R be the distance to the last box opened. All earlier boxes touched the disk of radius R about q, since boxes open in order of increasing distance. Yet their tested sites were farther than (1+ε)R, or the search would have stopped before this box. Each earlier square therefore spans a gap of at least εR. Near its contact with the disk it contains a square of area proportional to (εR)² inside the expanded disk.',
          'Count only earlier boxes with no earlier descendant. Their interiors are disjoint, so their pieces fit into a disk of area O(R²), giving O(1/ε²) boxes. All other earlier boxes are their ancestors, at most h per box. If R=0, at most four interior-disjoint squares touch q. In d dimensions the same volume comparison gives O(h/εᵈ) visits.',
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
          'For c ≥ 1, a c-WSPD covers each ordered pair of distinct sites exactly once with a cluster pair (A,B), and d(A,B) ≥ c max{diam A, diam B}. Cluster distance is the minimum distance between their members. Reversing a cluster pair covers the opposite orientation.',
          'A representative edge can serve many endpoint pairs when the clusters are small compared with their separation. This trades a complete Euclidean graph for a sparse one with bounded stretch.',
        ],
      },
      {
        title: 'Extract pairs from a compressed quadtree',
        pages: '1–2',
        body: [
          'Store each cluster S(v) in its quadtree square R(v) of side ℓᵥ and retain a tight enclosing square. Start with the root paired with itself and ignore a singleton paired with itself. For the square-based construction, use the stored cell side as a cluster’s width, with width zero once it contains a single site. Accept a pair when the gap between its tight squares is at least √2 c times the larger width. Two distinct singleton sites always pass. If the test fails, split the side with larger width.',
          'The example enumerates unordered pairs between sibling subtrees, then applies the same recursive partition principle. It uses the gap between tight rectangles and compares it with c times the larger rectangle diagonal. When the test fails, it splits the cluster with the larger diagonal. A singleton’s tight rectangle is a point, with diagonal zero. The displayed padded outlines make singleton cells visible.',
        ],
        proof:
          'Follow one ordered pair of distinct sites x,y, starting at the root pair. Each time the algorithm splits the cluster containing x, exactly one child still contains x. The same holds on y’s side. So exactly one branch keeps this pair, and it reaches an accepted pair at the latest when both clusters are singletons. The acceptance test is safe because the gap between the boxes is a lower bound on every distance across the clusters, while each box diagonal bounds all distances within it.',
      },
      {
        title: 'Size and construction time',
        pages: '1–2',
        body: [
          'A compressed quadtree has at most 2n − 1 nodes. Direct construction can take quadratic time; the lecture uses an O(n log n) construction. Its extraction analysis gives O(c²n) node pairs in the plane.',
          'For fixed c this yields an O(n)-size decomposition in O(n log n) time. The constants grow when stronger separation is required.',
        ],
        proof: [
          'Fix a quadtree square u of side ℓ when it is split. Its partner has width at most ℓ, taking a singleton’s width to be zero. The separation test failed, so the tight boxes are less than √2 cℓ apart. Both clusters therefore have points within O(cℓ) of u.',
          'Now draw the quadtree grid of side ℓ/2. For a smaller partner, its parent was split earlier against u or an ancestor of u, so that parent had side at least ℓ. Two different smaller partners cannot have sites in the same grid cell. Their branching square would lie inside that cell, below the scale at which their parents were split. Partners of width exactly ℓ occupy distinct side-ℓ squares.',
          'Only O(c²) cells of either size fit in the O(cℓ)-wide neighborhood. Thus u is split against O(c²) partners and creates at most four child pairs per split. Summing over O(n) possible nodes u gives O(c²n) pairs.',
        ],
      },
      {
        title: 'Build a Euclidean spanner',
        pages: '2–3',
        body: [
          'A t-spanner has a graph path of length at most t‖x − y‖ for every pair x,y, with Euclidean edge weights. For ε > 0 choose c = 4(1 + ε)/ε and connect one representative from each cluster in every accepted pair.',
        ],
        proof: [
          'Take two sites x and y at distance D and find the cluster pair that covers them. The representative a on x’s side is within D/c of x. The same holds for b and y on the other side. Both distances are smaller than D, so by induction we can reach a from x and y from b with stretch at most 1+ε. A zero-length leg needs no edge.',
          'Between a and b use the representative edge. By the triangle inequality it costs at most D+‖x−a‖+‖b−y‖. The entire route therefore costs at most D+2(2+ε)D/c ≤ (1+ε)D. At the smallest positive distance, both short legs must be zero, starting the induction.',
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
