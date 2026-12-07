import type { Chapter } from '../types.ts'

export const chapters: Chapter[] = [
  {
    number: 1,
    examples: ['convex-hull', 'supporting-edges', 'divide-conquer-hull'],
    sections: [
      {
        title: 'The hull and its vertices',
        pages: '1',
        body: [
          'A set is convex if it contains the closed segment joining any two of its points. The convex hull CH(P) is the smallest such set containing P. Store a planar polygon by listing its extreme vertices in clockwise order.',
          'A site can lie inside the hull, on the relative interior of an edge, or at a vertex. The distinction matters when three input sites share a line. The lecture first assumes that no three are collinear.',
        ],
      },
      {
        title: 'Certifying an edge with orientation',
        pages: '1',
        body: [
          'For directed pq, compute orient(p,q,r) = (qₓ−pₓ)(rᵧ−pᵧ) − (qᵧ−pᵧ)(rₓ−pₓ). Its sign gives the turn in Cartesian coordinates. Its absolute value is twice the triangle area.',
          'For a nondegenerate hull with no three sites collinear, p and q are consecutive clockwise hull vertices exactly when every other site lies to the right of pq. Testing all ordered pairs takes O(n³) time.',
        ],
        proof:
          'Draw the line from p to q. If every other site is on its right, the whole hull lies on that side as well. The hull meets the line along pq, and no third site lies on the line, so p and q are the two ends of a hull edge. In the other direction, walk clockwise along a hull edge. The inside of the polygon is on your right, so every other site is on your right.',
      },
      {
        title: 'Maintaining two monotone chains',
        pages: '1–2',
        body: [
          'Split the boundary at its leftmost and rightmost sites. Sort sites lexicographically by x then y and scan. On the upper chain, remove trailing vertices until the segment to the incoming site is a supporting tangent. Add the site and continue. Construct the lower chain analogously and join them.',
        ],
        proof: [
          'Read the upper chain from left to right. If its last three points make a left turn, the middle point lies below the segment from the first to the third. It cannot be an upper corner, so remove it and test the new last three. Once the chain turns clockwise again, the new segment finishes the upper hull of the points seen so far.',
          'Each point goes onto the stack once and can be removed only once. The lower scan has the same cost, so sorting dominates at O(n log n). If only extreme vertices are wanted, remove a middle point on a straight run too.',
        ],
      },
    ],
  },
  {
    number: 2,
    examples: ['segment-sweep'],
    sections: [
      {
        title: 'Events in a downward sweep',
        pages: '1',
        body: [
          'Report each intersection point together with its incident segment pair. The lecture assumes nonhorizontal segments, pairwise intersections of at most one point, and no three segments through the same point. The examples use proper crossings and distinct event heights.',
          'As a horizontal line descends, segments enter at upper endpoints and leave at lower endpoints. Their order changes only at a crossing. Just before two segments cross, they must be adjacent on the line.',
        ],
        proof:
          'Watch the gap between two segments just before they cross. It shrinks to zero. Any segment that stayed between them all the way to the crossing would have to pass through that same point, contrary to the no-three-segments assumption. So the pair are neighbors immediately before the crossing. Away from endpoints and crossings, no segment enters, leaves, or passes another.',
      },
      {
        title: 'The event queue and sweep status',
        pages: '1–2',
        body: [
          'A priority queue orders pending endpoints and discovered crossings by sweep time. A balanced search tree stores the current left-to-right order. The sweep invariant says all crossings in the region already swept have been reported.',
          'Insert a new segment between its neighbors and test both new adjacencies. Deleting a segment exposes a new neighbor pair. At a crossing, report the pair, swap its order, and test the new outside adjacencies. Only enqueue future intersections and deduplicate events.',
        ],
      },
      {
        title: 'Cost of discovering the output',
        pages: '2',
        body: [
          'For I crossings there are 2n endpoint events and I reports. Constantly many tree and queue operations per event give O((n + I) log n) time. Storing pending events gives O(n + I) space.',
        ],
        proof:
          'Suppose A and B are neighbors and their crossing is queued. If a third segment moves between them, cancel that entry. Before A and B can cross they must become neighbors again, and the algorithm tests them as soon as that happens. Keeping one entry per adjacent pair is therefore enough. There are at most n−1 such pairs, plus 2n endpoints. Reporting each crossing as it occurs keeps the working space O(n).',
      },
    ],
  },
  {
    number: 3,
    examples: ['range-tree'],
    sections: [
      {
        title: 'Closed boxes and output sensitivity',
        pages: '1',
        body: [
          'A d-dimensional record is a point and a query is the product of d closed intervals. Let k denote the number of reported records. Analyze storage, preprocessing and query time separately. A query that reports all n records already needs Ω(n) output time.',
        ],
      },
      {
        title: 'One dimension: a canonical cover',
        pages: '1',
        body: [
          'Store the sorted keys at the leaves of a balanced binary tree. At an internal node, the maximum left key separates its two child ranges. Search for the first and last eligible leaves.',
          'Include the two eligible endpoint leaves, counting a shared leaf once. From their lowest common ancestor, follow the two boundary paths and collect the sibling subtrees strictly between them. Together these pieces cover every eligible leaf exactly once. An empty range has no pieces.',
        ],
        proof:
          'The eligible leaves form one consecutive run in sorted order. On the paths to its first and last leaves, take each whole sibling subtree that lies inside the run. This takes at most two root-to-leaf searches, or O(log n) work. The chosen pieces are disjoint, so their leaves account for the k answers exactly once. A subtree with m leaves has at most 2m−1 nodes, which makes reporting all the pieces O(k). Sorting and building the tree costs O(n log n) time and O(n) space.',
      },
      {
        title: 'Two dimensions: search inside each catalog',
        pages: '1–2',
        body: [
          'Build the main tree on x. At each node store its subtree points in a secondary structure ordered by y. Select canonical subtrees for the x interval, then query each y catalog. Sorted arrays with two binary searches work for a static catalog.',
          'The construction in the lecture costs O(n log² n) time and O(n log n) space. Each tree level stores O(n) associated entries. Separate y searches in O(log n) canonical subtrees cost O(log² n + k).',
        ],
        proof: [
          'First cut the x interval into disjoint subtrees. A point whose x lies in the interval belongs to exactly one of them. In each selected subtree, two binary searches find the first and last y values in the query range.',
          'There are O(log n) subtrees and each search costs O(log n). Reading the matching entries costs k in total because the subtrees share no points. The query time is O(log² n + k).',
        ],
      },
      {
        title: 'A tree on the remaining coordinates',
        pages: '2',
        body: [
          'For fixed d, attach a (d−1)-dimensional structure to each node of the first-coordinate tree. Repeat canonical decomposition on the remaining coordinates. The stated construction takes O(n logᵈ n) time, O(n logᵈ⁻¹ n) space, and O(logᵈ n + k) query time. The lecture first uses distinct coordinate keys.',
        ],
      },
    ],
  },
  {
    number: 4,
    examples: ['kd-build', 'kd-tree'],
    sections: [
      {
        title: 'Median subdivision and two sorted lists',
        pages: '1–2',
        body: [
          'A range tree uses a catalog for each remaining coordinate and has O(logᵈ n) search overhead. As dimension grows, those catalogs and repeated searches become expensive. A two-dimensional k-d tree recursively splits a cell by alternating vertical and horizontal median lines. Internal nodes store the split and leaves own individual points. Use a consistent convention for sites on the line.',
          'Presort the references by x and by y. Split one order at its median, then stably partition the other order using the same memberships. Both children inherit sorted arrays.',
        ],
        proof:
          'At the root, scan the two sorted lists once to send each point to the correct child. The children already have both lists in order, so they never have to sort them again. Across one level, every input point appears in exactly one cell, giving O(n) work there. Median splits halve the cell sizes, so there are O(log n) levels. Including the initial sort gives O(n log n) time. The stored tree has one leaf per point and n−1 split nodes.',
      },
      {
        title: 'Classifying a query against a cell',
        pages: '2',
        body: [
          'Compare a query rectangle R with the region of each visited node. Disjoint regions can be discarded. If a region lies in R, report all its leaves. A partially covered region needs child tests and a partially covered leaf needs a point test.',
        ],
        proof: [
          'Trace one vertical side of the query through the cells. At a vertical split it follows one child, using a consistent rule for ties. At a horizontal split it may enter both children. Thus after every two levels it follows at most twice as many cells, each with about one quarter as many points. Over log₂ n levels this visits O(√n) cells.',
          'Horizontal sides obey the same count with the axes exchanged. Only cells touched by one of the four sides need further boundary tests. Walking the fully contained subtrees costs O(k) for the points they report.',
        ],
      },
      {
        title: 'Equal coordinates and composite keys',
        pages: '2–3',
        body: [
          'Order a site p by (pₓ,pᵧ) on the x axis and by (pᵧ,pₓ) on the y axis, using lexicographic order. Distinct sites then have distinct composite keys even if they share an x or y coordinate.',
          'For a closed x interval [a,b], compare against (a,−∞) and (b,+∞), and apply the analogous rule on y. This preserves boundary membership. Implement the order as comparisons without constructing perturbed points.',
        ],
      },
    ],
  },
  {
    number: 5,
    examples: ['point-line-duality', 'line-zone'],
    sections: [
      {
        title: 'Duality and bisecting a finite point set',
        pages: '1',
        body: [
          'Map a site (a,b) to the line y = ax − b and a nonvertical line y = mx + c to the point (m,−c). Applying the transform twice recovers the input. A rigid change of axes can avoid a vertical candidate direction for a finite input.',
          'Assume no three sites are collinear. A line through two sites becomes the vertex where their dual lines meet. A bisecting line leaves floor((n−2)/2) sites on one side and ceil((n−2)/2) on the other. Search for that balance at a dual vertex.',
        ],
        proof:
          'Compare the heights at the two corresponding x-coordinates. In the original picture the site (a,b) is b−(ma+c) above the line. In the dual picture the point (m,−c) is (−c)−(am−b) above the site’s dual line. These are the same signed distance in the vertical direction. Zero means the original site lies on the line, and a positive or negative value tells you on which side it lies in either picture. Thus the number of sites above a candidate line equals the number of dual lines below its dual point.',
      },
      {
        title: 'Vertices, faces and levels',
        pages: '1',
        body: [
          'An arrangement subdivides the plane into vertices at intersections, edges along the input lines, and faces between them. The level convention here counts lines strictly above a point. From the level of a vertex in general position, the number below is n−2 minus its level.',
          'A direct count for all pairs of primal sites takes O(n³). In the dual arrangement, first count at the leftmost intersection on each line in O(n) time. Along a line, crossing a second line changes the count on the open intervals by one. At a vertex omit both incident lines. Once the ordered arrangement is available, scanning all lines computes all vertex levels in O(n²) time.',
        ],
      },
      {
        title: 'Insertion through a zone',
        pages: '1–2',
        body: [
          'Place a bounding box around the finite intersections. Insert one line at a time. Walk through its crossed faces, splitting the crossed edges and faces and maintaining their incidence information. The crossed faces form the zone.',
          'In an arrangement of m lines, the total boundary complexity of a new line’s zone is O(m). Summing over all insertions gives O(n²) worst-case construction, matching the quadratic worst-case output.',
        ],
      },
      {
        title: 'Why zone complexity is linear',
        pages: '2–3',
        body: [
          'For the proof, turn the inserted line horizontal and consider the upper and lower parts separately. For the upper zone, walk clockwise from left to right. Record the lower-side tag on a line of positive slope and the upper-side tag on a line of negative slope. This records at least half of the upper boundary edges. The resulting sequence has at most 2m distinct tags, no consecutive equal tags and no alternating subsequence a,b,a,b.',
        ],
        proof: [
          'Call the first tag a. Cut the sequence just after every a. For example, a b c a d a leaves the blocks b c, d and an empty last block. No other tag b can occur in two blocks, since that would give a … b … a … b.',
          'If there are r copies of a, at least r−1 blocks contain a tag because adjacent a’s are forbidden. Induct on the number k of tags, starting with a single tag. A nonempty block with j tags has length at most 2j−1. Across the blocks there are k−1 tags, so their total length is at most 2(k−1)−(r−1). Adding back the r copies of a gives 2k−1. Both halves of the zone therefore have O(m) edges.',
        ],
      },
    ],
  },
  {
    number: 6,
    examples: ['slab-location', 'trapezoid-history'],
    sections: [
      {
        title: 'Point location and vertical slabs',
        pages: '1',
        body: [
          'A straight-line planar subdivision has edges with disjoint interiors, labeled incident regions, and possibly holes or isolated edges. A query can meet a vertex, an edge, or a face. Distinguish boundary queries when the application needs a unique type.',
          'Vertical lines through all vertices form slabs. Search the sorted x cuts, then binary-search the vertical order of crossing edges inside the chosen slab. This gives O(log n) query time but O(n²) worst-case storage if all edge lists are materialized.',
        ],
      },
      {
        title: 'Vertical extensions and trapezoids',
        pages: '1–2',
        body: [
          'Shoot rays up and down from each vertex until the first edge or the bounding box. These extensions divide the domain into trapezoids, including triangular degeneracies. The usual presentation assumes distinct vertex x-coordinates.',
        ],
        proof:
          'Follow one vertical extension. It stops at its first edge or at the box, so it can split at most one old edge and adds only a constant number of vertices and edges. With at most two extensions from each input vertex, the entire drawing still has O(n) vertices and edges. Each trapezoid is a face of that drawing, so Euler’s formula bounds the number of trapezoids by O(n) as well.',
      },
      {
        title: 'A decision DAG over a changing map',
        pages: '2',
        body: [
          'An x-node compares a query with an endpoint’s x-coordinate. A segment node tests which side of an edge contains the query. Each leaf points to one current trapezoid. An internal node stores a comparison. Several history paths can reach the same node, and a current trapezoid is represented at a leaf.',
          'Locate the left endpoint of a new edge and walk along its zone from left to right. An edge entirely inside one cell creates up to two endpoint caps and one cell on either side of the segment.',
        ],
      },
      {
        title: 'Replacing and sharing leaves',
        pages: '2–3',
        body: [
          'Replace each destroyed leaf by the local x- and segment decisions required for that portion of the inserted edge. Use an endpoint test only when that endpoint creates a new vertical boundary inside the old cell. An endpoint shared with an earlier edge may already have its wall. Merge neighboring fragments on a side when no vertical wall separates them.',
          'Merged fragments from several old cells use one new leaf. Its multiple incoming links explain why the structure is a directed acyclic graph. Queries follow one path to the current cell.',
        ],
      },
    ],
  },
  {
    number: 7,
    examples: ['backward-analysis', 'trapezoid-history'],
    sections: [
      {
        title: 'Which quantity is random?',
        pages: '1',
        body: [
          'Fix the subdivision and a query q. Insert the segments in a uniformly random permutation. A poor order can build a long search path even on simple noncrossing input. Expectations below concern the algorithm’s permutation.',
        ],
      },
      {
        title: 'Backward analysis for one query',
        pages: '1–2',
        body: [
          'Condition on the unordered set of the first i inserted segments. Its last arrival is uniform among those i choices. Consider deleting that edge from the current map. The cell of q can change only when the deleted segment defines its ceiling, floor, left wall or right wall.',
        ],
        proof: [
          'Freeze the set of i segments and imagine undoing the last insertion. To change the trapezoid containing q, we must remove its top, its bottom, or the segment supplying the endpoint of one of its two walls. That gives at most four possible last segments. A shared endpoint that survives deletion keeps its wall.',
          'In a random order each segment is equally likely to be last, so the chance of changing q’s cell is at most 4/i. A change adds at most three comparisons to q’s path. Summing 12/i over the n insertions gives O(log n) expected comparisons for this fixed query.',
        ],
      },
      {
        title: 'Counting structure size and construction cost',
        pages: '2',
        body: [
          'There are O(i) cells after i insertions. Apply the same backwards deletion argument to each current cell. Its probability of being destroyed is O(1/i), giving O(1) expected new cells per forward insertion.',
          'The number of new decision nodes is proportional to the number of replacement cells. Summing over all steps yields O(n) expected space. Expected O(log i) endpoint location plus expected O(1) local changes gives O(n log n) expected construction time.',
        ],
      },
    ],
  },
  {
    number: 8,
    examples: ['kirkpatrick-hierarchy'],
    sections: [
      {
        title: 'Triangulate the subdivision',
        pages: '1',
        body: [
          'Enclose the input in an outer triangle and triangulate its interior, including the complement of the original subdivision. Keep a link from each fine triangle to its original region. The initial triangulation can be constructed by a plane sweep in O(n log n) time.',
        ],
      },
      {
        title: 'Choose an independent set of low-degree vertices',
        pages: '1',
        body: [
          'Keep the three outer vertices. The average degree of the interior vertices is below six, so at least half have degree at most 11. Greedily choose a low-degree vertex and exclude its neighbors from this round.',
        ],
        proof:
          'Let n count the interior vertices. Fewer than half can have degree at least 12, since that alone would give a degree sum of at least 6n. Start with the remaining vertices as candidates. Picking one removes it and at most 11 neighbors from the list. To exhaust at least n/2 candidates takes at least n/24 picks. Two picked vertices never share an edge, so no triangle touches two of them. The holes left by deleting the picked vertices have disjoint interiors.',
      },
      {
        title: 'Sparsification and overlap links',
        pages: '1–2',
        body: [
          'Removing the chosen vertices creates holes with at most 11 sides. Retriangulate each bounded-size hole. Link every new coarse triangle to the fine triangles whose interiors overlap it. An unchanged triangle needs one link. A replacement meets at most 11 old triangles.',
          'Repeat until the final triangulation has constant size. At most 23/24 of the interior vertices survive one round. Construction over all rounds costs O(n) time after triangulation, and all levels together use O(n) space.',
        ],
        proof: [
          'Each round leaves at most 23/24 of the interior vertices. After O(log n) rounds the top level has constant size, and summing n + (23/24)n + (23/24)²n + … gives O(n) vertices across all levels.',
          'For a query, first find a top triangle containing q. Its links point to at most 11 finer triangles, and at least one contains q. Repeat until the stored region label answers the query. Constant work per level gives O(log n) worst-case time.',
        ],
      },
    ],
  },
]
