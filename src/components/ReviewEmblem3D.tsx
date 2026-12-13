import React, { useRef, useState } from 'react';
import { Star } from 'lucide-react';

interface ReviewEmblem3DProps {
  onClick: () => void;
}

export const ReviewEmblem3D: React.FC<ReviewEmblem3DProps> = ({ onClick }) => {
  const tiltRef = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    const rotY = nx * 16;
    const rotX = -ny * 16;
    el.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(
      2
    )}deg) scale(${hovered ? 1.06 : 1})`;
  };

  const handleMouseEnter = () => {
    setHovered(true);
    if (tiltRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tiltRef.current.style.transform =
        'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1.06)';
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    if (tiltRef.current) {
      tiltRef.current.style.transform =
        'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)';
    }
  };

  return (
    <div className="flex flex-col items-center text-center select-none">
      {/* Floating Wrapper */}
      <div
        className="relative flex items-center justify-center mb-6"
        style={{ animation: 'emblem-float 5.5s ease-in-out infinite' }}
      >
        {/* Soft Cinematic Shadow Underneath */}
        <div
          aria-hidden="true"
          className="absolute -bottom-7 w-40 h-7 rounded-full pointer-events-none transition-all duration-300"
          style={{
            background: hovered
              ? 'radial-gradient(ellipse at center, rgba(34,211,238,0.34) 0%, rgba(0,0,0,0.9) 65%, transparent 100%)'
              : 'radial-gradient(ellipse at center, rgba(34,211,238,0.18) 0%, rgba(0,0,0,0.85) 65%, transparent 100%)',
            transform: hovered ? 'scale(1.08)' : 'scale(1)',
          }}
        />

        {/* Subtle Ripple Rings on Hover */}
        {hovered && (
          <>
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border border-[#22d3ee]/60 pointer-events-none"
              style={{ animation: 'emblem-ripple 1.5s ease-out infinite' }}
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border border-[#22d3ee]/35 pointer-events-none"
              style={{ animation: 'emblem-ripple 1.5s ease-out 0.6s infinite' }}
            />
          </>
        )}

        {/* Interactive 3D Metallic Emblem Button */}
        <button
          ref={tiltRef}
          type="button"
          onClick={onClick}
          onMouseEnter={handleMouseEnter}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          aria-label="Share your experience — open review submission modal"
          className="review-emblem-core relative w-44 h-44 sm:w-48 sm:h-48 rounded-full cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Layer 1: Cyan Glowing Outer Ring (slow continuous rotation) */}
          <span
            aria-hidden="true"
            className={`review-emblem-ring absolute inset-0 rounded-full transition-shadow duration-300 ${
              hovered
                ? 'shadow-[0_0_46px_rgba(34,211,238,0.65),inset_0_0_20px_rgba(34,211,238,0.45)]'
                : 'shadow-[0_0_26px_rgba(34,211,238,0.32),inset_0_0_12px_rgba(34,211,238,0.22)]'
            }`}
            style={{
              background:
                'conic-gradient(from 0deg, rgba(34,211,238,0.95), rgba(203,213,225,0.4), rgba(14,116,144,0.85), rgba(226,232,240,0.85), rgba(34,211,238,0.95))',
              animation: 'emblem-ring-spin 16s linear infinite',
              transform: 'translateZ(4px)',
            }}
          />

          {/* Layer 2: Brushed Silver Metallic Bezel */}
          <span
            aria-hidden="true"
            className="absolute inset-[6px] rounded-full border border-slate-200/45"
            style={{
              background:
                'linear-gradient(135deg, #273942 0%, #0d1d24 45%, #374b54 100%)',
              transform: 'translateZ(10px)',
            }}
          />

          {/* Layer 3: Deep Midnight Teal Core + Glass Chrome Sheen */}
          <span
            aria-hidden="true"
            className="absolute inset-[14px] rounded-full border border-[#22d3ee]/40 overflow-hidden"
            style={{
              background:
                'radial-gradient(circle at 32% 28%, rgba(34,211,238,0.22) 0%, #051820 52%, #020a0d 100%)',
              boxShadow: 'inset 0 8px 20px rgba(255,255,255,0.08), inset 0 -10px 22px rgba(0,0,0,0.85)',
              transform: 'translateZ(18px)',
            }}
          >
            {/* Subtle comic halftone dot texture inside the emblem core */}
            <span className="absolute inset-0 comic-halftone opacity-35" />
            {/* Diagonal chrome reflection sweep */}
            <span
              className="absolute -inset-6 opacity-25 pointer-events-none"
              style={{
                background:
                  'linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.55) 50%, transparent 65%)',
              }}
            />
          </span>

          {/* Layer 4: Center Five-Star Symbol + Interactive Sequential Glow */}
          <span
            className="relative z-10 flex flex-col items-center justify-center w-full h-full px-4"
            style={{ transform: 'translateZ(30px)' }}
          >
            <span className="text-[10px] font-mono-tech tracking-[0.26em] text-slate-300 mb-2">
              REVIEW
            </span>

            <span className="flex items-center justify-center gap-1 mb-2">
              {[0, 1, 2, 3, 4].map((idx) => (
                <Star
                  key={idx}
                  className={`w-4 h-4 sm:w-[18px] sm:h-[18px] transition-all duration-200 ${
                    hovered
                      ? 'text-[#22d3ee] fill-[#22d3ee] scale-115 drop-shadow-[0_0_8px_rgba(34,211,238,0.9)]'
                      : 'text-slate-200 fill-slate-200/85 scale-100'
                  }`}
                  style={{
                    transitionDelay: hovered ? `${idx * 65}ms` : '0ms',
                  }}
                />
              ))}
            </span>

            <span
              className={`text-[10px] font-mono-tech tracking-[0.2em] transition-colors duration-200 ${
                hovered ? 'text-[#22d3ee]' : 'text-slate-400'
              }`}
            >
              {hovered ? 'CLICK TO RATE' : 'TAP TO POST'}
            </span>
          </span>
        </button>
      </div>

      {/* Title & Subtitle Beneath the Emblem */}
      <h3 className="font-display text-2xl sm:text-3xl tracking-wider text-white mb-1">
        SHARE YOUR EXPERIENCE
      </h3>
      <p className="text-xs sm:text-sm text-slate-300 max-w-xs">
        Your feedback means a lot. Leave a review.
      </p>
    </div>
  );
};
