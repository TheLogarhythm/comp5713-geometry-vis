import type { WorkedSolution } from './types'

export const planar: Record<number, WorkedSolution> = {
  1: {
    problem: 'Compute the convex hull of n planar sites by divide and conquer in O(n log n) time.',
    idea: 'Return two lists from each recursive call, the lower hull and the upper hull, both running from left to right. To merge two halves, join their lower lists and scan away the points that the new lower edge passes under. Repeat above for the upper hull.',
    steps: [
      'Sort the sites once by x, breaking ties by y, and discard duplicate coordinates. Split the sorted list at its middle. For an empty list or a single site, return the list as both chains.',
      'Read the two lower chains in order. Before adding c, inspect the last two sites a and b on the stack. Remove b while a, b, c make a clockwise or straight turn. The sign of (bₓ−aₓ)(cᵧ−aᵧ)−(bᵧ−aᵧ)(cₓ−aₓ) is positive for a counterclockwise turn.',
      'For the upper chains, remove b on a counterclockwise or straight turn. At the root, walk the lower chain forward and the upper chain backward, listing their shared endpoints once.',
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
      'A supporting line below the merged hull can touch only lower-hull sites of the two halves. During the lower scan, a clockwise turn puts b above the chord ac. A straight turn puts b between a and c. In either case the chord lets us drop b. After all such removals the stack is the lower hull of the sites read so far.',
      'The edge left between the two halves supports both lower chains, so it is their common lower tangent. The same reasoning with the turn reversed gives the upper tangent. Ordering vertical ties by y gives the scan a consistent order even when every site is on one line. A collinear chain retains only its endpoints.',
    ],
    complexity:
      'Each site enters a stack once and leaves it at most once per merge. The work across a recursion level is O(n). There are O(log n) levels, so the total including sorting is O(n log n). Discarding the child lists after each merge uses O(n) auxiliary space.',
    example:
      'For (0,0), (1,2), (2,1), (3,2), (4,0), the lower bridge runs along y=0. On the upper scan, the chord from (1,2) to (3,2) passes above (2,1), removing it from the boundary.',
  },
  2: {
    problem:
      'Report all intersecting pairs of closed unit squares by plane sweep. The squares may have different orientations.',
    idea: 'For axis-aligned unit squares, the centers tell us exactly which pairs meet. Their x and y coordinates must each differ by at most one. A rotated square can reach farther, so use a wider search and check the corners of each candidate.',
    steps: [
      'Visit centers by increasing x, breaking ties by square ID. For rotated squares use a cutoff of √2. As each new center arrives, use a queue to remove earlier centers farther left than this cutoff. Keep the remaining centers in a balanced tree ordered by (y, ID).',
      'Find the first active center with y at least S.y−√2 and walk the tree in order up through S.y+√2. For each candidate, project the four corners of each square onto the normals of the two edge directions of each square. Report the pair if the projection intervals overlap, including equality, on every axis.',
      'Insert S after its search. If all squares are axis-aligned, use cutoff one on both coordinates and report every center in the range directly.',
    ],
    pseudocode: `sort centers by (x, ID)
for square S in sorted order:
  remove active centers with x < S.x − √2
  for T in yTree.range(S.y − √2, S.y + √2):
    axes ← the two edge normals of S and the two of T
    if projections of S and T overlap on every axis: report (T, S)
  add S to the x-expiry queue and the y-tree`,
    proof: [
      'A unit square fits inside a circle of radius √2/2 centered on it. If two squares share a point, their centers are at most √2 apart, so the later center finds the earlier one. For convex polygons, a separating line exists exactly when their projections are disjoint on some edge normal. The four directions tested therefore settle every candidate.',
      'To count the tests, tile the plane by half-open cells of side 1/2. Any two centers in one cell are less than one unit apart. The radius-1/2 disks inscribed in their squares meet, so every same-cell pair is an answer. If m is the number of centers in a cell and k the total number of answers, summing over cells gives Σm² = n + 2Σ binom(m,2) ≤ n+2k.',
      'The cutoff lets each cell interact with only a constant number of nearby cells. Cells with a and b centers give at most ab ≤ (a²+b²)/2 comparisons. Each squared cell count appears only constantly many times in this sum, so the total number of tests is O(n+k).',
    ],
    complexity:
      'Sorting and balanced-tree updates cost O(n log n). Including the candidate tests and the k reported pairs gives O(n log n+k) time and O(n) working space. When all centers coincide, the output alone has n(n−1)/2 pairs.',
    example:
      'Center an axis-aligned square at (0,0) and a square rotated 45° at (1.1,0). The rotated square’s left corner is (1.1−√2/2,0), inside the first square. Their centers differ by more than one along x.',
  },
  3: {
    problem: 'Report all intersecting pairs among n closed disks of radius one by plane sweep.',
    idea: 'The two disks meet if the distance between their centers is at most two. A sweep can rule out most pairs using the two coordinate differences before computing that distance.',
    steps: [
      'Sweep the centers by increasing (x, ID). Keep a queue in sweep order and a balanced tree ordered by (y, ID). For center p, expire earlier centers with x below p.x−2 from both structures.',
      'Start at the first remaining center with y at least p.y−2. Walk up through p.y+2, checking squared distance for each center. Then add p to the queue and tree.',
    ],
    pseudocode: `sort centers by (x, ID)
for p in sorted order:
  while queue is nonempty and queue.front.x < p.x − 2:
    remove queue.front from the y-tree and the queue
  for q in the closed y-tree range [p.y − 2, p.y + 2]:
    if (q.x − p.x)² + (q.y − p.y)² ≤ 4: report (q, p)
  insert (p.y, p.ID) into the y-tree and append p to the queue`,
    proof: [
      'If the disks meet, neither coordinate difference can exceed two. The earlier center survives until the later one arrives, and the y search reaches it. Squared distance at most four then decides membership exactly. Equality gives tangency. Even coincident disks have distinct IDs and generate one pair at the later visit.',
      'Use unit grid cells to count the comparisons. A cell has diameter √2, so all pairs of disks centered in it intersect. For cell occupancies m and k answers this gives Σm² ≤ n+2k. The cutoff reaches only constantly many neighbors of any cell. Two cells of sizes a and b contribute at most ab ≤ (a²+b²)/2 comparisons, for O(n+k) comparisons overall.',
    ],
    complexity:
      'Sorting, range starts and tree updates cost O(n log n). Scanning the ranges adds O(n+k), for O(n log n+k) total time and O(n) working space.',
    example:
      'For A=(0,0), B=(2,0) and C=(1.5,1.5), disks A and B touch and disks B and C overlap. A and C pass both coordinate tests, but their squared distance is 4.5.',
  },
  4: {
    problem: 'Store n closed intervals so that a query point reports every interval containing it.',
    idea: 'Make each endpoint a leaf of its own, with another leaf for each open gap. This lets a query distinguish a shared endpoint from a point just to its left or right.',
    steps: [
      'Sort the distinct endpoints and build a balanced binary tree over the ordered leaves. A node spans the consecutive leaves below it. To store an interval, start at the root. Skip a disjoint span. If the entire span is covered, save the interval’s ID there and finish that branch. Otherwise visit the two children.',
      'For a query point q, walk down to the leaf containing q and report the IDs on the path. If there are no endpoints, or q lies outside their range, the answer is empty.',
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
      'The chosen nodes for an interval I have disjoint spans and together cover I. When q belongs to I, exactly one of those spans contains its leaf, so exactly one copy of I lies on the query path. Each ID reported from that path belongs to an interval covering q.',
      'At a given depth only the nodes cut by the two ends of I can need further descent. Each such node has just two children, so storing I visits O(log n) nodes. Distinct records with identical endpoints retain their own IDs.',
    ],
    complexity:
      'The tree and its lists take O(n log n) time and space to build. The query walks O(log n) nodes and reads k IDs, taking O(log n+k) time.',
    example:
      'Store [0,2], [2,2], and [2,5]. Querying 2 reports all three. Querying 2.1 visits the gap immediately to the right of 2 and reports only [2,5].',
  },
  5: {
    problem:
      'Use point stabbing to report all stored closed intervals that meet a closed query interval [a,b].',
    idea: 'Look first at the left end a of the query. An interval meeting [a,b] either covers a or starts somewhere in (a,b]. The left endpoint in the second case already gives a point of intersection.',
    steps: [
      'Build the point-stabbing tree from Review 04. Also sort the intervals into an array by (left endpoint, ID).',
      'First report every interval containing a. In the array, binary-search for the first left endpoint greater than a and report successive entries up through b. Equivalently, two upper-bound searches give the slice below. Each bound uses only the endpoint coordinate.',
    ],
    pseudocode: `reportIntersections(a, b):
  emit all IDs from stab(a)
  first ← first array index with left endpoint > a
  past  ← first array index with left endpoint > b
  emit array[first .. past)`,
    proof: [
      'Suppose [l,r] meets [a,b] and l ≤ a. The intersection implies r ≥ a, so stabbing a reports it. If l > a, intersection is possible precisely when l ≤ b, and the sorted scan reports it. The strict lower bound makes the two lists disjoint. When a=b, the array slice is empty.',
    ],
    complexity:
      'The extra array uses O(n) space. Building both structures takes O(n log n) time and space. A query takes O(log n+k) time for k reported intervals.',
    example:
      'For query [2,4], stabbing 2 finds [0,2] and [2,2]. The array scan reaches the left endpoint of [4,7] at its upper limit. Each of these three intervals is reported once.',
  },
  6: {
    problem:
      'Combine a plane sweep and a segment tree to report the intersecting pairs of closed axis-aligned rectangles.',
    idea: 'Sweep the rectangles from left to right. When the left side of R arrives, every active rectangle already overlaps R in x. Finding its intersections is now a one-dimensional query on the y-interval of R.',
    steps: [
      'Sort the vertical sides by x. At a shared coordinate, handle all starts one at a time in ID order and then handle all ends. At a start, report intersections before inserting the new rectangle. At an end, remove it.',
      'Maintain the active y-intervals using Review 05’s two searches. For a new interval [a,b], stab a in a segment tree over all y-endpoints and gaps. Then find all active lower endpoints in (a,b] in a balanced tree keyed by (lower y, ID).',
      'Keep active IDs in linked lists at the segment-tree nodes selected for each interval. Save a handle to every list entry when inserting it. Deletion can then unlink each of the O(log n) entries in constant time.',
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
      'Consider two rectangles at the later of their starts. If their x-intervals overlap, the earlier rectangle is active, even if its right side lies at the current x. The two y searches report it exactly when the y-intervals meet. Thus the pair is reported exactly when both coordinates overlap.',
      'ID order gives simultaneous starts a definite later event. Processing ends last keeps zero-width rectangles present throughout their start queries and includes shared vertical edges. Closed y tests also count a shared corner.',
    ],
    complexity:
      'There are two events per rectangle. Each update or query takes O(log n) plus its output, for O(n log n+k) total time. The active structures use O(n log n) space.',
    example:
      'Let A=[0,2]×[0,1], B=[2,4]×[1,2] and C=[2,2]×[1,1]. All three pairs meet at (2,1). Processing A’s end first would lose both contacts involving A.',
  },
  7: {
    problem:
      'Report sites in a closed d-dimensional axis-aligned query box using a balanced k-d tree.',
    idea: 'Compare the query box with the region of space represented by a tree node. If the box contains the region, report the whole subtree. Only regions cut by a side of the box need a closer look.',
    steps: [
      'Build a balanced k-d tree by splitting at the median rank, cycling through the d coordinates. Store one site per leaf and keep the region defined by the splits on its path. For fixed d, sorting the coordinate lists once and partitioning them at every level takes O(n log n) time.',
      'Break equal coordinates using (coordinate, ID). On each axis use (a,−∞) and (b,+∞) as the limits of the closed query interval [a,b]. These keys include every site on either boundary.',
      'Skip a disjoint region. Walk all leaves of a contained region. At a partial internal node visit both children, and at a partial leaf test the stored site directly.',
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
      'Each site belongs to one leaf, and the fully contained subtrees are disjoint. Walking one such subtree takes time proportional to the number of leaves it reports. Every partial region meets at least one of the 2d planes supporting the query faces.',
      'Fix one supporting plane. In d successive splits, it can reach both children for d−1 coordinates. At the split on its own coordinate it reaches at most one child, since the boundary key falls on one side of the splitting key. Thus one plane reaches at most 2^(d−1) of the next 2ᵈ regions.',
      'The tree has height about log₂ n. Summing the numbers of reached regions over groups of d levels gives O(n^(1−1/d)) for fixed d ≥ 2. There are only 2d planes, and each visited partial region has at most two children to check.',
    ],
    complexity:
      'For fixed d ≥ 2 the tree uses O(n) space and answers a query in O(n^(1−1/d)+k) time. In one dimension the sum over levels gives O(log n+k).',
    example:
      'In the plane, a vertical boundary follows one side of a vertical split and may enter both sides of a horizontal split. After two levels it reaches at most two of the four grandchildren, giving the square-root boundary term.',
  },
  8: {
    problem:
      'Construct the vertices, edges, and faces of the arrangement of n lines by plane sweep in O(n² log n) time.',
    idea: 'Visit every crossing in increasing x. Each visit creates one vertex and appends it to the lines through it. At the end, each line already lists its vertices in the order needed to join them into edges.',
    steps: [
      'Treat coincident lines as one geometric line and keep their labels. Choose axes making every line nonvertical. Compute the crossing of each nonparallel pair, sort by (x,y) and group records at the same point.',
      'At the far left, order the lines from bottom to top by decreasing slope, breaking ties by increasing intercept. Keep each line’s rank. At a crossing append the vertex to each incident line and reverse its block in this order. Crossings at the same x and different heights involve separate blocks.',
      'Clip the lines to a rectangle containing all crossings and meeting every line in its interior. Avoid frame corners. Add the frame hits to the line lists and join consecutive vertices along the lines and the frame.',
      'Sort the outgoing directed edges around each vertex. To walk a face on the left, take the edge immediately clockwise from the reverse of the arriving edge. Mark each directed edge as it is used. Discard the walk outside the frame. The remaining faces touching the frame become unbounded when the frame is removed.',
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
      'Because each line is nonvertical, sorting its crossings by x sorts them along the line. Immediately before a crossing, all lines through that point are consecutive in vertical order. Immediately afterward their slopes put them in reverse order. Grouping the event produces a single vertex regardless of how many pairs meet there.',
      'Consecutive vertices on a line bound an edge because there is no crossing between them. The clockwise choice at each arrival follows the boundary around the same face. The frame closes the unbounded faces for this walk. Once it is removed, terminal segments extend to rays, and a line without crossings remains whole.',
    ],
    complexity:
      'At most n(n−1)/2 pairs give crossing records. The incident-line lists and the edges also have O(n²) total size. Sorting the events, grouping the lines and sorting their local edge orders take O(n² log n) time and O(n²) space.',
    example:
      'The lines y=x, y=−x and y=0 give three pair records at (0,0), but only one vertex with six incident half-edges. Adding y=2 creates two further vertices and no intersection with y=0.',
  },
  9: {
    problem:
      'Find a minimum-width closed strip containing at least k of n planar sites, with 2 ≤ k ≤ n. Allow its two supporting lines to coincide when the optimum width is zero.',
    idea: 'First fix a unit normal u and sort the projections h₁ ≤ ⋯ ≤ hₙ onto it. A strip containing k sites contains a run of k consecutive ranks. Its sides can move inward to the first and last projections of that run, giving width hⱼ₊ₖ₋₁−hⱼ.',
    steps: [
      'Rotate u=(cos θ,sin θ) from θ=0 to π. Two different locations exchange projection order when u is perpendicular to the line joining them. Sort these event directions and group equal ones. Coincident sites count separately in the ranks and supply no event for their own pair.',
      'Start in (x,y,ID) order, which gives the projections just after θ=0. Check every k-site window at θ=0. Keep the best width, normal and two projections so that the strip itself can be returned.',
      'At an interior event, use the pair records and the inverse ranks to find the ranks involved. For each rank r, check the windows starting at r and r−k+1 whenever those starts are valid. Group the tied sites by projection, reverse each group in the ordering and refresh its ranks. Check every window once more at θ=π.',
    ],
    pseudocode: `events ← perpendicular directions for all pairs at different locations
order ← IDs sorted by (x, y, ID)
rank ← inverse of order
check every k-window at normal (1, 0)
for each distinct interior event direction, in angular order:
  u ← unit normal for this direction
  ranks ← sorted unique ranks of sites in this event’s pair records
  blocks ← group ranks with the same projection onto u
  for every r in ranks:
    for j in {r, r−k+1} with 1 ≤ j ≤ n−k+1:
      check width (P[order[j+k−1]] − P[order[j]]) · u
  for each block:
    reverse its segment of order and refresh rank for those sites
check every k-window at normal (−1, 0)
return the best normal and the two lines through its saved projections`,
    proof: [
      'A unit normal makes the difference of two projections their actual perpendicular separation. While the endpoint sites p and q of a window stay the same, its width is f(θ)=(q−p)·u. Since f ≥ 0 and f″=−f, this function is concave on that interval. Its minimum is reached at an end. Swapping sites strictly inside the window leaves the width formula unchanged.',
      'At an event, sites tied at one projection exchange order as the normal rotates through their perpendicular direction. Just at the tie their projections agree, so a single width check covers the windows immediately before and after. A different projection tying at the same angle forms a separate block. If k projections coincide, the recorded width is zero.',
      'Each visited rank belongs to a site named by a pair record at that event. Sorting and grouping the ranks costs at most a logarithmic factor per record. Each visited rank needs at most two width checks. This avoids examining all n windows at every event.',
    ],
    complexity:
      'There are O(n²) pair records. The angular sweep takes O(n² log n) time and O(n²) space. If h and h′ are the projections saved for the best unit normal, return the two lines u·x=h and u·x=h′.',
    example:
      'Take A=(0,0), B=(3,0), C=(0,2), D=(3,2) and k=3. A horizontal strip of width 2 contains all four corners. At u=(2,3)/√13 their projections are 0, 6/√13, 6/√13 and 12/√13. The closed strip from 0 to 6/√13 contains A, B and C. This is their triangle’s shortest altitude. Every choice of three corners gives a congruent triangle, so no narrower strip can contain three corners.',
  },
}
