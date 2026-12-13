import React, { useEffect, useRef, useState } from 'react';

interface CharacterCutoutProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  depthIntensity?: number; // mouse parallax multiplier
  floatAnimation?: boolean;
  silhouetteOffset?: boolean;
  rimGlow?: boolean;
  priority?: boolean;
}

export const CharacterCutout: React.FC<CharacterCutoutProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  depthIntensity = 18,
  floatAnimation = false,
  silhouetteOffset = true,
  rimGlow = true,
  priority = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || depthIntensity === 0) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetX = nx * depthIntensity;
      targetY = ny * (depthIntensity * 0.65);
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      const rotY = (currentX / Math.max(1, depthIntensity)) * 4.5;
      const rotX = -(currentY / Math.max(1, depthIntensity)) * 3.5;
      el.style.transform = `perspective(1200px) translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(rafId);
    };
  }, [depthIntensity]);

  if (imgError) {
    return (
      <div
        className={`flex items-center justify-center border border-slate-300/15 bg-[#07181f] text-slate-300 text-xs font-mono-tech p-6 ${className}`}
      >
        {alt}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative select-none will-change-transform ${
        floatAnimation ? 'animate-[comicFloat_6s_ease-in-out_infinite]' : ''
      } ${className}`}
    >
      <style>{`
        @keyframes comicFloat {
          0%, 100% { translate: 0px 0px; }
          50% { translate: 0px -10px; }
        }
      `}</style>

      {/* Subtle cyan spotlight rim behind cutout */}
      {rimGlow && (
        <div
          aria-hidden="true"
          className="absolute -inset-6 rounded-full pointer-events-none opacity-65"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(34, 211, 238, 0.24) 0%, rgba(20, 184, 166, 0.09) 42%, transparent 72%)',
          }}
        />
      )}

      {/* 3D Extruded comic dark-teal silhouette layer behind the primary cutout */}
      {silhouetteOffset && (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-contain pointer-events-none opacity-40 translate-x-3 translate-y-2.5 brightness-0 contrast-200 ${imgClassName}`}
        />
      )}

      {/* Primary crisp grayscale comic cutout */}
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setImgError(true)}
        onDragStart={(e) => e.preventDefault()}
        className={`relative z-10 w-full h-full object-contain comic-cutout-shadow ${imgClassName}`}
      />
    </div>
  );
};
