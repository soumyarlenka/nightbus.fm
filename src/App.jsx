import React, { useState, useEffect, useCallback } from 'react';

import Header from './components/Header';
import BusJourneyScene from './components/BusJourneyScene';
import MusicPlayer from './components/MusicPlayer';
import Playlist from './components/Playlist';
import YouTubePlaylistDrawer from './components/YouTubePlaylistDrawer';
import RouteSelector from './components/RouteSelector';
import BottomLeftWidget from './components/BottomLeftWidget';
import BottomRightWidget from './components/BottomRightWidget';
import HeroTitle from './components/HeroTitle';
import AnimatedBusRoad from './components/AnimatedBusRoad';

import { useUserLocationWeather } from './hooks/useUserLocationWeather';
import { useRoute } from './hooks/useRoute';
import { useYouTubePlaylistPlayer } from './hooks/useYouTubePlaylistPlayer';

export default function App() {
  // ─── Weather Hook ───────────────────────────────────────────────────────────
  const { weatherState } = useUserLocationWeather();

  // ─── ROUTE SYSTEM — completely independent from music ───────────────────────
  const { routeState, availableDestinations, findRoute, findRouteManually, resetRoute, advanceStop, jumpToStop } = useRoute();

  // 5–6 minute independent location timer for bus progress
  useEffect(() => {
    const INTERVAL_MIN = 5 * 60 * 1000;  // 5 minutes
    const INTERVAL_MAX = 6 * 60 * 1000;  // 6 minutes

    let timerId = null;

    const scheduleNext = () => {
      const delay = INTERVAL_MIN + Math.floor(Math.random() * (INTERVAL_MAX - INTERVAL_MIN));
      timerId = setTimeout(() => {
        advanceStop();
        scheduleNext();
      }, delay);
    };

    scheduleNext();

    return () => {
      if (timerId) clearTimeout(timerId);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── UI STATE ───────────────────────────────────────────────────────────────
  const [isStopsOpen, setIsStopsOpen] = useState(false);
  const [isYouTubePlaylistOpen, setIsYouTubePlaylistOpen] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [activeScene, setActiveScene] = useState(null);

  // ─── YOUTUBE PLAYLIST SYSTEM — Central Music State ──────────────────────────
  const {
    playlist,
    currentTrack,
    currentTrackIndex,
    isPlaying,
    currentTime,
    duration,
    isMuted,
    hasError,
    errorMessage,
    playTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    toggleMute
  } = useYouTubePlaylistPlayer();

  // Mouse parallax handler
  const handleMouseMove = useCallback((e) => {
    const { innerWidth, innerHeight } = window;
    setMousePos({
      x: (e.clientX / innerWidth) * 2 - 1,
      y: (e.clientY / innerHeight) * 2 - 1,
    });
  }, []);

  // Active stop name for Header PASSING: indicator
  const activeStopName =
    routeState.routeStatus === 'READY' && routeState.stops?.length
      ? routeState.stops[routeState.activeStopIndex]
      : routeState.detectedCityDisplay || null;

  // Location card state
  const locationCardState = {
    city: routeState.locationStatus === 'DETECTED'
      ? (routeState.detectedCityDisplay || routeState.detectedCity || 'YOUR LOCATION')
      : routeState.locationStatus === 'DETECTING'
      ? 'DETECTING...'
      : 'LOCATION UNAVAILABLE',
    country: routeState.detectedCountry || '',
    loading: routeState.locationStatus === 'DETECTING',
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative h-[100dvh] w-full bg-[#03040a] text-slate-100 overflow-hidden select-none"
    >

      {/* Layer z-0 to z-2: Bus Journey Background Scene */}
      <BusJourneyScene
        mousePos={mousePos}
        onSceneChange={(scene) => setActiveScene(scene)}
      />

      {/* Layer z-10: Hindi Hero Title & Subtitle */}
      <HeroTitle />

      {/* Layer z-20: Animated Highway Road & Bus */}
      <AnimatedBusRoad />

      {/* Layer z-22: Route Selector — WHERE ARE YOU GOING? / READY TO GO */}
      <RouteSelector
        routeState={routeState}
        availableDestinations={availableDestinations}
        onFindRoute={findRoute}
        onFindRouteManually={findRouteManually}
        onResetRoute={resetRoute}
      />

      {/* Layer z-30: Header */}
      <Header
        isStopsOpen={isStopsOpen}
        setIsStopsOpen={setIsStopsOpen}
        isMuted={isMuted}
        toggleMute={toggleMute}
        activeStopName={activeStopName}
      />

      {/* Layer z-30: Bottom Left — Location Card */}
      <BottomLeftWidget locationState={locationCardState} />

      {/* Layer z-30: Bottom Right — Weather Widget */}
      <BottomRightWidget weatherState={weatherState} />

      {/* Layer z-30: Music Player (Deluxe Bus YouTube Music Player) */}
      <MusicPlayer
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        isMuted={isMuted}
        hasError={hasError}
        errorMessage={errorMessage}
        onToggleMute={toggleMute}
        onSeek={seek}
        onPlayPause={togglePlay}
        onPrev={prevTrack}
        onNext={nextTrack}
        onTogglePlaylist={() => setIsYouTubePlaylistOpen(!isYouTubePlaylistOpen)}
      />

      {/* Layer z-40: YouTube Playlist Tracks Drawer Panel */}
      <YouTubePlaylistDrawer
        isOpen={isYouTubePlaylistOpen}
        onClose={() => setIsYouTubePlaylistOpen(false)}
        playlist={playlist}
        currentTrackIndex={currentTrackIndex}
        isPlaying={isPlaying}
        currentTime={currentTime}
        onSeek={seek}
        onSelectTrack={(idx) => {
          playTrack(idx);
        }}
      />

      {/* Layer z-40/z-50: Route Stops Drawer */}
      <Playlist
        isOpen={isStopsOpen}
        onClose={() => setIsStopsOpen(false)}
        routeState={routeState}
        allDestinations={availableDestinations}
        onFindRoute={findRoute}
        onFindRouteManually={findRouteManually}
        onResetRoute={resetRoute}
        onJumpToStop={jumpToStop}
      />
    </div>
  );
}
