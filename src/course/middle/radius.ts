// Distance and radius have the same units. Allow for a few rounding operations at their scale.
export function withinRadius(distance: number, radius: number) {
  return distance <= radius || distance - radius <= 16 * Number.EPSILON * Math.max(distance, radius)
}
