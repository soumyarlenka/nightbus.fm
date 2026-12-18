import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Navigation, Compass, AlertCircle, Info } from 'lucide-react';
import { KNOWN_LOCATIONS } from '../data/routes';

// Format minutes to "X hr Y min" string
function fmtDuration(min) {
  if (min == null) return null;
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m > 0 ? `${h} hr ${m} min` : `${h} hr`;
}

export default function Playlist({
  isOpen,
  onClose,
  routeState,
  allDestinations = [],
  onFindRoute,
  onFindRouteManually,
  onResetRoute,
  onJumpToStop,
}) {
  const {
    locationStatus,
    routeStatus,
    origin,
    originDisplay,
    originCountry,
    destination,
    stops,
    activeStopIndex,
    distanceKm,
    durationMin,
  } = routeState || {};

  const [pendingDest, setPendingDest] = useState(destination || allDestinations[0] || '');
  const [manualOrigin, setManualOrigin] = useState('');
  const [showManualPicker, setShowManualPicker] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (destination) {
      setPendingDest(destination);
    } else if (allDestinations.length > 0 && !allDestinations.includes(pendingDest)) {
      setPendingDest(allDestinations[0]);
    }
  }, [destination, allDestinations, pendingDest]);

  const isLoading = routeStatus === 'CALCULATING';
  const isGPSDenied = locationStatus === 'DENIED';
  const isReady = routeStatus === 'READY';
  const isSelectingDest = routeStatus === 'IDLE';
  const isError = routeStatus === 'ERROR';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm pointer-events-auto"
          />

          {/* Side Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[420px] md:w-[450px] border-l border-white/10 p-4 sm:p-6 flex flex-col pointer-events-auto shadow-[-12px_0_40px_rgba(0,0,0,0.85)] select-none"
            style={{
              backgroundColor: 'rgba(4, 7, 14, 0.96)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            {/* ── Header ── */}
            <div className="flex items-center justify-between pb-4 border-b border-amber-500/30 shrink-0">
              <div className="min-w-0 pr-2">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#94A3B8] uppercase block">
                  SCHEDULE & ROUTE
                </span>
                <h2 className="font-heading text-base sm:text-lg font-bold text-[#F1F5F9] uppercase tracking-wider mt-0.5 flex items-center space-x-2 min-w-0">
                  <Navigation size={16} className="text-[#F5B800] shrink-0" />
                  <span className="truncate">{isReady && origin && destination ? `${originDisplay || origin} → ${destination}` : 'SELECT DESTINATION'}</span>
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-[#94A3B8] hover:text-[#F1F5F9] rounded-full hover:bg-white/5 transition-colors focus:outline-none"
                aria-label="Close route panel"
              >
                <X size={20} />
              </button>
            </div>

            {/* ── Origin / Destination summary bar (when READY) ── */}
            {isReady && (
              <div className="my-4 p-3 rounded-[12px] bg-slate-900/80 border border-amber-500/20 flex items-center justify-between font-mono text-xs shrink-0">
                <div className="flex flex-col">
                  <span className="text-[9px] text-[#64748B] uppercase tracking-widest">FROM</span>
                  <span className="text-[#F5B800] font-bold uppercase">{originDisplay || origin}</span>
                  {originCountry && (
                    <span className="text-[9px] text-slate-600 uppercase">{originCountry}</span>
                  )}
                </div>

                <span className="text-amber-500/60 font-sans text-sm">→</span>

                <div className="flex flex-col text-right">
                  <span className="text-[9px] text-[#64748B] uppercase tracking-widest">TO</span>
                  <span className="text-[#F1F5F9] font-bold uppercase">{destination}</span>
                </div>

                <button
                  onClick={() => { onResetRoute(); onClose(); }}
                  className="ml-2 text-[9px] font-mono text-slate-500 hover:text-amber-400 uppercase tracking-widest border border-slate-800 rounded-md px-2 py-1 hover:border-amber-500/40 transition-colors focus:outline-none shrink-0"
                >
                  CHANGE
                </button>
              </div>
            )}

            {/* ── Distance & Duration (when READY and data available) ── */}
            {isReady && (distanceKm != null || durationMin != null) && (
              <div className="grid grid-cols-2 gap-3 mb-4 shrink-0">
                <div className="p-3 rounded-[12px] bg-slate-900/60 border border-slate-800/80">
                  <span className="font-mono text-[9px] text-slate-500 uppercase tracking-widest block mb-1">DISTANCE</span>
                  <span className="font-heading text-base font-bold text-[#F1F5F9]">
                    {distanceKm != null ? `${distanceKm} km` : '—'}
                  </span>
                </div>
                <div className="p-3 rounded-[12px] bg-slate-900/60 border border-slate-800/80">
                  <span className="font-mono text-[9px] text-slate-500 uppercase tracking-widest block mb-1">TRAVEL TIME</span>
                  <span className="font-heading text-base font-bold text-[#F1F5F9]">
                    {durationMin != null ? fmtDuration(durationMin) : '—'}
                  </span>
                </div>
              </div>
            )}

            {/* ── OSRM unavailable notice ── */}
            {isReady && distanceKm == null && durationMin == null && (
              <div className="mb-4 px-3 py-2.5 rounded-[10px] bg-slate-900/40 border border-slate-800/60 flex items-center space-x-2 shrink-0">
                <Info size={12} className="text-slate-500 shrink-0" />
                <span className="font-mono text-[10px] text-slate-500 uppercase tracking-wide">
                  Distance data unavailable — routing service unreachable
                </span>
              </div>
            )}

            {/* ── LOADING STATE ── */}
            {isLoading && (
              <div className="flex-1 flex flex-col items-center justify-center space-y-3 p-6 text-center">
                <Compass size={32} className="text-[#F5B800] animate-spin" />
                <span className="font-mono text-xs text-[#F5B800] tracking-widest uppercase">
                  {locationStatus === 'DETECTING' ? 'DETECTING YOUR LOCATION...' : 'CALCULATING ROUTE...'}
                </span>
                <p className="font-sans text-xs text-[#94A3B8]">
                  Using your real GPS coordinates
                </p>
              </div>
            )}

            {/* ── GPS DENIED STATE ── */}
            {isGPSDenied && !isLoading && (
              <div className="flex-1 flex flex-col items-center justify-center space-y-5 p-6 text-center">
                <AlertCircle size={36} className="text-amber-500" />
                <div className="space-y-1.5">
                  <span className="font-mono text-xs font-bold text-amber-400 tracking-wider uppercase block">
                    LOCATION ACCESS REQUIRED
                  </span>
                  <p className="font-sans text-xs text-[#94A3B8]">
                    Allow location access to find your route from your current position.
                  </p>
                </div>

                {!showManualPicker ? (
                  <div className="w-full space-y-2">
                    <button
                      onClick={() => onFindRoute(pendingDest)}
                      disabled={!pendingDest}
                      className="w-full py-2.5 rounded-[12px] bg-[#F5B800] text-slate-950 font-mono text-xs font-bold uppercase hover:bg-amber-400 transition-colors disabled:opacity-40"
                    >
                      TRY AGAIN
                    </button>
                    <button
                      onClick={() => setShowManualPicker(true)}
                      className="w-full py-2.5 rounded-[12px] border border-white/15 text-slate-300 font-mono text-xs uppercase hover:border-white/30 transition-colors"
                    >
                      SELECT LOCATION MANUALLY
                    </button>
                  </div>
                ) : (
                  <div className="w-full space-y-3">
                    <div>
                      <label className="font-mono text-[9px] text-slate-500 uppercase tracking-widest block mb-1 text-left">
                        YOUR LOCATION
                      </label>
                      <select
                        value={manualOrigin}
                        onChange={(e) => {
                          const nextOrigin = e.target.value;
                          setManualOrigin(nextOrigin);
                          if (pendingDest === nextOrigin) {
                            const fallback = allDestinations.find((d) => d !== nextOrigin) || Object.keys(KNOWN_LOCATIONS).find((d) => d !== nextOrigin) || '';
                            setPendingDest(fallback);
                          }
                        }}
                        className="w-full bg-slate-950 border border-slate-700 text-[#F1F5F9] rounded-[10px] px-3 py-2 font-mono text-xs uppercase focus:outline-none cursor-pointer"
                      >
                        <option value="">Select your city...</option>
                        {Object.keys(KNOWN_LOCATIONS).map((city) => (
                          <option key={city} value={city}>{city}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="font-mono text-[9px] text-slate-500 uppercase tracking-widest block mb-1 text-left">
                        DESTINATION
                      </label>
                      <select
                        value={pendingDest}
                        onChange={(e) => setPendingDest(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 text-[#F1F5F9] rounded-[10px] px-3 py-2 font-mono text-xs uppercase focus:outline-none cursor-pointer"
                      >
                        {Object.keys(KNOWN_LOCATIONS)
                          .filter((d) => d !== manualOrigin)
                          .map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                      </select>
                    </div>
                    <button
                      onClick={() => { onFindRouteManually(manualOrigin, pendingDest); setShowManualPicker(false); }}
                      disabled={!manualOrigin || !pendingDest || manualOrigin === pendingDest}
                      className="w-full py-2.5 rounded-[12px] bg-[#F5B800] text-slate-950 font-mono text-xs font-bold uppercase hover:bg-amber-400 transition-colors disabled:opacity-40"
                    >
                      FIND MY ROUTE
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ── SELECT DESTINATION STATE ── */}
            {isSelectingDest && !isLoading && (
              <div className="flex-1 flex flex-col items-center justify-center space-y-5 p-6 text-center">
                <MapPin size={32} className="text-slate-600" />
                <div className="space-y-1">
                  <span className="font-mono text-xs font-bold text-slate-400 tracking-wider uppercase block">
                    WHERE ARE YOU GOING?
                  </span>
                  <p className="font-sans text-xs text-[#64748B]">
                    Select a destination to calculate your route
                  </p>
                </div>
                <div className="w-full space-y-3">
                  <select
                    value={pendingDest}
                    onChange={(e) => setPendingDest(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 text-[#F1F5F9] rounded-[12px] px-3.5 py-2.5 font-mono text-xs uppercase focus:outline-none focus:border-amber-500/60 cursor-pointer"
                  >
                    {allDestinations.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => onFindRoute(pendingDest)}
                    className="w-full py-2.5 rounded-[12px] bg-[#F5B800] text-slate-950 font-mono text-xs font-bold uppercase hover:bg-amber-400 transition-colors shadow-[0_4px_20px_rgba(245,184,0,0.25)]"
                  >
                    FIND MY ROUTE
                  </button>
                </div>
              </div>
            )}

            {/* ── ERROR STATE ── */}
            {isError && (
              <div className="flex-1 flex flex-col items-center justify-center space-y-4 p-6 text-center">
                <AlertCircle size={32} className="text-red-400" />
                <span className="font-mono text-xs text-red-300 uppercase block">{routeState.error}</span>
                <button
                  onClick={onResetRoute}
                  className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-slate-200 font-mono text-xs uppercase hover:bg-white/20 transition-colors"
                >
                  TRY AGAIN
                </button>
              </div>
            )}

            {/* ── ROUTE STOPS TIMELINE (when READY) ── */}
            {isReady && stops?.length > 0 && (
              <div className="flex-1 overflow-y-auto py-3 pr-1 relative space-y-3">
                {/* Vertical Timeline Connector */}
                <div className="absolute left-[23px] top-8 bottom-8 w-[2px] bg-slate-800/80 z-0 pointer-events-none" />

                {/* Bus arrival notice */}
                <div className="pl-12 pb-1">
                  <span className="font-mono text-[9px] text-slate-600 uppercase tracking-widest">
                    ROUTE STOPS
                  </span>
                </div>

                {stops.map((stopName, idx) => {
                  const isActive = idx === activeStopIndex;
                  const isPassed = idx < activeStopIndex;
                  const stopInfo = KNOWN_LOCATIONS[stopName];

                  return (
                    <div
                      key={`${stopName}-${idx}`}
                      onClick={() => onJumpToStop && onJumpToStop(idx)}
                      className={`w-full text-left p-3.5 rounded-[14px] border transition-all duration-300 relative z-10 group cursor-pointer space-y-2 ${
                        isActive
                          ? 'bg-amber-500/10 border-amber-500/40 shadow-[0_0_20px_rgba(245,184,0,0.15)] text-[#F1F5F9]'
                          : isPassed
                          ? 'bg-slate-900/30 border-slate-800/30 text-slate-600'
                          : 'bg-[#080d1a]/60 border-slate-800/60 text-[#94A3B8] hover:border-slate-700 hover:text-[#F1F5F9]'
                      }`}
                    >
                      <div className="flex items-center space-x-3.5 min-w-0">
                        {/* Stop number badge */}
                        <span
                          className={`w-9 h-9 shrink-0 rounded-[10px] flex items-center justify-center font-mono text-xs font-bold transition-all duration-300 ${
                            isActive
                              ? 'bg-[#F5B800] text-slate-950 shadow-md'
                              : isPassed
                              ? 'bg-slate-900/60 text-slate-600 border border-slate-800/40'
                              : 'bg-slate-900 text-[#94A3B8] border border-slate-800 group-hover:text-[#F1F5F9]'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>

                        <div className="truncate flex flex-col justify-center">
                          <div className="flex items-center space-x-2 truncate">
                            <span className="font-heading text-[13px] font-bold tracking-wide text-[#F1F5F9] truncate leading-tight uppercase">
                              {stopName}
                            </span>
                            {isActive && (
                              <span className="font-mono text-[8px] uppercase px-1.5 py-0.5 rounded-[4px] bg-[#F5B800] text-slate-950 font-bold shrink-0 shadow-sm flex items-center space-x-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-pulse" />
                                <span>
                                  {idx === 0 ? 'ORIGIN' : idx === stops.length - 1 ? 'DESTINATION' : 'CURRENT'}
                                </span>
                              </span>
                            )}
                          </div>
                          {stopInfo && (
                            <span className="font-sans text-[11px] text-[#94A3B8] truncate leading-tight mt-0.5">
                              {stopInfo.country}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Bus arrival — no fabricated times */}
                      <div className="pl-12 pt-1.5 border-t border-white/5 font-mono text-[10px] text-slate-600 flex items-center space-x-1.5">
                        <Info size={11} className="shrink-0" />
                        <span className="uppercase tracking-wider">No live schedule data</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Footer */}
            <div className="pt-4 border-t border-white/10 font-mono text-[11px] text-[#64748B] flex items-center justify-between shrink-0">
              <span>DELUXE BUS // ROUTE PLANNER</span>
              {isReady && origin && destination && (
                <span className="text-[#F5B800] font-bold tracking-wider">
                  {originDisplay || origin} → {destination}
                </span>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
