// =============================================================
//  useRoute — Central Route State Hook
//
//  TWO PHASES:
//  Phase 1: Auto-detect GPS on mount → sets detectedCity (source)
//  Phase 2: User picks destination → calculates real road route via OSRM
//
//  COMPLETELY INDEPENDENT from the music system.
// =============================================================

import { useState, useEffect, useCallback, useRef } from 'react';
import { KNOWN_LOCATIONS, ALL_DESTINATIONS, normalizeCity, getRouteStops, calculateHaversineDistance } from '../data/routes';

const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving';

// Minimum movement (in km) before updating current location on watchPosition
const LOCATION_UPDATE_THRESHOLD_KM = 0.1; // 100 metres

async function fetchReverseGeocode(lat, lon) {
  const res = await fetch(
    `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
  );
  if (!res.ok) throw new Error('Geocoding failed');
  const data = await res.json();
  const city = data.city || data.locality || data.principalSubdivision || '';
  const country = (data.countryName || '').toUpperCase();
  return { rawCity: city.toUpperCase(), country };
}

async function fetchOSRMRoute(fromLat, fromLon, toLat, toLon) {
  const url = `${OSRM_BASE}/${fromLon},${fromLat};${toLon},${toLat}?overview=false`;
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error('OSRM failed');
  const data = await res.json();
  if (data.code !== 'Ok' || !data.routes?.length) throw new Error('No route found');
  const r = data.routes[0];
  return {
    distanceKm: parseFloat((r.distance / 1000).toFixed(1)),
    durationMin: Math.round(r.duration / 60),
  };
}

const INITIAL_STATE = {
  // ── Phase 1: location detection ──
  locationStatus: 'DETECTING', // 'DETECTING' | 'DETECTED' | 'DENIED' | 'FAILED'
  detectedCity: null,          // e.g. "BHUBANESWAR" (normalized key)
  detectedCityDisplay: null,   // raw from reverse geocode, e.g. "Bhubaneswar"
  detectedCoords: null,        // { lat, lon }
  detectedCountry: null,
  isOutsideServiceArea: false, // true if city not in KNOWN_LOCATIONS

  // ── Phase 2: route calculation ──
  routeStatus: 'IDLE',         // 'IDLE' | 'CALCULATING' | 'READY' | 'ERROR'
  origin: null,
  originDisplay: null,
  originCoords: null,
  originCountry: null,
  destination: null,
  destCoords: null,
  stops: [],
  activeStopIndex: 0,
  distanceKm: null,
  durationMin: null,
  error: null,
};

export function useRoute() {
  const [routeState, setRouteState] = useState(INITIAL_STATE);
  const routeStateRef = useRef(INITIAL_STATE);
  const watchIdRef = useRef(null);
  const lastCoordsRef = useRef(null);

  useEffect(() => {
    routeStateRef.current = routeState;
  }, [routeState]);

  // ─── Phase 1: Auto-detect location on mount ──────────────────────────────
  useEffect(() => {
    let cancelled = false;

    const detect = async (lat, lon) => {
      if (cancelled) return;
      lastCoordsRef.current = { lat, lon };

      try {
        const { rawCity, country } = await fetchReverseGeocode(lat, lon);
        if (cancelled) return;

        const normalizedCity = normalizeCity(rawCity);
        const isOutside = !normalizedCity;

        setRouteState((prev) => ({
          ...prev,
          locationStatus: 'DETECTED',
          detectedCity: normalizedCity || rawCity,
          detectedCityDisplay: rawCity || normalizedCity,
          detectedCoords: { lat, lon },
          detectedCountry: country,
          isOutsideServiceArea: isOutside,
        }));

        console.log(`[DeluxeBus Location] Detected: ${rawCity} (normalized: ${normalizedCity || 'outside service area'})`);
      } catch (err) {
        if (cancelled) return;
        console.warn('[DeluxeBus Location] Reverse geocode failed:', err);
        setRouteState((prev) => ({
          ...prev,
          locationStatus: 'DETECTED',
          detectedCity: null,
          detectedCityDisplay: 'YOUR LOCATION',
          detectedCoords: { lat, lon },
          detectedCountry: null,
          isOutsideServiceArea: true,
        }));
      }
    };

    if (!('geolocation' in navigator)) {
      setRouteState((prev) => ({ ...prev, locationStatus: 'DENIED' }));
      return;
    }

    // Initial position
    navigator.geolocation.getCurrentPosition(
      (pos) => detect(pos.coords.latitude, pos.coords.longitude),
      (err) => {
        console.warn('[DeluxeBus Location] GPS denied:', err.message);
        if (!cancelled) {
          setRouteState((prev) => ({ ...prev, locationStatus: 'DENIED' }));
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );

    // Watch for meaningful location changes (> 100m)
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        if (cancelled) return;
        const { latitude: lat, longitude: lon } = pos.coords;
        const last = lastCoordsRef.current;
        if (last) {
          const moved = calculateHaversineDistance(last.lat, last.lon, lat, lon);
          if (moved != null && moved < LOCATION_UPDATE_THRESHOLD_KM) return; // Less than 100m — ignore
        }
        detect(lat, lon);
      },
      () => {},
      { enableHighAccuracy: false, timeout: 30000, maximumAge: 120000 }
    );

    return () => {
      cancelled = true;
      if (watchIdRef.current != null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  // ─── Phase 2: Calculate route when user picks a destination ─────────────
  const findRoute = useCallback(async (destination) => {
    if (!destination) return;

    const destKey = destination.trim().toUpperCase();
    const destInfo = KNOWN_LOCATIONS[destKey];

    // Read latest origin from ref (never rely on setState updater timing in React 19)
    const latest = routeStateRef.current;
    const coords = lastCoordsRef.current;
    const originKey = latest.detectedCity || 'BHUBANESWAR';
    const originDisplay = latest.detectedCityDisplay || originKey;
    const originCountry = latest.detectedCountry;
    const originLat = coords?.lat ?? latest.detectedCoords?.lat ?? null;
    const originLon = coords?.lon ?? latest.detectedCoords?.lon ?? null;

    const cleanOriginKey = (originKey || '').trim().toUpperCase();

    // STRICT CHECK: Source and Destination must NEVER be the same
    if (cleanOriginKey === destKey) {
      console.warn(`[DeluxeBus Route] Self-routing blocked: ${cleanOriginKey} → ${destKey}`);
      setRouteState((prev) => ({
        ...prev,
        routeStatus: 'ERROR',
        error: 'Source and destination cannot be the same. Please choose a different destination.',
      }));
      return;
    }

    const stops = getRouteStops(cleanOriginKey, destKey) || [cleanOriginKey, destKey];

    setRouteState((prev) => ({
      ...prev,
      routeStatus: 'CALCULATING',
      origin: cleanOriginKey,
      originDisplay,
      originCoords: originLat != null ? { lat: originLat, lon: originLon } : null,
      originCountry,
      destination: destKey,
      destCoords: destInfo ? { lat: destInfo.lat, lon: destInfo.lon } : null,
      stops,
      activeStopIndex: 0,
      error: null,
      distanceKm: null,
      durationMin: null,
    }));

    // OSRM driving route calculation
    try {
      let distanceKm = null;
      let durationMin = null;

      if (originLat != null && originLon != null && destInfo) {
        try {
          const osrm = await fetchOSRMRoute(originLat, originLon, destInfo.lat, destInfo.lon);
          distanceKm = osrm.distanceKm;
          durationMin = osrm.durationMin;
        } catch (osrmErr) {
          console.warn('[DeluxeBus Route] OSRM route fetch failed:', osrmErr);
        }
      }

      setRouteState((prev) => ({
        ...prev,
        routeStatus: 'READY',
        distanceKm,
        durationMin,
        error: null,
      }));
    } catch (err) {
      console.error('[DeluxeBus Route] Error:', err);
      setRouteState((prev) => ({
        ...prev,
        routeStatus: 'ERROR',
        error: 'Could not calculate route. Please try again.',
      }));
    }
  }, []);

  // Manual origin setup (GPS denied fallback)
  const findRouteManually = useCallback(async (manualOrigin, destination) => {
    const originKey = manualOrigin.trim().toUpperCase();
    const destKey = destination.trim().toUpperCase();

    if (originKey === destKey) {
      setRouteState((prev) => ({
        ...prev,
        routeStatus: 'ERROR',
        error: 'Source and destination cannot be the same. Please choose a different destination.',
      }));
      return;
    }

    const originInfo = KNOWN_LOCATIONS[originKey];
    const destInfo = KNOWN_LOCATIONS[destKey];
    const stops = getRouteStops(originKey, destKey) || [originKey, destKey];

    setRouteState((prev) => ({
      ...prev,
      locationStatus: 'DETECTED',
      detectedCity: originKey,
      detectedCityDisplay: originInfo?.label || originKey,
      detectedCoords: originInfo ? { lat: originInfo.lat, lon: originInfo.lon } : null,
      detectedCountry: originInfo?.country || null,
      isOutsideServiceArea: false,
      routeStatus: 'CALCULATING',
      origin: originKey,
      originDisplay: originInfo?.label || originKey,
      originCoords: originInfo ? { lat: originInfo.lat, lon: originInfo.lon } : null,
      originCountry: originInfo?.country || null,
      destination: destKey,
      destCoords: destInfo ? { lat: destInfo.lat, lon: destInfo.lon } : null,
      stops,
      activeStopIndex: 0,
      error: null,
    }));

    if (originInfo) lastCoordsRef.current = { lat: originInfo.lat, lon: originInfo.lon };

    let distanceKm = null;
    let durationMin = null;
    if (originInfo && destInfo) {
      try {
        const osrm = await fetchOSRMRoute(originInfo.lat, originInfo.lon, destInfo.lat, destInfo.lon);
        distanceKm = osrm.distanceKm;
        durationMin = osrm.durationMin;
      } catch {
        /* ignore fallback */
      }
    }

    setRouteState((prev) => ({
      ...prev,
      routeStatus: 'READY',
      distanceKm,
      durationMin,
      error: null,
    }));
  }, []);

  // Reset to destination selection (user clicks CHANGE)
  const resetRoute = useCallback(() => {
    setRouteState((prev) => ({
      ...prev,
      routeStatus: 'IDLE',
      origin: null,
      originDisplay: null,
      originCoords: null,
      destination: null,
      destCoords: null,
      stops: [],
      activeStopIndex: 0,
      distanceKm: null,
      durationMin: null,
      error: null,
    }));
  }, []);

  // Advance bus stop
  const advanceStop = useCallback(() => {
    setRouteState((prev) => {
      if (prev.routeStatus !== 'READY' || !prev.stops.length) return prev;
      const next = prev.activeStopIndex + 1;
      if (next >= prev.stops.length) return prev;
      console.log(`[DeluxeBus Bus] Advancing to stop: ${prev.stops[next]}`);
      return { ...prev, activeStopIndex: next };
    });
  }, []);

  const jumpToStop = useCallback((idx) => {
    setRouteState((prev) => {
      if (!prev.stops.length) return prev;
      const clamped = Math.max(0, Math.min(prev.stops.length - 1, idx));
      return { ...prev, activeStopIndex: clamped };
    });
  }, []);

  // Derived: available destinations = all known locations EXCEPT the detected current city
  const detectedCityKey = routeState.detectedCity?.toUpperCase() || null;
  const availableDestinations = ALL_DESTINATIONS.filter((d) => d !== detectedCityKey);

  return {
    routeState,
    availableDestinations,
    findRoute,
    findRouteManually,
    resetRoute,
    advanceStop,
    jumpToStop,
  };
}
