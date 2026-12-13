import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Check,
  LogIn,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import {
  deleteReviewByAdmin,
  moderateReview,
  ReviewRecord,
  ReviewStatus,
  subscribeAllReviewsForAdmin,
} from '../lib/reviewsService';
import { ErrorBoundary } from './ErrorBoundary';

interface AdminReviewsModalProps {
  open: boolean;
  onClose: () => void;
}

type FilterTab = 'all' | ReviewStatus;

const AdminModalInner: React.FC<AdminReviewsModalProps> = ({ open, onClose }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [filter, setFilter] = useState<FilterTab>('pending');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const isVerifiedAdmin = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!open || !authReady || !isVerifiedAdmin) return;
    const unsub = subscribeAllReviewsForAdmin(
      (items) => {
        setReviews(items);
        setActionError(null);
      },
      (err) => {
        setActionError(err.message || 'Unable to load moderation queue.');
      }
    );
    return () => unsub();
  }, [open, authReady, isVerifiedAdmin]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    await signOut(auth);
    setReviews([]);
  };

  const handleModerate = async (reviewId: string, status: ReviewStatus) => {
    if (!user) return;
    setBusyId(reviewId);
    setActionError(null);
    try {
      await moderateReview(reviewId, status, user.uid);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Moderation failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (reviewId: string) => {
    setBusyId(reviewId);
    setActionError(null);
    try {
      await deleteReviewByAdmin(reviewId);
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  const counts = {
    all: reviews.length,
    pending: reviews.filter((r) => r.status === 'pending').length,
    approved: reviews.filter((r) => r.status === 'approved').length,
    rejected: reviews.filter((r) => r.status === 'rejected').length,
  };

  const filtered =
    filter === 'all' ? reviews : reviews.filter((r) => r.status === filter);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#010608]/90 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      onClick={onClose}
    >
      <div
        className="metal-panel metal-panel-active max-w-4xl w-full rounded-xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-300/15 mb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-tech text-[#22d3ee] mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>ADMIN MODERATION CONSOLE</span>
            </div>
            <h3
              id="admin-modal-title"
              className="font-display text-3xl text-white tracking-wide"
            >
              REVIEW MANAGEMENT
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 border border-slate-300/20 hover:text-white hover:border-[#22d3ee] rounded-md cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin console"
              className="w-10 h-10 rounded-md border border-slate-300/20 flex items-center justify-center text-slate-300 hover:text-white hover:border-[#22d3ee] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {!authReady ? (
          <p className="text-xs font-mono-tech text-slate-400 py-8 text-center">
            VERIFYING AUTHENTICATION...
          </p>
        ) : !user ? (
          <div className="py-10 text-center max-w-md mx-auto space-y-4">
            <p className="text-sm text-slate-300 leading-relaxed">
              Sign in with the verified portfolio administrator Google account ({ADMIN_EMAIL}) to inspect pending reviews, approve testimonials, or remove inappropriate submissions.
            </p>
            {authError && (
              <p className="text-xs text-red-300 bg-red-950/50 border border-red-400/30 p-3 rounded-md">
                {authError}
              </p>
            )}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold bg-[#22d3ee] text-[#030b0e] hover:bg-[#67e8f9] rounded-md transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In with Google</span>
            </button>
          </div>
        ) : !isVerifiedAdmin ? (
          <div className="py-8 text-center max-w-md mx-auto space-y-4">
            <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto" />
            <h4 className="text-base font-semibold text-white">
              Unauthorized Account
            </h4>
            <p className="text-sm text-slate-300">
              Signed in as <span className="text-white">{user.email}</span>. Only the verified administrator ({ADMIN_EMAIL}) may moderate reviews.
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-5 py-2.5 text-xs font-semibold bg-[#07181f] border border-slate-300/25 text-slate-200 hover:text-white rounded-md cursor-pointer"
            >
              Switch Account
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#041116] border border-slate-300/15 rounded-lg">
                {(['pending', 'approved', 'rejected', 'all'] as FilterTab[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer tabular-nums ${
                      filter === tab
                        ? 'bg-[#22d3ee] text-[#030b0e] font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tab} ({counts[tab]})
                  </button>
                ))}
              </div>
              <span className="text-xs font-mono-tech text-slate-400">
                ADMIN · {user.email}
              </span>
            </div>

            {actionError && (
              <div className="p-3 rounded-md bg-red-950/50 border border-red-400/35 text-xs text-red-200">
                {actionError}
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="p-8 rounded-lg bg-[#041116] border border-slate-300/10 text-center text-sm text-slate-400">
                No reviews in the {filter} queue.
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((rev) => {
                  const isBusy = busyId === rev.id;
                  return (
                    <div
                      key={rev.id}
                      className="p-5 rounded-lg bg-[#041116] border border-slate-300/15 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-semibold text-white">
                              {rev.fullName}
                            </span>
                            <span
                              className={`text-[11px] font-mono-tech uppercase ${
                                rev.status === 'approved'
                                  ? 'text-teal-300'
                                  : rev.status === 'rejected'
                                  ? 'text-red-300'
                                  : 'text-[#22d3ee]'
                              }`}
                            >
                              · {rev.status}
                            </span>
                          </div>
                          {(rev.profession || rev.organization) && (
                            <p className="text-xs font-mono-tech text-slate-400 mt-0.5">
                              {[rev.profession, rev.organization].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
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
                      </div>

                      <p className="text-sm text-slate-200 leading-relaxed">
                        {rev.comment}
                      </p>

                      <div className="pt-3 border-t border-slate-300/10 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-[11px] font-mono-tech text-slate-400 tabular-nums">
                          {new Date(rev.createdAtMs).toLocaleString()}
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          {rev.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleModerate(rev.id, 'approved')}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#22d3ee] text-[#030b0e] hover:bg-[#67e8f9] disabled:opacity-50 rounded cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                          )}

                          {rev.status !== 'rejected' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleModerate(rev.id, 'rejected')}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#081b22] border border-slate-300/20 text-slate-200 hover:border-amber-400/50 hover:text-amber-300 disabled:opacity-50 rounded cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          )}

                          {confirmDeleteId === rev.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDelete(rev.id)}
                                className="px-3 py-1.5 text-xs font-semibold bg-red-600 text-white hover:bg-red-500 rounded cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(rev.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#081b22] border border-red-400/25 text-red-300 hover:bg-red-950/50 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const AdminReviewsModal: React.FC<AdminReviewsModalProps> = (props) => (
  <ErrorBoundary fallbackTitle="ADMIN CONSOLE">
    <AdminModalInner {...props} />
  </ErrorBoundary>
);
