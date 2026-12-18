import React from 'react';
import AudioVisualizer from './AudioVisualizer';

export default function ProgressBar({ currentTime, duration, onSeek, isPlaying }) {
  const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds == null) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleSliderChange = (e) => {
    const newTime = (parseFloat(e.target.value) / 100) * duration;
    onSeek(newTime);
  };

  return (
    <div className="w-full max-w-[310px] mx-auto px-1 my-1 select-none pointer-events-auto">
      {/* Audio Visualizer */}
      <AudioVisualizer isPlaying={isPlaying} />

      {/* Progress Track Slider */}
      <div className="relative group flex items-center py-1 cursor-pointer">
        <input
          type="range"
          min="0"
          max="100"
          value={progressPercent || 0}
          onChange={handleSliderChange}
          className="absolute inset-0 w-full h-full opacity-0 z-20 cursor-pointer"
          aria-label="Seek track position"
        />

        {/* Base Track */}
        <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden relative group-hover:h-1.5 transition-all duration-200">
          {/* Filled Track */}
          <div
            className="h-full bg-gradient-to-r from-amber-500/80 to-slate-200 rounded-full transition-all duration-100"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Handle Knob */}
        <div
          className="absolute w-2.5 h-2.5 bg-amber-400 rounded-full shadow-md -ml-1 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          style={{ left: `${progressPercent}%` }}
        />
      </div>

      {/* Time indicators */}
      <div className="flex justify-between items-center font-mono text-[10px] text-slate-400 tracking-wider mt-0.5">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}
