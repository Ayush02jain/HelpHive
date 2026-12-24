/**
 * Round a coordinate to 2 decimal places (~1.1 km precision) for coarse privacy.
 */
export function roundCoord(val) {
  return Math.round(val * 100) / 100;
}

export function toGeoPoint(location) {
  if (!location) return undefined;
  return {
    type: "Point",
    coordinates: [roundCoord(location.lng), roundCoord(location.lat)],
  };
}
