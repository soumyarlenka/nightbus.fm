import React from 'react';

export default function BusInterior({ isLightSweeping, mousePos, travelState }) {
  // Subtle 1-2px physics response to mouse movement & travel state
  const shiftX = (mousePos?.x || 0) * 1.5;
  const shiftY = (mousePos?.y || 0) * 1.0;

  let physicsOffsetY = 0;
  let physicsOffsetX = 0;

  if (travelState === 'ACCELERATING') {
    physicsOffsetY = 1.0;
    physicsOffsetX = -0.5;
  } else if (travelState === 'BRAKING') {
    physicsOffsetY = -1.0;
    physicsOffsetX = 0.5;
  }

  return (
    <div
      className="absolute inset-0 pointer-events-none select-none overflow-hidden z-10 w-full h-full"
      style={{
        transform: `translate3d(${shiftX + physicsOffsetX}px, ${shiftY + physicsOffsetY}px, 0)`,
        transition: 'transform 0.4s ease-out'
      }}
    >
      {/* Bus Micro-Vibration Container */}
      <div className="w-full h-full relative animate-bus-suspension">

        {/* 1. 4K ULTRA-SHARP PHOTOREALISTIC QUIET LAST-SEAT BUS INTERIOR */}
        <img
          src="/assets/images/bus_interior_last_seat.png"
          alt="Quiet Last Seat Indian Bus Interior"
          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
          style={{ imageRendering: 'high-quality' }}
          loading="eager"
        />

        {/* 2. AMBIENT WARM INTERIOR LIGHT BLOOM OVERLAY */}
        <div
          className="absolute top-0 left-0 w-2/3 h-1/2 pointer-events-none opacity-40 mix-blend-screen"
          style={{
            background: 'radial-gradient(ellipse at 25% 15%, rgba(254, 240, 138, 0.35) 0%, rgba(245, 158, 11, 0.15) 45%, transparent 80%)'
          }}
        />

        {/* 3. STREETLIGHT PASSING LIGHT SWEEP OVERLAY */}
        <div
          className={`absolute inset-0 pointer-events-none transition-opacity duration-700 z-20 ${
            isLightSweeping ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background: 'radial-gradient(ellipse at 65% 35%, rgba(254, 243, 199, 0.28) 0%, rgba(245, 158, 11, 0.12) 50%, rgba(0, 0, 0, 0) 85%)'
          }}
        />

        {/* 4. FOREGROUND SEAT SHADOW GRADIENT FOR DEEP DEPTH */}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

      </div>

      {/* Subtle Micro-Suspension Keyframe */}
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
      `}</style>
    </div>
  );
}
