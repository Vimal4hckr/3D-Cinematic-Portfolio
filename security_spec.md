# Firestore Security Specification (`reviews` & `admins`)

## 1. Data Invariants
1. **Pending-by-Default**: Public visitors may only create documents in `/reviews/{reviewId}` when `status == 'pending'`, `createdAt == request.time`, and `reviewId == fingerprint`. They can never self-approve (`status == 'approved'`) or backdate timestamps.
2. **Approved-Only Public Visibility**: Public reads (`get` and `list`) on `/reviews/{reviewId}` are strictly limited to `resource.data.status == 'approved'` unless the caller satisfies `isAdmin()`.
3. **Immutable Visitor Authorship & Zero Public Tampering**: Public visitors can never `update` or `delete` any document in `/reviews/{reviewId}`.
4. **Verified Admin Moderation**: Admin access requires `request.auth != null`, `request.auth.token.email_verified == true`, and either the bootstrapped owner email (`vimalg454@gmail.com`) or a document in `/admins/$(request.auth.uid)`. Admins can only modify `status`, `updatedAt`, and `moderatedBy` during moderation updates, keeping `fullName`, `profession`, `organization`, `rating`, `comment`, `fingerprint`, and `createdAt` immutable.
5. **Payload Size & Type Bounds**: Every string field is strictly bounded (`fullName` 2–80, `profession` ≤ 80, `organization` ≤ 100, `comment` 10–1000, `fingerprint` 8–64 matching `^[a-zA-Z0-9_\-]+$`), `rating` is an integer 1–5, and shadow/unknown fields are rejected via `hasOnly()`.

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Self-Approval Bypass**: Public `create` on `/reviews/abc12345` with `status: "approved"`.
2. **Ghost Field Injection**: Public `create` adding `"isVerified": true` or `"adminNote": "trusted"`.
3. **Spoofed Timestamp**: Public `create` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
4. **Out-of-Range Rating**: Public `create` with `rating: 99` or `rating: 0` or `rating: 4.5` (non-integer).
5. **Empty / Oversized Comment DoS**: Public `create` with `comment: "hi"` (< 10 chars) or 50KB comment (> 1000 chars).
6. **ID Poisoning**: Public `create` at `/reviews/../../admins/evil` or 500-char document ID or mismatched `reviewId != fingerprint`.
7. **Public Review Tampering**: Unauthenticated or non-admin `update` on `/reviews/{id}` trying to edit someone else's `comment`.
8. **Public Review Deletion**: Unauthenticated or non-admin `delete` on `/reviews/{id}`.
9. **Pending Review Scraping**: Public `list` query without `where('status', '==', 'approved')` attempting to read pending/rejected reviews.
10. **Email Spoofing Admin Bypass**: Authenticated caller with `email: "vimalg454@gmail.com"` and `email_verified: false`.
11. **Self-Assigned Admin Escalation**: Non-admin authenticated user attempting `create` on `/admins/{theirUid}` with `{ role: "admin" }`.
12. **Admin Content Rewrite**: Admin attempting `update` on `/reviews/{id}` that alters the reviewer's `comment` or `rating` instead of only `status`, `updatedAt`, `moderatedBy`.
