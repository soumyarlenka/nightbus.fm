import { useState, useEffect, useRef, useCallback } from 'react';
import { TRACKS } from '../data/music';
import { loadYouTubeIFrameAPI } from '../utils/youtubePlayer';

export function useYouTubePlaylistPlayer() {
  const [playlist] = useState(TRACKS);

  // Initial state: NO track selected (currentTrackIndex = null, currentTrack = null)
  const [currentTrackIndex, setCurrentTrackIndex] = useState(null);

  // Single Source of Truth: currentTrack derived strictly from playlist[currentTrackIndex]
  const currentTrack = currentTrackIndex !== null ? playlist[currentTrackIndex] : null;

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [isMuted, setIsMuted] = useState(() => {
    try {
      return localStorage.getItem('deluxe_bus_muted') === 'true';
    } catch {
      return false;
    }
  });

  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const playerRef = useRef(null);
  const timerRef = useRef(null);
  const errorTimeoutRef = useRef(null);
  const pendingTrackRef = useRef(null);
  const currentTrackIndexRef = useRef(null);
  const isPlayerReadyRef = useRef(false);
  const isMutedRef = useRef(isMuted);
  const volumeRef = useRef(volume);
  const consecutiveErrorsRef = useRef(0);

  // Keep refs in sync so YouTube event callbacks never read stale closures
  useEffect(() => {
    currentTrackIndexRef.current = currentTrackIndex;
  }, [currentTrackIndex]);

  useEffect(() => {
    isPlayerReadyRef.current = isPlayerReady;
  }, [isPlayerReady]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  // Purge legacy storage keys on mount to prevent old track persistence
  useEffect(() => {
    try {
      const legacyKeys = ['currentSong', 'selectedTrack', 'audioUrl', 'currentTrackIndex', 'deluxe_bus_track'];
      legacyKeys.forEach((key) => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      });
    } catch {
      /* ignore */
    }
  }, []);

  // Sync mute state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('deluxe_bus_muted', isMuted.toString());
    } catch {
      /* ignore */
    }
  }, [isMuted]);

  // Central Track Selection Gateway (Explicit User Action or Auto-Advance)
  const playTrack = useCallback(
    (index, options = {}) => {
      if (!playlist.length) return;
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current);
        errorTimeoutRef.current = null;
      }

      if (!options.fromError) {
        consecutiveErrorsRef.current = 0;
      }

      const targetIndex = ((index % playlist.length) + playlist.length) % playlist.length;
      const targetTrack = playlist[targetIndex];
      if (!targetTrack || !targetTrack.videoId) return;

      currentTrackIndexRef.current = targetIndex;
      setCurrentTime(0);
      setCurrentTrackIndex(targetIndex);
      setHasError(false);
      setErrorMessage('');

      if (typeof targetTrack.duration === 'number' && targetTrack.duration > 0) {
        setDuration(targetTrack.duration);
      } else {
        setDuration(0);
      }

      if (!isPlayerReadyRef.current || !playerRef.current) {
        pendingTrackRef.current = targetIndex;
        return;
      }

      try {
        if (typeof playerRef.current.loadVideoById === 'function') {
          playerRef.current.loadVideoById({
            videoId: targetTrack.videoId,
            startSeconds: targetTrack.startTimeSec || 0
          });
        }
      } catch (e) {
        console.warn('[YouTube Player] Error loading video:', e);
      }
    },
    [playlist]
  );

  // Initialize YouTube IFrame Player API
  useEffect(() => {
    let isMounted = true;

    loadYouTubeIFrameAPI()
      .then((YT) => {
        if (!isMounted || (!YT && !window.YT)) return;

        const YTClass = window.YT || YT;
        const playerHostOrigin = window.location.origin || `${window.location.protocol}//${window.location.host}`;

        const player = new YTClass.Player('deluxe-bus-youtube-player-container', {
          height: '150',
          width: '200',
          videoId: playlist[0]?.videoId || playlist[0]?.id || 'MayiMDBdtI0',
          host: 'https://www.youtube.com',
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            enablejsapi: 1,
            origin: playerHostOrigin,
            widget_referrer: playerHostOrigin
          },
          events: {
            onReady: (event) => {
              if (!isMounted) return;
              playerRef.current = event.target;
              isPlayerReadyRef.current = true;
              setIsPlayerReady(true);
              setHasError(false);

              if (isMutedRef.current) {
                event.target.mute();
              } else {
                event.target.unMute();
                event.target.setVolume(Math.floor(volumeRef.current * 100));
              }

              if (pendingTrackRef.current !== null) {
                const pendingIdx = pendingTrackRef.current;
                pendingTrackRef.current = null;
                playTrack(pendingIdx);
              }
            },
            onStateChange: (event) => {
              if (!isMounted) return;
              const state = event.data;

              // YT.PlayerState.PLAYING = 1
              if (state === 1) {
                consecutiveErrorsRef.current = 0;
                setIsPlaying(true);
                setHasError(false);
                setErrorMessage('');

                if (playerRef.current && typeof playerRef.current.getDuration === 'function') {
                  const dur = playerRef.current.getDuration();
                  if (dur > 0) setDuration(Math.floor(dur));
                }
              }
              // YT.PlayerState.PAUSED = 2
              else if (state === 2) {
                setIsPlaying(false);
              }
              // YT.PlayerState.ENDED = 0 — auto-advance to next track
              else if (state === 0) {
                setIsPlaying(false);
                const cur = currentTrackIndexRef.current;
                if (playlist.length > 0 && cur !== null) {
                  playTrack((cur + 1) % playlist.length);
                }
              }
            },
            onError: (event) => {
              if (!isMounted) return;
              const errCode = event.data;
              const cur = currentTrackIndexRef.current;
              const activeTrack = cur !== null ? playlist[cur] : playlist[0];

              console.warn('[YouTube] Player error:', errCode, activeTrack?.videoId || activeTrack?.id);

              setIsPlaying(false);
              setHasError(true);
              setErrorMessage('TRACK UNAVAILABLE FOR EMBEDDING');

              // Error 150 / 101 / 100 / 2 means video cannot play inside an iframe
              if (errCode === 150 || errCode === 101 || errCode === 100 || errCode === 2) {
                consecutiveErrorsRef.current += 1;
                // Stop retrying once every track in the playlist has failed
                if (consecutiveErrorsRef.current >= playlist.length) {
                  setErrorMessage('NO EMBEDDABLE TRACKS AVAILABLE');
                  return;
                }

                if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
                errorTimeoutRef.current = setTimeout(() => {
                  if (!isMounted) return;
                  const latestIdx = currentTrackIndexRef.current;
                  const nextIdx = ((latestIdx !== null ? latestIdx : 0) + 1) % playlist.length;
                  playTrack(nextIdx, { fromError: true });
                }, 1200);
              }
            }
          }
        });

        playerRef.current = player;
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn('[YouTube] Failed to load IFrame API:', err);
        setHasError(true);
        setErrorMessage('YOUTUBE PLAYER UNAVAILABLE');
      });

    return () => {
      isMounted = false;
      if (timerRef.current) clearInterval(timerRef.current);
      if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
      if (playerRef.current && typeof playerRef.current.destroy === 'function') {
        try {
          playerRef.current.destroy();
        } catch {
          /* ignore */
        }
      }
    };
  }, [playlist, playTrack]);

  // Poll YouTube player for live currentTime & duration strictly when playing
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
          const cur = playerRef.current.getCurrentTime() || 0;
          const dur = playerRef.current.getDuration() || 0;
          setCurrentTime(Math.floor(cur));
          if (dur > 0) setDuration(Math.floor(dur));
        }
      }, 300);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying]);

  // Toggle Play / Pause button with real getPlayerState() synchronization
  const togglePlay = useCallback(() => {
    if (currentTrackIndex === null) {
      playTrack(0);
      return;
    }

    if (!playerRef.current || !isPlayerReadyRef.current) {
      return;
    }

    try {
      const currentState = typeof playerRef.current.getPlayerState === 'function' ? playerRef.current.getPlayerState() : null;
      const isCurrentlyPlaying = currentState === 1 || currentState === 3;

      if (isCurrentlyPlaying) {
        if (typeof playerRef.current.pauseVideo === 'function') {
          playerRef.current.pauseVideo();
        }
        setIsPlaying(false);
      } else {
        if (typeof playerRef.current.unMute === 'function' && !isMuted) {
          playerRef.current.unMute();
          if (typeof playerRef.current.setVolume === 'function') {
            playerRef.current.setVolume(Math.floor(volume * 100));
          }
        }
        if (typeof playerRef.current.playVideo === 'function') {
          playerRef.current.playVideo();
        }
      }
    } catch (err) {
      console.error('[YouTube Player] Error toggling play state:', err);
    }
  }, [currentTrackIndex, isMuted, volume, playTrack]);

  // Next Track in YouTube Playlist
  const nextTrack = useCallback(() => {
    if (currentTrackIndex === null) {
      playTrack(0);
      return;
    }
    playTrack((currentTrackIndex + 1) % playlist.length);
  }, [currentTrackIndex, playlist.length, playTrack]);

  // Previous Track in YouTube Playlist
  const prevTrack = useCallback(() => {
    if (currentTrackIndex === null) {
      playTrack(0);
      return;
    }

    if (currentTime > 3 && playerRef.current && typeof playerRef.current.seekTo === 'function') {
      playerRef.current.seekTo(0, true);
      setCurrentTime(0);
      return;
    }

    const prevIdx = currentTrackIndex === 0 ? playlist.length - 1 : currentTrackIndex - 1;
    playTrack(prevIdx);
  }, [currentTime, currentTrackIndex, playlist.length, playTrack]);

  // Seek playback in seconds
  const seek = useCallback((seconds) => {
    if (currentTrackIndex === null) return;
    setCurrentTime(seconds);
    if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
      playerRef.current.seekTo(seconds, true);
    }
  }, [currentTrackIndex]);

  // Set Volume
  const setVolume = useCallback(
    (val) => {
      const v = Math.max(0, Math.min(1, val));
      setVolumeState(v);
      if (isMuted && v > 0) {
        setIsMuted(false);
      }
      if (playerRef.current && typeof playerRef.current.setVolume === 'function') {
        if (!isMuted) {
          playerRef.current.setVolume(Math.floor(v * 100));
        }
      }
    },
    [isMuted]
  );

  // Toggle Mute
  const toggleMute = useCallback(() => {
    setIsMuted((prevMuted) => {
      const nextMuted = !prevMuted;
      if (playerRef.current) {
        if (nextMuted && typeof playerRef.current.mute === 'function') {
          playerRef.current.mute();
        } else if (!nextMuted && typeof playerRef.current.unMute === 'function') {
          playerRef.current.unMute();
          playerRef.current.setVolume(Math.floor(volume * 100));
        }
      }
      return nextMuted;
    });
  }, [volume]);

  return {
    playlist,
    currentTrack,
    currentTrackIndex,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isPlayerReady,
    hasError,
    errorMessage,
    playTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute
  };
}
