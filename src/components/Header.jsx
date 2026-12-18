import React, { useState, useEffect } from 'react';
import { List, Volume2, VolumeX, MapPin } from 'lucide-react';

export default function Header({ isStopsOpen, setIsStopsOpen, isMuted, toggleMute, activeStopName }) {
  const [timeString, setTimeString] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeString(
        now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        }).toLowerCase()
      );
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    // Layer z-30: Header navigation & location indicator matching reference image
    <header className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between gap-2 px-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:px-6 sm:py-4 md:px-10 md:py-6 select-none pointer-events-auto">
      {/* Top Left: Brand logo & Route tag */}
      <div className="flex items-center space-x-2.5 sm:space-x-3 shrink-0">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.9)] animate-pulse shrink-0" />
          <span className="font-mono text-xs sm:text-sm md:text-base font-bold tracking-wider text-slate-100 uppercase whitespace-nowrap">
            DELUXE BUS
          </span>
        </div>
        <span className="hidden sm:inline-block font-mono text-[9px] md:text-[10px] tracking-widest text-slate-400 uppercase px-2.5 py-0.5 bg-slate-950/60 border border-slate-800/80 rounded-md backdrop-blur whitespace-nowrap">
          ROUTE 07
        </span>
      </div>

      {/* Top Center: PASSING: LOCATION (Dynamic Active Route Stop) */}
      <div className="hidden md:flex items-center space-x-2 font-mono text-xs text-[#94A3B8] bg-[#030712]/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-amber-500/20 shadow-md">
        <MapPin size={13} className="text-[#F5B800] animate-pulse" />
        <span className="text-[#64748B] uppercase tracking-wider text-[10px]">PASSING:</span>
        <span className="text-[#F5B800] font-bold tracking-widest uppercase text-xs">
          {activeStopName || 'LOCAL ROUTE'}
        </span>
      </div>

      {/* Top Right: Clock, Volume, STOPS */}
      <div className="flex items-center space-x-2.5 sm:space-x-4 md:space-x-6 shrink-0">
        {/* Real-time Clock */}
        <div className="font-mono text-[11px] sm:text-xs md:text-sm tracking-wider sm:tracking-widest text-slate-300 whitespace-nowrap tabular-nums">
          {timeString || '02:48:16 am'}
        </div>

        {/* Volume icon */}
        <button
          onClick={toggleMute}
          className="p-1.5 text-slate-300 hover:text-slate-100 transition-colors focus:outline-none shrink-0"
          title={isMuted ? "Unmute" : "Mute"}
          aria-label="Toggle mute"
        >
          {isMuted ? <VolumeX size={17} className="text-amber-400" /> : <Volume2 size={17} />}
        </button>

        {/* STOPS drawer toggle */}
        <button
          onClick={() => setIsStopsOpen(!isStopsOpen)}
          className={`flex items-center space-x-1.5 sm:space-x-2 font-mono text-[11px] sm:text-xs font-medium tracking-wider sm:tracking-widest uppercase transition-all duration-200 focus:outline-none whitespace-nowrap shrink-0 ${
            isStopsOpen ? 'text-amber-400' : 'text-slate-300 hover:text-white'
          }`}
          aria-label="Toggle stops drawer"
        >
          <List size={15} />
          <span>STOPS</span>
        </button>
      </div>
    </header>
  );
}
