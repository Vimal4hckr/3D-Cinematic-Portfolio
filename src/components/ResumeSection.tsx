import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Award,
  Briefcase,
  Code2,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  Mail,
  Phone,
  Sparkles,
} from 'lucide-react';
import {
  POSES,
  RESUME_DATA,
  RESUME_DOWNLOAD_FILENAME,
  RESUME_PDF_URL,
} from '../data/portfolioData';
import { CharacterCutout } from './CharacterCutout';
import { MagneticButton } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

type ResumeTab = 'dossier' | 'pdf';

export const ResumeSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [viewMode, setViewMode] = useState<ResumeTab>('dossier');

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.resume-header', {
        opacity: 0,
        y: 32,
        duration: 0.7,
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          once: true,
        },
      });

      gsap.from('.resume-stage-card', {
        opacity: 0,
        y: 44,
        rotateX: 10,
        scale: 0.96,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.resume-stage-card',
          start: 'top 80%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="resume"
      ref={sectionRef}
      className="relative z-10 py-24 lg:py-32 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header + Primary PDF Actions */}
        <div className="resume-header flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-mono-tech tracking-[0.24em] text-[#22d3ee] mb-3">
              CHAPTER 05 · PROFESSIONAL ARCHIVE
            </p>
            <h2 className="font-display text-[clamp(2.75rem,6vw,4.75rem)] leading-[0.95] text-white mb-3 text-balance">
              MY PROFESSIONAL JOURNEY
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Explore my professional experience, technical expertise, and achievements.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            <a
              href={RESUME_PDF_URL}
              download={RESUME_DOWNLOAD_FILENAME}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold bg-[#22d3ee] text-[#030b0e] hover:bg-[#67e8f9] rounded-md transition-colors shadow-[0_12px_32px_-8px_rgba(34,211,238,0.4)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Download className="w-4 h-4" />
              <span>Download Resume</span>
            </a>

            <MagneticButton
              href={RESUME_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
            >
              <ExternalLink className="w-4 h-4" />
              <span>View Resume</span>
            </MagneticButton>
          </div>
        </div>

        {/* 3D Floating Resume Presentation Stage */}
        <div
          className="resume-stage-card grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          style={{ perspective: '1400px' }}
        >
          {/* Left Rail: Identity Dossier + Cutout + Mode Switcher */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="metal-panel metal-panel-active p-6 rounded-xl relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-0 comic-halftone-dark opacity-30 pointer-events-none"
              />
              <div className="relative z-10 flex items-center gap-4 mb-5">
                <div className="w-20 h-24 shrink-0 rounded-lg bg-[#041116] border border-slate-300/15 p-1 overflow-hidden">
                  <CharacterCutout
                    src={POSES.crossed}
                    alt="Vimal R — Software Engineer"
                    depthIntensity={8}
                    silhouetteOffset={false}
                    rimGlow
                  />
                </div>
                <div>
                  <h3 className="font-display text-3xl text-white tracking-wide">
                    {RESUME_DATA.name}
                  </h3>
                  <p className="text-xs text-[#22d3ee] font-mono-tech leading-relaxed mt-1">
                    {RESUME_DATA.headline}
                  </p>
                </div>
              </div>

              <p className="relative z-10 text-xs sm:text-sm text-slate-300 leading-relaxed mb-5">
                {RESUME_DATA.summary}
              </p>

              {/* Verified Contact & Profiles */}
              <div className="relative z-10 space-y-2.5 pt-4 border-t border-slate-300/15 text-xs font-mono-tech text-slate-300">
                <a
                  href={`mailto:${RESUME_DATA.contact.email}`}
                  className="flex items-center gap-2.5 hover:text-[#22d3ee] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#22d3ee] shrink-0" />
                  <span className="truncate">{RESUME_DATA.contact.email}</span>
                </a>
                <a
                  href={`tel:${RESUME_DATA.contact.phone}`}
                  className="flex items-center gap-2.5 hover:text-[#22d3ee] transition-colors tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-[#22d3ee] shrink-0" />
                  <span>{RESUME_DATA.contact.phone}</span>
                </a>
                <div className="flex items-center justify-between pt-2 border-t border-slate-300/10">
                  <a
                    href={RESUME_DATA.contact.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-200 hover:text-[#22d3ee] transition-colors"
                  >
                    GitHub · {RESUME_DATA.contact.githubHandle}
                  </a>
                  <a
                    href={RESUME_DATA.contact.leetcodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-200 hover:text-[#22d3ee] transition-colors"
                  >
                    LeetCode · {RESUME_DATA.contact.leetcodeHandle}
                  </a>
                </div>
              </div>
            </div>

            {/* Education & Certifications Card */}
            <div className="metal-panel p-6 rounded-xl space-y-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono-tech text-[#22d3ee] mb-2">
                  <GraduationCap className="w-4 h-4" />
                  <span>EDUCATION</span>
                </div>
                <h4 className="text-sm font-semibold text-white">
                  {RESUME_DATA.education.degree}
                </h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  {RESUME_DATA.education.institution}
                </p>
                <p className="text-xs font-mono-tech text-[#22d3ee] mt-1 tabular-nums">
                  {RESUME_DATA.education.score}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-300/10">
                <div className="flex items-center gap-2 text-xs font-mono-tech text-[#22d3ee] mb-2.5">
                  <Award className="w-4 h-4" />
                  <span>CERTIFICATIONS</span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {RESUME_DATA.certifications.map((cert) => (
                    <li key={cert} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[#22d3ee]">
                        ·
                      </span>
                      <span>{cert}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>

          {/* Right Main Presentation: Interactive Dossier OR Embedded PDF Preview */}
          <div className="lg:col-span-8 metal-panel rounded-xl overflow-hidden">
            {/* Top Mode Toolbar */}
            <div className="px-6 py-4 bg-[#051217] border-b border-slate-300/15 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs font-mono-tech text-slate-300">
                <FileText className="w-4 h-4 text-[#22d3ee]" />
                <span>VERIFIED CURRICULUM VITAE</span>
              </div>

              <div
                className="flex items-center gap-1 p-1 bg-[#030b0e] border border-slate-300/15 rounded-lg"
                role="tablist"
                aria-label="Resume presentation mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'dossier'}
                  onClick={() => setViewMode('dossier')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    viewMode === 'dossier'
                      ? 'bg-[#22d3ee] text-[#030b0e] font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Interactive Dossier
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'pdf'}
                  onClick={() => setViewMode('pdf')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    viewMode === 'pdf'
                      ? 'bg-[#22d3ee] text-[#030b0e] font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  PDF Preview
                </button>
              </div>
            </div>

            {viewMode === 'dossier' ? (
              <div className="p-6 sm:p-8 space-y-8">
                {/* Experience */}
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono-tech tracking-wider text-[#22d3ee] mb-4">
                    <Briefcase className="w-4 h-4" />
                    <span>PROFESSIONAL EXPERIENCE</span>
                  </div>
                  <div className="space-y-6">
                    {RESUME_DATA.experience.map((exp) => (
                      <div
                        key={`${exp.role}-${exp.period}`}
                        className="pb-6 border-b border-slate-300/10 last:border-b-0 last:pb-0"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                          <h4 className="text-base sm:text-lg font-semibold text-white">
                            {exp.role}{' '}
                            <span className="text-slate-400 font-normal">
                              · {exp.organization}
                            </span>
                          </h4>
                          <span className="text-xs font-mono-tech text-[#22d3ee] tabular-nums">
                            {exp.period}
                          </span>
                        </div>
                        <ul className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                          {exp.bullets.map((bullet) => (
                            <li key={bullet} className="flex items-start gap-2.5">
                              <span aria-hidden="true" className="text-[#22d3ee] mt-0.5">
                                —
                              </span>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Resume Projects */}
                <div className="pt-6 border-t border-slate-300/15">
                  <div className="flex items-center gap-2 text-xs font-mono-tech tracking-wider text-[#22d3ee] mb-4">
                    <Layers className="w-4 h-4" />
                    <span>KEY AI/ML &amp; BACKEND PROJECTS</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {RESUME_DATA.projects.map((proj) => (
                      <div
                        key={proj.title}
                        className="p-5 rounded-lg bg-[#041116] border border-slate-300/12 flex flex-col justify-between"
                      >
                        <div>
                          <h4 className="text-sm sm:text-base font-semibold text-white mb-1">
                            {proj.title}
                          </h4>
                          <p className="text-[11px] font-mono-tech text-[#22d3ee] mb-3">
                            {proj.stack}
                          </p>
                          <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                            {proj.bullets.map((b) => (
                              <li key={b} className="flex items-start gap-2">
                                <span aria-hidden="true" className="text-slate-500">
                                  ·
                                </span>
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Technical Skills Matrix */}
                <div className="pt-6 border-t border-slate-300/15">
                  <div className="flex items-center gap-2 text-xs font-mono-tech tracking-wider text-[#22d3ee] mb-4">
                    <Code2 className="w-4 h-4" />
                    <span>TECHNICAL SKILLS</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {RESUME_DATA.technicalSkills.map((group) => (
                      <div
                        key={group.label}
                        className="p-4 rounded-lg bg-[#041116] border border-slate-300/10"
                      >
                        <div className="text-xs font-mono-tech text-slate-400 mb-1.5">
                          {group.label.toUpperCase()}
                        </div>
                        <div className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                          {group.items.join(' · ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Achievements & Interests */}
                <div className="pt-6 border-t border-slate-300/15">
                  <div className="flex items-center gap-2 text-xs font-mono-tech tracking-wider text-[#22d3ee] mb-3">
                    <Sparkles className="w-4 h-4" />
                    <span>ACHIEVEMENTS &amp; INTERESTS</span>
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {RESUME_DATA.achievements.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span aria-hidden="true" className="text-[#22d3ee] mt-0.5">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              /* Responsive Embedded PDF Preview with graceful fallback */
              <div className="p-4 sm:p-6 bg-[#030b0e]">
                <div className="w-full h-[580px] sm:h-[720px] rounded-lg border border-slate-300/15 overflow-hidden bg-[#06141a]">
                  <object
                    data={`${RESUME_PDF_URL}#view=FitH`}
                    type="application/pdf"
                    className="w-full h-full"
                    aria-label="Vimal R Resume PDF Preview"
                  >
                    <iframe
                      src={`${RESUME_PDF_URL}#view=FitH`}
                      title="Vimal R Resume PDF Preview"
                      className="w-full h-full border-0"
                    />
                  </object>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                  <span>
                    If your browser blocks inline PDF viewing, open or download the document directly.
                  </span>
                  <div className="flex items-center gap-4 font-mono-tech">
                    <a
                      href={RESUME_PDF_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#22d3ee] hover:text-white transition-colors"
                    >
                      Open in New Tab
                    </a>
                    <a
                      href={RESUME_PDF_URL}
                      download={RESUME_DOWNLOAD_FILENAME}
                      className="text-slate-200 hover:text-[#22d3ee] transition-colors"
                    >
                      Download PDF
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
