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
  const userSelectionRef = useRef(false);
  const autoEndedRef = useRef(false);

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

  // Debug logging helper
  const logDebugInfo = useCallback(() => {
    if (!playerRef.current) return;
    try {
      const vidData = typeof playerRef.current.getVideoData === 'function' ? playerRef.current.getVideoData() : {};
      const curTime = typeof playerRef.current.getCurrentTime === 'function' ? playerRef.current.getCurrentTime() : 0;
      const dur = typeof playerRef.current.getDuration === 'function' ? playerRef.current.getDuration() : 0;
      const state = typeof playerRef.current.getPlayerState === 'function' ? playerRef.current.getPlayerState() : -1;

      console.log('Current YouTube video:', vidData);
      console.log('Current time:', curTime);
      console.log('Duration:', dur);
      console.log('Player state:', state);
    } catch (e) {
      console.warn('[YouTube Player] Debug log warning:', e);
    }
  }, []);

  // Sync index from active YouTube player ONLY on auto-advance after track ends
  const syncIndexFromPlayer = useCallback(() => {
    if (!playerRef.current) return;
    try {
      if (typeof playerRef.current.getPlaylistIndex === 'function') {
        const pIdx = playerRef.current.getPlaylistIndex();
        if (typeof pIdx === 'number' && pIdx >= 0 && pIdx < TRACKS.length) {
          setCurrentTrackIndex(pIdx);
          if (TRACKS[pIdx]?.duration) {
            setDuration(TRACKS[pIdx].duration);
          }
        }
      }
      if (typeof playerRef.current.getDuration === 'function') {
        const dur = playerRef.current.getDuration();
        if (dur > 0) setDuration(Math.floor(dur));
      }
    } catch (e) {
      console.warn('[YouTube Player] Sync index warning:', e);
    }
  }, []);

  const pendingTrackRef = useRef(null);

  // Initialize YouTube IFrame Player API
  useEffect(() => {
    let isMounted = true;

    loadYouTubeIFrameAPI().then((YT) => {
      if (!isMounted || (!YT && !window.YT)) return;

      const YTClass = window.YT || YT;
      const playerHostOrigin = window.location.origin || `${window.location.protocol}//${window.location.host}`;

      const player = new YTClass.Player('deluxe-bus-youtube-player-container', {
        height: '150',
        width: '200',
        videoId: TRACKS[0]?.youtubeId || TRACKS[0]?.id || 'Hfyx0xybClo',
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
            console.log('[YouTube] Player initialized with origin:', playerHostOrigin);
            playerRef.current = event.target;
            setIsPlayerReady(true);
            setHasError(false);

            if (isMuted) {
              event.target.mute();
            } else {
              event.target.unMute();
              event.target.setVolume(Math.floor(volume * 100));
            }

            if (pendingTrackRef.current !== null) {
              const pendingIdx = pendingTrackRef.current;
              pendingTrackRef.current = null;
              const target = playlist[pendingIdx];
              if (target?.videoId && typeof event.target.loadVideoById === 'function') {
                console.log('[YouTube] Loading video:', target.videoId);
                console.log('[YouTube] Track:', target.title);
                event.target.loadVideoById({
                  videoId: target.videoId,
                  startSeconds: target.startTimeSec || 0
                });
              }
            }
          },
          onStateChange: (event) => {
            if (!isMounted) return;
            const state = event.data;
            console.log('[YouTube] Player state:', state);

            // YT.PlayerState.PLAYING = 1
            if (state === 1) {
              setIsPlaying(true);
              setHasError(false);

              if (playerRef.current && typeof playerRef.current.getDuration === 'function') {
                const dur = playerRef.current.getDuration();
                if (dur > 0) setDuration(Math.floor(dur));
              }

              autoEndedRef.current = false;
              userSelectionRef.current = false;
            }
            // YT.PlayerState.PAUSED = 2
            else if (state === 2) {
              setIsPlaying(false);
            }
            // YT.PlayerState.ENDED = 0
            else if (state === 0) {
              setIsPlaying(false);
              autoEndedRef.current = true;
            }
          },
          onError: (event) => {
            if (!isMounted) return;
            const errCode = event.data;
            console.warn('[YouTube] Player error:', errCode);

            const activeTrack = playlist[currentTrackIndex] || playlist[0];
            if (activeTrack) {
              console.warn('[YouTube] Track unavailable for embedding:', activeTrack.videoId || activeTrack.id);
            }

            setIsPlaying(false);
            setHasError(true);
            setErrorMessage('TRACK UNAVAILABLE FOR EMBEDDING');

            // Error 150 / 101 / 100 means video embedding is restricted by YouTube owner
            if (errCode === 150 || errCode === 101 || errCode === 100 || errCode === 2) {
              // Skip once to next track after delay without infinite retry loop
              setTimeout(() => {
                const nextIdx = (currentTrackIndex !== null ? currentTrackIndex + 1 : 0) % playlist.length;
                if (nextIdx !== currentTrackIndex) {
                  playTrack(nextIdx);
                }
              }, 1200);
            }
          }
        }
      });

      playerRef.current = player;
    });

    return () => {
      isMounted = false;
      if (timerRef.current) clearInterval(timerRef.current);
      if (playerRef.current && typeof playerRef.current.destroy === 'function') {
        try {
          playerRef.current.destroy();
        } catch {
          /* ignore */
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  // Central Track Selection Gateway (Explicit User Action - Synchronizes Metadata & Audio)
  const playTrack = useCallback(
    (index) => {
      const targetIndex = (index + playlist.length) % playlist.length;
      const targetTrack = playlist[targetIndex];
      if (!targetTrack || !targetTrack.videoId) return;

      console.log('[YouTube] Loading video:', targetTrack.videoId);
      console.log('[YouTube] Track:', targetTrack.title);

      userSelectionRef.current = true;
      autoEndedRef.current = false;

      setCurrentTime(0);
      setCurrentTrackIndex(targetIndex);

      if (targetTrack?.durationSec) {
        setDuration(targetTrack.durationSec);
      } else if (targetTrack?.duration) {
        setDuration(targetTrack.duration);
      }

      if (!isPlayerReady || !playerRef.current) {
        pendingTrackRef.current = targetIndex;
        return;
      }

      if (playerRef.current) {
        try {
          if (typeof playerRef.current.loadVideoById === 'function' && targetTrack?.videoId) {
            playerRef.current.loadVideoById({
              videoId: targetTrack.videoId,
              startSeconds: targetTrack.startTimeSec || 0
            });
          }
        } catch (e) {
          console.warn('[YouTube Player] Error loading video:', e);
        }
      }
    },
    [playlist, isPlayerReady]
  );

  // Toggle Play / Pause button with real getPlayerState() synchronization
  const togglePlay = useCallback(() => {
    // If no track is currently selected, pick track 0 on user click
    if (currentTrackIndex === null) {
      playTrack(0);
      return;
    }

    if (!playerRef.current) {
      console.warn('[YouTube Player] Player reference not ready');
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
        setIsPlaying(true);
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

    const nextIdx = (currentTrackIndex + 1) % playlist.length;
    playTrack(nextIdx);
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
    setCurrentTime(seconds);
    if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
      playerRef.current.seekTo(seconds, true);
    }
  }, []);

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
