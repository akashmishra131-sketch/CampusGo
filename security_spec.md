# CampusGo Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **PII Isolation**: User emails, phone numbers, and hostel room/spot details in `/users/{userId}/private/profile` and `/orders/{orderId}` can ONLY be read or listed by the owning authenticated user (`request.auth.uid == ownerUid`) or a verified pilot admin (`isAdmin()`).
2. **Email Verification Gate**: All authenticated reads and writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **Immutable Ownership & Creation Time**: `ownerUid`, `createdByUid`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Order State Integrity & Terminal Locking**: Order status may only progress forward (`Pending Pickup` -> `Picked Up` -> `Out to Hostel` -> `Delivered`). Once `status == 'Delivered'`, status cannot revert and `feedback` can only be set once if absent (unless admin).
5. **Bounded Payloads & Valid IDs**: All document IDs match `^[a-zA-Z0-9_\-]+$` with length `<= 128`. All strings enforce `.size()` limits, and `order.items` is strictly bounded (`1 <= size <= 25`).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Order Read**: `GET /orders/CG-1041` with `auth = null`.
2. **Unverified Email Write**: `CREATE /orders/CG-9999` with `email_verified: false`.
3. **PII Cross-User Read**: User B attempts `GET /users/userA/private/profile`.
4. **Cross-User Order List Scraping**: User B attempts `LIST /orders` without `where('ownerUid', '==', userB.uid)`.
5. **Identity Spoofing on Create**: User B creates `/orders/CG-2001` with `ownerUid: "userA"`.
6. **Shadow Field Injection (Ghost Field)**: Create `/orders/CG-2002` with extra field `isVerified: true` or `discountOverride: 100`.
7. **Admin Spoof via Client Token**: User B attempts `LIST /orders` with unverified email matching admin email.
8. **ID Poisoning Attack**: Create `/orders/bad$id!!` or 300-character document ID.
9. **Client Timestamp Forgery**: Create `/orders/CG-2003` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
10. **Owner Hijack on Update**: User A updates `/orders/CG-1041` changing `ownerUid` to `userB`.
11. **Terminal State Revert**: Update `/orders/CG-1037` (where `status == 'Delivered'`) back to `'Pending Pickup'`.
12. **Unbounded Array / Resource Exhaustion**: Create `/orders/CG-2004` with `items` array containing 30 items or `spotDetail` string of 5,000 chars.
