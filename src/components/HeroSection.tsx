import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Layers } from 'lucide-react';
import { HERO_KEYWORDS, POSES } from '../data/portfolioData';
import { CharacterCutout } from './CharacterCutout';
import { MagneticButton } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onNavigate: (sectionId: string) => void;
}

const TAGLINE_WORDS =
  'Building Digital Experiences Through Code, Creativity & Technology.'.split(' ');

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Dramatic opening cinema sequence
      const introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      introTl
        .from('.hero-beam', { opacity: 0, scaleY: 0.3, duration: 0.7 })
        .from('.hero-main-character', { opacity: 0, y: 45, scale: 0.94, duration: 0.85 }, '-=0.45')
        .from('.hero-bg-silhouette', { opacity: 0, x: 30, duration: 0.7, stagger: 0.12 }, '-=0.65')
        .from('.hero-name-char', { opacity: 0, y: 55, rotateX: -35, duration: 0.65, stagger: 0.05 }, '-=0.6')
        .from('.hero-role', { opacity: 0, y: 18, duration: 0.5 }, '-=0.35')
        .from('.hero-word', { opacity: 0, y: 12, duration: 0.35, stagger: 0.03 }, '-=0.3')
        .from('.hero-keyword', { opacity: 0, y: 10, duration: 0.3, stagger: 0.04 }, '-=0.25')
        .from('.hero-cta', { opacity: 0, y: 18, duration: 0.45, stagger: 0.1 }, '-=0.2');

      // Scroll-out depth recession when leaving Hero into About
      gsap.to(stage, {
        scale: 0.92,
        opacity: 0.15,
        y: -40,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative z-10 min-h-screen pt-20 pb-14 flex items-center overflow-hidden"
    >
      {/* Narrow cinematic opening spotlight beam */}
      <div
        aria-hidden="true"
        className="hero-beam pointer-events-none absolute top-0 right-[14%] w-[440px] h-full opacity-45"
        style={{
          background:
            'linear-gradient(180deg, rgba(34,211,238,0.22) 0%, rgba(20,184,166,0.08) 45%, transparent 90%)',
          clipPath: 'polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)',
        }}
      />

      <div
        ref={stageRef}
        className="max-w-7xl w-full mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center"
      >
        {/* Left Column: Massive Cinematic Typography & CTA */}
        <div className="lg:col-span-7 flex flex-col items-start text-left order-2 lg:order-1">
          <div className="hero-role flex flex-wrap items-center gap-3 text-xs sm:text-sm font-mono-tech tracking-[0.22em] text-[#22d3ee] mb-3">
            <span>FULL STACK DEVELOPER</span>
            <span aria-hidden="true" className="text-slate-500">
              |
            </span>
            <span className="text-slate-200">TECHNICAL TRAINER</span>
          </div>

          <h1
            className="font-display text-[clamp(4.5rem,11vw,9.25rem)] leading-[0.88] tracking-wide text-white mb-5 select-none"
            style={{ perspective: '900px' }}
          >
            {'VIMAL'.split('').map((char, idx) => (
              <span key={idx} className="hero-name-char inline-block">
                {char}
              </span>
            ))}
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-slate-200 font-medium leading-relaxed max-w-xl mb-7 text-balance">
            {TAGLINE_WORDS.map((word, idx) => (
              <span key={idx} className="hero-word inline-block mr-[0.3em]">
                {word}
              </span>
            ))}
          </p>

          {/* Animated skill keyword ribbon (unboxed, clean typographic separators) */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm font-mono-tech tracking-wider text-slate-300 border-y border-slate-300/15 py-3.5 mb-8 w-full max-w-xl">
            {HERO_KEYWORDS.map((kw, idx) => (
              <React.Fragment key={kw}>
                <span className="hero-keyword text-slate-100 hover:text-[#22d3ee] transition-colors">
                  {kw}
                </span>
                {idx < HERO_KEYWORDS.length - 1 && (
                  <span aria-hidden="true" className="text-[#22d3ee]/60">
                    /
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="hero-cta">
              <MagneticButton onClick={() => onNavigate('about')} variant="primary">
                <span>Explore My Universe</span>
                <ArrowDownRight className="w-4 h-4" />
              </MagneticButton>
            </div>
            <div className="hero-cta">
              <MagneticButton onClick={() => onNavigate('projects')} variant="secondary">
                <Layers className="w-4 h-4" />
                <span>View My Projects</span>
              </MagneticButton>
            </div>
          </div>
        </div>

        {/* Right Column: Prominent Standing Character Cutout + Recessed Comic Depth Silhouettes */}
        <div className="lg:col-span-5 relative flex items-center justify-center min-h-[380px] sm:min-h-[470px] lg:min-h-[560px] order-1 lg:order-2">
          {/* Recessed comic panel background silhouettes */}
          <div
            aria-hidden="true"
            className="hero-bg-silhouette hidden sm:block absolute -left-8 top-10 w-44 h-60 metal-panel p-2 -rotate-6 opacity-45 pointer-events-none overflow-hidden"
          >
            <img
              src={POSES.crossed}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain opacity-65 brightness-75"
            />
          </div>

          <div
            aria-hidden="true"
            className="hero-bg-silhouette hidden sm:block absolute -right-4 bottom-8 w-44 h-56 metal-panel p-2 rotate-6 opacity-45 pointer-events-none overflow-hidden"
          >
            <img
              src={POSES.side}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain opacity-65 brightness-75"
            />
          </div>

          {/* Primary Standing Cutout */}
          <div className="hero-main-character relative z-10 w-[260px] sm:w-[320px] lg:w-[360px] aspect-[270/409]">
            <CharacterCutout
              src="/images/vimal-portrait.webp"
              alt="Vimal — Full Stack Developer and Technical Trainer"
              depthIntensity={22}
              floatAnimation
              silhouetteOffset
              rimGlow
              priority
            />
            {/* Grounding metallic shadow disc */}
            <div
              aria-hidden="true"
              className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-4/5 h-6 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(34,211,238,0.28) 0%, rgba(0,0,0,0.85) 65%, transparent 100%)',
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
