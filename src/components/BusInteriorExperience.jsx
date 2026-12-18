import React, { useRef, useEffect, useState, useMemo } from 'react';
import { SCENES } from '../data/scenes';

export default function BusInteriorExperience({ onSceneChange }) {
  const videoRefA = useRef(null);
  const videoRefB = useRef(null);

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

  // Autoplay setup on load
  useEffect(() => {
    if (videoRefA.current) videoRefA.current.play().catch(() => {});
    if (videoRefB.current) videoRefB.current.play().catch(() => {});
  }, []);

  // Continuous seamless dual-video crossfade loop monitor
  useEffect(() => {
    const checkInterval = setInterval(() => {
      const currentVid = activeVideo === 'A' ? videoRefA.current : videoRefB.current;
      const nextVid = activeVideo === 'A' ? videoRefB.current : videoRefA.current;

      if (currentVid && nextVid && currentVid.duration > 0) {
        const timeRemaining = currentVid.duration - currentVid.currentTime;

        // When active video reaches the last 2 seconds, trigger seamless 1.5s crossfade to next video
        if (timeRemaining <= 2.0 && timeRemaining > 0.1) {
          if (nextVid.paused || nextVid.currentTime > 1.5) {
            nextVid.currentTime = 0;
            nextVid.play().catch(() => {});
          }
          setActiveVideo((prev) => (prev === 'A' ? 'B' : 'A'));
        }
      }
    }, 400);

    return () => clearInterval(checkInterval);
  }, [activeVideo]);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#020408] select-none pointer-events-none w-full h-full">

      {/* Micro Bus Suspension Vibration Container */}
      <div className="w-full h-full relative animate-bus-suspension">

        {/* VIDEO A */}
        <video
          ref={videoRefA}
          autoPlay
          muted
          playsInline
          preload="auto"
          className="fixed inset-0 w-[100vw] h-[100vh] min-w-[100vw] min-h-[100vh] object-cover object-center block z-0 pointer-events-none select-none transition-opacity duration-1500"
          style={{
            filter: 'brightness(0.78) contrast(1.10) saturate(0.92)',
            imageRendering: 'high-quality',
            opacity: activeVideo === 'A' ? 1 : 0
          }}
        >
          <source src="/videos/nightbus-travel-enhanced.mp4" type="video/mp4" />
        </video>

        {/* VIDEO B */}
        <video
          ref={videoRefB}
          autoPlay
          muted
          playsInline
          preload="auto"
          className="fixed inset-0 w-[100vw] h-[100vh] min-w-[100vw] min-h-[100vh] object-cover object-center block z-0 pointer-events-none select-none transition-opacity duration-1500"
          style={{
            filter: 'brightness(0.78) contrast(1.10) saturate(0.92)',
            imageRendering: 'high-quality',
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
          background: 'linear-gradient(rgba(2, 7, 15, 0.42), rgba(2, 7, 15, 0.55))'
        }}
      />

      {/* Subtle Micro-Suspension Keyframes & Crossfade Transition */}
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
        .duration-1500 {
          transition-duration: 1500ms;
        }
      `}</style>

    </div>
  );
}
