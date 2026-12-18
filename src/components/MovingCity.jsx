import React, { useRef, useEffect } from 'react';

export default function MovingCity({ activeScene, travelState = 'CRUISING', onLightSweep }) {
  const videoRef = useRef(null);

  // Playback rate adjustments based on bus physics (Cruising, Accelerating, Braking)
  useEffect(() => {
    if (!videoRef.current) return;
    try {
      switch (travelState) {
        case 'ACCELERATING':
          videoRef.current.playbackRate = 1.2;
          break;
        case 'BRAKING':
          videoRef.current.playbackRate = 0.6;
          break;
        case 'STOPPED':
          videoRef.current.playbackRate = 0.1;
          break;
        case 'CRUISING':
        default:
          videoRef.current.playbackRate = 1.0;
          break;
      }
    } catch (e) {
      // Ignore playbackRate unsupported errors
    }
  }, [travelState]);

  // Periodic streetlight light sweeps on interior
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.35 && onLightSweep) {
        onLightSweep();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [onLightSweep]);

  return (
    // Moving exterior world container — renders real HTML5 travelling video
    <div className="absolute inset-0 w-full h-full overflow-hidden select-none pointer-events-none bg-[#020408]">
      {/* Real HTML5 Autoplay Looping Video Element */}
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none filter brightness-[0.96] contrast-[1.04]"
        style={{ imageRendering: 'high-quality' }}
      >
        <source src="/videos/nightbus-travel.mp4" type="video/mp4" />
      </video>

      {/* Atmospheric Wet Road Reflection Overlay */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />
    </div>
  );
}
