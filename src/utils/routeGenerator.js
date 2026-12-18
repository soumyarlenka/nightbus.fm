// Pre-defined realistic city neighborhood & regional transit routes
const CITY_ROUTES = {
  LONDON: ['LONDON', 'CAMDEN', 'WESTMINSTER', 'SOUTH BANK', 'GREENWICH'],
  PARIS: ['PARIS', 'MONTMARTRE', 'LE MARAIS', 'LATIN QUARTER', 'VERSAILLES'],
  BHUBANESWAR: ['BHUBANESWAR', 'CUTTACK', 'PURI', 'KHORDHA', 'CHANDRASEKHARPUR'],
  'NEW YORK': ['NEW YORK', 'BROOKLYN', 'MANHATTAN', 'QUEENS', 'HARLEM'],
  MUMBAI: ['MUMBAI', 'BANDRA', 'DADAR', 'COLABA', 'THANE'],
  DELHI: ['DELHI', 'CONNAUGHT PLACE', 'HAUZ KHAS', 'CHANDNI CHOWK', 'GURUGRAM'],
  'NEW DELHI': ['NEW DELHI', 'CONNAUGHT PLACE', 'HAUZ KHAS', 'CHANDNI CHOWK', 'GURUGRAM'],
  KOLKATA: ['KOLKATA', 'PARK STREET', 'HOWRAH', 'SALT LAKE', 'NEW TOWN'],
  TOKYO: ['TOKYO', 'SHIBUYA', 'SHINJUKU', 'AKIHABARA', 'ROPPONGI'],
  BERLIN: ['BERLIN', 'MITTE', 'KREUZBERG', 'ALEXANDERPLATZ', 'POTSDAM'],
  SYDNEY: ['SYDNEY', 'DARLING HARBOUR', 'BONDI', 'MANLY', 'PARRAMATTA'],
  TORONTO: ['TORONTO', 'DOWNTOWN', 'YORKVILLE', 'DISCOVERY DISTRICT', 'MISSISSAUGA'],
  CHICAGO: ['CHICAGO', 'THE LOOP', 'RIVER NORTH', 'LINCOLN PARK', 'WRIGLEYVILLE'],
  'LOS ANGELES': ['LOS ANGELES', 'HOLLYWOOD', 'SANTA MONICA', 'BEVERLY HILLS', 'PASADENA'],
  AMSTERDAM: ['AMSTERDAM', 'JORDAN', 'DE PIJP', 'ZUID', 'HAARLEM'],
  BANGALORE: ['BANGALORE', 'INDIRANAGAR', 'KORAMANGALA', 'WHITEFIELD', 'ELECTRONIC CITY'],
  BENGALURU: ['BENGALURU', 'INDIRANAGAR', 'KORAMANGALA', 'WHITEFIELD', 'ELECTRONIC CITY'],
  HYDERABAD: ['HYDERABAD', 'BANJARA HILLS', 'JUBILEE HILLS', 'HITEC CITY', 'SECUNDERABAD'],
  CHENNAI: ['CHENNAI', 'MYLAPORE', 'T NAGAR', 'ADYAR', 'VELACHERY']
};

export function generateDynamicStops(city) {
  const upperCity = (city || '').trim().toUpperCase();

  // 1. Direct city match
  if (CITY_ROUTES[upperCity]) {
    return CITY_ROUTES[upperCity];
  }

  // 2. Partial city match
  for (const key of Object.keys(CITY_ROUTES)) {
    if (upperCity.includes(key) || key.includes(upperCity)) {
      return CITY_ROUTES[key];
    }
  }

  // 3. Dynamic generic route for any detected city
  if (upperCity && upperCity !== 'DETECTING LOCATION...' && upperCity !== 'LOCATION UNAVAILABLE') {
    return [
      upperCity,
      `${upperCity} NORTH`,
      `${upperCity} CENTRAL`,
      `${upperCity} WEST`,
      `${upperCity} TERMINAL`
    ];
  }

  // 4. Fallback for denied / unknown location
  return ['LOCAL ROUTE', 'NORTH DISTRICT', 'OLD TOWN', 'RIVERSIDE', 'TERMINAL'];
}
