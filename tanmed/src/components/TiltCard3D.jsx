import { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export const TiltCard3D = ({ children, className = '', maxTilt = 5 }) => {
  const cardRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [styleState, setStyleState] = useState({
    transform: 'perspective(1200px) rotateX(0deg) rotateY(0deg)',
    gx: 50,
    gy: 50,
    active: false,
  });

  const handleMouseMove = (e) => {
    if (prefersReduced || !cardRef.current) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - py) * maxTilt * 2;
    setStyleState({
      transform: `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setStyleState((prev) => ({
      ...prev,
      transform: 'perspective(1200px) rotateX(0deg) rotateY(0deg)',
      active: false,
    }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: styleState.transform,
        transformStyle: 'preserve-3d',
        transition: styleState.active
          ? 'transform 120ms ease-out'
          : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`relative will-change-transform ${className}`}
    >
      {children}
      {!prefersReduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: styleState.active ? 0.2 : 0,
            background: `radial-gradient(380px circle at ${styleState.gx}% ${styleState.gy}%, rgba(223, 208, 184, 0.25), transparent 58%)`,
          }}
        />
      )}
    </div>
  );
};
