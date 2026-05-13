# Security Specification - EduKid Pro

## 1. Data Invariants
- A LearningMaterial can be seen by any authenticated teacher, but filters suggest materials for their specific level.
- A User profile can only be modified by the user themselves (or an admin, if implemented).
- Favorites and History are private to the user under their `users/{userId}/...` subcollection.
- Users cannot change their own `role` or `classId` once set, unless by an admin.

## 2. The "Dirty Dozen" Payloads (Red Team Test Cases)

1. **Identity Spoofing**: Attempt to create a user profile with a different `uid` than `request.auth.uid`.
2. **Role Escalation**: Attempt to update a user's `role` to 'ADMIN'.
3. **Ghost Writes**: Attempt to create a `material` with extra fields like `isApproved: true`.
4. **ID Poisoning**: Attempt to create a document with a 2KB string as ID.
5. **Unauthorized Read**: Attempt to read another user's `favorites` subcollection.
6. **Relational Sync Failure**: Attempt to save a `favorite` for a material ID that doesn't exist.
7. **Timestamp Spoofing**: Attempt to set `viewedAt` to a future date instead of `request.time`.
8. **PII Leak**: Attempt to list all `users` as a standard logged-in teacher (blanket read).
9. **Query Scraping**: Attempt to query `materials` without being authenticated.
10. **Immutable Field Change**: Attempt to change `createdAt` on a material.
11. **Negative Size**: Attempt to send a negative list size (not applicable here, but good to think about).
12. **Malicious Link**: Attempt to inject a non-URL string into `url` field of a material.

## 3. Test Runner Concept (firestore.rules)
I will implement rules that prevent all the above.
- `isAdmin()` helper check.
- `isOwner(userId)` helper.
- `isValidMaterial(data)` schema validation.
- `isValidUser(data)` schema validation.
- `affectedKeys().hasOnly(...)` for updates.
