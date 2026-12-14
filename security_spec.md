# Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity & PII Isolation**: A `/users/{userId}` document can only be read (`get`) or written (`create`, `update`) by the verified Firebase user whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`, and can only be deleted by a verified admin (`isAdmin()`). Collection-wide `list` on `/users` is strictly restricted to verified admins (`isAdmin()`) to prevent email/profile enumeration.
2. **Parent Ownership Synchronization**: Documents in `/users/{userId}/progress/{progressId}` and `/users/{userId}/mockResults/{mockId}` MUST store `ownerId == request.auth.uid` matching the parent `{userId}` path wildcard and verified user profile existence (`exists(/databases/$(database)/documents/users/$(userId))` on create/write where applicable or owner path binding).
3. **Immutable Ownership & Timestamps**: `uid`, `ownerId`, and `createdAt` MUST equal `request.time` / `request.auth.uid` on `create` and remain strictly immutable on `update`. `updatedAt` MUST equal `request.time`.
4. **Strict Payload Boundaries**: Every string, number, boolean, map, and bounded array is type-checked and size-bounded to prevent denial-of-wallet oversized writes or ghost field injection (`hasOnly`). On `progress/java`, `completedModuleIds`/`bookmarkedModuleIds`/`recentModuleIds` are bounded to 25 items, `solvedProblemIds` to 1200, `mcqCompletedIds`/`mcqWrongIds` to 2500, `mcqModuleStats` to 30 keys, and `dailyGoalMinutes` between 5 and 600.
5. **Zero-Trust Admin RBAC & Activity Audit Integrity**: Admin privileges require `request.auth.token.email_verified == true` AND either the bootstrapped operator email or an existing `/admins/{uid}` document. Non-admins cannot `list` `/users`, read other users' `/admins` grants, self-assign admin grants, forge `/activityLogs` under another `ownerId`, or tamper/update immutable `/activityLogs`.
6. **Feedback Collection Isolation & Admin-Only Visibility**: Verified learners can only `create` `/feedback/{feedbackId}` under their own `ownerId` with `status: "open"`, `adminReply: ""`, `rating` in `1..5`, and server timestamps; only verified admins can read (`get`, `list`), update (`status`, `adminReply`), or delete `/feedback/{feedbackId}` submissions.

## 2. The "Dirty Dozen" Attack Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated Read**: `GET /users/uid_alice` with `request.auth == null`.
2. **Cross-User PII Snooping**: `GET /users/uid_alice` signed in as `uid_bob` (non-admin).
3. **Blanket User List Scraping**: `LIST /users` signed in as `uid_alice` (non-admin).
4. **Unverified Email Spoofing**: `CREATE /users/uid_alice` or Admin API check with `email_verified: false`.
5. **Identity Spoofing on Create**: `CREATE /users/uid_alice` signed in as `uid_bob` with `uid: "uid_alice"`.
6. **Shadow / Ghost Field Injection**: `CREATE /users/uid_alice` with an extra `role: "admin"` or `isPro: true` field.
7. **Timestamp Forgery**: `CREATE /users/uid_alice` or `CREATE /activityLogs/log_1` with client-provided timestamps not matching `request.time`.
8. **Immutable Field Mutation**: `UPDATE /users/uid_alice` changing `uid` or `createdAt`, or ANY `UPDATE /activityLogs/log_1`.
9. **Path ID Poisoning**: `GET /users/${"a".repeat(200)}` or invalid characters in `progressId` / `mockId` / `logId`.
10. **Invalid Enum Poisoning**: `UPDATE /users/uid_alice` setting `defaultLanguage: "rust"` or `CREATE /activityLogs/log_1` with `eventType: "hack"`.
11. **Oversized Array / Denial-of-Wallet**: `UPDATE /users/uid_alice/progress/main` with `modulesExplored` of 500 strings, `completedNoteIds` of 500 strings, or `solvedProblemIds`/`bookmarkedProblemIds` over 250 strings; OR `UPDATE /users/uid_alice/progress/java` with `completedModuleIds` over 25 or `dailyGoalMinutes > 600`.
12. **Privilege Escalation / Log Forgery**: Non-admin `CREATE /admins/uid_bob` (`uid: "uid_bob"`) or `CREATE /activityLogs/log_1` by `uid_bob` claiming `ownerId: "uid_alice"`, or `LIST /activityLogs` by non-admin querying someone else's logs.
