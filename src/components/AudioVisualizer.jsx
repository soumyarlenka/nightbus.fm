import React, { useEffect, useState } from 'react';

export default function AudioVisualizer({ isPlaying }) {
  const [frequencies, setFrequencies] = useState(new Array(12).fill(10));

  useEffect(() => {
    if (!isPlaying) {
      setFrequencies(new Array(12).fill(8));
      return;
    }

    let animId;
    const updateSpectrum = () => {
      const sim = new Array(12).fill(0).map(() => Math.floor(Math.random() * 20 + 8));
      setFrequencies(sim);
      animId = requestAnimationFrame(updateSpectrum);
    };

    updateSpectrum();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying]);

  return (
    <div className="flex items-end justify-center space-x-1 h-8 px-2 my-1 pointer-events-none">
      {frequencies.map((height, i) => (
        <div
          key={`bar-${i}`}
          className="w-1 rounded-full transition-all duration-150"
          style={{
            height: `${height}px`,
            backgroundColor: isPlaying
              ? i % 3 === 0
                ? '#f59e0b'
                : '#94a3b8'
              : '#334155',
            opacity: isPlaying ? 0.7 + (i % 3) * 0.1 : 0.3
          }}
        />
      ))}
    </div>
  );
}
