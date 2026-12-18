import React from 'react';
import { MapPin } from 'lucide-react';

export default function BottomLeftWidget({ locationState }) {
  const { city, country } = locationState || {};

  return (
    <div className="fixed bottom-3 left-3 md:bottom-4 md:left-6 z-30 pointer-events-auto select-none transition-all duration-500">
      {/* Compact Minimal Location Card */}
      <div
        className="min-h-[48px] px-3 py-2 md:px-3.5 md:py-2.5 rounded-[14px] border border-slate-400/16 shadow-[0_10px_32px_rgba(0,0,0,0.85)] backdrop-blur-md flex items-center space-x-2 md:space-x-2.5 transition-all duration-300 hover:border-amber-500/30 group max-w-[52vw] md:max-w-[210px]"
        style={{
          backgroundColor: 'rgba(3, 7, 18, 0.78)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
        }}
      >
        <MapPin
          size={14}
          className="text-[#F5B800] shrink-0 animate-pulse"
        />
        <div className="flex flex-col text-left overflow-hidden">
          <span className="font-heading text-[12px] md:text-[13px] font-bold text-[#F1F5F9] tracking-wider uppercase leading-tight truncate transition-colors duration-300">
            {city || 'DETECTING LOCATION...'}
          </span>
          {country && (
            <span className="font-mono text-[9px] text-[#94A3B8] tracking-[0.18em] uppercase leading-tight mt-0.5 truncate">
              {country}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
