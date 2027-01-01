# AgriSage Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: Any path not explicitly matched is denied for both reads and writes.
2. **Identity Isolation**: Every user profile (`/users/{userId}`), farm profile (`/users/{userId}/farm/{farmDocId}`), saved bookmark (`/users/{userId}/savedItems/{itemId}`), and progress record (`/users/{userId}/progress/{progressId}`) is readable and writable strictly by its owner (`request.auth.uid == userId`) or a verified admin document in `/admins/{uid}`.
3. **No Self-Assigned Privileges**: Clients cannot create or update `admins/{uid}` or assign elevated RBAC fields on `/users/{userId}`.
4. **Verified Ownership & Immutability**: Advisories and feedback reports require `incoming().ownerId == request.auth.uid` on create and prohibit modifying `ownerId` or `createdAt` on update.
5. **Terminal State Locking**: Once an advisory reaches `status == 'archived'` or a feedback report reaches `status == 'resolved'`, non-admin updates are blocked.
6. **Temporal Integrity**: All `createdAt`, `updatedAt`, and `completedAt` fields must match `request.time`.
7. **Strict Keys & Size Bounds**: Every write validates allowed/required keys and enforces string length, ID regex (`^[a-zA-Z0-9_\-]+$`), and bounded array sizes (`<= 20` crops, `<= 10` causes/steps).
8. **Query Enforcer**: `allow list` on `/advisories` and `/feedbackReports` explicitly checks `resource.data.ownerId == request.auth.uid` (or `isAdmin()`).

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated read of `/users/alice`. -> `PERMISSION_DENIED`
2. Cross-user read of `/users/bob/farm/profile` by `alice`. -> `PERMISSION_DENIED`
3. Spoofed advisory creation with `ownerId: "bob"` by `alice`. -> `PERMISSION_DENIED`
4. Shadow field injection (`isAdmin: true`) on `/users/alice` create. -> `PERMISSION_DENIED`
5. Self-promotion by writing `/admins/alice`. -> `PERMISSION_DENIED`
6. Malformed document ID (`"../../etc/passwd"` or 200-char string). -> `PERMISSION_DENIED`
7. Client-forged `createdAt` timestamp on advisory creation. -> `PERMISSION_DENIED`
8. Unbounded array (`crops` with 25 items) on farm profile update. -> `PERMISSION_DENIED`
9. Overlong `symptoms` string (`> 1500` chars) on advisory creation. -> `PERMISSION_DENIED`
10. Modifying immutable `ownerId` or `createdAt` on advisory update. -> `PERMISSION_DENIED`
11. Modifying an `archived` advisory as a non-admin user. -> `PERMISSION_DENIED`
12. Unscoped `list` query on `/advisories` without matching `ownerId`. -> `PERMISSION_DENIED`
