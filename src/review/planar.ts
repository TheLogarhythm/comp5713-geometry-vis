import type { WorkedSolution } from './types'

export const planar: Record<number, WorkedSolution> = {
  1: {
    problem: 'Compute the convex hull of n planar sites by divide and conquer in O(n log n) time.',
    idea: 'Return the upper and lower boundary chains of each half in left-to-right order. Merging two chains by testing turns also finds their common supporting tangent.',
    steps: [
      'Remove duplicate sites and sort once by (x, y). This order is equivalent to an infinitesimal shear of the x-coordinate, which preserves orientation and breaks vertical ties.',
      'Split the ordered sequence in half. A singleton is both its own lower and upper chain. Recursively obtain the two chains of each child.',
      'For each side, scan the left child chain followed by the right child chain. Pop the middle of the last three sites whenever it makes an incorrect turn. The surviving edge that joins the two children is their tangent on that side.',
      'Walk the lower chain forward and the upper chain backward, omitting the repeated endpoints. With collinear input this returns just its two extremes. Handle zero or one distinct site directly.',
    ],
    pseudocode: `chains(P):                         // P is already sorted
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
      'In Cartesian coordinates, a lower chain from left to right makes strictly counterclockwise turns. If a new site makes a clockwise turn, the previous last site lies above the new chord and cannot be a lower extreme. A zero turn removes a redundant point on the chord. The upper chain has the reversed turn test.',
      'Interior points of a child cannot become extreme in the union. A supporting line from below touches the lower chain of each child it meets, so scanning the two lower chains suffices for the merged lower boundary. The upper boundary follows by reflection.',
    ],
    complexity:
      'Each candidate is pushed once and popped at most once per merge. The merges at one recursion depth take O(n) time, for O(n log n) total including the initial sort. Releasing child chains after merging gives O(n) peak auxiliary space.',
    example:
      'For (0,0), (1,2), (2,1), (3,2), (4,0), the upper bridge joins (1,2) to (3,2). The lower bridge joins (0,0) to (4,0). The middle site is interior.',
  },
  2: {
    problem:
      'Report all intersecting pairs of closed unit squares by plane sweep. The squares may have different orientations.',
    idea: 'Sweep the centers. Every intersection lies within a constant-size search window on center coordinates. Reject false candidates with a four-axis polygon test.',
    steps: [
      'The active index is ordered by (center y, square ID). Expire centers in their insertion order with a separate queue. Closed range endpoints preserve contacts and ID keys preserve equal centers.',
      'Each axis in the projection test is perpendicular to one of the two edge directions of either square. Projection extrema come from the four corners. Use non-strict overlap tests.',
    ],
    pseudocode: `sort centers by (x, ID)
for square S in sorted order:
  remove active centers with x < S.x − √2
  for T in yTree.range(S.y − √2, S.y + √2):
    axes ← the two edge normals of S and the two of T
    if projections of S and T overlap on every axis: report (T, S)
  add S to the x-expiry queue and the y-tree`,
    proof: [
      'A unit square is contained in a disk of radius √2/2 about its center. Squares meeting at a point have centers at distance at most √2, so the sweep reaches every intersecting pair at its later center. The separating-axis theorem for convex polygons makes the projection test exact, including edge and corner contact.',
      'To bound false candidates, tile the plane by half-open squares of side 1/2. If m sites occupy a cell, every pair of their unit squares intersects because their centers are less than one apart and each square contains a closed disk of radius 1/2. Thus the sum of m² over cells equals n plus twice the number of same-cell pairs and is at most n+2k, where k counts all reported pairs.',
      'Each cell can supply candidates to only constantly many neighboring cells. For cells with occupancies a and b, charge their at most ab comparisons using 2ab ≤ a²+b². The total candidate count is O(n+k).',
    ],
    complexity:
      'O(n log n + k) time and O(n) working space with streamed output. If all centers coincide, k = n(n−1)/2, so listing every pair can take quadratic time.',
    example:
      'An axis-aligned square centered at (0,0) meets a square rotated 45° about (1.1,0). The rotated square’s left corner is at x = 1.1−√2/2 < 0.5. A center window of width 1 in each direction can miss this pair.',
  },
  3: {
    problem: 'Report all intersecting pairs among n closed disks of radius one by plane sweep.',
    idea: 'Two disks intersect precisely when their centers have squared distance at most four. Sweep a width-two vertical strip and search its active centers by y.',
    pseudocode: `sort centers by (x, ID)
for p in sorted order:
  expire each earlier q with q.x < p.x − 2 from the y-tree
  for q in the closed y-tree range [p.y − 2, p.y + 2]:
    if (q.x − p.x)² + (q.y − p.y)² ≤ 4: report (q, p)
  insert (p.y, p.ID) into the y-tree`,
    proof: [
      'An intersecting pair differs by at most two in each coordinate, so its earlier center is present and inside the y range at the later event. The distance test is necessary and sufficient. Equality includes tangency. Distinct IDs preserve coincident disks and the sweep emits each pair once.',
      'Tile the plane by half-open unit cells. All centers in one cell are within √2, so their disks intersect pairwise. If the cell occupancies are m, then Σm² ≤ n+2k. Each searched square intersects a constant number of neighboring grid cells, and the candidate pairs between two cells cost at most ab ≤ (a²+b²)/2. Summing gives O(n+k) candidate tests.',
    ],
    complexity:
      'O(n log n + k) time and O(n) working space, excluding stored output. Use a balanced tree with a lower-bound search and ordered iteration through the reported range.',
    example:
      'For centers A=(0,0), B=(2,0) and C=(1.5,1.5), AB is tangent and BC intersects. AC passes the coordinate window but fails the exact test because its squared distance is 4.5.',
  },
  4: {
    problem: 'Store n closed intervals so that a query point reports every interval containing it.',
    idea: 'Decompose each interval into maximal segment-tree nodes. A root-to-leaf query path selects exactly one stored copy of each interval containing the point.',
    steps: [
      'Sort and deduplicate all input endpoints. Make ordered leaves for the endpoint singletons and the open gaps between successive endpoints. Build a balanced binary tree over these elementary intervals. Outside the endpoint span the answer is empty.',
      'The lists record IDs. Identical input intervals can represent different records. Because every stored endpoint is a leaf boundary, a partially covered node in the construction is always internal.',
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
      'The maximal nodes partition the leaves covered by I. If q is in I, its leaf belongs to exactly one member of that partition, which lies on the query path. If q is outside I, none of I’s chosen nodes is on that path. Endpoint leaves give the correct answer even for a singleton interval.',
      'At each depth only the two interval boundaries can require further descent. Their fully covered siblings account for O(log n) canonical nodes per interval.',
    ],
    complexity:
      'O(n log n) preprocessing time and space. A query visits O(log n) ancestors and emits k IDs in O(log n + k) time.',
    example:
      'Store [0,2], [2,2], and [2,5]. Querying 2 reports all three. Querying 2.1 visits the gap immediately to the right of 2 and reports only [2,5].',
  },
  5: {
    problem:
      'Use point stabbing to report all stored closed intervals that meet a closed query interval [a,b].',
    idea: 'First find intervals containing a. Every remaining match must start strictly after a and no later than b.',
    steps: [
      'Build the stabbing structure from Review 04. Also keep an array of all intervals sorted by (left endpoint, ID). Both binary searches below use only the endpoint coordinate and return the array length when no larger key exists.',
    ],
    pseudocode: `reportIntersections(a, b):
  emit all IDs from stab(a)
  first ← first array index with left endpoint > a
  past  ← first array index with left endpoint > b
  emit array[first .. past)`,
    proof: [
      'For a stored interval [l,r] meeting [a,b], either l ≤ a and hence a ≤ r, or a < l ≤ b. The first group is exactly the stabbing output. In the second group l itself witnesses intersection. The two reporting rules are disjoint, including when a=b or an endpoint equals a.',
    ],
    complexity:
      'O(n log n) build time and space including the stabbing structure. A query takes O(log n + k) time.',
    example:
      'For query [2,4], stored intervals [0,2] and [2,2] come from stabbing at 2. The interval [4,7] comes from the sorted array. Searching [2,4] in that array would report [2,2] twice.',
  },
  6: {
    problem:
      'Combine a plane sweep and a segment tree to report the intersecting pairs of closed axis-aligned rectangles.',
    idea: 'A rectangle entering the sweep meets an active rectangle exactly when their y intervals intersect. Query first, then insert the entering interval.',
    steps: [
      'Build a segment tree on all y endpoints and gaps as in Review 04. Keep linked lists of active IDs in canonical nodes. Insertion or deletion touches O(log n) lists. Save the list-entry handles on insertion so each removal from a list takes constant time.',
      'A second balanced tree indexes (lower y endpoint, ID) among active rectangles. Its range operation uses the coordinate part of the key and iterates all IDs at an included coordinate.',
    ],
    pseudocode: `for each event x in increasing order:
  for each rectangle R starting at x, in ID order:
    [a, b] ← R.yInterval
    for S in activeStabbing.query(a): report (S, R)
    for S in activeLowerEnds.range(a < key ≤ b): report (S, R)
    activeStabbing.insert([a, b], R.ID)
    activeLowerEnds.insert((a, R.ID))
  for each rectangle R ending at x:
    activeStabbing.remove(R.listHandles)
    activeLowerEnds.erase((R.lowerY, R.ID))`,
    proof: [
      'Charge each intersecting pair to its later start, with ID resolving simultaneous starts. Both rectangles contain the sweep coordinate at that event. The earlier rectangle is still active, including when its right side coincides with the new left side. Their y projections intersect exactly when one of the two reporting rules succeeds.',
      'The pair can only be reported at the later start. Processing ends last includes contacts along vertical boundaries and allows zero-width rectangles. Closed y tests likewise include a shared corner.',
    ],
    complexity:
      'O(n log n + k) total time for k intersecting pairs, with O(n log n) working space. Each update costs O(log n) and each start query costs O(log n) plus its output.',
    example:
      'Let A=[0,2]×[0,1], B=[2,4]×[1,2] and C=[2,2]×[1,1]. All three pairs meet at (2,1). Processing A’s end first would lose both contacts involving A.',
  },
  7: {
    problem:
      'Report sites in a closed d-dimensional axis-aligned query box using a balanced k-d tree.',
    idea: 'Accept full cells as a group. Charge the remaining search to cells crossed by a boundary hyperplane of the box.',
    steps: [
      'For fixed d, cycle through the coordinates when splitting, and divide the sites by median rank at each node. Keep one site per leaf and the corresponding axis-aligned cell at every node. Pre-sorted coordinate lists can be partitioned at each level.',
      'Handle equal coordinates by stable ranks using site IDs as tie-breakers. Map a closed interval [a,b] on each axis to keys from (a,−∞) through (b,+∞). All sites with a boundary coordinate then keep the intended membership.',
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
      'The accepted subtrees have disjoint leaves. Enumerating a full binary subtree costs time proportional to its output. Every remaining partial cell touches a boundary of the query box.',
      'Fix one of the 2d supporting hyperplanes of those boundaries. In d split levels, a split on the normal coordinate can carry that hyperplane into at most one child, while each other level can follow both. Using the symbolic boundary keys handles coincident coordinates. At most 2^(d−1) cells remain after d levels, each containing about n/2ᵈ sites.',
      'For d ≥ 2 the boundary recurrence Q(n) ≤ 2^(d−1)Q(⌈n/2ᵈ⌉) + O(2ᵈ) gives O(n^(1−1/d)) visits for fixed d. The same argument applies to every face of the box.',
    ],
    complexity:
      'O(n^(1−1/d) + k) query time for fixed d ≥ 2, O(n) tree space and O(n log n) construction. For d=1, ordinary comparison-based interval reporting takes O(log n + k).',
    example:
      'In the plane, a vertical boundary follows one side of a vertical split and may enter both sides of a horizontal split. After two levels it reaches at most two of the four grandchildren, giving the square-root boundary term.',
  },
  8: {
    problem:
      'Construct the vertices, edges, and faces of the arrangement of n lines by plane sweep in O(n² log n) time.',
    idea: 'Precompute the finite crossing events and visit them from left to right. This sorts the vertices along every line in one sweep and records all incident lines at a multiple crossing.',
    steps: [
      'Coalesce coincident geometric lines, retaining their labels if needed. Rotate the axes so the remaining lines are nonvertical. Group pair intersections sharing exactly the same point. Events with the same x but different y involve disjoint blocks.',
      'At the far left the lines run from bottom to top in decreasing slope order, with ties by increasing intercept. Maintain an array and its inverse map from line ID to current rank. The event’s own pair records identify the block without searching the full order.',
      'Choose a rectangular frame containing all crossings and an interior point of each line, with no line through a frame corner. Add both frame hits to every line list. To walk a face on the left, at the head of each half-edge take the clockwise neighbor of its reverse. Discard the cycle on the outside of the frame. Each remaining face that meets the frame is one unbounded arrangement face. Remove the artificial frame edges and vertices, then extend each terminal line segment to a ray. A line with no crossings remains a complete line.',
    ],
    pseudocode: `events ← sorted finite intersections of all nonparallel pairs
order, rank ← line order at x = −∞ and its inverse
for each distinct event point v, in (x, y) order:
  L ← distinct lines in the pair records for v
  for line ℓ in L: append vertex v to ℓ.vertices
  lo ← min(rank[ℓ] for ℓ in L)
  hi ← max(rank[ℓ] for ℓ in L)
  reverse order[lo .. hi] and refresh rank for this block
join consecutive vertices on each clipped line and frame side
sort outgoing half-edges at every vertex by angle
walk unseen half-edges, discarding the frame-exterior cycle
remove the frame and extend terminal line segments to rays or whole lines`,
    proof: [
      'A nonvertical line meets each vertical sweep line in one point, so the order of its crossing events is exactly its left-to-right vertex order. At a common crossing all incident lines are consecutive immediately before the event and their slope order reverses immediately after it. Recording one vertex with all its incidences handles concurrency.',
      'Consecutive vertices on a line bound an edge since no other intersection intervenes. The angular successor keeps a single face on the left. The frame connects the clipped lines, so the face walks recover the clipped subdivision and distinguish its unbounded faces.',
    ],
    complexity:
      'There are O(n²) pair events and O(n²) incidences including multiple crossings. Sorting events, grouping incident IDs, and sorting the angular lists take O(n² log n) time in total. The event list and output use O(n²) space.',
    example:
      'The lines y=x, y=−x and y=0 give three pair records at (0,0), but only one vertex with six incident half-edges. Adding y=2 creates two further vertices and no intersection with y=0.',
  },
  9: {
    problem:
      'Find a minimum-width closed strip containing at least k of n planar sites, with 2 ≤ k ≤ n. Allow its two supporting lines to coincide when the optimum width is zero.',
    idea: 'Sweep a unit normal through half a turn. In projection order, a tight strip spans k consecutive ranks. Track a window only when one of its two endpoint sites changes.',
    steps: [
      'For fixed θ, use the unit normal u=(cos θ,sin θ), 0 ≤ θ ≤ π. Window j has width projection[j+k−1]−projection[j]. Save the normal and its two endpoint projections whenever a smaller width is found.',
      'Each pair contributes its perpendicular normal in [0,π). Group equal directions. A half-plane convention and cross products can order normals without computing angles. Normalize each direction when measuring widths.',
      'At θ=0, the order just after the event is (x,y). At an interior event, collect distinct sites from its pair records, then use the inverse-rank array to locate them. Group by equal projection even when different tied blocks occupy consecutive ranks.',
    ],
    pseudocode: `order ← site IDs sorted by (x, y)
rank ← inverse of order
check every k-window at normal (1, 0)
for each distinct interior event normal u, in angular order:
  ranks ← sorted unique ranks of sites in this event’s pair records
  blocks ← group ranks with the same projection onto u
  for every r in ranks:
    for j in {r, r−k+1} with 1 ≤ j ≤ n−k+1:
      check width (P[order[j+k−1]] − P[order[j]]) · u
  for each block:
    reverse its segment of order and refresh rank for those sites
check every k-window at normal (−1, 0)
return the best orientation and its two supporting lines`,
    proof: [
      'Any feasible strip covers k consecutive ranks in the sorted projection order. Moving its two boundaries inward to those extreme projections keeps the k sites and gives the stated window width.',
      'While the two endpoint sites p and q of a window stay fixed, its width is f(θ)=(q−p)·u. It is nonnegative and f″(θ)=−f(θ) ≤ 0, so its minimum on that interval is at an endpoint. Interior-site swaps do not change f. At a tie the old and new occupants of every changed rank have the same projection, so one evaluation covers both sides.',
      'Within a tied block, the sites lie on a line perpendicular to u. Their projections immediately before and after the event have opposite order along that line, so the whole block reverses. A block of size m contributes m(m−1)/2 pair records, which pays for visiting all m ranks. This also covers a width-zero answer when at least k sites become tied.',
    ],
    complexity:
      'O(n² log n) time and O(n²) space for the event list. The total number of participating rank visits is O(n²). Each visit checks at most two windows in O(1), while sorting directions and grouping sites by rank stay within the time bound.',
    example:
      'For (0,0), (3,0), (0,2), (3,2) and k=3, the strip 0 ≤ 2x+3y ≤ 6 covers three corners and has width 6/√13. Every three corners form a triangle whose smallest altitude is 6/√13. A horizontal normal has two separate tied blocks, one at each x-coordinate.',
  },
}
