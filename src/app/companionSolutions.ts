type CompanionSolution = {
  problem: string
  answer: string[]
}

export const companionSolutions: Record<string, CompanionSolution> = {
  E1: {
    problem:
      "For A(0,0), B(1,3), C(2,1), D(3,4), E(4,0), trace the upper stack from left to right. Find the lower hull and all extreme vertices. How should a straight turn be handled?",
    answer: [
      "After A, B and C the upper stacks are [A], [A,B] and [A,B,C]. When D arrives, the turn B→C→D has cross product 5. It bends up, so C sits below the new upper edge BD. Pop C. The turn A→B→D is clockwise, so keep B.",
      "The last two upper stacks are [A,B,D] and [A,B,D,E]. All three middle points are above the horizontal segment AE, so the lower chain is [A,E]. The extreme vertices in boundary order are A, B, D, E.",
      "To omit middle points on a straight edge, pop on cross product ≥ 0 for the upper scan and ≤ 0 for the lower scan. Sort by (x,y) to settle equal x-coordinates.",
    ],
  },
  E2: {
    problem:
      "Sweep the closed rectangles A = [0,2] × [0,1], B = [2,4] × [1,2], C = [1,3] × [0.5,1.5] and D = [2,3] × [2,3]. At x = 2 start B before D. When is each pair reported? What goes wrong if ends come first? Give an input where listing the pairs alone takes quadratic time.",
    answer: [
      "At x = 1, C starts while A is active. Their y-intervals overlap on [0.5,1], so report AC.",
      "At x = 2, start B while A and C are still active. B touches A at (2,1) and overlaps C, so report AB and BC. Insert B. D then starts and touches B along y = 2, giving BD. D is above both A and C. Those four pairs are the complete output.",
      "Ending A first loses AB. Using open y-intervals also loses BD. If all n rectangles contain the same point, there are n(n−1)/2 answers. Listing them already takes quadratic time.",
    ],
  },
  E3: {
    problem:
      "A data structure reports the stored intervals containing a point in O(log n + r) time for r answers. Add one sorted array to report every interval meeting a closed query [a,b] in O(log n + k).",
    answer: [
      "Stab a first. This finds every match that starts at or before a, including an interval that ends right at a.",
      "Any remaining match must start after a and no later than b. Binary-search the sorted left endpoints for the first value greater than a, then report successive records until the value exceeds b. The left endpoint itself witnesses each intersection.",
      "For query [2,4], [0,2] comes from stabbing and [4,7] from the array. Searching (a,b] keeps the groups disjoint. Distinct records with equal endpoints still appear once each. The searches take O(log n) plus O(k) to report.",
    ],
  },
  E4: {
    problem:
      "A range tree indexes the first coordinate and stores a (d−1)-dimensional range tree at each node. With sorted arrays in dimension one, derive its space and query bounds for fixed d, without fractional cascading.",
    answer: [
      "In one dimension a sorted array stores each point once. Two binary searches find the answer range in O(log n) time, followed by O(k) to read it.",
      "For space, look at a single depth in the first tree. Its subsets partition the n points. If a secondary tree on m points uses O(m logᵈ⁻² n) space, their total at that depth is O(n logᵈ⁻² n). There are O(log n) depths, giving O(n logᵈ⁻¹ n) space.",
      "For a query, cover the first-coordinate interval by O(log n) disjoint subtrees. Search each secondary tree on the remaining coordinates. Each new dimension adds one logarithmic factor to the search cost. The disjoint subtrees report each point once, giving O(logᵈ n + k) time.",
    ],
  },
  E5: {
    problem:
      "Rotate a unit normal u through half a turn and find the narrowest closed strip containing at least k sites in O(n² log n) time. Assume no endpoint ties and only one tying pair per interior event. For a window with the same two extreme sites, prove that its width reaches a minimum at one of the interval endpoints in angle. Why can it survive several events without being checked?",
    answer: [
      "For a fixed direction, sort the dot products p·u. Tightening a feasible strip to the extremes of k consecutive values can only shrink it. Their difference is the width because u has length one.",
      "While the two endpoint sites p,q stay fixed, the width is f(θ) = (q−p)·(cos θ,sin θ). Its second derivative is −f. Width is nonnegative, so this function is concave and is smallest at one end of this interval of angles.",
      "Sort the O(n²) directions in which two sites project to the same value. At each tie, the two sites exchange adjacent ranks. Check only windows whose first or last rank is one of these two positions, at most four windows. Equal values at the swap let one check cover both the closing and opening windows. An interior swap leaves the width formula alone.",
      "Check all windows at the initial and final angles. Keep the smallest width and its two supporting lines, allowing zero width. Sorting the events dominates the O(n² log n) total.",
    ],
  },
  E6: {
    problem:
      "The n interior vertices of a triangulation have average degree less than six. Show that one Kirkpatrick level can remove at least n/24 vertices. Keep the three outer vertices. Why can the holes be filled independently, and how many levels can the hierarchy have?",
    answer: [
      "If at least half the vertices had degree 12 or more, their degrees alone would sum to at least 6n. This contradicts the given average. Thus at least n/2 interior vertices have degree at most 11.",
      "Choose one low-degree vertex, then cross it and its neighbors off the candidate list. Each choice accounts for at most 12 candidates. Exhausting the list selects at least (n/2)/12 = n/24 vertices, with no two adjacent.",
      "Two selected vertices cannot occur in the same triangle, since its vertices are pairwise adjacent. Their holes have disjoint interiors and at most 11 boundary neighbors apiece. After filling the holes, at most 23n/24 interior vertices remain. Repeated shrinkage gives O(log n) levels.",
    ],
  },
  E7: {
    problem:
      "Construct the trapezoidal map of n disjoint nonvertical segments inside a box in deterministic O(n log n) time. Assume distinct endpoint x-coordinates. What stops the vertical walls at an endpoint?",
    answer: [
      "Sort the endpoints by x. Keep active segments ordered by their height at the sweep line. Between events, two segments could change their vertical order only by crossing, which the assumptions rule out.",
      "At a left endpoint, find the first active segment above and below it before inserting the new segment. At a right endpoint, remove its own segment first. Draw the two vertical walls to those neighbors, using the box when no segment blocks the ray.",
      "Record each hit on its supporting segment. Hits arrive from left to right, so they are already ordered along that segment. Close the old gaps between neighbors at the wall and open the new ones. There are 2n events, O(log n) tree work at each, and O(n) walls to assemble.",
    ],
  },
  E8: {
    problem:
      "For at least three planar sites with no three collinear, prove that a site p has an unbounded Voronoi cell exactly when p is a convex-hull vertex. For the reverse implication use a limiting direction.",
    answer: [
      "At a hull vertex p, choose a direction v pointing strictly outward between the normals of its two hull edges. Then v·(p−q) > 0 for every other site q. Along x = p + tv, the squared-distance difference ‖x−q‖² − ‖x−p‖² is ‖p−q‖² + 2t v·(p−q), positive for every t ≥ 0. The entire ray belongs to p.",
      "Conversely, take cell points xⱼ going arbitrarily far from the origin. Some subsequence of their unit directions approaches a unit vector v. The cell inequality is 2(q−p)·xⱼ ≤ ‖q‖² − ‖p‖². Divide by 2‖xⱼ‖ and take the limit to get (q−p)·v ≤ 0 for every q.",
      "The line through p perpendicular to v therefore supports the hull. A site on that line is a hull vertex under the no-three-collinear assumption.",
    ],
  },
  E9: {
    problem:
      "In cyclic order let A=(0,0), B=(2,0), C=(2,2) and D=(0,1). Use circumcircles to test AC and its replacement. Why can the new diagonal still be flipped geometrically, even though the reverse flip would fail the Delaunay test?",
    answer: [
      "The circle through A,B,C has center (1,1) and squared radius 2. D is only one unit from the center, inside the circle. Flip AC to BD.",
      "The circle through A,B,D has center (1,½) and squared radius 5/4. C is at squared distance 1² + (3/2)² = 13/4, outside this circle. The new diagonal BD passes the local Delaunay test.",
      "The quadrilateral is convex throughout, so either diagonal divides it into triangles. Reversing this flip would restore a triangle with D inside its circumcircle.",
    ],
  },
  E10: {
    problem:
      "Start at an input site c₁. Choose a farthest site p at each step and set cᵢ₊₁ = (i cᵢ + p)/(i+1). Let o and R > 0 be the optimal center and radius. You may use that o is a convex combination of boundary sites. Show (cᵢ−o)·(p−o) ≤ 0 and ‖cᵢ−o‖² ≤ R²/i. How many steps suffice for radius at most (1+ε)R?",
    answer: [
      "Write u = cᵢ−o and let R be the optimal radius. In the given convex combination the weighted average of the boundary vectors b−o is zero. At least one boundary site has u·(b−o) ≤ 0. Its squared distance to cᵢ is at least R² + ‖u‖². A farthest site p reaches at least that distance.",
      "Expand ‖p−cᵢ‖² and use ‖p−o‖² ≤ R². The inequality forces u·(p−o) ≤ 0. Squaring (i+1)(cᵢ₊₁−o) = i u + (p−o) therefore gives (i+1)²‖cᵢ₊₁−o‖² ≤ i²‖u‖² + R².",
      "At i = 1 we have ‖c₁−o‖ ≤ R. The last inequality adds at most R² per step, so i²‖cᵢ−o‖² ≤ iR². Every point is within R + R/√i of cᵢ. Taking i ≥ 1/ε² gives the required (1+ε)R.",
    ],
  },
  E11: {
    problem:
      "Insert an exterior point p into a 3D convex hull in general position. Which edges give the new facets? If f visible facets disappear and there are h horizon edges, how does the count change?",
    answer: [
      "A horizon edge separates one face visible from p and one face hidden from p. Slice across that edge. The old hull fits inside the wedge cut out by its two supporting planes. At a horizon edge p violates one of the two inequalities and satisfies the other.",
      "Take a positive weighted sum of the two inequalities so that p lies exactly on its boundary. The whole old hull satisfies the sum, with equality on the common edge. The new plane therefore supports the triangle formed by that edge and p. Conversely, any new facet contains p and an old exposed edge. A supporting plane through both can balance the two old inequalities only when their signs at p differ. General position rules out equality with an old facet.",
      "The hidden faces remain. Removing f visible faces and adding one triangle per horizon edge changes the number of facets by h−f.",
    ],
  },
  E12: {
    problem:
      "A grid in fixed dimension d has cell side ℓ = εr/√d, with 0 < ε ≤ 1 and r > 0. How many cells meet the ball B(q,r)? If the nearest site is at distance r, show that any site in its cell is within (1+ε)r of q. What is still missing for a fast query algorithm?",
    answer: [
      "Every cell meeting the ball fits inside the axis-aligned box of side 2r + 2ℓ centered at q. The cell interiors do not overlap, so their number is at most (2r/ℓ + 2)ᵈ = O(ε⁻ᵈ) for fixed d.",
      "The diagonal of a cell has length √d ℓ = εr. If p* is the nearest site, any representative from its cell is within εr of p*. Its distance to q is therefore at most r + εr.",
      "This argument counts cells at a specified scale. A query algorithm still needs to choose a scale without knowing r and to find representatives of occupied cells efficiently.",
    ],
  },
  E13: {
    problem:
      "A Euclidean graph G has O(n) edges and provides a path of length at most t‖p−q‖ between each pair. Prove that the MST of G weighs at most t times the exact Euclidean MST. Bound the total time if G is built in O(n log n).",
    answer: [
      "Take an exact Euclidean minimum spanning tree T. For each edge pq of T, use its promised path in G. Their union still connects all sites because each original edge has a replacement route.",
      "Counting the paths separately gives total length at most t times the weight of T. Shared edges count just once in the union. Remove cycles to get a tree of no greater weight. The MST of G is at least as light as this tree.",
      "Every edge has its Euclidean weight, so the exact Euclidean optimum is also a lower bound. Build G and run Kruskal on its O(n) edges in O(n log n) total time.",
    ],
  },
  E14: {
    problem:
      "Let q be a nearest neighbor of p, and let (A,B) cover p in A and q in B. Assume dist(A,B) ≥ s max{diam(A),diam(B)} with s > 1. Prove that A is a singleton. Give an example with more than one point in B. Can one arbitrary representative edge per pair recover every exact nearest neighbor?",
    answer: [
      "Set D = ‖p−q‖. Separation gives diam(A) ≤ dist(A,B)/s ≤ D/s < D. A second member of A would be closer to p than q is, so A = {p}. Points of B can be close to each other without contradicting nearestness for p.",
      "On the line take {0,10,11}. The two pairs ({0},{10,11}) and ({10},{11}) cover all unordered pairs and satisfy separation s = 2. Choosing 11 to represent {10,11} connects 0 to 11. The true neighbor of 0 is 10. One arbitrary representative edge per pair can therefore miss an exact neighbor.",
    ],
  },
}
