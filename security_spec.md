# Firestore Security Specification

## Data Invariants
1. Public visitors can read `portfolio_settings/main` and individual `portfolio_media/{mediaId}` assets, but cannot create, update, or delete any document.
2. Only the verified portfolio admin (`email_verified == true` and `email == 'fikrijuanr@gmail.com'`, or an explicit `admins/{uid}` record) can write or delete `portfolio_settings/main` and `portfolio_media/{mediaId}`.
3. Every single-document path (`docId`, `mediaId`, `uid`) must satisfy `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
4. `portfolio_settings/main` enforces exact key allowlisting (`hasAll` + `hasOnly`), bounded lists (`tools.size() <= 20`, `projects.size() <= 50`), strict string/map type checks, `ownerUid == request.auth.uid`, and server timestamp `updatedAt == request.time`.
5. `portfolio_media/{mediaId}` enforces exact key allowlisting, valid `id == mediaId`, `kind in ['portrait', 'screenshot']`, `mimeType in ['image/jpeg', 'image/png', 'image/webp']`, bounded `dataUrl` (`<= 750000` chars) matching `^data:image/(jpeg|jpg|png|webp);base64,`, `ownerUid == request.auth.uid`, and `createdAt == request.time`.
6. Blanket `list` on `portfolio_media` is restricted to admin only (`isAdmin()`); public visitors resolve media by explicit `get` of known `mediaId`s referenced in `portfolio_settings/main` (or `list` is blocked for non-admins).
7. `admins/{uid}` is read-only for the matching signed-in user or an existing admin; client writes to `admins` are always denied.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated `setDoc` on `portfolio_settings/main`.
2. Authenticated non-admin (`other@gmail.com`) `updateDoc` on `portfolio_settings/main`.
3. Spoofed admin email with `email_verified: false` writing to `portfolio_settings/main`.
4. Shadow field injection (`isAdmin: true` or `extraField: "x"`) in `portfolio_settings/main`.
5. Writing to `portfolio_settings/other` instead of `docId == 'main'`.
6. Forged `ownerUid` (`ownerUid: "someone-else"`) on `portfolio_settings/main` or `portfolio_media/{id}`.
7. Client-forged timestamp (`updatedAt: "2020-01-01T00:00:00Z"` instead of `request.time`).
8. Unbounded array DoS (`tools` with > 20 entries or `projects` with > 50 entries).
9. Uploading `text/html` or `javascript:` payload inside `portfolio_media/{id}.dataUrl`.
10. Oversized media payload (`dataUrl.size() > 750000`) or mismatched `id != mediaId`.
11. Poisoned document ID (`portfolio_media/../../etc/passwd` or 500-char ID).
12. Non-admin attempting `list` on `portfolio_media` or writing to `admins/{uid}`.
