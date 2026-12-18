import React from 'react';
import { CloudRain, Sun, Cloud, CloudFog, CloudLightning, Snowflake, SunMedium } from 'lucide-react';

export default function BottomRightWidget({ weatherState }) {
  const { status, temp, condition, code } = weatherState || {};

  const isLoading = status === 'LOADING';
  const isUnavailable = status === 'UNAVAILABLE';

  const renderWeatherIcon = () => {
    if (isLoading) return <Cloud size={16} className="text-[#CBD5E1] animate-pulse" />;
    if (isUnavailable) return <Cloud size={16} className="text-[#64748B]" />;

    if (condition === 'RAINY' || [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
      return <CloudRain size={18} className="text-[#7DD3FC] animate-pulse shrink-0" />;
    }
    if (condition === 'CLEAR' || code === 0) {
      return <Sun size={18} className="text-[#F5B800] animate-spin-slow shrink-0" />;
    }
    if (condition === 'PARTLY CLOUDY' || [1, 2].includes(code)) {
      return <SunMedium size={18} className="text-[#F5B800] animate-pulse shrink-0" />;
    }
    if (condition === 'CLOUDY' || code === 3) {
      return <Cloud size={18} className="text-[#CBD5E1] animate-pulse shrink-0" />;
    }
    if (condition === 'FOGGY' || [45, 48].includes(code)) {
      return <CloudFog size={18} className="text-[#CBD5E1] animate-pulse shrink-0" />;
    }
    if (condition === 'SNOWY' || [71, 73, 75, 85, 86].includes(code)) {
      return <Snowflake size={18} className="text-[#7DD3FC] animate-spin-slow shrink-0" />;
    }
    if (condition === 'STORM' || [95, 96, 99].includes(code)) {
      return <CloudLightning size={18} className="text-[#F5B800] animate-pulse shrink-0" />;
    }

    return <Cloud size={18} className="text-[#CBD5E1] shrink-0" />;
  };

  return (
    <div className="fixed bottom-3 right-3 md:bottom-4 md:right-6 z-30 pointer-events-auto select-none transition-all duration-500">
      {/* Compact Minimal Weather Card */}
      <div
        className="min-h-[48px] px-3 py-2 md:px-3.5 md:py-2.5 rounded-[14px] border border-slate-400/16 shadow-[0_10px_32px_rgba(0,0,0,0.85)] backdrop-blur-md flex items-center space-x-2.5 md:space-x-3 transition-all duration-300 hover:border-amber-500/30 group"
        style={{
          backgroundColor: 'rgba(3, 7, 18, 0.78)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
        }}
      >
        {/* Weather Icon */}
        <div className="p-1.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center">
          {renderWeatherIcon()}
        </div>

        {/* Condition & Temperature */}
        <div className="flex flex-col text-right">
          {isLoading ? (
            <>
              <span className="font-mono text-[9px] font-bold text-[#CBD5E1] tracking-widest uppercase">
                WEATHER
              </span>
              <span className="font-mono text-[10px] font-semibold text-[#94A3B8] tracking-wider">
                LOADING...
              </span>
            </>
          ) : isUnavailable ? (
            <>
              <span className="font-mono text-[9px] font-bold text-[#64748B] tracking-widest uppercase">
                WEATHER
              </span>
              <span className="font-mono text-[10px] font-semibold text-[#64748B] tracking-wider">
                UNAVAILABLE
              </span>
            </>
          ) : (
            <>
              <span className="font-mono text-[9px] font-bold text-[#CBD5E1] tracking-[0.16em] uppercase leading-tight">
                {condition}
              </span>
              <span className="font-heading text-[15px] font-extrabold text-[#F1F5F9] tracking-wide leading-tight group-hover:text-[#F5B800] transition-colors mt-0.5">
                {temp}°C
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
