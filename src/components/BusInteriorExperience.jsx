import React, { useRef, useEffect, useState, useMemo } from 'react';
import { SCENES } from '../data/scenes';

const CROSSFADE_LEAD_SECONDS = 1.8;
const CROSSFADE_DURATION_MS = 1600;

export default function BusInteriorExperience({ onSceneChange }) {
  const videoRefA = useRef(null);
  const videoRefB = useRef(null);
  const activeRef = useRef('A');
  const isSwitchingRef = useRef(false);
  const fadeCleanupRef = useRef(null);

  const [activeVideo, setActiveVideo] = useState('A'); // 'A' or 'B'
  const [sceneIndex, setSceneIndex] = useState(0);

  const currentScene = useMemo(() => SCENES[sceneIndex % SCENES.length], [sceneIndex]);

  // Indian journey city rotation timer (~45s per city)
  useEffect(() => {
    const interval = setInterval(() => {
      setSceneIndex((prev) => (prev + 1) % SCENES.length);
    }, 45000);
    return () => clearInterval(interval);
  }, []);

  // Update header location state
  useEffect(() => {
    if (onSceneChange) {
      onSceneChange(currentScene);
    }
  }, [currentScene, onSceneChange]);

  // Start only the primary video on mount so both decoders do not run in lockstep
  useEffect(() => {
    const vidA = videoRefA.current;
    const vidB = videoRefB.current;

    if (vidA) {
      vidA.currentTime = 0;
      vidA.play().catch(() => {});
    }
    if (vidB) {
      vidB.pause();
      vidB.currentTime = 0;
    }

    return () => {
      if (fadeCleanupRef.current) clearTimeout(fadeCleanupRef.current);
    };
  }, []);

  // Single-trigger seamless dual-video crossfade loop monitor
  useEffect(() => {
    const triggerCrossfade = () => {
      if (isSwitchingRef.current) return;

      const currentKey = activeRef.current;
      const nextKey = currentKey === 'A' ? 'B' : 'A';
      const currentVid = currentKey === 'A' ? videoRefA.current : videoRefB.current;
      const nextVid = nextKey === 'A' ? videoRefA.current : videoRefB.current;

      if (!currentVid || !nextVid) return;

      isSwitchingRef.current = true;
      nextVid.currentTime = 0;
      nextVid.play().catch(() => {});

      activeRef.current = nextKey;
      setActiveVideo(nextKey);

      if (fadeCleanupRef.current) clearTimeout(fadeCleanupRef.current);
      fadeCleanupRef.current = setTimeout(() => {
        if (currentVid && activeRef.current !== currentKey) {
          currentVid.pause();
        }
        isSwitchingRef.current = false;
      }, CROSSFADE_DURATION_MS + 150);
    };

    const checkInterval = setInterval(() => {
      if (isSwitchingRef.current) return;

      const currentVid = activeRef.current === 'A' ? videoRefA.current : videoRefB.current;
      if (!currentVid || !currentVid.duration || Number.isNaN(currentVid.duration)) return;

      const timeRemaining = currentVid.duration - currentVid.currentTime;
      if (timeRemaining <= CROSSFADE_LEAD_SECONDS || currentVid.ended) {
        triggerCrossfade();
      }
    }, 200);

    return () => clearInterval(checkInterval);
  }, []);

  const videoBaseStyle = {
    filter: 'brightness(0.78) contrast(1.10) saturate(0.92)',
    imageRendering: 'high-quality',
    transitionDuration: `${CROSSFADE_DURATION_MS}ms`
  };

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#020408] select-none pointer-events-none w-full h-full">

      {/* Micro Bus Suspension Vibration Container */}
      <div className="w-full h-full relative animate-bus-suspension">

        {/* VIDEO A */}
        <video
          ref={videoRefA}
          muted
          playsInline
          preload="auto"
          className="fixed inset-0 w-full h-[100dvh] min-w-full min-h-[100dvh] object-cover object-center scale-[1.24] sm:scale-[1.12] md:scale-100 block z-0 pointer-events-none select-none transition-opacity ease-in-out"
          style={{
            ...videoBaseStyle,
            opacity: activeVideo === 'A' ? 1 : 0
          }}
        >
          <source src="/videos/nightbus-travel-enhanced.mp4" type="video/mp4" />
        </video>

        {/* VIDEO B */}
        <video
          ref={videoRefB}
          muted
          playsInline
          preload="auto"
          className="fixed inset-0 w-full h-[100dvh] min-w-full min-h-[100dvh] object-cover object-center scale-[1.24] sm:scale-[1.12] md:scale-100 block z-0 pointer-events-none select-none transition-opacity ease-in-out"
          style={{
            ...videoBaseStyle,
            opacity: activeVideo === 'B' ? 1 : 0
          }}
        >
          <source src="/videos/nightbus-travel-enhanced.mp4" type="video/mp4" />
        </video>

      </div>

      {/* DARK CINEMATIC OVERLAY (ABOVE VIDEO, BELOW UI) */}
      <div
        className="fixed inset-0 pointer-events-none z-5"
        style={{
          background: 'linear-gradient(180deg, rgba(2, 7, 15, 0.72) 0%, rgba(2, 7, 15, 0.30) 22%, rgba(2, 7, 15, 0.34) 72%, rgba(2, 7, 15, 0.82) 100%)'
        }}
      />

      {/* Subtle Micro-Suspension Keyframes */}
      <style>{`
        @keyframes bus-suspension {
          0%, 100% {
            transform: translate3d(0, 0, 0);
          }
          25% {
            transform: translate3d(0.5px, -0.6px, 0);
          }
          50% {
            transform: translate3d(-0.5px, 0.5px, 0);
          }
          75% {
            transform: translate3d(0.3px, -0.3px, 0);
          }
        }
        .animate-bus-suspension {
          animation: bus-suspension 4s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-bus-suspension {
            animation: none;
          }
        }
      `}</style>

    </div>
  );
}
