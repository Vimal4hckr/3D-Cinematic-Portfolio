import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  CheckCircle2,
  LayoutGrid,
  Quote,
  Send,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import {
  REVIEW_LIMITS,
  ReviewRecord,
  submitReview,
  subscribeApprovedReviews,
} from '../lib/reviewsService';
import { ErrorBoundary } from './ErrorBoundary';
import { ReviewEmblem3D } from './ReviewEmblem3D';

gsap.registerPlugin(ScrollTrigger);

interface ReviewsSectionProps {
  onOpenAdmin: () => void;
}

function formatReviewDate(ms: number): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

function buildLoopHalfTrack(items: ReviewRecord[]): { review: ReviewRecord; sourceIndex: number }[] {
  if (items.length === 0) return [];
  const base = items.map((review, idx) => ({ review, sourceIndex: idx + 1 }));
  const repeated: { review: ReviewRecord; sourceIndex: number }[] = [];
  const minCards = 6;
  while (repeated.length < minCards) {
    repeated.push(...base);
  }
  return repeated;
}

interface ReviewCard3DProps {
  review: ReviewRecord;
  sourceIndex: number;
  totalUnique: number;
  floatPhase: number;
}

const ReviewCard3D: React.FC<ReviewCard3DProps> = ({
  review,
  sourceIndex,
  totalUnique,
  floatPhase,
}) => {
  const cardRef = useRef<HTMLElement>(null);

  const widthClass =
    review.comment.length > 220
      ? 'w-[330px] sm:w-[420px]'
      : review.comment.length > 110
      ? 'w-[300px] sm:w-[360px]'
      : 'w-[275px] sm:w-[315px]';

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.transform = `perspective(900px) rotateX(${(-ny * 6).toFixed(2)}deg) rotateY(${(
      nx * 6
    ).toFixed(2)}deg) translateY(-4px)`;
  };

  const handleMouseLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform =
        'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    }
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`group relative shrink-0 ${widthClass} rounded-xl p-5 sm:p-6 bg-[#06151b]/95 border border-slate-300/20 hover:border-[#22d3ee]/60 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.9),0_0_24px_-12px_rgba(34,211,238,0.22)] transition-[transform,border-color,box-shadow] duration-200 flex flex-col justify-between`}
      style={{
        marginTop: floatPhase % 2 === 0 ? '0px' : '10px',
        marginBottom: floatPhase % 2 === 0 ? '10px' : '0px',
      }}
    >
      {/* Subtle Cyan Illuminated Top Edge */}
      <span
        aria-hidden="true"
        className="absolute inset-x-6 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#22d3ee]/50 to-transparent opacity-60 group-hover:opacity-100 transition-opacity"
      />

      <div>
        {/* Top Row: Quotation Mark Emblem + Star Rating */}
        <div className="flex items-center justify-between gap-3 mb-3.5">
          <div className="w-7 h-7 rounded-md bg-[#0a212a] border border-slate-300/15 flex items-center justify-center text-[#22d3ee]">
            <Quote className="w-3.5 h-3.5" />
          </div>

          <div
            className="flex items-center gap-0.5"
            aria-label={`Rated ${review.rating} out of 5 stars`}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-3.5 h-3.5 ${
                  star <= review.rating
                    ? 'text-[#22d3ee] fill-[#22d3ee]'
                    : 'text-slate-600'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Review Message */}
        <p className="text-sm text-slate-200 leading-relaxed mb-5 break-words">
          &ldquo;{review.comment}&rdquo;
        </p>
      </div>

      {/* Footer: Reviewer Name, Designation, Date & Verified Index */}
      <div className="pt-3.5 border-t border-slate-300/10 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-white truncate">
            {review.fullName}
          </div>
          {(review.profession || review.organization) && (
            <div className="text-[11px] font-mono-tech text-slate-400 truncate mt-0.5">
              {[review.profession, review.organization].filter(Boolean).join(' · ')}
            </div>
          )}
        </div>

        <div className="text-right shrink-0 font-mono-tech text-[10px] text-slate-400 tabular-nums">
          <div className="text-[#22d3ee]/85">
            #{String(sourceIndex).padStart(2, '0')}/{String(totalUnique).padStart(2, '0')}
          </div>
          <div>{formatReviewDate(review.createdAtMs)}</div>
        </div>
      </div>
    </article>
  );
};

