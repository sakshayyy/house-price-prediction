import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Subtle desktop-only cursor follower ring.
 * Automatically disabled on touch devices and when prefers-reduced-motion is active.
 */
export const CustomCursor = () => {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;
    setEnabled(true);

    let rafId = null;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;

    const onMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);
      const interactive = e.target?.closest?.('a, button, select, input, textarea, [data-cursor]');
      setHovering(Boolean(interactive));
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      setPos({ x: currentX, y: currentY });
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[120] hidden lg:block rounded-full border border-[#7BE4DC]/55 transition-[width,height,background-color,border-color,opacity] duration-200"
      style={{
        width: hovering ? 42 : 20,
        height: hovering ? 42 : 20,
        opacity: visible ? (hovering ? 0.85 : 0.45) : 0,
        backgroundColor: hovering ? 'rgba(123, 228, 220, 0.08)' : 'transparent',
        borderColor: hovering ? 'rgba(223, 208, 184, 0.7)' : 'rgba(123, 228, 220, 0.45)',
        transform: `translate3d(${pos.x - (hovering ? 21 : 10)}px, ${pos.y - (hovering ? 21 : 10)}px, 0)`,
      }}
    />
  );
};
