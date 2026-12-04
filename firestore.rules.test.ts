/**
 * Security rules verification specification for SaathCare (Dirty Dozen payloads).
 * Designed for @firebase/rules-unit-testing against Firestore emulator.
 */

export const DIRTY_DOZEN_CASES = [
  {
    name: '01. Self-Admin Role Escalation on Signup',
    collection: 'users/attacker_uid',
    operation: 'create',
    payload: {
      uid: 'attacker_uid',
      fullName: 'Attacker',
      email: 'attacker@example.com',
      role: 'admin',
      isActive: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '02. Shadow/Ghost Field Injection on Parent Profile',
    collection: 'parents/p_shadow',
    operation: 'create',
    payload: {
      parentId: 'p_shadow',
      familyUid: 'user_1',
      name: 'Ramesh Rao',
      age: 72,
      city: 'Bengaluru',
      address: 'Indiranagar, Bengaluru',
      emergencyContact: '+91 9845000000',
      verifiedByAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '03. Cross-User PII Read',
    collection: 'users/victim_uid',
    operation: 'get',
    callerUid: 'other_user',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '04. Unverified Email Spoofing Admin Bypass',
    collection: 'consultations',
    operation: 'list',
    token: { email: 'kaushal.0251mba753@dgu.ac.in', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '05. Path Variable ID Poisoning',
    collection: 'parents/' + 'a'.repeat(200),
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '06. Orphaned Visit Report for Unassigned Parent',
    collection: 'visitReports/r_orphan',
    operation: 'create',
    callerRole: 'partner',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '07. Partner Manipulating Family Rating on Create',
    collection: 'visitReports/r_rated',
    operation: 'create',
    payload: { rating: 5 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '08. Terminal State Bypass on Completed Service Request',
    collection: 'serviceRequests/req_done',
    operation: 'update',
    existingStatus: 'completed',
    payload: { status: 'pending' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '09. Consultation Lead Scraping by Non-Admin',
    collection: 'consultations',
    operation: 'list',
    callerRole: 'user',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Forged Client Timestamp',
    collection: 'consultations/c_forged',
    operation: 'create',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Oversized Photo URL Array DoS',
    collection: 'visitReports/r_dos',
    operation: 'create',
    payload: { photoUrls: Array(15).fill('https://example.com/img.jpg') },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Public Enumeration of Shared Family Links',
    collection: 'sharedFamilyLinks',
    operation: 'list',
    callerUid: null,
    expected: 'PERMISSION_DENIED',
  },
];
