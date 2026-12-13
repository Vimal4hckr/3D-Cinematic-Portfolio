import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Code2, Database, Globe, BarChart3, Cpu } from 'lucide-react';
import { POSES, SKILL_CATEGORIES, SkillCategory } from '../data/portfolioData';
import { CharacterCutout } from './CharacterCutout';

gsap.registerPlugin(ScrollTrigger);

interface SkillsSectionProps {
  onSelectAccent: (hexColor: string) => void;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  programming: <Code2 className="w-5 h-5" />,
  'web-development': <Globe className="w-5 h-5" />,
  database: <Database className="w-5 h-5" />,
  'data-analytics': <BarChart3 className="w-5 h-5" />,
  'ai-ml': <Cpu className="w-5 h-5" />,
};

export const SkillsSection: React.FC<SkillsSectionProps> = ({ onSelectAccent }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCatId, setActiveCatId] = useState<string>(SKILL_CATEGORIES[0].id);

  const activeCategory =
    SKILL_CATEGORIES.find((c) => c.id === activeCatId) || SKILL_CATEGORIES[0];

  const handleActivate = (cat: SkillCategory) => {
    setActiveCatId(cat.id);
    onSelectAccent(cat.accentHue);
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.skills-header', {
        opacity: 0,
        y: 32,
        duration: 0.7,
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          once: true,
        },
      });

      gsap.from('.skill-3d-panel', {
        opacity: 0,
        y: 50,
        scale: 0.92,
        rotateX: 16,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.skills-grid',
          start: 'top 78%',
          once: true,
        },
      });

      gsap.from('.skills-character', {
        opacity: 0,
        x: 40,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 70%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative z-10 py-24 lg:py-32 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Header + Active Dimension Readout */}
        <div className="skills-header flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-mono-tech tracking-[0.24em] text-[#22d3ee] mb-3">
              CHAPTER 02 · THE TECHNOLOGY DIMENSION
            </p>
            <h2 className="font-display text-[clamp(2.75rem,6vw,4.75rem)] leading-[0.95] text-white text-balance">
              FULL STACK ENGINEERING &amp; ANALYTICAL TOOLKIT
            </h2>
          </div>

          {/* Interactive Category Selector Tabs */}
          <div
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#06141a] border border-slate-300/15 rounded-lg"
            role="tablist"
            aria-label="Skill categories"
          >
            {SKILL_CATEGORIES.map((cat) => {
              const selected = cat.id === activeCatId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleActivate(cat)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee] ${
                    selected
                      ? 'bg-[#22d3ee] text-[#030b0e] font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {cat.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive 3D Floating Panels Grid + Character Cutout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div
            className="lg:col-span-8 skills-grid grid grid-cols-1 sm:grid-cols-2 gap-5"
            style={{ perspective: '1200px' }}
          >
            {SKILL_CATEGORIES.map((cat, idx) => {
              const isSelected = cat.id === activeCatId;
              const isSpanFull = idx === SKILL_CATEGORIES.length - 1;
              return (
                <div
                  key={cat.id}
                  onMouseEnter={() => handleActivate(cat)}
                  onClick={() => handleActivate(cat)}
                  className={`skill-3d-panel relative p-6 rounded-lg transition-[transform,border-color,box-shadow] duration-200 cursor-pointer ${
                    isSpanFull ? 'sm:col-span-2' : ''
                  } ${
                    isSelected
                      ? 'metal-panel metal-panel-active -translate-y-1'
                      : 'metal-panel hover:-translate-y-0.5'
                  }`}
                >
                  {/* Top row: Icon & Category Code */}
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div
                      className={`w-10 h-10 rounded-md flex items-center justify-center border transition-transform duration-300 ${
                        isSelected
                          ? 'border-[#22d3ee]/60 bg-[#22d3ee]/15 text-[#22d3ee] rotate-6'
                          : 'border-slate-300/15 bg-[#041015] text-slate-300'
                      }`}
                    >
                      {CATEGORY_ICONS[cat.id]}
                    </div>
                    <span className="text-xs font-mono-tech tracking-wider text-slate-400">
                      {cat.code}
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold text-white mb-1.5">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-slate-400 mb-5 leading-relaxed">
                    {cat.subtitle}
                  </p>

                  {/* Skill items as clean architectural matrix cells (no invented %) */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 border-t border-slate-300/10">
                    {cat.skills.map((skill, sIdx) => (
                      <React.Fragment key={skill}>
                        <span
                          className={`text-sm font-mono-tech transition-colors ${
                            isSelected ? 'text-[#e2f8fc]' : 'text-slate-200'
                          }`}
                        >
                          {skill}
                        </span>
                        {sIdx < cat.skills.length - 1 && (
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Active Holographic Brief + Seated Cutout */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="metal-panel metal-panel-active p-6 rounded-lg">
              <p className="text-xs font-mono-tech tracking-[0.2em] text-[#22d3ee] mb-2">
                ACTIVE DIMENSION · {activeCategory.title.toUpperCase()}
              </p>
              <p className="text-sm text-slate-200 leading-relaxed mb-4">
                {activeCategory.application}
              </p>
              <div className="flex items-center justify-between text-xs font-mono-tech text-slate-400 pt-3 border-t border-slate-300/10">
                <span>STACK MODULES</span>
                <span className="text-white tabular-nums">
                  {activeCategory.skills.length} CORE TECHNOLOGIES
                </span>
              </div>
            </div>

            <div className="skills-character relative flex justify-center pt-2">
              <div className="w-[240px] sm:w-[270px] aspect-[374/398]">
                <CharacterCutout
                  src={POSES.rock}
                  alt="Vimal seated in the technology dimension"
                  depthIntensity={14}
                  silhouetteOffset
                  rimGlow
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
