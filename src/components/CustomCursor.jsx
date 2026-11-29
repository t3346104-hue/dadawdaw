import React, { useEffect, useRef, useState } from 'react';

/**
 * Custom cursor system supporting:
 * - default: native browser cursor
 * - dot: glowing dot + smooth trailing ring
 * - trail: sparkle particle trail
 * - crosshair: precision hacker crosshair
 * - custom: floating <img> element (works with any PNG/GIF/WebP size & animation)
 */
export default function CustomCursor({
  cursorType = 'default',
  accentColor = '#ffffff',
  customUrl = '',
  cursorSize = 32,
}) {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const imgRef = useRef(null);
  const canvasRef = useRef(null);
  const pos = useRef({ x: -200, y: -200 });
  const visibleRef = useRef(false);
  const [visible, setVisible] = useState(false);

  const effectiveType = cursorType === 'custom' && !customUrl ? 'default' : cursorType;

  useEffect(() => {
    if (effectiveType === 'default') {
      document.body.style.cursor = '';
      return;
    }

    document.body.style.cursor = 'none';

    const onMove = (e) => {
      pos.current = { x: e.clientX, y: e.clientY };
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      if (imgRef.current) {
        imgRef.current.style.left = `${e.clientX}px`;
        imgRef.current.style.top = `${e.clientY}px`;
      }
    };
    const onLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };
    const onEnter = () => {
      visibleRef.current = true;
      setVisible(true);
    };

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    return () => {
      document.body.style.cursor = '';
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, [effectiveType]);

  // Dot + Ring / Crosshair animation
  useEffect(() => {
    if (effectiveType !== 'dot' && effectiveType !== 'crosshair') return;
    let raf;
    const ringPos = { x: pos.current.x, y: pos.current.y };

    const animate = () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      if (dot) {
        dot.style.left = `${pos.current.x}px`;
        dot.style.top = `${pos.current.y}px`;
      }
      if (ring) {
        ringPos.x += (pos.current.x - ringPos.x) * 0.16;
        ringPos.y += (pos.current.y - ringPos.y) * 0.16;
        ring.style.left = `${ringPos.x}px`;
        ring.style.top = `${ringPos.y}px`;
      }
      raf = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(raf);
  }, [effectiveType]);

  // Trail canvas animation
  useEffect(() => {
    if (effectiveType !== 'trail') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = [];

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (visibleRef.current && pos.current.x > 0) {
        for (let i = 0; i < 2; i++) {
          particles.push({
            x: pos.current.x + (Math.random() - 0.5) * 10,
            y: pos.current.y + (Math.random() - 0.5) * 10,
            r: Math.random() * 3 + 1.5,
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.5 - 0.5,
            alpha: 1,
            decay: Math.random() * 0.03 + 0.02,
          });
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = accentColor;
        ctx.globalAlpha = p.alpha * 0.85;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [effectiveType, accentColor]);

  if (effectiveType === 'default') return null;

  if (effectiveType === 'custom') {
    return (
      <img
        ref={imgRef}
        src={customUrl}
        alt=""
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: `${pos.current.x}px`,
          top: `${pos.current.y}px`,
          width: `${cursorSize}px`,
          height: `${cursorSize}px`,
          objectFit: 'contain',
          pointerEvents: 'none',
          zIndex: 99999,
          transform: 'translate(-20%, -20%)',
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.12s ease',
        }}
      />
    );
  }

  if (effectiveType === 'trail') {
    return (
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 99999,
        }}
        aria-hidden="true"
      />
    );
  }

  const isCrosshair = effectiveType === 'crosshair';

  return (
    <>
      <div
        ref={dotRef}
        style={{
          position: 'fixed',
          pointerEvents: 'none',
          zIndex: 99999,
          width: isCrosshair ? '20px' : '8px',
          height: isCrosshair ? '20px' : '8px',
          borderRadius: isCrosshair ? '0' : '50%',
          background: isCrosshair ? 'transparent' : accentColor,
          boxShadow: isCrosshair ? 'none' : `0 0 12px ${accentColor}, 0 0 4px ${accentColor}`,
          border: isCrosshair ? `1.5px solid ${accentColor}` : 'none',
          transform: 'translate(-50%, -50%)',
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.15s ease',
          ...(isCrosshair
            ? {
                backgroundImage: `linear-gradient(${accentColor}, ${accentColor}), linear-gradient(${accentColor}, ${accentColor})`,
                backgroundSize: '1px 20px, 20px 1px',
                backgroundPosition: 'center center, center center',
                backgroundRepeat: 'no-repeat',
                filter: `drop-shadow(0 0 4px ${accentColor})`,
              }
            : {}),
        }}
        aria-hidden="true"
      />
      <div
        ref={ringRef}
        style={{
          position: 'fixed',
          pointerEvents: 'none',
          zIndex: 99998,
          width: isCrosshair ? '36px' : '32px',
          height: isCrosshair ? '36px' : '32px',
          borderRadius: '50%',
          border: `1.5px solid ${accentColor}`,
          opacity: visible ? 0.45 : 0,
          transform: 'translate(-50%, -50%)',
          transition: 'opacity 0.15s ease',
          boxShadow: `0 0 8px ${accentColor}40`,
        }}
        aria-hidden="true"
      />
    </>
  );
}
