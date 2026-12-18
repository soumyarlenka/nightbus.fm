import React, { useState, useEffect, useRef } from 'react';
import { SCENES } from '../data/scenes';
import TrafficLayer from './TrafficLayer';

export default function SceneManager({ mousePos, onLightSweep, onSceneChange }) {
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [nextSceneIndex, setNextSceneIndex] = useState(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1.0);
  const [travelState, setTravelState] = useState('CRUISING'); // CRUISING, DECELERATING, STOPPED, ACCELERATING
  const phaseTimerRef = useRef(null);

  const activeScene = SCENES[currentSceneIndex];
  const nextScene = nextSceneIndex !== null ? SCENES[nextSceneIndex] : null;

  // Scene Location Auto-Change Loop (Every 40 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      const nextIdx = (currentSceneIndex + 1) % SCENES.length;
      setNextSceneIndex(nextIdx);
      setIsTransitioning(true);

      if (onSceneChange) {
        onSceneChange(SCENES[nextIdx]);
      }

      // Complete cross-dissolve after 3.5 seconds
      setTimeout(() => {
        setCurrentSceneIndex(nextIdx);
        setNextSceneIndex(null);
        setIsTransitioning(false);
      }, 3500);
    }, 40000);

    return () => clearInterval(interval);
  }, [currentSceneIndex, onSceneChange]);

  // Travel Acceleration / Stop Cycle Loop
  useEffect(() => {
    let currentStep = 0;
    const steps = [
      { name: 'CRUISING', duration: 18000, targetSpeed: 1.0 },
      { name: 'DECELERATING', duration: 4500, targetSpeed: 0.2 },
      { name: 'STOPPED', duration: 3500, targetSpeed: 0.0 },
      { name: 'ACCELERATING', duration: 5500, targetSpeed: 1.0 }
    ];

    const cycleTravel = () => {
      const step = steps[currentStep];
      setTravelState(step.name);

      let start = null;
      const initialSpeed = speedMultiplier;
      const animateSpeed = (timestamp) => {
        if (!start) start = timestamp;
        const elapsed = timestamp - start;
        const progress = Math.min(1, elapsed / (step.duration * 0.8));
        const currentSpd = initialSpeed + (step.targetSpeed - initialSpeed) * progress;
        setSpeedMultiplier(currentSpd);

        if (progress < 1) {
          phaseTimerRef.current = requestAnimationFrame(animateSpeed);
        }
      };
      phaseTimerRef.current = requestAnimationFrame(animateSpeed);

      const timer = setTimeout(() => {
        currentStep = (currentStep + 1) % steps.length;
        cycleTravel();
      }, step.duration);

      return () => clearTimeout(timer);
    };

    const cleanup = cycleTravel();
    return () => {
      if (cleanup) cleanup();
      cancelAnimationFrame(phaseTimerRef.current);
    };
  }, []);

  // Trigger streetlamp interior light sweeps
  useEffect(() => {
    if (speedMultiplier < 0.1) return;
    const interval = setInterval(() => {
      if (Math.random() > 0.35 && onLightSweep) {
        onLightSweep();
      }
    }, Math.max(1400, 3400 / (speedMultiplier || 0.1)));

    return () => clearInterval(interval);
  }, [speedMultiplier, onLightSweep]);

  // Mouse Parallax Offsets (-1 to 1)
  const parallaxX = (mousePos?.x || 0) * 8;
  const parallaxY = (mousePos?.y || 0) * 5;

  // Render city environment layer
  const renderEnvironment = (scene, opacity = 1) => {
    return (
      <div 
        className="absolute inset-0 transition-opacity duration-1000"
        style={{ opacity }}
      >
        {/* Sky & Horizon Gradient */}
        <div 
          className={`absolute inset-0 bg-gradient-to-b ${scene.skyColor} transition-transform duration-300`}
          style={{ transform: `translate3d(${parallaxX * 0.1}px, ${parallaxY * 0.1}px, 0)` }}
        />

        {/* Atmosphere Glow */}
        <div 
          className="absolute inset-0 opacity-30 mix-blend-screen bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-amber-900/30 via-slate-900/20 to-transparent"
          style={{ transform: `translate3d(${parallaxX * 0.2}px, ${parallaxY * 0.2}px, 0)` }}
        />

        {/* LAYER 1: Far Background Skyline & Monuments (0.1x Speed) */}
        <div 
          className="absolute inset-x-0 bottom-24 h-96 transition-transform duration-200"
          style={{ transform: `translate3d(${parallaxX * 0.3}px, ${parallaxY * 0.3}px, 0)` }}
        >
          <div 
            className="w-[300vw] h-full flex"
            style={{
              animation: `city-move-far ${130 / (speedMultiplier || 0.05)}s linear infinite`,
              willChange: 'transform'
            }}
          >
            {/* Custom Indian Architectural Silhouettes */}
            <svg className="w-[150vw] h-full text-[#060a17]" preserveAspectRatio="none" viewBox="0 0 1600 400" fill="currentColor">
              {scene.architecture === 'temple-spire' && (
                <path d="M0,400 L0,240 L80,240 L120,120 L160,240 L240,240 L240,300 L340,300 L380,100 L420,300 L540,300 L540,200 L660,200 L700,90 L740,200 L860,200 L860,280 L960,280 L1000,110 L1040,280 L1180,280 L1180,210 L1300,210 L1340,100 L1380,210 L1600,210 L1600,400 Z" />
              )}
              {scene.architecture === 'colonial-arch' && (
                <path d="M0,400 L0,200 L100,200 L100,160 L200,160 L200,280 L320,280 L320,140 L440,140 L440,260 L580,260 L580,170 L700,170 L700,290 L840,290 L840,150 L960,150 L960,270 L1100,270 L1100,180 L1240,180 L1240,300 L1400,300 L1400,190 L1600,190 L1600,400 Z" />
              )}
              {scene.architecture === 'ghat-silhouettes' && (
                <path d="M0,400 L0,260 L90,260 L130,170 L170,260 L280,260 L280,310 L380,310 L410,180 L440,310 L560,310 L560,220 L660,220 L690,160 L720,220 L840,220 L840,290 L950,290 L980,190 L1010,290 L1150,290 L1150,230 L1280,230 L1310,170 L1340,230 L1600,230 L1600,400 Z" />
              )}
              {scene.architecture === 'highrise-skyscrapers' && (
                <path d="M0,400 L0,180 L70,180 L70,80 L140,80 L140,260 L220,260 L220,60 L300,60 L300,280 L400,280 L400,100 L490,100 L490,290 L600,290 L600,50 L680,50 L680,270 L780,270 L780,90 L860,90 L860,280 L980,280 L980,70 L1060,70 L1060,260 L1180,260 L1180,110 L1280,110 L1280,290 L1420,290 L1420,80 L1600,80 L1600,400 Z" />
              )}
              {scene.architecture === 'pine-trees' && (
                <path d="M0,400 L0,250 L40,160 L80,250 L140,250 L180,130 L220,250 L300,250 L340,150 L380,250 L460,260 L500,140 L540,260 L620,260 L660,120 L700,260 L780,260 L820,160 L860,260 L940,260 L980,130 L1020,260 L1100,260 L1140,150 L1180,260 L1280,260 L1320,140 L1360,260 L1600,260 L1600,400 Z" />
              )}
              {/* Default skyline fallback */}
              {!['temple-spire', 'colonial-arch', 'ghat-silhouettes', 'highrise-skyscrapers', 'pine-trees'].includes(scene.architecture) && (
                <path d="M0,400 L0,220 L60,220 L60,260 L140,260 L140,180 L220,180 L220,290 L320,290 L320,150 L400,150 L400,260 L500,260 L500,190 L620,190 L620,300 L740,300 L740,160 L850,160 L850,250 L960,250 L960,130 L1080,130 L1080,240 L1200,240 L1200,170 L1320,170 L1320,280 L1450,280 L1450,190 L1600,190 L1600,400 Z" />
              )}
            </svg>

            <svg className="w-[150vw] h-full text-[#060a17]" preserveAspectRatio="none" viewBox="0 0 1600 400" fill="currentColor">
              <path d="M0,400 L0,220 L60,220 L60,260 L140,260 L140,180 L220,180 L220,290 L320,290 L320,150 L400,150 L400,260 L500,260 L500,190 L620,190 L620,300 L740,300 L740,160 L850,160 L850,250 L960,250 L960,130 L1080,130 L1080,240 L1200,240 L1200,170 L1320,170 L1320,280 L1450,280 L1450,190 L1600,190 L1600,400 Z" />
            </svg>
          </div>
        </div>

        {/* LAYER 2: Middle Distance Buildings & Warm Windows (0.25x Speed) */}
        <div 
          className="absolute inset-x-0 bottom-20 h-80 transition-transform duration-200"
          style={{ transform: `translate3d(${parallaxX * 0.5}px, ${parallaxY * 0.5}px, 0)` }}
        >
          <div 
            className="w-[300vw] h-full relative flex"
            style={{
              animation: `city-move-mid ${70 / (speedMultiplier || 0.05)}s linear infinite`,
              willChange: 'transform'
            }}
          >
            <svg className="w-[150vw] h-full text-[#050714]" preserveAspectRatio="none" viewBox="0 0 1600 350" fill="currentColor">
              <path d="M0,350 L0,180 L70,180 L70,140 L150,140 L150,210 L240,240 L240,100 L320,100 L320,220 L420,220 L420,120 L520,120 L520,200 L620,200 L620,80 L740,80 L740,210 L850,210 L850,150 L960,150 L960,230 L1080,230 L1080,110 L1200,110 L1200,220 L1320,220 L1320,130 L1450,130 L1450,210 L1600,210 L1600,350 Z" />
            </svg>
            <svg className="w-[150vw] h-full text-[#050714]" preserveAspectRatio="none" viewBox="0 0 1600 350" fill="currentColor">
              <path d="M0,350 L0,180 L70,180 L70,140 L150,140 L150,210 L240,240 L240,100 L320,100 L320,220 L420,220 L420,120 L520,120 L520,200 L620,200 L620,80 L740,80 L740,210 L850,210 L850,150 L960,150 L960,230 L1080,230 L1080,110 L1200,110 L1200,220 L1320,220 L1320,130 L1450,130 L1450,210 L1600,210 L1600,350 Z" />
            </svg>
          </div>
        </div>

        {/* LAYER 3: Foreground Street Lamps, Poles & Shopfronts (1.2x Speed) */}
        <div 
          className="absolute inset-x-0 bottom-12 h-44 transition-transform duration-150"
          style={{ transform: `translate3d(${parallaxX * 0.8}px, ${parallaxY * 0.8}px, 0)` }}
        >
          <div 
            className="w-[300vw] h-full flex relative"
            style={{
              animation: `city-move-near ${26 / (speedMultiplier || 0.05)}s linear infinite`,
              willChange: 'transform'
            }}
          >
            {Array.from({ length: 18 }).map((_, i) => (
              <div key={`lamp-${i}`} className="relative h-full flex-1 flex flex-col justify-end items-center px-10">
                {/* City specific shop sign */}
                {i % 4 === 1 && (
                  <div className="mb-10 font-mono text-[8px] text-amber-300/90 px-1.5 py-0.5 bg-slate-950/80 rounded border border-amber-500/30 uppercase">
                    {scene.city} • CHAI STALL
                  </div>
                )}
                {/* Streetlamp Pole */}
                <div className="w-1 h-36 bg-slate-800/90 relative">
                  <div 
                    className="absolute top-0 -left-3.5 w-8 h-3.5 rounded-full blur-xs shadow-lg"
                    style={{ backgroundColor: scene.accentColor, boxShadow: `0 0 18px ${scene.accentColor}` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[#03040a]">
      {/* Active City Scene */}
      {renderEnvironment(activeScene, isTransitioning ? 0.3 : 1)}

      {/* Cross-dissolving Next Scene */}
      {isTransitioning && nextScene && renderEnvironment(nextScene, 0.7)}

      {/* Traffic Layer */}
      <TrafficLayer activeScene={activeScene} speedMultiplier={speedMultiplier} />

      {/* Foreground Wet Asphalt Road */}
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-[#060814] via-[#03040a] to-[#010205] border-t border-white/5 z-3">
        <div className="absolute inset-0 opacity-25 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/20 via-sky-900/10 to-transparent blur-md" />
        <div className="absolute inset-x-0 top-1/2 h-0.5 border-t border-dashed border-slate-700/30" />
      </div>

      <style>{`
        @keyframes city-move-far {
          0% { transform: translateX(0); }
          100% { transform: translateX(-150vw); }
        }
        @keyframes city-move-mid {
          0% { transform: translateX(0); }
          100% { transform: translateX(-150vw); }
        }
        @keyframes city-move-near {
          0% { transform: translateX(0); }
          100% { transform: translateX(-150vw); }
        }
      `}</style>
    </div>
  );
}
