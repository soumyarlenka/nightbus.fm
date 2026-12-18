import React, { useEffect, useRef } from 'react';

export default function WindowGlass({ rainIntensity = 0.8 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationId;

    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    // Rain droplets attached strictly to the bus window glass pane
    const dropletCount = Math.floor(40 * rainIntensity);
    const droplets = [];

    for (let i = 0; i < dropletCount; i++) {
      droplets.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.4 + 1.2,
        speedY: Math.random() * 0.6 + 0.15, // Slow sliding down glass
        speedX: -Math.random() * 0.18 - 0.04, // Slanted from forward bus motion
        tailLength: Math.random() * 14 + 6,
        opacity: Math.random() * 0.35 + 0.25
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Render droplets & wet trails strictly inside window canvas
      for (let i = 0; i < droplets.length; i++) {
        const d = droplets[i];

        // Wet trail behind sliding drop
        ctx.beginPath();
        ctx.strokeStyle = `rgba(180, 210, 240, ${d.opacity * 0.25})`;
        ctx.lineWidth = d.radius * 0.6;
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.speedX * 6, d.y - d.tailLength);
        ctx.stroke();

        // Droplet body
        ctx.beginPath();
        ctx.fillStyle = `rgba(195, 220, 250, ${d.opacity})`;
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
        ctx.fill();

        // Specular highlight spot on droplet
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.arc(d.x - d.radius * 0.3, d.y - d.radius * 0.3, d.radius * 0.3, 0, Math.PI * 2);
        ctx.fill();

        // Update droplet position
        d.y += d.speedY;
        d.x += d.speedX;

        // Reset droplet when sliding off glass
        if (d.y > height + 15 || d.x < -15) {
          d.y = -10;
          d.x = Math.random() * (width + 50);
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, [rainIntensity]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
      {/* Rain droplets attached strictly to window glass */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Condensation haze on glass borders */}
      <div className="absolute inset-0 shadow-[inset_0_0_75px_rgba(2,4,12,0.92)] pointer-events-none" />

      {/* Glass Sheen Glare */}
      <div
        className="absolute inset-0 opacity-12 pointer-events-none"
        style={{
          background: 'linear-gradient(130deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0) 40%, rgba(255, 255, 255, 0.03) 100%)'
        }}
      />
    </div>
  );
}
