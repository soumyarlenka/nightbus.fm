import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Music2, ExternalLink, Play } from 'lucide-react';
import { PLAYLIST_INFO } from '../data/music';

export default function YouTubePlaylistDrawer({
  isOpen,
  onClose,
  playlist = [],
  currentTrackIndex = null,
  isPlaying = false,
  onSelectTrack
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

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

          {/* YouTube Playlist Side Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[420px] md:w-[450px] border-l border-amber-500/20 p-4 sm:p-6 flex flex-col pointer-events-auto shadow-[-12px_0_40px_rgba(0,0,0,0.85)] select-none"
            style={{
              backgroundColor: 'rgba(4, 8, 16, 0.96)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-amber-500/30 shrink-0">
              <div>
                <span className="font-mono text-[10px] tracking-[0.2em] text-amber-400 uppercase block font-bold">
                  YOUTUBE MUSIC PLAYLIST
                </span>
                <h2 className="font-heading text-base sm:text-lg font-bold text-[#F1F5F9] uppercase tracking-wider mt-0.5 flex items-center space-x-2">
                  <Music2 size={18} className="text-[#F5B800]" />
                  <span className="truncate max-w-[260px] sm:max-w-[300px]">
                    BUS WALE KI PLAYLIST (90S HITS)
                  </span>
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-[#94A3B8] hover:text-[#F1F5F9] rounded-full hover:bg-white/5 transition-colors focus:outline-none"
                aria-label="Close playlist"
              >
                <X size={20} />
              </button>
            </div>

            {/* Playlist Info Banner & YouTube Music External Link */}
            <div className="my-4 p-3 rounded-[12px] bg-slate-900/80 border border-amber-500/20 flex items-center justify-between font-mono text-xs shrink-0">
              <div className="flex flex-col min-w-0 pr-2">
                <span className="text-[9px] text-amber-400 font-bold uppercase tracking-widest">
                  OFFICIAL PLAYLIST
                </span>
                <span className="text-slate-200 text-[11px] truncate font-sans font-medium mt-0.5">
                  Indian Bus Driver Soundtracks
                </span>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <a
                  href={PLAYLIST_INFO.youtubePlaylistUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-red-600/20 border border-red-500/40 text-red-400 hover:bg-red-600 hover:text-white transition-all font-mono text-[9.5px] font-bold uppercase tracking-wider shadow-sm"
                  title="Open YouTube Music Playlist"
                >
                  <span>OPEN IN YOUTUBE MUSIC</span>
                  <ExternalLink size={10} />
                </a>
              </div>
            </div>

            {/* Tracks List (100% Full Un-sliced Playable Track Cards) */}
            <div className="flex-1 min-h-0 overflow-y-auto py-2 pr-1 sm:pr-2 space-y-2.5 custom-scrollbar">
              {playlist.map((track, idx) => {
                const isActive = idx === currentTrackIndex;
                const isCurrentPlaying = isActive && isPlaying;

                return (
                  <div
                    key={`${track.id || idx}-${idx}`}
                    onClick={() => {
                      onSelectTrack(idx);
                      onClose();
                    }}
                    className={`w-full text-left p-3 rounded-[12px] border transition-all duration-200 group cursor-pointer flex items-center justify-between space-x-3 ${
                      isActive
                        ? 'bg-amber-500/10 border-amber-500/50 shadow-[0_0_20px_rgba(245,184,0,0.15)] text-[#F1F5F9]'
                        : 'bg-[#080d1a]/70 border-slate-800/80 text-[#94A3B8] hover:border-slate-700 hover:text-[#F1F5F9]'
                    }`}
                  >
                    {/* Track Gold Number & Title / Artist */}
                    <div className="flex items-center space-x-3.5 min-w-0">
                      <span
                        className={`font-mono text-xs font-bold shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                          isActive
                            ? 'bg-[#F5B800] text-slate-950 font-extrabold'
                            : 'bg-slate-900 text-slate-400 border border-slate-800 group-hover:text-slate-200'
                        }`}
                      >
                        {track.number || String(idx + 1).padStart(2, '0')}
                      </span>

                      <div className="flex flex-col min-w-0 justify-center">
                        <span
                          className={`font-heading text-[13px] font-bold tracking-wide truncate leading-tight uppercase ${
                            isActive ? 'text-[#F5B800]' : 'text-[#F1F5F9] group-hover:text-[#F5B800]'
                          }`}
                        >
                          {track.title}
                        </span>
                        {track.artist && (
                          <span className="font-sans text-[11px] text-slate-400 truncate leading-tight mt-0.5">
                            {track.artist}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right side: Duration & Play Button */}
                    <div className="flex items-center space-x-3 shrink-0 font-mono text-xs">
                      {isCurrentPlaying ? (
                        <div className="flex items-end space-x-0.5 h-3.5 px-1">
                          <span className="w-0.5 h-3 bg-[#F5B800] rounded-full animate-pulse" />
                          <span className="w-0.5 h-2 bg-[#F5B800] rounded-full animate-pulse [animation-delay:0.2s]" />
                          <span className="w-0.5 h-3.5 bg-[#F5B800] rounded-full animate-pulse [animation-delay:0.4s]" />
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500 group-hover:text-slate-300">
                          {track.durationText || '—'}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectTrack(idx);
                          onClose();
                        }}
                        aria-label={`Play ${track.title}`}
                        className={`p-1.5 rounded-full transition-colors ${
                          isActive
                            ? 'text-[#F5B800] bg-amber-500/20'
                            : 'text-slate-600 group-hover:text-[#F5B800] group-hover:bg-white/5'
                        }`}
                      >
                        <Play size={13} className="fill-current" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-white/10 font-mono text-[10px] text-[#64748B] flex items-center justify-between shrink-0 uppercase tracking-wider">
              <span>DELUXE BUS // YOUTUBE MUSIC</span>
              <span className="text-[#F5B800] font-bold">
                {playlist.length} TRACKS
              </span>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
