import React, { useEffect, useRef } from 'react';

/**
 * Renders guns.lol-style ambient background effects (snow, rain, sparkles, scanlines).
 */
export default function EffectOverlay({ effect, accentColor = '#ffffff' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (effect === 'none' || effect === 'scanlines') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const count = effect === 'rain' ? 110 : effect === 'snow' ? 75 : 55;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: effect === 'snow' ? Math.random() * 2.5 + 1 : Math.random() * 2 + 0.8,
      vx: effect === 'snow' ? (Math.random() - 0.5) * 0.7 : effect === 'rain' ? -1.2 : (Math.random() - 0.5) * 0.3,
      vy: effect === 'rain' ? Math.random() * 8 + 10 : effect === 'snow' ? Math.random() * 1.4 + 0.6 : (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.7 + 0.25,
      pulse: Math.random() * Math.PI * 2,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.04;

        if (p.y > canvas.height + 10) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        } else if (p.y < -10) {
          p.y = canvas.height + 10;
        }
        if (p.x > canvas.width + 10) p.x = -10;
        if (p.x < -10) p.x = canvas.width + 10;

        if (effect === 'rain') {
          ctx.strokeStyle = `rgba(180, 220, 255, ${p.alpha * 0.55})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.5, p.y + 14);
          ctx.stroke();
        } else if (effect === 'sparkles') {
          const glowAlpha = (Math.sin(p.pulse) * 0.5 + 0.5) * p.alpha;
          ctx.fillStyle = accentColor;
          ctx.globalAlpha = glowAlpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 1.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 0.8})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [effect, accentColor]);

  if (effect === 'none') return null;

  if (effect === 'scanlines') {
    return <div className="effect-scanlines" aria-hidden="true" />;
  }

  return <canvas ref={canvasRef} className="effect-canvas" aria-hidden="true" />;
}
