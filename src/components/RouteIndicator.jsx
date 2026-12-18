import React from 'react';

// RouteIndicator — Dynamic bottom route bar
// Driven purely by routeState from useRoute hook.
// Music system never touches this component.

export default function RouteIndicator({ routeState, onSelectStop }) {
  const { status, stops, activeStopIndex } = routeState || {};

  const isReady = status === 'READY' && stops?.length > 0;

  return (
    <div className="fixed bottom-3 md:bottom-5 inset-x-0 z-30 flex items-center justify-center pointer-events-auto select-none px-4">
      <div
        className="px-4 py-1.5 rounded-full flex items-center space-x-2 md:space-x-3 font-mono text-[10px] md:text-xs text-slate-400 border border-white/10 shadow-2xl transition-all duration-300"
        style={{
          backgroundColor: 'rgba(8, 14, 26, 0.82)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
        }}
      >
        {!isReady ? (
          // No route selected yet — prompt user
          <span className="text-slate-600 uppercase tracking-wider text-[10px] px-1">
            SELECT A DESTINATION ›
          </span>
        ) : (
          // Render the actual route stops dynamically
          stops.map((stopName, idx) => {
            const isActive = idx === activeStopIndex;

            return (
              <React.Fragment key={`${stopName}-${idx}`}>
                {idx > 0 && <span className="text-slate-700 font-sans">—</span>}

                <button
                  onClick={() => onSelectStop && onSelectStop(idx)}
                  className={`flex items-center space-x-1.5 transition-all duration-300 focus:outline-none ${
                    isActive
                      ? 'text-[#F5B800] font-semibold tracking-wider'
                      : 'text-slate-500 hover:text-slate-300 tracking-wider'
                  }`}
                  title={`Jump to stop: ${stopName}`}
                >
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F5B800] shadow-[0_0_8px_rgba(245,184,0,0.9)] animate-pulse" />
                  )}
                  <span className="uppercase">{stopName}</span>
                </button>
              </React.Fragment>
            );
          })
        )}
      </div>
    </div>
  );
}
