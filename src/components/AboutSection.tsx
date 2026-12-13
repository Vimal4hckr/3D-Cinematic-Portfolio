import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ABOUT_CHAPTERS, POSES } from '../data/portfolioData';
import { CharacterCutout } from './CharacterCutout';

gsap.registerPlugin(ScrollTrigger);

export const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<string>(ABOUT_CHAPTERS[0].id);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Coordinate section header, main character, and 4 comic panels entering from depth
      gsap.from('.about-heading', {
        opacity: 0,
        y: 32,
        duration: 0.7,
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          once: true,
        },
      });

      gsap.from('.about-character-primary', {
        opacity: 0,
        x: -45,
        scale: 0.92,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 72%',
          once: true,
        },
      });

      gsap.from('.about-character-secondary', {
        opacity: 0,
        y: 40,
        rotate: 4,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 68%',
          once: true,
        },
      });

      gsap.from('.about-comic-panel', {
        opacity: 0,
        y: 48,
        rotateX: 14,
        rotateY: (idx: number) => (idx % 2 === 0 ? -8 : 8),
        scale: 0.94,
        duration: 0.75,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.about-panels-grid',
          start: 'top 78%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-10 py-24 lg:py-32 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Chapter Header */}
        <div className="about-heading max-w-3xl mb-14">
          <p className="text-xs font-mono-tech tracking-[0.24em] text-[#22d3ee] mb-3">
            CHAPTER 01 · THE CHARACTER UNIVERSE
          </p>
          <h2 className="font-display text-[clamp(2.75rem,6vw,4.75rem)] leading-[0.95] text-white text-balance">
            ARCHITECTING SOFTWARE. MENTORING ENGINEERS.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Stage: Dual Comic Cutout Composition */}
          <div className="lg:col-span-5 relative flex flex-col items-center">
            <div className="relative w-full max-w-[400px] min-h-[420px] sm:min-h-[480px] flex items-end justify-center">
              {/* Background Comic Studio Frame with Thinking Pose */}
              <div className="about-character-secondary absolute -top-2 -left-2 sm:left-0 w-44 sm:w-52 aspect-[366/400] metal-panel p-2.5 -rotate-3 overflow-hidden z-0">
                <div className="absolute inset-0 comic-halftone-dark opacity-40 pointer-events-none" />
                <img
                  src={POSES.thinking}
                  alt="Vimal thinking and designing software architecture"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="relative z-10 w-full h-full object-contain opacity-90"
                />
              </div>

              {/* Foreground Main Character Cutout (Adjusting Sunglasses) */}
              <div className="about-character-primary relative z-10 ml-14 sm:ml-24 w-[250px] sm:w-[300px] aspect-[371/394]">
                <CharacterCutout
                  src={POSES.glasses}
                  alt="Vimal adjusting sunglasses in the comic studio"
                  depthIntensity={16}
                  silhouetteOffset
                  rimGlow
                />
              </div>
            </div>

            {/* Clean unboxed studio caption */}
            <div className="mt-6 w-full max-w-[400px] border-t border-slate-300/15 pt-4 flex items-center justify-between text-xs font-mono-tech text-slate-400">
              <span>ROLE · FULL STACK &amp; TRAINING</span>
              <span className="text-[#22d3ee]">CHAPTER 01</span>
            </div>
          </div>

          {/* Right Stage: 4 Floating 3D Comic Panels */}
          <div
            className="lg:col-span-7 about-panels-grid grid grid-cols-1 sm:grid-cols-2 gap-5"
            style={{ perspective: '1200px' }}
          >
            {ABOUT_CHAPTERS.map((chapter) => {
              const isSelected = activeId === chapter.id;
              return (
                <article
                  key={chapter.id}
                  onMouseEnter={() => setActiveId(chapter.id)}
                  onClick={() => setActiveId(chapter.id)}
                  className={`about-comic-panel relative p-6 sm:p-7 rounded-lg transition-[transform,border-color,box-shadow] duration-200 cursor-pointer ${
                    isSelected
                      ? 'metal-panel metal-panel-active -translate-y-1'
                      : 'metal-panel hover:-translate-y-0.5'
                  }`}
                >
                  {/* Subtle comic halftone corner accent */}
                  <div
                    aria-hidden="true"
                    className="absolute top-0 right-0 w-24 h-24 comic-halftone opacity-25 pointer-events-none rounded-tr-lg"
                  />

                  <div className="flex items-center justify-between text-xs font-mono-tech text-slate-400 mb-3">
                    <span className="text-[#22d3ee]">{chapter.index}</span>
                    <span>{chapter.title}</span>
                  </div>

                  <h3 className="text-lg font-semibold text-white mb-2.5 leading-snug">
                    {chapter.headline}
                  </h3>

                  <p className="text-sm text-slate-300 leading-relaxed mb-5">
                    {chapter.body}
                  </p>

                  <div className="pt-3 border-t border-slate-300/10 text-xs font-mono-tech text-slate-400">
                    {chapter.focus}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
