// =============================================================
//  Deluxe Bus — Centralized Route Database
//  All route logic lives here. Music system never touches this.
// =============================================================

// ---------------------
//  Real coordinates for each supported location
// ---------------------
export const KNOWN_LOCATIONS = {
  'BHUBANESWAR':      { lat: 20.2961, lon: 85.8245, label: 'Bhubaneswar', country: 'INDIA' },
  'CUTTACK':          { lat: 20.4625, lon: 85.8828, label: 'Cuttack', country: 'INDIA' },
  'PURI':             { lat: 19.8134, lon: 85.8315, label: 'Puri', country: 'INDIA' },
  'KHORDHA':          { lat: 20.1833, lon: 85.6167, label: 'Khordha', country: 'INDIA' },
  'CHANDRASEKHARPUR': { lat: 20.3164, lon: 85.7693, label: 'Chandrasekharpur', country: 'INDIA' },
};

// All valid destinations (for the destination picker)
export const ALL_DESTINATIONS = Object.keys(KNOWN_LOCATIONS);

// ---------------------
//  Route Graph
//  Key: "ORIGIN→DESTINATION"
//  Value: ordered stops along that specific route.
//  Only includes verified intermediate stops.
//  Direct routes with no intermediate stops list only origin + destination.
// ---------------------
const ROUTE_GRAPH = {
  // From Bhubaneswar
  'BHUBANESWAR→CUTTACK':           ['BHUBANESWAR', 'CUTTACK'],
  'BHUBANESWAR→PURI':              ['BHUBANESWAR', 'PURI'],
  'BHUBANESWAR→KHORDHA':           ['BHUBANESWAR', 'KHORDHA'],
  'BHUBANESWAR→CHANDRASEKHARPUR':  ['BHUBANESWAR', 'CHANDRASEKHARPUR'],

  // From Cuttack
  'CUTTACK→BHUBANESWAR':           ['CUTTACK', 'BHUBANESWAR'],
  'CUTTACK→PURI':                  ['CUTTACK', 'BHUBANESWAR', 'PURI'],
  'CUTTACK→KHORDHA':               ['CUTTACK', 'BHUBANESWAR', 'KHORDHA'],
  'CUTTACK→CHANDRASEKHARPUR':      ['CUTTACK', 'BHUBANESWAR', 'CHANDRASEKHARPUR'],

  // From Puri
  'PURI→BHUBANESWAR':              ['PURI', 'BHUBANESWAR'],
  'PURI→CUTTACK':                  ['PURI', 'BHUBANESWAR', 'CUTTACK'],
  'PURI→KHORDHA':                  ['PURI', 'KHORDHA'],
  'PURI→CHANDRASEKHARPUR':         ['PURI', 'BHUBANESWAR', 'CHANDRASEKHARPUR'],

  // From Khordha
  'KHORDHA→BHUBANESWAR':           ['KHORDHA', 'BHUBANESWAR'],
  'KHORDHA→CUTTACK':               ['KHORDHA', 'BHUBANESWAR', 'CUTTACK'],
  'KHORDHA→PURI':                  ['KHORDHA', 'PURI'],
  'KHORDHA→CHANDRASEKHARPUR':      ['KHORDHA', 'BHUBANESWAR', 'CHANDRASEKHARPUR'],

  // From Chandrasekharpur
  'CHANDRASEKHARPUR→BHUBANESWAR':  ['CHANDRASEKHARPUR', 'BHUBANESWAR'],
  'CHANDRASEKHARPUR→CUTTACK':      ['CHANDRASEKHARPUR', 'BHUBANESWAR', 'CUTTACK'],
  'CHANDRASEKHARPUR→PURI':         ['CHANDRASEKHARPUR', 'BHUBANESWAR', 'PURI'],
  'CHANDRASEKHARPUR→KHORDHA':      ['CHANDRASEKHARPUR', 'BHUBANESWAR', 'KHORDHA'],
};

// ---------------------
//  Returns ordered stops for a given origin → destination pair.
//  Falls back to [origin, destination] if no explicit route exists.
// ---------------------
export function getRouteStops(origin, destination) {
  if (!origin || !destination) return null;
  const key = `${origin.trim().toUpperCase()}→${destination.trim().toUpperCase()}`;
  return ROUTE_GRAPH[key] || [origin.trim().toUpperCase(), destination.trim().toUpperCase()];
}

// ---------------------
//  Normalize a raw GPS-detected city name to a known KNOWN_LOCATIONS key.
//  Returns null if no match found.
// ---------------------
export function normalizeCity(rawCity) {
  if (!rawCity) return null;
  const upper = rawCity.trim().toUpperCase();

  // Direct match
  if (KNOWN_LOCATIONS[upper]) return upper;

  // Partial match (handles minor spelling differences)
  for (const key of Object.keys(KNOWN_LOCATIONS)) {
    if (upper.includes(key) || key.includes(upper)) return key;
  }

  return null;
}

// ---------------------
//  Haversine — real geodesic distance in km
//  Used for walking-distance calculations from GPS coords.
// ---------------------
export function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return null;
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
