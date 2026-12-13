import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Mail, X, CheckCircle2 } from 'lucide-react';
import { CONTACT_EMAIL, POSES, PROJECTS, ProjectItem } from '../data/portfolioData';
import { CharacterCutout } from './CharacterCutout';
import { ProjectPreviewVisual } from './ProjectPreviewVisual';

gsap.registerPlugin(ScrollTrigger);

export const ProjectsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();

    // Desktop: Pinned horizontal 3D exhibition gallery camera glide
    mm.add('(min-width: 1024px)', () => {
      const getScrollAmount = () => -(track.scrollWidth - window.innerWidth + 160);

      const tween = gsap.to(track, {
        x: getScrollAmount,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(1200, track.scrollWidth - window.innerWidth + 400)}`,
          pin: true,
          scrub: 0.85,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(
              PROJECTS.length - 1,
              Math.floor(self.progress * PROJECTS.length)
            );
            setActiveIndex(idx);
          },
        },
      });

      return () => {
        tween.kill();
      };
    });

    // Mobile/Tablet: Staggered depth card entrances
    mm.add('(max-width: 1023px)', () => {
      gsap.from('.project-exhibit-card', {
        opacity: 0,
        y: 36,
        duration: 0.65,
        stagger: 0.12,
        scrollTrigger: {
          trigger: track,
          start: 'top 80%',
          once: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  // Close modal on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative z-10 py-20 lg:py-0 lg:min-h-screen flex flex-col justify-center overflow-hidden"
    >
      <div className="max-w-7xl w-full mx-auto px-6 lg:pt-20 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-mono-tech tracking-[0.24em] text-[#22d3ee] mb-2">
            CHAPTER 03 · THE 3D PROJECT GALLERY
          </p>
          <h2 className="font-display text-[clamp(2.75rem,5.5vw,4.5rem)] leading-[0.95] text-white text-balance">
            EXHIBITION HALL OF ENGINEERED SYSTEMS
          </h2>
        </div>

        {/* Active Exhibition Indicator + Pose Thumbnail */}
        <div className="flex items-center gap-4">
          <div className="text-right font-mono-tech text-xs text-slate-400">
            <div className="text-white tabular-nums">
              EXHIBIT 0{activeIndex + 1} / 0{PROJECTS.length}
            </div>
            <div className="text-[#22d3ee]">SCROLL TO EXPLORE</div>
          </div>
          <div className="hidden sm:block w-14 h-16 metal-panel p-1 rounded overflow-hidden">
            <img
              src={POSES.side}
              alt="Vimal exhibition guide"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      </div>

      {/* Horizontal Scroll Gallery on Desktop / Responsive Stack on Mobile */}
      <div className="w-full overflow-visible">
        <div
          ref={trackRef}
          className="px-6 lg:px-16 flex flex-col lg:flex-row gap-6 lg:gap-8 lg:w-max items-stretch"
          style={{ perspective: '1400px' }}
        >
          {PROJECTS.map((project, idx) => {
            const isProminent = idx === activeIndex;
            return (
              <article
                key={project.id}
                onClick={() => setSelectedProject(project)}
                className={`project-exhibit-card group relative w-full lg:w-[440px] shrink-0 rounded-xl p-6 flex flex-col justify-between transition-[transform,border-color,box-shadow] duration-300 cursor-pointer ${
                  isProminent
                    ? 'metal-panel metal-panel-active lg:scale-[1.02]'
                    : 'metal-panel hover:border-[#22d3ee]/45'
                }`}
              >
                <div>
                  {/* Clean unboxed metadata row */}
                  <div className="flex items-center justify-between text-xs font-mono-tech text-slate-400 mb-3">
                    <span className="text-[#22d3ee]">{project.index}</span>
                    <span>{project.category}</span>
                  </div>

                  {/* Interactive Exhibition Frame Preview */}
                  <div className="relative h-44 w-full rounded-lg border border-slate-300/15 overflow-hidden mb-5 bg-[#041116]">
                    <ProjectPreviewVisual type={project.previewType} />
                    {/* Subtle Character Cutout cameo in bottom-right of exhibition frame */}
                    <img
                      src={project.pose}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="hidden sm:block absolute -right-2 -bottom-2 w-20 h-24 object-contain opacity-30 group-hover:opacity-65 transition-opacity pointer-events-none"
                    />
                  </div>

                  <h3 className="text-xl font-semibold text-white group-hover:text-[#22d3ee] transition-colors mb-2">
                    {project.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed mb-5">
                    {project.summary}
                  </p>
                </div>

                <div>
                  {/* Unboxed typographic stack list */}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono-tech text-slate-400 pb-4 border-b border-slate-300/10 mb-4">
                    {project.stack.map((tech, tIdx) => (
                      <React.Fragment key={tech}>
                        <span className="text-slate-200">{tech}</span>
                        {tIdx < project.stack.length - 1 && (
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold text-[#22d3ee]">
                    <span>Inspect Architecture</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Exhibition Lightbox Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-[#010608]/88 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="metal-panel metal-panel-active max-w-3xl w-full rounded-xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <div className="text-xs font-mono-tech text-[#22d3ee] mb-1">
                  EXHIBIT {selectedProject.index} · {selectedProject.category.toUpperCase()}
                </div>
                <h3
                  id="modal-project-title"
                  className="font-display text-3xl sm:text-4xl text-white tracking-wide"
                >
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="w-10 h-10 rounded-md border border-slate-300/20 flex items-center justify-center text-slate-300 hover:text-white hover:border-[#22d3ee] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
              <div className="md:col-span-7 h-52 rounded-lg border border-slate-300/15 overflow-hidden">
                <ProjectPreviewVisual type={selectedProject.previewType} />
              </div>
              <div className="md:col-span-5 flex items-center justify-center bg-[#041116] rounded-lg border border-slate-300/15 p-3">
                <div className="w-36 h-44">
                  <CharacterCutout
                    src={selectedProject.pose}
                    alt={`${selectedProject.title} showcase`}
                    depthIntensity={10}
                    silhouetteOffset={false}
                    rimGlow
                  />
                </div>
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed mb-6">
              {selectedProject.description}
            </p>

            <div className="mb-6">
              <h4 className="text-xs font-mono-tech tracking-widest text-slate-400 mb-3">
                KEY SYSTEM CAPABILITIES
              </h4>
              <ul className="space-y-2.5">
                {selectedProject.highlights.map((hl) => (
                  <li key={hl} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-[#22d3ee] shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-slate-300/15">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tech text-slate-300">
                {selectedProject.stack.map((tech, idx) => (
                  <React.Fragment key={tech}>
                    <span>{tech}</span>
                    {idx < selectedProject.stack.length - 1 && (
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>

              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
                  `Project Walkthrough Request: ${selectedProject.title}`
                )}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#22d3ee] text-[#030b0e] hover:bg-[#67e8f9] rounded-md transition-colors whitespace-nowrap"
              >
                <Mail className="w-4 h-4" />
                <span>Request Walkthrough / Code</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
