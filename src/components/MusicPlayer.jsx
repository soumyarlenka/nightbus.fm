import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, SkipBack, SkipForward, AlertTriangle, ListMusic } from 'lucide-react';
import AlbumArtwork from './AlbumArtwork';
import { getCurrentSubTrack, PLAYLIST_INFO } from '../data/music';

export default function MusicPlayer({
  currentTrack,
  isPlaying,
  currentTime = 0,
  duration = 0,
  hasError = false,
  errorMessage = '',
  onSeek,
  onPlayPause,
  onPrev,
  onNext,
  onTogglePlaylist
}) {
  const handlePlayButtonClick = () => {
    if (onPlayPause) {
      onPlayPause();
    }
  };

  const handleNextClick = () => {
    if (onNext) onNext();
  };

  const handlePrevClick = () => {
    if (onPrev) onPrev();
  };

  const formatTime = (seconds) => {
    if (typeof seconds === 'string' && seconds.includes(':')) return seconds;
    if (isNaN(seconds) || seconds == null) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const activeSong = getCurrentSubTrack(currentTrack, currentTime) || (currentTrack?.tracks?.[0]) || currentTrack;
  const displayTitle = activeSong?.title || 'SELECT A TRACK';
  const displayArtist = activeSong?.artist || 'Select a song to start';
  const trackKey = `${currentTrack?.id || 'none'}-${displayTitle}`;
  const effectiveDuration = duration || (typeof currentTrack?.duration === 'number' ? currentTrack.duration : 0);
  const displayDuration = currentTrack?.durationText || formatTime(effectiveDuration);
  const fallbackYoutubeUrl = currentTrack?.youtubeUrl || PLAYLIST_INFO.youtubePlaylistUrl;

  return (
    <main
      className="fixed left-3 right-3 bottom-[96px] md:left-auto md:right-6 md:bottom-24 md:w-[370px] z-30 pointer-events-auto select-none transition-all duration-300 animate-player-entry"
    >
      {/* COMPACT DELUXE BUS MUSIC PLAYER CONTAINER */}
      <div
        className="w-full min-h-[60px] px-3 py-2 rounded-[14px] border border-[rgba(255,190,0,0.18)] shadow-[0_15px_45px_rgba(0,0,0,0.55)] flex items-center justify-between transition-all duration-200 hover:brightness-105 hover:border-amber-500/35 relative group overflow-hidden"
        style={{
          backgroundColor: 'rgba(5, 9, 16, 0.94)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
        }}
      >
        {/* Active DOM YouTube IFrame Player Target Container */}
        <div
          id="deluxe-bus-youtube-player-container"
          className="absolute top-0 left-0 w-[200px] h-[150px] opacity-[0.001] pointer-events-none z-0 overflow-hidden"
          aria-hidden="true"
        />

        {/* YOUTUBE MUSIC PLAYBACK UNAVAILABLE OVERLAY FALLBACK */}
        {hasError && (
          <div className="absolute inset-0 bg-[#070b14]/95 border border-red-500/30 rounded-[14px] px-3 py-1.5 z-20 flex items-center justify-between">
            <div className="flex items-center space-x-2 min-w-0">
              <AlertTriangle size={14} className="text-red-400 shrink-0 animate-pulse" />
              <div className="flex flex-col min-w-0">
                <span className="font-mono text-[9.5px] font-bold text-red-400 uppercase tracking-wider truncate">
                  {errorMessage || 'YOUTUBE MUSIC PLAYBACK UNAVAILABLE'}
                </span>
                <span className="font-mono text-[8.5px] text-slate-400 truncate">
                  Open this track in YouTube Music
                </span>
              </div>
            </div>

            <a
              href={fallbackYoutubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded-[6px] bg-red-950/80 border border-red-500/40 text-red-300 font-mono text-[8.5px] font-bold uppercase tracking-wider hover:bg-red-900/80 transition-colors shrink-0 focus:outline-none"
            >
              OPEN YOUTUBE
            </a>
          </div>
        )}

        {/* Top Interactive Progress Bar */}
        <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-white/10 overflow-hidden cursor-pointer group/progress z-10">
          <div
            className="h-full bg-[#F5B800] transition-all duration-200 shadow-[0_0_8px_rgba(245,184,0,0.8)]"
            style={{
              width: `${Math.min(100, Math.max(0, effectiveDuration > 0 ? (currentTime / effectiveDuration) * 100 : 0))}%`,
            }}
          />
          <input
            type="range"
            min={0}
            max={effectiveDuration || 100}
            value={Math.min(currentTime || 0, effectiveDuration || 100)}
            disabled={!currentTrack}
            onChange={(e) => onSeek && onSeek(Number(e.target.value))}
            className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-default w-full h-full"
            title="Seek playback"
            aria-label="Seek playback"
          />
        </div>

        {/* LEFT SECTION: ALBUM ARTWORK & TRACK INFO WITH SMOOTH FADE/SLIDE */}
        <div
          onClick={onTogglePlaylist}
          className="flex items-center space-x-2.5 flex-1 min-w-0 pr-2 mt-0.5 cursor-pointer group/info z-10"
          title="Click to view playlist"
        >
          {/* 38x38px Album Art with Smooth Scale & Opacity Transition */}
          <AlbumArtwork
            currentTrack={currentTrack}
            isPlaying={isPlaying}
          />

          {/* Track Title, Artist, Timestamp & Status Badge */}
          <div className="flex flex-col justify-center min-w-0 text-left overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={trackKey}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="flex flex-col justify-center min-w-0 text-left overflow-hidden"
              >
                <div className="flex items-center space-x-1.5 min-w-0">
                  {/* Status Indicator Badge */}
                  {currentTrack && (
                    <span
                      className={`inline-flex items-center sm:space-x-1 p-1 sm:px-1 sm:py-0.5 rounded-[4px] font-mono text-[7px] font-extrabold uppercase tracking-wider shrink-0 ${
                        isPlaying
                          ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.3)]'
                          : 'bg-amber-500/15 border border-amber-500/40 text-amber-400'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 sm:w-1 sm:h-1 rounded-full shrink-0 ${
                          isPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                        }`}
                      />
                      <span className="hidden sm:inline">{isPlaying ? 'PLAYING' : 'PAUSED'}</span>
                    </span>
                  )}

                  <h1 className="font-heading text-[11.5px] font-bold tracking-wide text-[#F1F5F9] uppercase truncate leading-tight transition-colors duration-300 group-hover/info:text-[#F5B800]">
                    {displayTitle}
                  </h1>
                </div>

                <div className="flex items-center space-x-1.5 truncate mt-0.5">
                  <p className="font-sans text-[10px] text-[#94A3B8] font-medium truncate leading-tight">
                    {displayArtist}
                  </p>
                  <span className="font-mono text-[8.5px] text-[#F5B800] shrink-0">
                    {formatTime(currentTime)} / {displayDuration}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            <span className="font-mono text-[7.5px] text-[#F5B800]/80 tracking-wider uppercase leading-none mt-0.5 truncate">
              DELUXE BUS // YOUTUBE MUSIC
            </span>
          </div>
        </div>

        {/* CENTER SECTION: PREVIOUS, 32px CIRCULAR PLAY/PAUSE, NEXT */}
        <div className="flex items-center space-x-1.5 shrink-0 mt-0.5 z-10">
          {/* Previous Track */}
          <button
            onClick={handlePrevClick}
            className="p-1 text-[#94A3B8] hover:text-[#F5B800] transition-colors focus:outline-none"
            title="Previous Track"
            aria-label="Previous track"
          >
            <SkipBack size={15} />
          </button>

          {/* 32px Circular White Play / Pause Button */}
          <button
            onClick={handlePlayButtonClick}
            className={`w-[32px] h-[32px] rounded-full bg-[#F1F5F9] text-slate-950 flex items-center justify-center shadow-md hover:bg-[#F5B800] hover:scale-105 active:scale-95 transition-all duration-300 focus:outline-none ${isPlaying ? 'shadow-[0_0_12px_rgba(245,184,0,0.45)]' : ''
              }`}
            title={isPlaying ? "Pause" : "Play"}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause size={14} className="fill-current translate-x-0" />
            ) : (
              <Play size={14} className="fill-current translate-x-0.5" />
            )}
          </button>

          {/* Next Track */}
          <button
            onClick={handleNextClick}
            className="p-1 text-[#94A3B8] hover:text-[#F5B800] transition-colors focus:outline-none"
            title="Next Track"
            aria-label="Next track"
          >
            <SkipForward size={15} />
          </button>
        </div>

        {/* RIGHT SECTION: PLAYLIST DRAWER TOGGLE ICON */}
        <div className="flex items-center space-x-1 shrink-0 mt-0.5 z-10">
          <button
            onClick={onTogglePlaylist}
            className="w-7 h-7 rounded-full flex items-center justify-center bg-amber-500/10 border border-amber-500/30 text-[#F5B800] hover:bg-[#F5B800] hover:text-slate-950 transition-all duration-200 shrink-0 focus:outline-none"
            title="View Playlist Tracks"
            aria-label="View Playlist"
          >
            <ListMusic size={14} />
          </button>
        </div>
      </div>

      {/* Entrance Animation Keyframes */}
      <style>{`
        @keyframes player-entry {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-player-entry {
          animation: player-entry 450ms ease-out forwards;
        }
      `}</style>
    </main>
  );
}
