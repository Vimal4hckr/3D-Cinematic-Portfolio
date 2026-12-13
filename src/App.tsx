import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { UniverseCanvas, UniverseRuntimeState } from './components/UniverseCanvas';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { TimelineSection } from './components/TimelineSection';
import { ResumeSection } from './components/ResumeSection';
import { ReviewsSection } from './components/ReviewsSection';
import { ContactSection } from './components/ContactSection';
import { AdminReviewsModal } from './components/AdminReviewsModal';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = [
  'hero',
  'about',
  'skills',
  'projects',
  'journey',
  'resume',
  'reviews',
  'contact',
];

export default function App() {
  const [activeSection, setActiveSection] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const runtimeRef = useRef<UniverseRuntimeState>({
    scrollProgress: 0,
    mouseX: 0,
    mouseY: 0,
    activeSection: 0,
    activeSkillColor: '#22d3ee',
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMqChange);

    // Lenis smooth scroll synced with GSAP ScrollTrigger
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !mq.matches,
    });
    lenisRef.current = lenis;

    const updateScrollState = () => {
      ScrollTrigger.update();
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      runtimeRef.current.scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    lenis.on('scroll', updateScrollState);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    // Pointer tracking for 3D camera parallax
    const onPointerMove = (e: PointerEvent) => {
      runtimeRef.current.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      runtimeRef.current.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Active section observer for navbar & 3D scene awareness
    const observers: IntersectionObserver[] = [];
    SECTION_IDS.forEach((id, idx) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(idx);
              runtimeRef.current.activeSection = idx;
            }
          });
        },
        { threshold: 0.3 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => {
      mq.removeEventListener('change', onMqChange);
      window.removeEventListener('pointermove', onPointerMove);
      observers.forEach((o) => o.disconnect());
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleNavigate = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleSelectAccent = useCallback((hexColor: string) => {
    runtimeRef.current.activeSkillColor = hexColor;
  }, []);

  return (
    <div className="relative min-h-screen bg-[#030b0e] text-[#f4f7f8]">
      {/* Persistent 3D Comic Universe Background */}
      <UniverseCanvas runtimeRef={runtimeRef} reducedMotion={reducedMotion} />

      {/* Top 3-Zone Navigation */}
      <Navbar activeSection={activeSection} onNavigate={handleNavigate} />

      {/* Scrollable Continuous Cinematic Chapters */}
      <main className="relative z-10">
        <HeroSection onNavigate={handleNavigate} />
        <AboutSection />
        <SkillsSection onSelectAccent={handleSelectAccent} />
        <ProjectsSection />
        <TimelineSection />
        <ResumeSection />
        <ReviewsSection onOpenAdmin={() => setAdminOpen(true)} />
        <ContactSection />
      </main>

      {/* Secure Admin Moderation Modal */}
      <AdminReviewsModal open={adminOpen} onClose={() => setAdminOpen(false)} />
    </div>
  );
}
