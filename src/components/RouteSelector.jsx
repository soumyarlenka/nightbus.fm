import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navigation, MapPin, Loader2, AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import { KNOWN_LOCATIONS } from '../data/routes';

const DARK_GLASS = {
  backgroundColor: 'rgba(4, 8, 18, 0.93)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
};

const CHEVRON_SVG = `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23F5B800' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`;

function formatDuration(min) {
  if (min == null) return null;
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m > 0 ? `${h} hr ${m} min` : `${h} hr`;
}

const SELECT_STYLES = `w-full bg-slate-950/80 border border-slate-700/80 text-[#F1F5F9] rounded-[12px] px-3.5 py-2.5 font-mono text-xs uppercase focus:outline-none focus:border-amber-500/60 cursor-pointer tracking-wider appearance-none`;

export default function RouteSelector({
  routeState,
  availableDestinations,
  onFindRoute,
  onFindRouteManually,
  onResetRoute,
}) {
  const {
    locationStatus,
    detectedCity,
    detectedCityDisplay,
    detectedCountry,
    isOutsideServiceArea,
    routeStatus,
    origin,
    originDisplay,
    destination,
    distanceKm,
    durationMin,
    error,
  } = routeState;

  const [selectedDest, setSelectedDest] = useState('');
  const [manualOrigin, setManualOrigin] = useState('');
  const [showManualPicker, setShowManualPicker] = useState(false);

  // Auto-select first available destination (guaranteed != detectedCity)
  useEffect(() => {
    if (availableDestinations.length > 0) {
      if (!selectedDest || selectedDest === (detectedCity || '').toUpperCase()) {
        setSelectedDest(availableDestinations[0]);
      }
    }
  }, [availableDestinations, selectedDest, detectedCity]);

  const isRouteReady = routeStatus === 'READY';
  const isRouteCalc = routeStatus === 'CALCULATING';
  const isRouteError = routeStatus === 'ERROR';
  const isGPSDenied = locationStatus === 'DENIED';
  const isDetecting = locationStatus === 'DETECTING';

  // ─── READY STATE: compact gold/black route pill at bottom ──────────────────
  if (isRouteReady) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="fixed bottom-[168px] md:bottom-3 inset-x-0 z-30 flex justify-center pointer-events-none px-3 sm:px-4"
      >
        <div
          className="pointer-events-auto max-w-full px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-amber-500/35 shadow-[0_8px_32px_rgba(0,0,0,0.85)] flex items-center space-x-2 sm:space-x-3"
          style={DARK_GLASS}
        >
          <CheckCircle2 size={14} className="text-[#F5B800] shrink-0" />

          <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-2 min-w-0">
            <div className="flex items-center space-x-1.5 sm:space-x-2 font-mono text-[11px] sm:text-xs min-w-0">
              <span className="text-[#F5B800] font-bold uppercase tracking-wider truncate max-w-[105px] sm:max-w-none">
                {originDisplay || origin || 'YOUR LOCATION'}
              </span>
              <span className="text-amber-500/80 font-sans font-bold shrink-0">→</span>
              <span className="text-[#F1F5F9] font-bold uppercase tracking-wider truncate max-w-[105px] sm:max-w-none">
                {destination}
              </span>
            </div>

            {(distanceKm != null || durationMin != null) && (
              <div className="flex items-center space-x-1.5 sm:space-x-2 text-[9.5px] sm:text-[11px] font-mono text-slate-300 sm:border-l sm:border-amber-500/25 sm:pl-3 leading-tight">
                {distanceKm != null && <span>{distanceKm} km</span>}
                {distanceKm != null && durationMin != null && <span className="text-amber-500/60">•</span>}
                {durationMin != null && <span>{formatDuration(durationMin)}</span>}
              </div>
            )}
          </div>

          <button
            onClick={onResetRoute}
            className="ml-1 flex items-center space-x-1 text-[10px] sm:text-[11px] font-mono text-amber-400 hover:text-amber-300 transition-colors focus:outline-none border-l border-amber-500/25 pl-2.5 sm:pl-3 font-bold shrink-0"
            title="Change Destination"
          >
            <RotateCcw size={12} />
            <span className="uppercase tracking-wider">CHANGE</span>
          </button>
        </div>
      </motion.div>
    );
  }

  // ─── ROUTE CALCULATING STATE: spinner pill ──────────────────────────────────
  if (isRouteCalc) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed bottom-[168px] md:bottom-5 inset-x-0 z-30 flex justify-center pointer-events-none px-3 sm:px-4"
      >
        <div
          className="pointer-events-auto px-4 py-2 rounded-full border border-amber-500/30 shadow-[0_8px_32px_rgba(0,0,0,0.85)] flex items-center space-x-2.5"
          style={DARK_GLASS}
        >
          <Loader2 size={15} className="text-[#F5B800] animate-spin shrink-0" />
          <span className="font-mono text-[11px] text-[#F5B800] uppercase tracking-widest font-bold">
            CALCULATING DRIVING ROUTE...
          </span>
        </div>
      </motion.div>
    );
  }

  // ─── GPS DENIED STATE ───────────────────────────────────────────────────────
  if (isGPSDenied) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed bottom-[168px] md:bottom-[80px] inset-x-0 z-30 flex justify-center pointer-events-none px-3 sm:px-4"
      >
        <div
          className="pointer-events-auto w-full max-w-[360px] md:max-w-[340px] max-h-[calc(100dvh-255px)] overflow-y-auto p-3.5 sm:p-4 rounded-[16px] sm:rounded-[18px] border border-amber-500/25 shadow-[0_16px_48px_rgba(0,0,0,0.85)] space-y-3 sm:space-y-3.5"
          style={DARK_GLASS}
        >
          <div className="flex items-center space-x-2">
            <AlertTriangle size={14} className="text-amber-400 shrink-0" />
            <span className="font-mono text-[10px] text-amber-400 uppercase tracking-widest font-bold">
              LOCATION ACCESS REQUIRED
            </span>
          </div>
          <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
            Allow location access to detect your current position and calculate your route.
          </p>

          {!showManualPicker ? (
            <div className="flex space-x-2">
              <button
                onClick={() => window.location.reload()}
                className="flex-1 py-2 rounded-[10px] bg-[#F5B800] text-slate-950 font-mono text-[11px] font-bold uppercase hover:bg-amber-400 transition-colors"
              >
                ENABLE LOCATION
              </button>
              <button
                onClick={() => setShowManualPicker(true)}
                className="flex-1 py-2 rounded-[10px] border border-white/15 text-slate-300 font-mono text-[11px] uppercase hover:border-white/30 hover:text-white transition-colors"
              >
                SELECT MANUALLY
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div>
                <label className="font-mono text-[9px] text-slate-500 uppercase tracking-widest block mb-1">
                  YOUR CURRENT CITY
                </label>
                <select
                  value={manualOrigin}
                  onChange={(e) => {
                    const nextOrigin = e.target.value;
                    setManualOrigin(nextOrigin);
                    if (selectedDest === nextOrigin) {
                      const nextDest = Object.keys(KNOWN_LOCATIONS).find((c) => c !== nextOrigin) || '';
                      setSelectedDest(nextDest);
                    }
                  }}
                  aria-label="Current city"
                  className={SELECT_STYLES}
                  style={{ backgroundImage: CHEVRON_SVG, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '16px' }}
                >
                  <option value="">Select your city...</option>
                  {Object.keys(KNOWN_LOCATIONS).map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-mono text-[9px] text-slate-500 uppercase tracking-widest block mb-1">
                  DESTINATION
                </label>
                <select
                  value={selectedDest}
                  onChange={(e) => setSelectedDest(e.target.value)}
                  aria-label="Destination city"
                  className={SELECT_STYLES}
                  style={{ backgroundImage: CHEVRON_SVG, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '16px' }}
                >
                  {Object.keys(KNOWN_LOCATIONS)
                    .filter((c) => c !== manualOrigin)
                    .map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                </select>
              </div>
              <button
                onClick={() => {
                  if (manualOrigin && selectedDest && manualOrigin !== selectedDest) {
                    onFindRouteManually(manualOrigin, selectedDest);
                  }
                }}
                disabled={!manualOrigin || !selectedDest || manualOrigin === selectedDest}
                className="w-full py-2 rounded-[10px] bg-[#F5B800] text-slate-950 font-mono text-[11px] font-bold uppercase hover:bg-amber-400 transition-colors disabled:opacity-40"
              >
                FIND MY ROUTE
              </button>
            </div>
          )}
        </div>
      </motion.div>
    );
  }

  // ─── DEFAULT / IDLE STATE: show current location & destination selector ───
  return (
    <AnimatePresence>
      <motion.div
        key="dest-selector"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 14 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="fixed bottom-[168px] md:bottom-[80px] inset-x-0 z-30 flex justify-center pointer-events-none px-3 sm:px-4"
      >
        <div
          className="pointer-events-auto w-full max-w-[360px] md:max-w-[340px] max-h-[calc(100dvh-255px)] overflow-y-auto p-3.5 sm:p-4 rounded-[16px] sm:rounded-[18px] border border-amber-500/22 shadow-[0_16px_48px_rgba(0,0,0,0.85)] space-y-2.5 sm:space-y-3.5"
          style={DARK_GLASS}
        >
          {/* ── ROUTE ERROR NOTICE (e.g. Same Source/Destination) ── */}
          {isRouteError && error && (
            <div className="p-2.5 rounded-[10px] bg-red-950/40 border border-red-500/30 flex items-center space-x-2">
              <AlertTriangle size={14} className="text-red-400 shrink-0" />
              <span className="font-mono text-[10px] text-red-300 uppercase tracking-wide">
                {error}
              </span>
            </div>
          )}

          {/* ── CURRENT LOCATION CARD ── */}
          <div>
            <span className="font-mono text-[9px] text-slate-500 uppercase tracking-widest block mb-1.5">
              CURRENT LOCATION (SOURCE)
            </span>
            <div className={`flex items-center space-x-2.5 px-3 py-2 rounded-[10px] border ${isDetecting
              ? 'border-slate-800/60 bg-slate-900/40'
              : isOutsideServiceArea
                ? 'border-amber-500/20 bg-amber-950/20'
                : 'border-amber-500/25 bg-amber-950/15'
              }`}>
              {isDetecting ? (
                <>
                  <Loader2 size={13} className="text-slate-500 animate-spin shrink-0" />
                  <span className="font-mono text-[11px] text-slate-500 uppercase tracking-wider">
                    DETECTING LOCATION...
                  </span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-[#F5B800] shadow-[0_0_6px_rgba(245,184,0,0.8)] animate-pulse shrink-0" />
                  <div className="flex flex-col min-w-0">
                    <span className="font-mono text-[12px] font-bold text-[#F5B800] uppercase tracking-wider truncate">
                      {detectedCityDisplay || detectedCity || 'YOUR LOCATION'}
                    </span>
                    {detectedCountry && (
                      <span className="font-mono text-[9px] text-slate-500 uppercase tracking-wider leading-tight">
                        {detectedCountry}
                      </span>
                    )}
                  </div>
                  {isOutsideServiceArea && (
                    <span className="font-mono text-[8px] text-amber-400 uppercase bg-amber-950/60 border border-amber-500/30 rounded px-1.5 py-0.5 shrink-0 ml-auto">
                      OUTSIDE AREA
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          {/* ── DESTINATION SELECTOR ── */}
          <div>
            <div className="flex items-center space-x-1.5 mb-1.5">
              <Navigation size={11} className="text-[#F5B800] shrink-0" />
              <span className="font-mono text-[9px] text-[#F5B800] uppercase tracking-[0.2em] font-bold">
                WHERE ARE YOU GOING?
              </span>
            </div>

            {isDetecting ? (
              <div className="w-full bg-slate-950/40 border border-slate-800/60 rounded-[12px] px-3.5 py-2.5 font-mono text-xs text-slate-500 uppercase tracking-wider">
                Detecting location...
              </div>
            ) : availableDestinations.length === 0 ? (
              <div className="w-full bg-slate-950/40 border border-slate-800/60 rounded-[12px] px-3.5 py-2.5 font-mono text-xs text-slate-500 uppercase tracking-wider">
                No destinations available
              </div>
            ) : (
              <select
                value={selectedDest}
                onChange={(e) => setSelectedDest(e.target.value)}
                className={SELECT_STYLES}
                style={{
                  backgroundImage: CHEVRON_SVG,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 12px center',
                  backgroundSize: '16px',
                }}
              >
                {availableDestinations.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            )}
          </div>

          {/* ── FIND MY ROUTE BUTTON ── */}
          <button
            onClick={() => {
              if (selectedDest) {
                onFindRoute(selectedDest);
              }
            }}
            disabled={isDetecting || !selectedDest || selectedDest === (detectedCity || '').toUpperCase()}
            className="w-full py-2.5 rounded-[12px] bg-[#F5B800] text-slate-950 font-mono text-xs font-bold uppercase tracking-[0.16em] hover:bg-amber-400 active:scale-[0.98] transition-all duration-200 focus:outline-none disabled:opacity-35 disabled:cursor-not-allowed shadow-[0_4px_20px_rgba(245,184,0,0.28)] flex items-center justify-center space-x-2"
          >
            <MapPin size={13} />
            <span>{isDetecting ? 'DETECTING LOCATION...' : 'FIND MY ROUTE'}</span>
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
