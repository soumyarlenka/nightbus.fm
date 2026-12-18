import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music2 } from 'lucide-react';

export default function AlbumArtwork({ currentTrack, isPlaying }) {
  const artKey = currentTrack?.videoId || currentTrack?.id || currentTrack?.title || 'idle-art';
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [currentTrack?.videoId, currentTrack?.artwork, currentTrack?.thumbnail]);

  const hasArt = (currentTrack?.artwork || currentTrack?.thumbnail) && !imgError;

  return (
    <div className="relative shrink-0 w-[38px] h-[38px] rounded-[6px] overflow-hidden border border-amber-500/20 bg-slate-950 shadow-md flex items-center justify-center">
      <AnimatePresence mode="wait">
        {hasArt ? (
          <motion.img
            key={artKey}
            src={currentTrack.artwork || currentTrack.thumbnail}
            alt={`${currentTrack.title}`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover select-none"
            loading="eager"
          />
        ) : (
          <motion.div
            key="idle-music-icon"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="w-full h-full bg-gradient-to-br from-amber-500/15 via-slate-900 to-slate-950 flex items-center justify-center"
          >
            <Music2 size={16} className="text-[#F5B800] opacity-90" />
          </motion.div>
        )}
      </AnimatePresence>
      {/* Subtle glass glare */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none" />
    </div>
  );
}
