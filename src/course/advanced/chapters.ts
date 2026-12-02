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
          'Every internal node now has at least two children and there are n point leaves. At most n − 1 internal nodes survive. Compression gives O(n) size, while a sequence of nested clusters can still force height Θ(n).',
      },
      {
        title: 'Search by distance to a box',
        pages: '1–2',
        body: [
          'A priority queue orders unexamined cells by their minimum Euclidean distance to q. From the nearest cell, inspect a stored representative, improve the incumbent distance D if possible, and enqueue its occupied children.',
          'If R is the smallest pending lower bound, stop once D ≤ (1 + ε)R. Emptying the queue or finding a site at distance zero also certifies the result. The example displays R after enqueuing the children, so this bound applies to the next pending cell.',
        ],
        proof:
          'Every unexamined site belongs to a pending cell. If the true nearest site is still there, R ≤ d*. If it has already been examined, the incumbent already attains d*. Both cases imply the required inequality.',
      },
      {
        title: 'Why the dimension appears in the bound',
        pages: '2',
        body: [
          'For 0 < ε < 1, the lecture bounds the cell visits by O(h/ε²) in two dimensions for a compressed tree of height h (counting levels). In fixed dimension d the packing factor becomes O(1/εᵈ). A modified tree can give logarithmic height.',
          'The example explicitly sorts its frontier and stores subtree membership lists and replay frames. The node and cell-visit bounds describe the geometric structure and search; these additional operations have their own costs.',
        ],
        proof:
          'Consider the search radius at its last iteration. Relevant cells intersect the search disk and contain representatives whose distances had prevented stopping. Interior-disjoint cells at the relevant scale consume Ω(ε²R²) area each inside an O(R²) disk. Charging remaining cells along ancestor chains introduces the factor h.',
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
          'Store each cluster S(v) in its quadtree square R(v) of side ℓᵥ and retain a tight enclosing square. The lecture starts with the root paired with itself. Accept distinct singleton pairs immediately, or accept when the gap between tight squares is at least √2 c max{ℓᵤ,ℓᵥ}. Otherwise expand the larger square.',
          'The example enumerates unordered pairs between sibling subtrees, then applies the same recursive partition principle. It uses the gap between tight rectangles and their diagonals as conservative bounds. The displayed padded outlines make singleton cells visible.',
        ],
        proof:
          'Splitting a cluster partitions its Cartesian product with the other cluster into disjoint products. Each distinct site pair descends to exactly one accepted product. The bounding-box distance underestimates point separation and a box diagonal bounds cluster diameter.',
      },
      {
        title: 'Size and construction time',
        pages: '1–2',
        body: [
          'A compressed quadtree has at most 2n − 1 nodes. Direct construction can take quadratic time; the lecture uses an O(n log n) construction. Its extraction analysis gives O(c²n) node pairs in the plane.',
          'For fixed c this yields an O(n)-size decomposition in O(n log n) time. The constants grow when stronger separation is required.',
        ],
        proof:
          'Charge an expansion to a node at its dyadic scale. Before separation, a partner at comparable scale must lie in an O(cℓ)-wide neighborhood of a side-ℓ cell. Interior-disjoint squares of comparable size pack only O(c²) times in that neighborhood.',
      },
      {
        title: 'Build a Euclidean spanner',
        pages: '2–3',
        body: [
          'A t-spanner has a graph path of length at most t‖x − y‖ for every pair x,y, with Euclidean edge weights. For ε > 0 choose c = 4(1 + ε)/ε and connect one representative from each cluster in every accepted pair.',
        ],
        proof:
          'For x∈A and y∈B, let a,b be the representatives. Separation gives ‖xa‖,‖by‖ ≤ ‖xy‖/c. Induct on endpoint distance to bound paths x→a and b→y. Combining those paths with ab costs at most ‖xy‖ + (2 + ε)(‖xa‖ + ‖by‖), which is at most (1 + ε)‖xy‖ for the chosen c.',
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
          'Replacing a chord qr by ps changes the endpoint contributions by at most ρ(‖pq‖ + ‖rs‖). This follows by routing through q and r with the face gauge; the same estimate holds for two links along one boundary edge.',
      },
      {
        title: 'Restrict an approximately optimal path',
        pages: '1–2',
        body: [
          'A k-link path has at most k links, each a triangle chord or an edge-contained segment. Let n be the number of triangulation vertices, k ≥ 2n − 4 and L the Euclidean geodesic length between source and destination. Use triangulation vertices as endpoints (split a containing face if needed). The benchmark is the infimum of the costs of admissible k-link paths.',
          'For 0 < ε < 1, a path within 1 + ε/3 of the k-link infimum has cost at most 4ρL/3. It lies inside the ellipse with the endpoints as foci and sum of focal distances at most 4ρL/3.',
        ],
        proof:
          'Choose a Euclidean geodesic with the fewest links. Revisiting a face would allow a chord shortcut. At most 2n − 4 faces suffice and its cost is at most ρL. Every point of a competing path bounds the focal-distance sum by that path’s length, hence by its cost.',
      },
      {
        title: 'Sample edge crossings and search a directed graph',
        pages: '2–3',
        body: [
          'Use spacing δ = εL/(6ρk) on edge portions inside the ellipse. Include triangulation vertices and interior edge samples. Within each face connect every ordered pair of boundary nodes with a directed edge of the appropriate travel cost. Run Dijkstra from source to destination.',
          'Uniform sampling gives O(nkρ²/ε) graph vertices and O(nk²ρ⁴/ε²) edges. The shortest graph path costs at most (1 + ε) times the cost of every k-link competitor. The graph optimum may itself use more than k links.',
        ],
        proof:
          'Round every crossing of the nearly optimal path to an edge sample within δ. At most two endpoints move per link and there are at most k links, giving additive error ≤ 2ρkδ = εL/3. Since L lower-bounds the path cost, this becomes a multiplicative guarantee.',
      },
      {
        title: 'Space Steiner points by elliptic band',
        pages: '3',
        body: [
          'Nest ellipses Eᵢ with focal-distance bound 4ρL/(3·2ⁱ), through i = ⌈log₂ρ⌉. Insert every edge–ellipse crossing. In Eᵢ outside Eᵢ₊₁, use spacing δᵢ = εL/(2ⁱ⁺¹·6k). The outer bands tolerate larger gaps.',
          'Using log(2ρ) to include ρ = 1, the refined graph has O(nkρ log(2ρ)/ε) vertices and O(nk²ρ² log²(2ρ)/ε²) edges. A heap-based shortest path search costs O(E log V).',
        ],
        proof:
          'Take the smallest nested ellipse containing the nearly optimal path. Leaving the next inner ellipse gives a lower bound on its cost proportional to that band’s focal-distance threshold. It absorbs the largest rounding error along the path.',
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
          'Local feature size is 1-Lipschitz, so |f(p) − f(q)| ≤ ‖p − q‖. A disk meeting more than one local curve arc must reach the medial axis. These properties bound the distance between adjacent samples by [2ε/(1 − ε)] min{f(p), f(q)}.',
          'In the reconstruction regime 0 < ε < 1/3, a chord joining adjacent samples makes an angle at most arcsin(ε/(1 − ε)) with a tangent direction at its endpoint.',
        ],
        proof:
          'Distance to a fixed set is 1-Lipschitz by the triangle inequality. For adjacent samples, examine the intervening curve at a perpendicular bisector. Its nearby sample, the sampling inequality and Lipschitz continuity bound chord length. The two empty tangent medial balls trap the chord inside a cone, which gives the angle bound.',
      },
      {
        title: 'Why the obtuse neighbor is the other neighbor',
        pages: '3',
        body: [
          'For an ε-sample with 0 < ε < 1/3, NN-Crust connects precisely the adjacent samples. First-pass edges are short enough to stay within the local arc. At a site with one known neighbor, the other true neighbor makes an eligible obtuse angle.',
        ],
        proof:
          'A shorter nonadjacent candidate would force a small centered ball to meet multiple curve arcs, violating the medial-axis bound. The two adjacent chords make angle at least π − 2 arcsin(ε/(1 − ε)), which exceeds π/2 in this regime. The union therefore contains the two correct incident edges at each site.',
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
        proof:
          'Concentration for pooled independent indicator variables and a union bound over candidate boundary pairs control the expected occupancy. For independent membership indicators, E[|Sᵣ|²] ≤ E[|Sᵣ|] + E[|Sᵣ|]². A first-moment bound alone would not control sorting work.',
      },
      {
        title: 'Entropy and the limiting complexity',
        pages: '2',
        body: [
          'If Hᵢ is the entropy of xᵢ’s bucket, the weighted search trees use O(1 + Hᵢ) comparisons in expectation after favorable training. Concentration controls frequent buckets, while rare buckets can afford a logarithmic-depth search.',
          'The lecture’s algorithm uses O(n) training instances and O(n² log n) training time. With probability at least 1 − 1/n over training, expected operation time is O(n + Hₛ). The example instead uses an O(n³) dynamic program for each of n optimal ordered trees, giving O(n⁴) training time.',
        ],
        proof:
          'The independent coordinates give joint bucket entropy ΣHᵢ. Given the output permutation, merge the sorted instance and the thresholds with O(n) comparisons to recover all bucket indices. Hence ΣHᵢ ≤ Hₛ + O(n). Adding expected bucket sorting and scanning gives the stated bound.',
      },
    ],
  },
]
