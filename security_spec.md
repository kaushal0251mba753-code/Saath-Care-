# SaathCare Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **User Role Integrity**: A newly created `users/{uid}` document can only assign `role == "user"` unless the caller is the verified bootstrapped admin. Users cannot escalate their own `role` or modify `isActive`.
2. **PII Isolation**: User documents (`users/{uid}`) contain email, phone, and country; reads are strictly restricted to the document owner (`request.auth.uid == uid`) or an active Admin.
3. **Parent Ownership & Partner Scope**: `parents/{parentId}` records belong to `familyUid`. Only the owning family, the currently assigned Care Partner (`assignedPartnerUid == request.auth.uid`), or an Admin can read or interact with the record. Only the family owner or Admin can edit medical details; only Admin can reassign `assignedPartnerUid`.
4. **Visit Report Verification**: Only an active Care Partner currently assigned to the referenced `parentId` (verified via `get(/databases/.../parents/$(parentId))`) or an Admin can create a `visitReports/{reportId}` document. Families can only update `rating` and `familyFeedback` on their own parent's report.
5. **Service Request Lifecycle & Terminal Locking**: Only the owning family (`familyUid == request.auth.uid`) can create a `serviceRequests/{requestId}` starting at `"pending"`. Once `status == "completed"`, non-admin updates are blocked (terminal lock).
6. **Public Consultation Lead Isolation**: Guests can create `consultations/{consultationId}` with `status == "new"` and bounded fields, but only verified Admins can read, list, update, or delete consultation leads.
7. **Server-Enforced Timestamps & ID Hardening**: All `createdAt` and `updatedAt` timestamps must match `request.time`. All document IDs must match `^[a-zA-Z0-9_\-]+$` with length <= 128.
8. **Shared Family Links**: `sharedFamilyLinks/{shareId}` allows single-document `get` by unguessable `shareId` (`>= 12 chars`) when `isActive == true`, while forbidding public `list` scraping.

## 2. The "Dirty Dozen" Attack Payloads
1. **Self-Admin Role Escalation on Signup**: `users/{uid}` create with `{ role: "admin", isActive: true }` by non-admin user -> `PERMISSION_DENIED`.
2. **Ghost/Shadow Field Injection**: `parents/{id}` create with extra `{ verifiedByAdmin: true }` field -> `PERMISSION_DENIED` (`hasOnly` check).
3. **Cross-User PII Read**: `get(/users/otherUid)` or `list(/users)` by a standard user -> `PERMISSION_DENIED`.
4. **Email Spoofing Admin Bypass**: Token with `email: "kaushal.0251mba753@dgu.ac.in"` and `email_verified: false` -> `PERMISSION_DENIED`.
5. **ID Poisoning**: Document ID of 500 characters or containing `../` -> `PERMISSION_DENIED` (`isValidId`).
6. **Orphaned Visit Report**: Partner submits `visitReports/{id}` referencing a non-existent `parentId` or unassigned parent -> `PERMISSION_DENIED`.
7. **Partner Overreach on Report**: Partner tries to set `rating: 5` or mutate `familyFeedback` -> `PERMISSION_DENIED` (create requires `rating == 0`).
8. **Terminal State Bypass**: Partner attempts to revert a `"completed"` service request back to `"pending"` -> `PERMISSION_DENIED`.
9. **Consultation Lead Scraping**: Authenticated non-admin user attempts `list(/consultations)` -> `PERMISSION_DENIED`.
10. **Forged Timestamp**: Client sends `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
11. **Unbounded Array / Payload DoS**: Sending `photoUrls` with 25 items or `notes` with 100KB text -> `PERMISSION_DENIED`.
12. **Shared Link Enumeration**: Unauthenticated user calls `list(/sharedFamilyLinks)` -> `PERMISSION_DENIED`.
