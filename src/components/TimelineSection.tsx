import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { POSES, TIMELINE_ENTRIES } from '../data/portfolioData';
import { CharacterCutout } from './CharacterCutout';

gsap.registerPlugin(ScrollTrigger);

export const TimelineSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const beam = beamRef.current;
    if (!section || !beam) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Scroll-scrubbed glowing metallic timeline spine beam
      gsap.fromTo(
        beam,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.timeline-spine-wrap',
            start: 'top 72%',
            end: 'bottom 68%',
            scrub: 0.6,
          },
        }
      );

      // Activate milestones one by one
      const cards = gsap.utils.toArray<HTMLElement>('.timeline-milestone');
      cards.forEach((card, idx) => {
        gsap.from(card, {
          opacity: 0,
          y: 40,
          scale: 0.96,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 80%',
            onEnter: () => setActiveStep(idx),
            onEnterBack: () => setActiveStep(idx),
          },
        });
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="relative z-10 py-24 lg:py-32 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-3xl mb-16">
          <p className="text-xs font-mono-tech tracking-[0.24em] text-[#22d3ee] mb-3">
            CHAPTER 04 · EXPERIENCE &amp; EDUCATION
          </p>
          <h2 className="font-display text-[clamp(2.75rem,6vw,4.75rem)] leading-[0.95] text-white text-balance">
            THE ENGINEERING &amp; TRAINING TIMELINE
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Character Appearances Framed for Training & Learning */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 flex flex-col gap-6">
            <div className="metal-panel p-5 rounded-xl flex items-center gap-4">
              <div className="w-24 h-32 shrink-0">
                <CharacterCutout
                  src={activeStep < 2 ? POSES.crossed : POSES.backpack}
                  alt="Vimal — Engineering and Training Milestone"
                  depthIntensity={10}
                  silhouetteOffset
                  rimGlow
                />
              </div>
              <div>
                <div className="text-xs font-mono-tech text-[#22d3ee] mb-1">
                  ACTIVE MILESTONE
                </div>
                <div className="text-base font-semibold text-white leading-snug mb-1">
                  {TIMELINE_ENTRIES[activeStep]?.role}
                </div>
                <div className="text-xs text-slate-400">
                  {TIMELINE_ENTRIES[activeStep]?.period}
                </div>
              </div>
            </div>

            {/* Secondary Comic Cutout Card */}
            <div className="hidden lg:flex metal-panel p-6 rounded-xl flex-col items-center text-center">
              <div className="w-48 aspect-[334/392] mb-4">
                <CharacterCutout
                  src={POSES.backpack}
                  alt="Vimal continuous learning journey with backpack"
                  depthIntensity={14}
                  silhouetteOffset
                  rimGlow
                />
              </div>
              <p className="text-xs font-mono-tech text-slate-400 tracking-wider">
                CONTINUOUS LEARNING · TECHNICAL TRAINING
              </p>
            </div>
          </div>

          {/* Right Column: Glowing Spine + Sequential Milestone Cards */}
          <div className="lg:col-span-8 timeline-spine-wrap relative pl-8 sm:pl-12">
            {/* Static metallic rail */}
            <div
              aria-hidden="true"
              className="absolute left-3 sm:left-4 top-2 bottom-2 w-[2px] bg-slate-300/15"
            />
            {/* Scroll-driven glowing cyan beam */}
            <div
              ref={beamRef}
              aria-hidden="true"
              className="absolute left-3 sm:left-4 top-2 bottom-2 w-[2px] bg-[#22d3ee] origin-top shadow-[0_0_14px_rgba(34,211,238,0.85)]"
            />

            <div className="space-y-8">
              {TIMELINE_ENTRIES.map((entry, idx) => {
                const isActive = idx <= activeStep;
                return (
                  <article
                    key={entry.id}
                    onMouseEnter={() => setActiveStep(idx)}
                    className={`timeline-milestone relative metal-panel p-6 sm:p-7 rounded-xl transition-colors duration-300 ${
                      idx === activeStep ? 'metal-panel-active' : ''
                    }`}
                  >
                    {/* Glowing Connection Node on Spine */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[25px] sm:-left-[37px] top-7 w-3.5 h-3.5 rounded-full border-2 transition-colors duration-300 ${
                        isActive
                          ? 'bg-[#22d3ee] border-white shadow-[0_0_12px_rgba(34,211,238,0.9)]'
                          : 'bg-[#041116] border-slate-400/50'
                      }`}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tech mb-2.5">
                      <span className="text-[#22d3ee]">{entry.period}</span>
                      <span className="text-slate-400">{entry.type}</span>
                    </div>

                    <h3 className="text-xl font-semibold text-white mb-1">
                      {entry.role}
                    </h3>
                    <p className="text-xs font-mono-tech text-slate-400 mb-4">
                      {entry.context}
                    </p>

                    <p className="text-sm text-slate-300 leading-relaxed mb-5">
                      {entry.description}
                    </p>

                    <ul className="grid grid-cols-1 gap-2 pt-4 border-t border-slate-300/10">
                      {entry.deliverables.map((item) => (
                        <li
                          key={item}
                          className="text-xs sm:text-sm text-slate-200 flex items-start gap-2.5"
                        >
                          <span aria-hidden="true" className="text-[#22d3ee] mt-0.5">
                            —
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
