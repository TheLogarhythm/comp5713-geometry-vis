import type { WorkedSolution } from './types'

export const planar: Record<number, WorkedSolution> = {
  1: {
    problem:
      'Compute the convex hull of n planar sites by divide and conquer in O(n log n) time.',
    tldr: 'Sort once by x, split in half recursively, and stitch the two hulls together in O(n) time by popping inward-facing vertices with a stack.',
    idea: 'Have every recursive call return two left-to-right lists: the lower boundary chain and the upper boundary chain. Because the left half already sits entirely to the left of the right half, merging two lower chains is just one linear stack pass—no re-sorting needed.',
    steps: [
      'Pre-sort all sites once by (x, y) and remove duplicates. Split the sorted list in half. Base case: 0 or 1 site is both its own lower and upper chain.',
      'Merge the two lower chains: concatenate L₁ followed by L₂ (already in x-order) and scan with a stack. Before pushing site c, check the top two sites a, b. While a → b → c makes a clockwise or straight turn, pop b. Then push c.',
      'Use the orientation test orient(a, b, c) = (bₓ − aₓ)(cᵧ − aᵧ) − (bᵧ − aᵧ)(cₓ − aₓ), which is positive for a left (CCW) turn and ≤ 0 for a right or straight turn.',
      'Merge the two upper chains identically, except pop b on a counterclockwise or straight turn (orient ≥ 0). At the top level, output the lower chain forward followed by the upper chain backward (listing shared endpoints once).',
    ],
    pseudocode: `chains(P):                         // P is already sorted by (x, y)
  if size(P) ≤ 1: return (P, P)
  (L₁, U₁), (L₂, U₂) ← chains(left half), chains(right half)
  return (scan(L₁ + L₂, +1), scan(U₁ + U₂, −1))

scan(sequence, sign):
  S ← empty stack
  for p in sequence:
    while size(S) ≥ 2 and sign · orient(S[−2], S[−1], p) ≤ 0:
      pop S
    push p onto S
  return S`,
    proof: [
      'Only lower-chain vertices can survive on the merged lower hull: any point strictly above a half’s lower chain is already trapped inside the union and cannot touch a bottom supporting line.',
      'Why popping works: during the lower scan, if a → b → c turns clockwise or straight, then b lies on or above the segment ac. That means b sits inside (or flat on) the merged hull and cannot be a strict lower corner, so dropping b is safe. After the scan, the edge jumping from the left half to the right half is the exact lower bridge.',
      'Vertical ties and collinear points: pre-sorting by (x, y) orders vertical segments consistently, and popping on orient = 0 removes redundant middle points on straight edges.',
    ],
    complexity:
      'In each merge, every site is pushed onto the stack once and popped at most once, so merging takes O(n) time. Thus T(n) = 2T(n/2) + O(n) = O(n log n), matching the one-time initial sort. Working space is O(n).',
    example:
      'For (0,0), (1,2), (2,1), (3,2), (4,0), the lower merge scans [(0,0), (2,1)] + [(4,0)] and pops (2,1), leaving the lower bridge (0,0)–(4,0). On the upper scan, (1,2) → (2,1) → (3,2) turns CCW, so (2,1) is popped and the upper bridge (1,2)–(3,2) survives.',
    examTips: [
      'Always sort ONCE before recursion—sorting inside each recursive call would turn the recurrence into O(n log² n).',
      'Using upper + lower chains avoids awkward cyclic indexing and handles vertical/collinear degeneracies cleanly.',
      'Remember to state both the recurrence T(n) = 2T(n/2) + O(n) and the amortized stack bound (each point pushed once, popped at most once).',
    ],
  },
  2: {
    problem:
      'Report all intersecting pairs of closed unit squares by plane sweep. The squares may have different orientations.',
    tldr: 'Sweep centers left to right, drop squares more than √2 behind the sweep line, search active centers within y ± √2, and confirm each candidate with a 4-axis overlap test.',
    idea: 'Two axis-aligned unit squares overlap if and only if |Δx| ≤ 1 and |Δy| ≤ 1. If squares can be rotated, their corners stick out up to √2/2 from their center, so any intersecting pair has centers at most √2 apart—giving a fast box filter before an exact test.',
    steps: [
      'Sort all square centers by (x, ID). Keep an expiry queue (ordered by x) and a balanced BST (ordered by (y, ID)) of currently active centers.',
      'When center S arrives, pop and delete every older center with q.x < S.x − √2 from both the queue and the y-tree (use cutoff 1 instead of √2 if squares are axis-aligned).',
      'Range-search the y-tree for all active centers T with S.y − √2 ≤ T.y ≤ S.y + √2. For axis-aligned squares, report every hit directly. For rotated squares, test S and T by projecting their corners onto the 2 edge normals of S and 2 edge normals of T; report (T, S) iff all 4 projection intervals overlap.',
      'Insert S into both the expiry queue and the y-tree. Every intersecting pair is found exactly once—when its right-most center arrives.',
    ],
    pseudocode: `sort centers by (x, ID)
for square S in sorted order:
  while queue not empty and queue.front.x < S.x − √2:
    delete queue.front from yTree and queue
  for T in yTree.range(S.y − √2, S.y + √2):
    axes ← the two edge normals of S and the two of T
    if projections of S and T overlap on every axis: report (T, S)
  insert S into queue and yTree`,
    proof: [
      'No missed intersections: a unit square fits inside a disk of radius √2/2 around its center, so two meeting squares have center distance ≤ √2, forcing |Δx| ≤ √2 and |Δy| ≤ √2. By the Separating Axis Theorem, two convex polygons are disjoint iff their projections separate along some edge normal—so testing all 4 normal directions is exact.',
      'Why candidate tests stay O(n + k) (charging proof): tile the plane with half-open 1/2 × 1/2 grid cells. Every unit square contains an inscribed disk of radius 1/2, and any two centers in the same 1/2 × 1/2 cell are strictly less than √2/2 < 1 apart—so all pairs in the same cell MUST intersect!',
      'Let m_C be the number of centers in cell C. Counting same-cell intersections gives Σ m_C² = n + 2 Σ binom(m_C, 2) ≤ n + 2k. Each cell only interacts with O(1) neighboring cells within distance √2. Between two cells of sizes a and b, there are at most ab ≤ (a² + b²)/2 candidate tests. Summing over all O(1) neighbor pairs charges each m_C² only O(1) times, so total candidate tests = O(Σ m_C²) = O(n + k).',
    ],
    complexity:
      'Sorting and n tree insertions/deletions/range-starts take O(n log n). Candidate tests and reporting add O(n + k), giving O(n log n + k) total time and O(n) working space. Note: k itself can be Θ(n²) if all squares pile on one point.',
    example:
      'Put an axis-aligned unit square at (0,0) and a 45°-rotated unit square at (1.1, 0). Their centers are > 1 apart in x, yet the rotated left tip reaches 1.1 − √2/2 ≈ 0.39 < 0.5, so they overlap—which the √2 cutoff catches.',
    examTips: [
      'Always mention output size k explicitly! The course sheet’s O(n log n) target hides the Ω(k) reporting cost when k can be Θ(n²).',
      'Memorize the grid-charging trick: pick grid cell size so every same-cell pair MUST intersect (side 1/2 for unit squares, side 1 for unit disks), then use ab ≤ (a² + b²)/2.',
    ],
  },
  3: {
    problem:
      'Report all intersecting pairs among n closed disks of radius one by plane sweep.',
    tldr: 'Run the exact same x-sweep and y-BST filter as Review 02 with cutoff 2, then accept a candidate iff (Δx)² + (Δy)² ≤ 4.',
    idea: 'Two unit disks (radius 1) intersect or touch iff their centers are at distance ≤ 2. That guarantees |Δx| ≤ 2 and |Δy| ≤ 2, so the plane sweep narrows candidates to a 2 × 4 box before checking exact Euclidean distance.',
    steps: [
      'Sort all disk centers by (x, ID). Maintain an x-expiry queue and a y-ordered balanced BST of active centers.',
      'At center p, expire every older center q with q.x < p.x − 2 from both structures.',
      'Walk the y-tree across [p.y − 2, p.y + 2]. For each candidate q, compute (q.x − p.x)² + (q.y − p.y)² and report (q, p) iff it is ≤ 4 (equality catches tangent disks).',
      'Insert p into both the expiry queue and the y-tree.',
    ],
    pseudocode: `sort centers by (x, ID)
for p in sorted order:
  while queue is nonempty and queue.front.x < p.x − 2:
    remove queue.front from the y-tree and the queue
  for q in the closed y-tree range [p.y − 2, p.y + 2]:
    if (q.x − p.x)² + (q.y − p.y)² ≤ 4: report (q, p)
  insert (p.y, p.ID) into the y-tree and append p to the queue`,
    proof: [
      'Correctness: if two unit disks meet, √(Δx² + Δy²) ≤ 2, so both |Δx| ≤ 2 and |Δy| ≤ 2 hold. Thus the earlier center is still active and inside the y-window when the later center arrives. Checking Δx² + Δy² ≤ 4 removes corner false positives without square roots.',
      'Candidate bound O(n + k): tile the plane with 1 × 1 unit grid cells. A unit cell has diagonal √2 < 2, so every pair of centers in the same cell has distance < 2 and MUST intersect. Thus Σ m_C² = n + 2 Σ binom(m_C, 2) ≤ n + 2k.',
      'Any center in cell C can only trigger candidates in cells within cutoff 2—at most O(1) neighboring cells. Using ab ≤ (a² + b²)/2 across each neighbor cell pair bounds total distance tests by O(Σ m_C²) = O(n + k).',
    ],
    complexity:
      'O(n log n + k) total time and O(n) space, where k is the number of intersecting pairs (up to Θ(n²)).',
    example:
      'For A=(0,0), B=(2,0), and C=(1.5, 1.5): B touches A (d² = 4, reported). C passes the ±2 coordinate box around A, but d² = 1.5² + 1.5² = 4.5 > 4, so the exact test rejects (A, C).',
    examTips: [
      'Use squared distance ≤ 4 (no square roots) and state that equality counts tangent disks.',
      'Grid cell side = 1 works cleanly because cell diagonal = √2 < 2, forcing every same-cell pair to intersect.',
    ],
  },
  4: {
    problem:
      'Store n closed intervals so that a query point reports every interval containing it.',
    tldr: 'Split the number line into elementary points and open gaps as leaves of a segment tree; store each interval at O(log n) maximal covered nodes, then read all lists along one root-to-leaf path.',
    idea: 'Instead of scanning all intervals at query time, decompose each stored interval into O(log n) disjoint tree nodes whose spans fit completely inside it. Then any query point q simply walks down to its leaf and collects every interval stored along that path.',
    steps: [
      'Collect all distinct interval endpoints, sort them, and create alternating leaves: single-point leaves {eᵢ} and open-gap leaves (eᵢ, eᵢ₊₁). Build a balanced binary tree over these ≤ 4n − 1 leaves.',
      'Each internal node u stores its span (union of leaves beneath it) and an initially empty canonical list L(u).',
      'To insert interval I: start at the root. If span(u) misses I, stop. If span(u) ⊆ I, append I’s ID to L(u) and stop—do NOT recurse further. Otherwise recurse on both children.',
      'To query point q: if q falls outside the min/max endpoint range, return empty. Otherwise walk from root to the leaf containing q (either a point leaf {q} or a gap leaf) and output every ID in every L(u) along the path.',
    ],
    pseudocode: `store(I, v):
  if span(v) ∩ I is empty: return
  if span(v) ⊆ I: append I.ID to list(v) and return
  store(I, v.left)
  store(I, v.right)

stab(q):
  if q is outside the endpoint span: return
  v ← root
  repeat:
    emit every ID in list(v)
    if v is a leaf: return
    v ← the child whose span contains q`,
    proof: [
      'Exactness and no duplicates: the nodes chosen for interval I have pairwise disjoint spans whose union equals I exactly. Therefore, if q ∈ I, its leaf lies in the subtree of EXACTLY ONE node holding I, so I is reported once. If q ∉ I, no ancestor of q’s leaf can have span ⊆ I, so I is never reported.',
      'Why each interval uses O(log n) space: at any tree depth, the only nodes that partially overlap I are the ≤ 2 nodes containing the left or right endpoint of I. Only those ≤ 2 nodes recurse, so at most 4 nodes per level are visited and at most 2 per level receive I.',
      'Why separate point leaves matter: closed intervals like [0, 2], [2, 2], and [2, 5] behave differently at q = 2 vs q = 2.01. Giving every endpoint its own leaf handles degenerate point intervals [q, q] and closed-boundary contacts automatically.',
    ],
    complexity:
      'There are O(n) leaves, and each of the n intervals is stored in O(log n) nodes → O(n log n) space and O(n log n) build time. A query walks O(log n) nodes and outputs k answers in O(log n + k) time.',
    example:
      'Store [0, 2], [2, 2], and [2, 5]. Distinct endpoints are 0, 2, 5, giving leaves {0}, (0,2), {2}, (2,5), {5}. Querying q = 2 walks to leaf {2} and collects all three intervals; querying q = 2.1 walks to leaf (2,5) and reports only [2, 5].',
    examTips: [
      'Do NOT forget the single-point leaves {eᵢ}! Without them, closed-endpoint touches and degenerate intervals [q, q] break.',
      'Always explain why each level stores at most 2 copies of an interval (only the 2 boundary paths can split).',
    ],
  },
  5: {
    problem:
      'Use point stabbing to report all stored closed intervals that meet a closed query interval [a, b].',
    tldr: 'Split matches into two disjoint groups: intervals covering a (found by stabbing a) and intervals starting strictly in (a, b] (found by scanning a sorted array of left endpoints).',
    idea: 'Think about where a matching interval [ℓ, r] can start relative to a. Either it starts at or before a (in which case it MUST cover a to touch [a, b]), or it starts after a (in which case its left endpoint ℓ must land inside (a, b]).',
    steps: [
      'Build two structures: (1) the segment tree from Review 04 for point stabbing, and (2) an array of all intervals sorted by left endpoint ℓ (breaking ties by ID).',
      'Given query [a, b], first run stab(a) on the segment tree to report every interval containing point a.',
      'Next, binary-search the sorted array for the first interval with ℓ > a, and scan forward reporting every interval while ℓ ≤ b.',
    ],
    pseudocode: `reportIntersections(a, b):
  emit all IDs from stab(a)
  first ← first array index with left endpoint > a
  past  ← first array index with left endpoint > b
  emit array[first .. past)`,
    proof: [
      'Completeness: let [ℓ, r] intersect [a, b] (meaning ℓ ≤ b and r ≥ a). Case 1: ℓ ≤ a. Together with r ≥ a, this gives ℓ ≤ a ≤ r, so a ∈ [ℓ, r] and stab(a) reports it. Case 2: ℓ > a. Together with ℓ ≤ b, this gives a < ℓ ≤ b, so the sorted-array scan reports it.',
      'No duplicates: every interval reported by stab(a) has ℓ ≤ a, while every interval reported by the array scan has ℓ > a. The two sets are strictly disjoint, so each matching interval is output exactly once.',
    ],
    complexity:
      'The sorted array adds O(n) space and O(n log n) build time, so total space and build stay O(n log n). A query runs one O(log n + k₁) stab plus one O(log n + k₂) binary-search scan = O(log n + k) time.',
    example:
      'Query [2, 4] against [0, 2], [2, 2], and [4, 7]: stab(2) finds [0, 2] and [2, 2] (both have ℓ ≤ 2). The sorted scan over (2, 4] finds [4, 7] (ℓ = 4). All three are reported once with zero overlap.',
    examTips: [
      'The strict inequality ℓ > a (not ℓ ≥ a!) is what prevents double-reporting intervals whose left endpoint equals a.',
      'Check the degenerate query a = b: stab(a) reports everything containing a, and the (a, a] scan is cleanly empty.',
    ],
  },
  6: {
    problem:
      'Combine a plane sweep and a segment tree to report the intersecting pairs of closed axis-aligned rectangles.',
    tldr: 'Sweep vertical sides left to right; at each start event, run Review 05’s 1D interval-intersection query on the active y-intervals before inserting the new rectangle.',
    idea: 'Two rectangles intersect iff their x-intervals overlap AND their y-intervals overlap. Sweeping left to right automatically guarantees x-overlap among all currently active rectangles—turning the 2D problem into dynamic 1D interval intersection in y!',
    steps: [
      'Sort all 2n vertical edges (starts and ends) by x. Crucially, at a tied x-coordinate, process ALL start events (in ID order) BEFORE any end events so shared vertical edges and corner touches are not missed.',
      'Build a static skeleton segment tree over ALL 2n y-endpoints (plus open gaps) beforehand, storing a doubly linked list of active rectangle IDs at each node. Also maintain a balanced BST of active lower endpoints (y_low, ID).',
      'At a start event for rectangle R with y-interval [a, b]: (i) query active y-intervals intersecting [a, b] via Review 05 (stab a in the segment tree + scan (a, b] in the lower-end BST), reporting (S, R) for each hit; (ii) insert R into the segment tree (saving pointers/handles to its O(log n) list entries) and into the lower-end BST.',
      'At an end event for rectangle R: delete R in O(log n) time using its saved list handles and remove (a, R.ID) from the lower-end BST.',
    ],
    pseudocode: `build static segment tree skeleton on all y-endpoints
for each event x in increasing order:
  for each rectangle R starting at x, in ID order:
    [a, b] ← R.yInterval
    for S in activeStabbing.query(a): report (S, R)
    for S in activeLowerEnds.range(a < key ≤ b): report (S, R)
    activeStabbing.insert([a, b], R.ID)   // save O(log n) handles
    activeLowerEnds.insert((a, R.ID))
  for each rectangle R ending at x:
    activeStabbing.remove(R.listHandles)
    activeLowerEnds.erase((R.lowerY, R.ID))`,
    proof: [
      'Why every intersecting pair is reported once: let R be the later-starting rectangle of an intersecting pair {S, R}. Because their x-intervals overlap and end events at a shared x run after start events, S is guaranteed to be active when R starts. By Review 05, the two y-queries find S iff their y-intervals intersect.',
      'Why saving handles makes deletion O(log n): without handles, searching a node’s linked list to delete R could take O(n) time. Storing pointers to R’s O(log n) list nodes lets each unlink run in O(1).',
    ],
    complexity:
      'There are 2n sweep events. Each insert, delete, and query costs O(log n) plus O(1) per reported pair, giving O(n log n + k) total time and O(n log n) working space.',
    example:
      'Let A=[0,2]×[0,1], B=[2,4]×[1,2], and C=[2,2]×[1,1]. All three touch at (2, 1). At x = 2, keeping A active until after B and C start ensures (A, B), (A, C), and (B, C) are all reported.',
    examTips: [
      'Exam favorite trap: ALWAYS state "process starts before ends at tied x" and "query BEFORE inserting" (so a rectangle never reports itself).',
      'Don’t forget the second structure (BST on active lower y-endpoints)—a segment tree alone only stabs a single point a, missing intervals strictly inside (a, b]!',
    ],
  },
  7: {
    problem:
      'Report sites in a closed d-dimensional axis-aligned query box using a balanced k-d tree.',
    tldr: 'At each node, skip disjoint cells, dump fully contained cells wholesale, and only recurse into cells sliced by a query face—which bounds the boundary work to O(n^(1−1/d)).',
    idea: 'Every node in a k-d tree owns a box-shaped region of space. When a query box arrives, most subtrees are either completely outside (pruned in O(1)) or completely inside (dumped in time proportional to output k). Only cells pierced by one of the 2d boundary hyperplanes cost search overhead.',
    steps: [
      'Build a balanced k-d tree by cycling through coordinates 1, 2, …, d and splitting at the median each time (using composite keys (coord, ID) to break ties). Store one site per leaf and track each node’s bounding cell.',
      'Represent each closed query interval [a, b] on an axis as [(a, −∞), (b, +∞)] in composite-key order so boundary sites are always included cleanly.',
      'To query node v with cell C against query box Q: (1) if C ∩ Q = ∅, return immediately; (2) if C ⊆ Q, traverse v’s entire subtree and report every leaf; (3) if v is a leaf, test its single point; (4) otherwise recurse on both children.',
    ],
    pseudocode: `report(v, box):
  if cell(v) ∩ box is empty: return
  if cell(v) ⊆ box: emit every leaf of v and return
  if v is a leaf:
    if site(v) ∈ box: emit site(v)
    return
  report(v.left, box)
  report(v.right, box)`,
    proof: [
      'Why output work is O(k): leaf cells partition the sites, so fully contained subtrees are pairwise disjoint. Walking a subtree with m leaves visits 2m − 1 nodes, so reporting all contained subtrees costs O(k) total.',
      'Why boundary work is O(n^(1 − 1/d)): every partially overlapping cell must be cut by at least one of the 2d hyperplanes supporting the faces of Q. Fix ONE such hyperplane H (say perpendicular to coordinate x₁).',
      'Trace H down d consecutive levels (one full cycle of all d coordinates). On the d − 1 splits along other coordinates, H can cross BOTH children. On the 1 split parallel to H (along x₁), H falls strictly on ONE side (thanks to composite keys), so it crosses only ONE child! Thus after d levels, H visits at most 2^(d−1) of the 2^d subtrees, each of size ≤ n / 2^d.',
      'This gives the recurrence Q(n) = 2^(d−1) Q(n / 2^d) + O(1). Solving gives Q(n) = O(n^((d−1)/d)) = O(n^(1 − 1/d)) for fixed d ≥ 2 (and O(log n) for d = 1). Multiply by 2d faces (constant for fixed d) and add O(k).',
    ],
    complexity:
      'O(n) space, O(n log n) build time, and O(n^(1 − 1/d) + k) query time for fixed d ≥ 2 (e.g., O(√n + k) in 2D; O(log n + k) in 1D).',
    example:
      'In 2D (d = 2), a vertical query edge goes to 1 child at a vertical split and up to 2 children at a horizontal split—hitting at most 2 of 4 grandchildren every 2 levels: Q(n) = 2Q(n/4) + O(1) = O(√n).',
    examTips: [
      'Clearly separate the two costs: O(k) from fully contained subtrees + O(n^(1−1/d)) from partially cut cells.',
      'Remember the recurrence Q(n) = 2^(d−1) Q(n / 2^d) + O(1) and check the master theorem exponent: log_{2^d}(2^{d−1}) = (d − 1)/d = 1 − 1/d.',
    ],
  },
  8: {
    problem:
      'Construct the vertices, edges, and faces of the arrangement of n lines by plane sweep in O(n² log n) time.',
    tldr: 'Compute and sort all O(n²) pairwise crossings left to right; sweeping them builds each line’s vertex list in order, and walking clockwise turns around a clipped box extracts every face.',
    idea: 'Because there are only at most n(n − 1)/2 intersections anyway, we don’t even need a fancy dynamic event discovery—just compute all pairwise crossings up front, sort them by (x, y), and sweep! Along each nonvertical line, visiting crossings by increasing x visits its vertices in exact edge order.',
    steps: [
      'Rotate axes slightly if needed so no line is vertical; merge duplicate coincident lines while keeping their labels. Compute all finite intersections of nonparallel pairs, sort them by (x, y), and group records sharing the exact same point.',
      'Initialize the vertical order of lines at x = −∞ (decreasing slope, breaking parallel ties by increasing y-intercept) along with each line’s rank.',
      'Sweep each distinct crossing vertex v: create one vertex, append v to every incident line’s vertex list, and reverse that contiguous block of lines in the vertical order (updating their ranks).',
      'Clip all lines to a large bounding rectangle enclosing all crossings (avoiding corners) and connect consecutive vertices along each line and frame side into half-edges. Sort outgoing half-edges around every vertex by angle, walk each face by taking the next edge clockwise from the incoming edge’s reverse, then discard the outer box to recover unbounded faces and rays.',
    ],
    pseudocode: `events ← sorted finite intersections of all nonparallel pairs
order, rank ← line order at x = −∞ and its inverse
for each distinct event point v, in (x, y) order:
  L ← distinct lines in the pair records for v
  for line ℓ in L: append vertex v to ℓ.vertices
  lo ← min(rank[ℓ] for ℓ in L); hi ← max(rank[ℓ] for ℓ in L)
  reverse order[lo .. hi] and refresh rank for this block
clip to bounding box and connect consecutive vertices on lines & box
sort outgoing half-edges at every vertex by angle
walk unseen half-edges (keep face on left), drop outer box cycle`,
    proof: [
      'Correctness of edges: because no line is vertical, x increases strictly along every line, so sorting crossings by x places all vertices of line ℓ in exact geometric order. Consecutive vertices therefore bound arrangement edges with no hidden crossing in between.',
      'Multiple lines at one point: immediately before a crossing of m lines, those m lines are adjacent in vertical order, and immediately after they appear in exact reverse order. Grouping all pair records at v creates one clean vertex with 2m half-edges.',
      'Recovering faces: clipping to a bounding box turns every unbounded face into a finite cycle, so the standard planar face-walk ("turn maximally sharp left / next edge clockwise from the reverse twin") discovers every face once.',
    ],
    complexity:
      'There are at most n(n − 1)/2 pairwise intersections and O(n²) total vertices, edges, and half-edges. Sorting events and angular half-edge lists takes O(n² log n) time and O(n²) space.',
    example:
      'Lines y = x, y = −x, and y = 0 generate 3 pair records all at (0, 0). Grouping them produces 1 vertex with 6 outgoing half-edges and reverses the block [y=−x, y=0, y=x] to [y=x, y=0, y=−x].',
    examTips: [
      'Be ready to contrast this O(n² log n) plane-sweep method with Lecture 5’s incremental zone-theorem algorithm, which achieves optimal O(n²) time.',
      'Don’t forget how to extract faces (clipping box + half-edge face walk)—listing vertices and edges alone is only half the arrangement.',
    ],
  },
  9: {
    problem:
      'Find a minimum-width closed strip containing at least k of n planar sites, with 2 ≤ k ≤ n. Allow its two supporting lines to coincide when the optimum width is zero.',
    tldr: 'Rotate a unit normal u from 0 to π: a window’s width is concave between swap events, so the optimum MUST occur at one of the O(n²) directions where two points tie in projection.',
    idea: 'For any fixed unit normal u, projecting the points onto u gives sorted values h₁ ≤ … ≤ hₙ, and the narrowest strip in direction u is simply the smallest k-point window h_{j+k−1} − h_j. As u rotates, you only need to check the O(n²) event angles where two points swap order—and at each event, only the ≤ 4 windows whose boundary ranks change!',
    steps: [
      'Generate all O(n²) event directions θ ∈ (0, π) where the normal u(θ) = (cos θ, sin θ) is perpendicular to the segment between two distinct sites (that’s exactly when those two sites have equal projection). Sort and group equal angles.',
      'Initialize the sorted site order at θ = 0⁺ by sorting sites by (x, y, ID), and maintain an inverse array rank[site]. Evaluate all n − k + 1 windows of size k at θ = 0 to seed the best width.',
      'Sweep through each distinct event angle θ: look up the ranks of the sites involved in this event’s pair records. For each involved rank r, test only the windows where r is the start (window [r, r + k − 1]) or the end (window [r − k + 1, r]).',
      'Group tied sites with identical projection into contiguous blocks, reverse each block in order[], update rank[], and continue. Finally check all windows at θ = π and return the strip u·x ∈ [h_best, h′_best].',
    ],
    pseudocode: `events ← perpendicular directions for all pairs at different locations
order ← IDs sorted by (x, y, ID); rank ← inverse of order
check every k-window at normal (1, 0)
for each distinct interior event direction, in angular order:
  u ← unit normal for this direction
  ranks ← sorted unique ranks of sites in this event’s pair records
  blocks ← group ranks with the same projection onto u
  for every r in ranks:
    for j in {r, r − k + 1} with 1 ≤ j ≤ n − k + 1:
      check width (P[order[j + k − 1]] − P[order[j]]) · u
  for each block:
    reverse its segment of order and refresh rank for those sites
check every k-window at normal (−1, 0)
return the best normal and the two lines through its saved projections`,
    proof: [
      'Why we only check event angles (concavity): between two consecutive swap events, a window [j, j + k − 1] keeps the same boundary sites p and q (swapping interior points doesn’t change the boundary!). Its width is f(θ) = (q − p) · (cos θ, sin θ) ≥ 0. Differentiating twice gives f″(θ) = −f(θ) ≤ 0, so f is concave and MUST attain its minimum at one of the interval’s two endpoints (event angles).',
      'Why we only check affected windows: at an event angle, a window whose endpoints didn’t participate in a tie is still strictly inside a smooth concave interval for those endpoints—so it cannot achieve a new minimum here. Only windows starting or ending at a tying rank r need checking (at most 2 windows per tying rank).',
      'Why total work stays O(n² log n): a tied block of m sites generates binom(m, 2) ≥ m/2 pair records at that angle, paying for visiting all m ranks. Checking ALL n − k + 1 windows at every event would blow up to O(n³)!',
    ],
    complexity:
      'There are O(n²) event records. Sorting them takes O(n² log n) time, and each record triggers O(1) window checks and O(1) rank updates, giving O(n² log n) total time and O(n²) space.',
    example:
      'Take rectangle corners A=(0,0), B=(3,0), C=(0,2), D=(3,2) with k = 3. Horizontal gives width 2 (all 4 points). Rotating u to (2, 3)/√13 makes B and C tie at projection 6/√13, yielding the optimal strip width 6/√13 ≈ 1.664 (the shortest altitude of △ABC).',
    examTips: [
      'Two key points graders ALWAYS check: (1) proving f″(θ) = −f(θ) ≤ 0 (concavity ⇒ minimum at event angles), and (2) checking ONLY the O(1) windows touching swapped ranks (not all n − k + 1 windows, which would be O(n³)).',
      'Remember to use a UNIT normal u so the dot-product difference equals true perpendicular distance.',
    ],
  },
}
