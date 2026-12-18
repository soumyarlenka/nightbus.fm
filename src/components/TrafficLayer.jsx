import React, { useState, useEffect } from 'react';

export default function TrafficLayer({ activeScene, speedMultiplier }) {
  const [activeVehicle, setActiveVehicle] = useState(null);

  useEffect(() => {
    // Spawn occasional traffic vehicle
    const interval = setInterval(() => {
      if (Math.random() > 0.4 && !activeVehicle) {
        const types = ['auto', 'taxi', 'bike', 'truck'];
        const selectedType = types[Math.floor(Math.random() * types.length)];
        const speedDuration = 12 + Math.random() * 8;

        setActiveVehicle({
          type: selectedType,
          duration: speedDuration / (speedMultiplier || 1),
          direction: Math.random() > 0.5 ? 'same' : 'opposite'
        });

        setTimeout(() => {
          setActiveVehicle(null);
        }, (speedDuration * 1000) / (speedMultiplier || 1));
      }
    }, 12000);

    return () => clearInterval(interval);
  }, [speedMultiplier, activeVehicle]);

  if (!activeVehicle) return null;

  const isOpposite = activeVehicle.direction === 'opposite';

  return (
    // Layer z-2: Traffic Layer in front of buildings, behind street poles & window glass
    <div className="absolute inset-x-0 bottom-8 h-20 pointer-events-none z-2 overflow-hidden">
      <div
        className={`absolute bottom-1 flex items-center ${
          isOpposite ? 'right-0 animate-traffic-opposite' : 'left-0 animate-traffic-same'
        }`}
        style={{
          animationDuration: `${activeVehicle.duration}s`,
          animationTimingFunction: 'linear'
        }}
      >
        {/* Vehicle 1: Auto-Rickshaw */}
        {activeVehicle.type === 'auto' && (
          <div className="relative flex items-center">
            {/* Soft Warm Headlight Beam */}
            <div 
              className={`absolute top-2 w-28 h-8 opacity-40 blur-xs ${
                isOpposite ? '-left-24 bg-gradient-to-l' : '-right-24 bg-gradient-to-r'
              } from-amber-300 to-transparent`}
            />
            {/* Auto Chassis */}
            <div className="w-16 h-10 bg-[#161a0c] border border-amber-500/40 rounded-t-lg relative shadow-md">
              <div className="absolute top-1 inset-x-1 h-4 bg-amber-400/80 rounded-t-sm" />
              <div className="absolute bottom-1 left-2 w-3 h-3 rounded-full bg-slate-900 border border-slate-700" />
              <div className="absolute bottom-1 right-2 w-3 h-3 rounded-full bg-slate-900 border border-slate-700" />
            </div>
          </div>
        )}

        {/* Vehicle 2: Kolkata Yellow Taxi / Car */}
        {activeVehicle.type === 'taxi' && (
          <div className="relative flex items-center">
            <div 
              className={`absolute top-2 w-36 h-10 opacity-40 blur-xs ${
                isOpposite ? '-left-32 bg-gradient-to-l' : '-right-32 bg-gradient-to-r'
              } from-amber-200 to-transparent`}
            />
            <div className="w-20 h-9 bg-amber-500 border border-amber-600/60 rounded-t-md relative shadow-lg">
              <div className="absolute top-1 inset-x-2 h-3.5 bg-slate-950/80 rounded-t-xs" />
              <div className="absolute bottom-1 left-3 w-3.5 h-3.5 rounded-full bg-slate-900 border border-slate-600" />
              <div className="absolute bottom-1 right-3 w-3.5 h-3.5 rounded-full bg-slate-900 border border-slate-600" />
            </div>
          </div>
        )}

        {/* Vehicle 3: Motorbike / Scooter */}
        {activeVehicle.type === 'bike' && (
          <div className="relative flex items-center">
            <div className="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_10px_#fde047]" />
            <div className="w-8 h-4 bg-slate-900 rounded-full mx-1 border border-slate-700" />
            <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]" />
          </div>
        )}

        {/* Vehicle 4: Night Truck / Bus */}
        {activeVehicle.type === 'truck' && (
          <div className="relative flex items-center">
            <div 
              className={`absolute top-1 w-44 h-12 opacity-35 blur-xs ${
                isOpposite ? '-left-40 bg-gradient-to-l' : '-right-40 bg-gradient-to-r'
              } from-yellow-100 to-transparent`}
            />
            <div className="w-28 h-12 bg-slate-900 border border-slate-700 rounded-sm relative shadow-xl">
              <div className="absolute top-1 left-1 w-6 h-6 bg-slate-950 border border-amber-500/30" />
              <div className="absolute bottom-1 right-2 w-3 h-3 rounded-full bg-red-500 shadow-[0_0_6px_#ef4444]" />
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes traffic-same {
          0% { transform: translateX(-120px); }
          100% { transform: translateX(calc(100vw + 120px)); }
        }
        @keyframes traffic-opposite {
          0% { transform: translateX(calc(100vw + 120px)); }
          100% { transform: translateX(-120px); }
        }
        .animate-traffic-same {
          animation-name: traffic-same;
        }
        .animate-traffic-opposite {
          animation-name: traffic-opposite;
        }
      `}</style>
    </div>
  );
}
