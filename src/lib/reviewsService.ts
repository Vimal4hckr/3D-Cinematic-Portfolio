import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface ReviewRecord {
  id: string;
  fullName: string;
  profession?: string;
  organization?: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  fingerprint: string;
  createdAtMs: number;
  updatedAtMs?: number;
  moderatedBy?: string;
}

export interface ReviewSubmissionInput {
  fullName: string;
  profession?: string;
  organization?: string;
  rating: number;
  comment: string;
  honeypot?: string;
}

const REVIEWS_COLLECTION = 'reviews';
const LAST_SUBMIT_KEY = 'vimal_review_last_submit_at';
const SUBMITTED_HASHES_KEY = 'vimal_review_submitted_hashes';
const SUBMIT_COOLDOWN_MS = 60_000;

// Blueprint-synced limits
export const REVIEW_LIMITS = {
  fullNameMin: 2,
  fullNameMax: 80,
  professionMax: 80,
  organizationMax: 100,
  commentMin: 10,
  commentMax: 1000,
} as const;

export function sanitizeInput(raw: string): string {
  return raw
    .replace(/<[^>]*>?/gm, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function computeFingerprint(fullName: string, comment: string): Promise<string> {
  const normalized = `${fullName.toLowerCase()}::${comment.toLowerCase()}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(normalized);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    const hex = Array.from(new Uint8Array(digest))
      .slice(0, 16)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return `rev_${hex}`;
  }
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `rev_${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function getStoredHashes(): string[] {
  try {
    const raw = localStorage.getItem(SUBMITTED_HASHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function recordSubmittedHash(hash: string) {
  try {
    const existing = getStoredHashes();
    const next = Array.from(new Set([...existing, hash])).slice(-20);
    localStorage.setItem(SUBMITTED_HASHES_KEY, JSON.stringify(next));
    localStorage.setItem(LAST_SUBMIT_KEY, String(Date.now()));
  } catch {
    // Ignore storage unavailability
  }
}

function mapDocToReview(id: string, data: Record<string, unknown>): ReviewRecord {
  const created = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
  const updated = data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : undefined;
  return {
    id,
    fullName: String(data.fullName ?? ''),
    profession: typeof data.profession === 'string' && data.profession ? data.profession : undefined,
    organization:
      typeof data.organization === 'string' && data.organization ? data.organization : undefined,
    rating: Number(data.rating ?? 5),
    comment: String(data.comment ?? ''),
    status: (data.status as ReviewStatus) || 'pending',
    fingerprint: String(data.fingerprint ?? id),
    createdAtMs: created,
    updatedAtMs: updated,
    moderatedBy: typeof data.moderatedBy === 'string' ? data.moderatedBy : undefined,
  };
}

export async function submitReview(input: ReviewSubmissionInput): Promise<{ fingerprint: string }> {
  // Honeypot anti-spam trap
  if (input.honeypot && input.honeypot.trim().length > 0) {
    throw new Error('Submission rejected by spam protection.');
  }

  // Cooldown check
  try {
    const lastTs = Number(localStorage.getItem(LAST_SUBMIT_KEY) || '0');
    const elapsed = Date.now() - lastTs;
    if (lastTs > 0 && elapsed < SUBMIT_COOLDOWN_MS) {
      const waitSec = Math.ceil((SUBMIT_COOLDOWN_MS - elapsed) / 1000);
      throw new Error(`Please wait ${waitSec}s before submitting another review.`);
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('Please wait')) {
      throw err;
    }
  }

  const fullName = sanitizeInput(input.fullName).slice(0, REVIEW_LIMITS.fullNameMax);
  const profession = input.profession
    ? sanitizeInput(input.profession).slice(0, REVIEW_LIMITS.professionMax)
    : '';
  const organization = input.organization
    ? sanitizeInput(input.organization).slice(0, REVIEW_LIMITS.organizationMax)
    : '';
  const comment = sanitizeInput(input.comment).slice(0, REVIEW_LIMITS.commentMax);
  const rating = Math.round(Number(input.rating));

  if (fullName.length < REVIEW_LIMITS.fullNameMin) {
    throw new Error(`Please enter your full name (at least ${REVIEW_LIMITS.fullNameMin} characters).`);
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error('Please choose a star rating between 1 and 5.');
  }
  if (comment.length < REVIEW_LIMITS.commentMin) {
    throw new Error(`Please write at least ${REVIEW_LIMITS.commentMin} characters in your review.`);
  }

  const fingerprint = await computeFingerprint(fullName, comment);
  if (getStoredHashes().includes(fingerprint)) {
    throw new Error('You have already submitted this review.');
  }

  const payload: Record<string, unknown> = {
    fullName,
    rating,
    comment,
    status: 'pending',
    fingerprint,
    createdAt: serverTimestamp(),
  };

  if (profession) payload.profession = profession;
  if (organization) payload.organization = organization;

  const docPath = `${REVIEWS_COLLECTION}/${fingerprint}`;
  try {
    await setDoc(doc(db, REVIEWS_COLLECTION, fingerprint), payload);
    recordSubmittedHash(fingerprint);
    return { fingerprint };
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : '';
    if (msg.includes('permission') || msg.includes('already-exists')) {
      // Because deterministic fingerprint IDs disallow duplicate overwrites for non-admins
      throw new Error('This review appears to have already been submitted.');
    }
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export function subscribeApprovedReviews(
  onData: (reviews: ReviewRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const q = query(
    collection(db, REVIEWS_COLLECTION),
    where('status', '==', 'approved'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDocToReview(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, REVIEWS_COLLECTION);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeAllReviewsForAdmin(
  onData: (reviews: ReviewRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const q = query(
    collection(db, REVIEWS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) =>
        mapDocToReview(d.id, d.data() as Record<string, unknown>)
      );
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, REVIEWS_COLLECTION);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function moderateReview(
  reviewId: string,
  status: ReviewStatus,
  adminUid: string
): Promise<void> {
  const docPath = `${REVIEWS_COLLECTION}/${reviewId}`;
  try {
    await updateDoc(doc(db, REVIEWS_COLLECTION, reviewId), {
      status,
      updatedAt: serverTimestamp(),
      moderatedBy: adminUid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteReviewByAdmin(reviewId: string): Promise<void> {
  const docPath = `${REVIEWS_COLLECTION}/${reviewId}`;
  try {
    await deleteDoc(doc(db, REVIEWS_COLLECTION, reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
