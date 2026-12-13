import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, Copy, Mail, Send, ArrowUpRight } from 'lucide-react';
import {
  CONTACT_EMAIL,
  GITHUB_URL,
  LEETCODE_URL,
  POSES,
  RESUME_PDF_URL,
} from '../data/portfolioData';
import { CharacterCutout } from './CharacterCutout';
import { MagneticButton } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

export const ContactSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [messageText, setMessageText] = useState('');

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 72%',
          once: true,
        },
      });

      tl.from('.contact-spotlight', { opacity: 0, scale: 0.85, duration: 0.7 })
        .from('.contact-character', { opacity: 0, y: 45, duration: 0.8, ease: 'power3.out' }, '-=0.4')
        .from('.contact-headline', { opacity: 0, y: 28, duration: 0.65 }, '-=0.5')
        .from('.contact-subtext', { opacity: 0, y: 18, duration: 0.5 }, '-=0.35')
        .from('.contact-actions', { opacity: 0, y: 16, duration: 0.5 }, '-=0.3');
    }, section);

    return () => ctx.revert();
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.location.href = `mailto:${CONTACT_EMAIL}`;
    }
  };

  const handleSendMailto = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = senderName.trim()
      ? `Portfolio Inquiry from ${senderName.trim()}`
      : 'Portfolio Inquiry';
    const body = messageText.trim() || 'Hi Vimal, I would like to connect regarding a project or opportunity.';
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative z-10 min-h-screen pt-24 pb-16 flex flex-col justify-between overflow-hidden"
    >
      {/* Dramatic overhead stage spotlight */}
      <div
        aria-hidden="true"
        className="contact-spotlight pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[520px] opacity-40"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(34,211,238,0.28) 0%, rgba(20,184,166,0.08) 45%, transparent 75%)',
        }}
      />

      <div className="max-w-7xl w-full mx-auto px-6 my-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Relaxed Character Cutout on Metallic Reflective Floor */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
          <div className="contact-character relative z-10 w-[270px] sm:w-[320px] aspect-[395/379]">
            <CharacterCutout
              src={POSES.relaxed}
              alt="Vimal in relaxed closing scene pose"
              depthIntensity={18}
              floatAnimation
              silhouetteOffset
              rimGlow
            />
          </div>

          {/* Metallic reflective stage floor disc */}
          <div
            aria-hidden="true"
            className="w-[320px] sm:w-[400px] h-14 -mt-4 rounded-[100%] border border-slate-300/20"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(34,211,238,0.22) 0%, rgba(10,27,34,0.85) 55%, transparent 80%)',
            }}
          />
        </div>

        {/* Right Column: Final Cinematic Message & Actions */}
        <div className="lg:col-span-7 flex flex-col items-start text-left">
          <p className="text-xs font-mono-tech tracking-[0.24em] text-[#22d3ee] mb-3">
            FINAL SCENE · COLLABORATION &amp; TRAINING
          </p>

          <h2 className="contact-headline font-display text-[clamp(3rem,6.5vw,5.5rem)] leading-[0.92] text-white mb-5 text-balance">
            LET&apos;S BUILD SOMETHING EXTRAORDINARY.
          </h2>

          <p className="contact-subtext text-base sm:text-xl text-slate-300 leading-relaxed max-w-xl mb-8 text-balance">
            Have an idea, project, or opportunity? Let&apos;s turn it into something meaningful.
          </p>

          <div className="contact-actions flex flex-wrap items-center gap-3.5 mb-8">
            <MagneticButton
              variant="primary"
              onClick={() => setComposerOpen((prev) => !prev)}
            >
              <Send className="w-4 h-4" />
              <span>Let&apos;s Connect</span>
            </MagneticButton>

            <MagneticButton
              variant="secondary"
              href={`mailto:${CONTACT_EMAIL}`}
            >
              <Mail className="w-4 h-4" />
              <span>Email</span>
            </MagneticButton>

            <MagneticButton
              variant="secondary"
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>GitHub</span>
              <ArrowUpRight className="w-4 h-4" />
            </MagneticButton>

            <MagneticButton
              variant="secondary"
              href={LEETCODE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>LeetCode</span>
              <ArrowUpRight className="w-4 h-4" />
            </MagneticButton>
          </div>

          {/* Direct Email Copy Strip */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono-tech text-slate-400 mb-6">
            <span>DIRECT MAIL · {CONTACT_EMAIL}</span>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 text-[#22d3ee] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee] rounded px-1.5 py-0.5"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Address</span>
                </>
              )}
            </button>
          </div>

          {/* Interactive Message Composer Drawer */}
          {composerOpen && (
            <form
              onSubmit={handleSendMailto}
              className="metal-panel metal-panel-active w-full max-w-xl p-6 rounded-xl space-y-4"
            >
              <div className="flex items-center justify-between text-xs font-mono-tech text-[#22d3ee]">
                <span>COMPOSE DIRECT INQUIRY</span>
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#041116] border border-slate-300/20 rounded-md text-white placeholder:text-slate-500 focus:outline-none focus:border-[#22d3ee]"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Project or Training Inquiry
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Share your project idea, full-stack build, or technical training need..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#041116] border border-slate-300/20 rounded-md text-white placeholder:text-slate-500 focus:outline-none focus:border-[#22d3ee]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#22d3ee] text-[#030b0e] hover:bg-[#67e8f9] rounded-md transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>Open in Email Client</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Quiet Editorial Footer */}
      <footer className="max-w-7xl w-full mx-auto px-6 pt-8 border-t border-slate-300/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <span>© {new Date().getFullYear()} Vimal · Full Stack Developer &amp; Technical Trainer</span>
        <div className="flex items-center gap-5 font-mono-tech">
          <a href="#resume" className="hover:text-[#22d3ee] transition-colors">
            Resume
          </a>
          <a
            href={RESUME_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#22d3ee] transition-colors"
          >
            PDF
          </a>
          <a href="#reviews" className="hover:text-[#22d3ee] transition-colors">
            Reviews
          </a>
          <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-[#22d3ee] transition-colors">
            {CONTACT_EMAIL}
          </a>
        </div>
      </footer>
    </section>
  );
};