const ReviewsContent: React.FC<ReviewsSectionProps> = ({ onOpenAdmin }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [allModalOpen, setAllModalOpen] = useState(false);

  // Submission form state
  const [fullName, setFullName] = useState('');
  const [profession, setProfession] = useState('');
  const [organization, setOrganization] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    const unsub = subscribeApprovedReviews(
      (items) => {
        setReviews(items);
        setLoading(false);
        setLoadError(null);
      },
      (err) => {
        setLoading(false);
        setLoadError(err.message || 'Unable to load approved reviews.');
      }
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 76%',
          once: true,
        },
      });

      tl.from('.reviews-backdrop', { opacity: 0, duration: 0.6 })
        .from(
          '.reviews-emblem-stage',
          { opacity: 0, y: 36, scale: 0.88, duration: 0.75, ease: 'power3.out' },
          '-=0.35'
        )
        .from('.reviews-header-block', { opacity: 0, y: 24, duration: 0.6 }, '-=0.45')
        .from(
          '.reviews-marquee-stage',
          { opacity: 0, y: 40, duration: 0.75, ease: 'power3.out' },
          '-=0.35'
        );
    }, section);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSubmitModalOpen(false);
        setAllModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const row1Half = useMemo(() => buildLoopHalfTrack(reviews), [reviews]);
  const row2Half = useMemo(() => {
    if (reviews.length < 2) return [];
    const rotated = [...reviews.slice(1), reviews[0]];
    return buildLoopHalfTrack(rotated);
  }, [reviews]);

  const handleOpenSubmitModal = () => {
    setSubmitError(null);
    setSubmitSuccess(false);
    setSubmitModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);
    setSubmitting(true);

    try {
      await submitReview({
        fullName,
        profession,
        organization,
        rating,
        comment,
        honeypot,
      });
      setSubmitSuccess(true);
      setFullName('');
      setProfession('');
      setOrganization('');
      setRating(5);
      setComment('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  const effectiveRating = hoverRating ?? rating;

  return (
    <section
      id="reviews"
      ref={sectionRef}
      className="relative z-10 py-24 lg:py-32 overflow-hidden"
    >
      {/* Subtle Ambient Section Radial Glow */}
      <div
        aria-hidden="true"
        className="reviews-backdrop pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 w-[780px] h-[460px] opacity-35"
        style={{
          background:
            'radial-gradient(ellipse at 50% 35%, rgba(34,211,238,0.22) 0%, rgba(20,184,166,0.08) 45%, transparent 75%)',
        }}
      />

      <div className="max-w-7xl mx-auto px-6">
        {/* Top Controls + Heading */}
        <div className="reviews-header-block flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-mono-tech tracking-[0.24em] text-[#22d3ee] mb-3">
              CHAPTER 06 · COMMUNITY EXHIBITION
            </p>
            <h2 className="font-display text-[clamp(2.75rem,6vw,4.75rem)] leading-[0.95] text-white mb-3 text-balance">
              WHAT PEOPLE SAY ABOUT ME
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Every connection, collaboration, and learning experience has a story. Share yours.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            <div className="text-left sm:text-right font-mono-tech text-xs mr-2">
              <div className="text-white tabular-nums">
                {reviews.length} APPROVED {reviews.length === 1 ? 'REVIEW' : 'REVIEWS'}
              </div>
              <div className="text-slate-400">CONTINUOUS COMMUNITY STREAM</div>
            </div>

            {reviews.length > 0 && (
              <button
                type="button"
                onClick={() => setAllModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#22d3ee] bg-[#07181f] border border-[#22d3ee]/35 hover:border-[#22d3ee] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>View All ({reviews.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-200 bg-[#07181f] border border-slate-300/20 hover:border-[#22d3ee]/60 hover:text-[#22d3ee] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee]"
            >
              <ShieldCheck className="w-4 h-4 text-[#22d3ee]" />
              <span>Admin Moderation</span>
            </button>
          </div>
        </div>

        {/* Centerpiece Floating 3D Review Emblem */}
        <div className="reviews-emblem-stage flex justify-center mb-16">
          <ReviewEmblem3D onClick={handleOpenSubmitModal} />
        </div>
      </div>

      {/* Full-Bleed Dual-Row Infinite Testimonial Marquee */}
      <div className="reviews-marquee-stage relative w-full">
        {loading ? (
          <div className="max-w-4xl mx-auto px-6">
            <div className="metal-panel p-8 rounded-xl text-center">
              <p className="text-xs font-mono-tech text-slate-400">
                LOADING COMMUNITY TESTIMONIALS...
              </p>
            </div>
          </div>
        ) : loadError ? (
          <div className="max-w-4xl mx-auto px-6">
            <div className="metal-panel p-8 rounded-xl border border-red-400/25">
              <p className="text-xs font-mono-tech text-red-300 mb-1">
                UNABLE TO LOAD REVIEWS
              </p>
              <p className="text-sm text-slate-300">{loadError}</p>
            </div>
          </div>
        ) : reviews.length === 0 ? (
          <div className="max-w-3xl mx-auto px-6">
            <div className="metal-panel p-8 sm:p-10 rounded-xl text-center">
              <p className="text-xs font-mono-tech text-[#22d3ee] mb-2">
                VERIFIED COMMUNITY STREAM
              </p>
              <h3 className="text-lg font-semibold text-white mb-2">
                No approved testimonials published yet
              </h3>
              <p className="text-sm text-slate-300 max-w-lg mx-auto">
                Click the floating 3D star emblem above to share your feedback. All new reviews are safely held in pending status until approved by the administrator.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Soft Left & Right Cinematic Edge Fades */}
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-24 z-20 bg-gradient-to-r from-[#030b0e] to-transparent"
            />
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-24 z-20 bg-gradient-to-l from-[#030b0e] to-transparent"
            />

            {/* ROW 1: Continuous LEFT TO RIGHT Stream */}
            <div className="marquee-row w-full overflow-hidden py-6">
              <div className="animate-marquee-ltr flex w-max will-change-transform">
                <div className="flex items-stretch gap-5 pr-5 shrink-0">
                  {row1Half.map((entry, idx) => (
                    <ReviewCard3D
                      key={`row1-a-${entry.review.id}-${idx}`}
                      review={entry.review}
                      sourceIndex={entry.sourceIndex}
                      totalUnique={reviews.length}
                      floatPhase={idx}
                    />
                  ))}
                </div>
                <div className="flex items-stretch gap-5 pr-5 shrink-0" aria-hidden="true">
                  {row1Half.map((entry, idx) => (
                    <ReviewCard3D
                      key={`row1-b-${entry.review.id}-${idx}`}
                      review={entry.review}
                      sourceIndex={entry.sourceIndex}
                      totalUnique={reviews.length}
                      floatPhase={idx}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* ROW 2 (Tablet/Desktop): Continuous RIGHT TO LEFT Stream at slower pace */}
            {row2Half.length > 0 && (
              <div className="hidden md:block marquee-row w-full overflow-hidden py-6">
                <div className="animate-marquee-rtl flex w-max will-change-transform">
                  <div className="flex items-stretch gap-5 pr-5 shrink-0">
                    {row2Half.map((entry, idx) => (
                      <ReviewCard3D
                        key={`row2-a-${entry.review.id}-${idx}`}
                        review={entry.review}
                        sourceIndex={entry.sourceIndex}
                        totalUnique={reviews.length}
                        floatPhase={idx + 1}
                      />
                    ))}
                  </div>
                  <div className="flex items-stretch gap-5 pr-5 shrink-0" aria-hidden="true">
                    {row2Half.map((entry, idx) => (
                      <ReviewCard3D
                        key={`row2-b-${entry.review.id}-${idx}`}
                        review={entry.review}
                        sourceIndex={entry.sourceIndex}
                        totalUnique={reviews.length}
                        floatPhase={idx + 1}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {reviews.length < 3 && (
              <p className="text-center text-[11px] font-mono-tech text-slate-400 px-6">
                VISUAL EXHIBITION LOOP · DISPLAYING {reviews.length} VERIFIED{' '}
                {reviews.length === 1 ? 'REVIEW' : 'REVIEWS'} (HOVER ANY CARD TO PAUSE)
              </p>
            )}
          </div>
        )}
      </div>

      {/* Animated Review Submission Modal */}
      {submitModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#010608]/90 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-review-modal-title"
          onClick={() => setSubmitModalOpen(false)}
        >
          <div
            className="metal-panel metal-panel-active max-w-xl w-full rounded-xl p-6 sm:p-8 max-h-[92vh] overflow-y-auto animate-[modalPop_240ms_cubic-bezier(0.16,1,0.3,1)]"
            onClick={(e) => e.stopPropagation()}
          >
            <style>{`
              @keyframes modalPop {
                0% { opacity: 0; transform: translateY(16px) scale(0.96); }
                100% { opacity: 1; transform: translateY(0) scale(1); }
              }
            `}</style>

            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-300/15 mb-5">
              <div>
                <p className="text-xs font-mono-tech tracking-[0.2em] text-[#22d3ee] mb-1">
                  COMMUNITY FEEDBACK
                </p>
                <h3
                  id="submit-review-modal-title"
                  className="font-display text-3xl text-white tracking-wide"
                >
                  SHARE YOUR EXPERIENCE
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSubmitModalOpen(false)}
                aria-label="Close review modal"
                className="w-10 h-10 rounded-md border border-slate-300/20 flex items-center justify-center text-slate-300 hover:text-white hover:border-[#22d3ee] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Honeypot spam protection */}
              <div
                className="absolute -left-[9999px] opacity-0 pointer-events-none"
                aria-hidden="true"
              >
                <label htmlFor="modal-review-website">Website</label>
                <input
                  id="modal-review-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="modal-review-name"
                  className="block text-xs font-medium text-slate-200 mb-1.5"
                >
                  Your Name <span className="text-[#22d3ee]">*</span>
                </label>
                <input
                  id="modal-review-name"
                  type="text"
                  required
                  minLength={REVIEW_LIMITS.fullNameMin}
                  maxLength={REVIEW_LIMITS.fullNameMax}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#041116] border border-slate-300/20 rounded-md text-white placeholder:text-slate-500 focus:outline-none focus:border-[#22d3ee]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="modal-review-designation"
                    className="block text-xs font-medium text-slate-300 mb-1.5"
                  >
                    Designation
                  </label>
                  <input
                    id="modal-review-designation"
                    type="text"
                    maxLength={REVIEW_LIMITS.professionMax}
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    placeholder="Optional (e.g. Student, Lead)"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#041116] border border-slate-300/20 rounded-md text-white placeholder:text-slate-500 focus:outline-none focus:border-[#22d3ee]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="modal-review-org"
                    className="block text-xs font-medium text-slate-300 mb-1.5"
                  >
                    Organization
                  </label>
                  <input
                    id="modal-review-org"
                    type="text"
                    maxLength={REVIEW_LIMITS.organizationMax}
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="Optional (Company / College)"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#041116] border border-slate-300/20 rounded-md text-white placeholder:text-slate-500 focus:outline-none focus:border-[#22d3ee]"
                  />
                </div>
              </div>

              {/* Star Rating 1-5 */}
              <div>
                <span className="block text-xs font-medium text-slate-200 mb-1.5">
                  Star Rating <span className="text-[#22d3ee]">*</span>
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= effectiveRating;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                        className="p-1.5 rounded hover:bg-white/5 transition-transform hover:scale-110 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee]"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            active
                              ? 'text-[#22d3ee] fill-[#22d3ee]'
                              : 'text-slate-600'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 text-xs font-mono-tech text-slate-400 tabular-nums">
                    {effectiveRating} / 5
                  </span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="modal-review-message"
                    className="block text-xs font-medium text-slate-200"
                  >
                    Your Review <span className="text-[#22d3ee]">*</span>
                  </label>
                  <span className="text-[11px] font-mono-tech text-slate-400 tabular-nums">
                    {comment.length} / {REVIEW_LIMITS.commentMax}
                  </span>
                </div>
                <textarea
                  id="modal-review-message"
                  required
                  rows={4}
                  minLength={REVIEW_LIMITS.commentMin}
                  maxLength={REVIEW_LIMITS.commentMax}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience learning, collaborating, or building together..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#041116] border border-slate-300/20 rounded-md text-white placeholder:text-slate-500 focus:outline-none focus:border-[#22d3ee]"
                />
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="p-3 rounded-md bg-red-950/50 border border-red-400/35 text-xs text-red-200"
                >
                  {submitError}
                </div>
              )}

              {submitSuccess && (
                <div
                  role="status"
                  className="p-3.5 rounded-md bg-teal-950/60 border border-[#22d3ee]/45 text-xs text-slate-100 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#22d3ee] shrink-0 mt-0.5" />
                  <span>
                    Thank you! Your review has been saved and awaits administrator approval before appearing publicly.
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold tracking-wider bg-[#22d3ee] text-[#030b0e] hover:bg-[#67e8f9] disabled:opacity-50 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'POSTING...' : 'POST MY REVIEW'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* View All Approved Reviews Modal */}
      {allModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#010608]/90 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="all-reviews-title"
          onClick={() => setAllModalOpen(false)}
        >
          <div
            className="metal-panel metal-panel-active max-w-4xl w-full rounded-xl p-6 sm:p-8 max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-300/15 mb-6">
              <div>
                <p className="text-xs font-mono-tech text-[#22d3ee] mb-1">
                  VERIFIED COMMUNITY ARCHIVE
                </p>
                <h3
                  id="all-reviews-title"
                  className="font-display text-3xl text-white tracking-wide"
                >
                  ALL APPROVED REVIEWS ({reviews.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAllModalOpen(false)}
                aria-label="Close all reviews"
                className="w-10 h-10 rounded-md border border-slate-300/20 flex items-center justify-center text-slate-300 hover:text-white hover:border-[#22d3ee] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="p-5 rounded-lg bg-[#041116] border border-slate-300/15 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= rev.rating
                                ? 'text-[#22d3ee] fill-[#22d3ee]'
                                : 'text-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-mono-tech text-slate-400 tabular-nums">
                        {formatReviewDate(rev.createdAtMs)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed mb-4">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-300/10">
                    <div className="text-sm font-semibold text-white">{rev.fullName}</div>
                    {(rev.profession || rev.organization) && (
                      <div className="text-xs font-mono-tech text-slate-400 mt-0.5">
                        {[rev.profession, rev.organization].filter(Boolean).join(' · ')}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export const ReviewsSection: React.FC<ReviewsSectionProps> = (props) => (
  <ErrorBoundary fallbackTitle="COMMUNITY REVIEWS">
    <ReviewsContent {...props} />
  </ErrorBoundary>
);
