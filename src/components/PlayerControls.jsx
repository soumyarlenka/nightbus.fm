import React, { useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, List } from 'lucide-react';

export default function PlayerControls({
  isPlaying,
  onPlayPause,
  onPrev,
  onNext,
  volume,
  onVolumeChange,
  isMuted,
  onToggleMute,
  isPlaylistOpen,
  onTogglePlaylist
}) {
  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if user is inside input element
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        onPlayPause();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        onNext();
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        onToggleMute();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onPlayPause, onPrev, onNext, onToggleMute]);

  return (
    <div className="flex flex-col items-center justify-center space-y-2 my-1 select-none pointer-events-auto">
      {/* Main Playback Buttons */}
      <div className="flex items-center space-x-6">
        {/* Previous Track */}
        <button
          onClick={onPrev}
          className="p-1.5 text-slate-400 hover:text-slate-100 hover:-translate-x-0.5 active:translate-x-0 transition-all duration-200 focus:outline-none rounded-full"
          title="Previous Track (←)"
          aria-label="Previous track"
        >
          <SkipBack size={22} />
        </button>

        {/* Play / Pause Main Button (54px diameter) */}
        <button
          onClick={onPlayPause}
          className="w-[54px] h-[54px] rounded-full bg-slate-100 text-slate-950 flex items-center justify-center shadow-lg hover:bg-amber-400 hover:scale-105 active:scale-95 transition-all duration-300 focus:outline-none"
          title={isPlaying ? "Pause (Space)" : "Play (Space)"}
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause size={22} className="fill-current translate-x-0" />
          ) : (
            <Play size={24} className="fill-current translate-x-0.5" />
          )}
        </button>

        {/* Next Track */}
        <button
          onClick={onNext}
          className="p-1.5 text-slate-400 hover:text-slate-100 hover:translate-x-0.5 active:translate-x-0 transition-all duration-200 focus:outline-none rounded-full"
          title="Next Track (→)"
          aria-label="Next track"
        >
          <SkipForward size={22} />
        </button>
      </div>

      {/* Auxiliary Controls: Volume & Playlist */}
      <div className="flex items-center space-x-4 pt-0.5">
        {/* Volume Slider Block */}
        <div className="flex items-center space-x-1.5 bg-slate-950/40 backdrop-blur px-2.5 py-1 rounded-full border border-white/5">
          <button
            onClick={onToggleMute}
            className="text-slate-400 hover:text-slate-200 transition-colors focus:outline-none"
            title={isMuted ? "Unmute (M)" : "Mute (M)"}
            aria-label="Toggle mute"
          >
            {isMuted || volume === 0 ? (
              <VolumeX size={13} className="text-amber-400/80" />
            ) : (
              <Volume2 size={13} />
            )}
          </button>

          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="w-14 md:w-16 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-slate-300"
            aria-label="Volume slider"
          />
        </div>

        {/* Quick Playlist Drawer Toggle */}
        <button
          onClick={onTogglePlaylist}
          className={`p-1.5 rounded-full border transition-all duration-200 ${
            isPlaylistOpen
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : 'text-slate-400 hover:text-slate-200 border-transparent hover:border-slate-800'
          }`}
          title="Toggle Bus Stops Playlist"
          aria-label="Toggle playlist"
        >
          <List size={14} />
        </button>
      </div>
    </div>
  );
}
