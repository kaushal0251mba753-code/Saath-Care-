import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User as FirebaseUser } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  VALIDATION_LIMITS,
  type AppNotification,
  type ConsultationLead,
  type ConsultationStatus,
  type ParentProfile,
  type ServiceRequest,
  type ServiceRequestStatus,
  type ServiceRequestType,
  type SharedFamilyLink,
  type SharedReportSummary,
  type SubscriptionInfo,
  type UserPreferences,
  type UserProfile,
  type UserRole,
  type VisitChecklist,
  type VisitReport,
} from '../types';

function clampString(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function generateShareToken(): string {
  const part1 = Math.random().toString(36).slice(2, 10);
  const part2 = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `share_${ts}_${part1}${part2}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

// ---------------------------------------------------------
// Users & Profile
// ---------------------------------------------------------
export async function syncUserProfile(
  fbUser: FirebaseUser,
  extra?: { fullName?: string; phone?: string; country?: string; timezone?: string }
): Promise<UserProfile> {
  const userRef = doc(db, 'users', fbUser.uid);
  try {
    const snap = await getDoc(userRef);
    const isBootAdmin =
      fbUser.email === BOOTSTRAPPED_ADMIN_EMAIL && fbUser.emailVerified === true;

    if (!snap.exists()) {
      const role: UserRole = isBootAdmin ? 'admin' : 'user';
      const newProfile = {
        uid: fbUser.uid,
        fullName: clampString(
          extra?.fullName || fbUser.displayName || fbUser.email?.split('@')[0] || 'SaathCare User',
          VALIDATION_LIMITS.FULL_NAME_MAX
        ),
        email: clampString(fbUser.email || '', VALIDATION_LIMITS.EMAIL_MAX),
        photoURL: clampString(fbUser.photoURL || '', 500),
        phone: clampString(extra?.phone || '', VALIDATION_LIMITS.PHONE_MAX),
        country: clampString(extra?.country || 'United States', VALIDATION_LIMITS.COUNTRY_MAX),
        timezone: clampString(
          extra?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York',
          VALIDATION_LIMITS.TIMEZONE_MAX
        ),
        role,
        isActive: true,
        subscription: {
          plan: 'essential' as const,
          status: 'inactive' as const,
          monthlyFeeInr: 3499,
          addons: [] as string[],
        },
        preferences: {
          emailNotifications: true,
          whatsappAlerts: true,
          theme: 'light' as const,
        },
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      };
      await setDoc(userRef, newProfile);
      const created = await getDoc(userRef);
      return created.data() as UserProfile;
    }

    const existing = snap.data() as UserProfile;
    const updates: Record<string, unknown> = {
      lastLoginAt: serverTimestamp(),
    };
    if (isBootAdmin && existing.role !== 'admin') {
      updates.role = 'admin';
    }
    if (fbUser.photoURL && !existing.photoURL) {
      updates.photoURL = clampString(fbUser.photoURL, 500);
    }
    await updateDoc(userRef, updates);
    const updated = await getDoc(userRef);
    return updated.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${fbUser.uid}`);
  }
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserProfile | null) => void
): Unsubscribe {
  const userRef = doc(db, 'users', uid);
  return onSnapshot(
    userRef,
    (snap) => {
      onData(snap.exists() ? (snap.data() as UserProfile) : null);
    },
    (error) => handleFirestoreError(error, OperationType.GET, `users/${uid}`)
  );
}

export async function updateUserProfileDetails(
  uid: string,
  data: {
    fullName: string;
    phone: string;
    country: string;
    timezone: string;
    photoURL?: string;
  }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const payload: Record<string, unknown> = {
      fullName: clampString(data.fullName, VALIDATION_LIMITS.FULL_NAME_MAX),
      phone: clampString(data.phone, VALIDATION_LIMITS.PHONE_MAX),
      country: clampString(data.country, VALIDATION_LIMITS.COUNTRY_MAX),
      timezone: clampString(data.timezone, VALIDATION_LIMITS.TIMEZONE_MAX),
      lastLoginAt: serverTimestamp(),
    };
    if (data.photoURL !== undefined) {
      payload.photoURL = clampString(data.photoURL, 500);
    }
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserSubscription(
  uid: string,
  subscription: SubscriptionInfo
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      subscription: {
        plan: subscription.plan,
        status: subscription.status,
        monthlyFeeInr: subscription.monthlyFeeInr,
        addons: subscription.addons.slice(0, 10),
      },
      lastLoginAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserPreferences(
  uid: string,
  preferences: UserPreferences
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      preferences,
      lastLoginAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteUserDocument(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeAllUsers(onData: (users: UserProfile[]) => void): Unsubscribe {
  const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as UserProfile));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'users')
  );
}

export async function adminUpdateUserRoleAndStatus(
  targetUid: string,
  updates: { role?: UserRole; isActive?: boolean }
): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      ...updates,
      lastLoginAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------
// Parents
// ---------------------------------------------------------
export function subscribeParents(
  uid: string,
  role: UserRole,
  onData: (parents: ParentProfile[]) => void
): Unsubscribe {
  const col = collection(db, 'parents');
  const q =
    role === 'admin'
      ? query(col, orderBy('createdAt', 'desc'))
      : role === 'partner'
        ? query(col, where('assignedPartnerUid', '==', uid), orderBy('createdAt', 'desc'))
        : query(col, where('familyUid', '==', uid), orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as ParentProfile));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'parents')
  );
}

export async function createParentProfile(
  familyUid: string,
  familyName: string,
  input: Omit<
    ParentProfile,
    'parentId' | 'familyUid' | 'familyName' | 'assignedPartnerUid' | 'assignedPartnerName' | 'createdAt' | 'updatedAt'
  >
): Promise<string> {
  const parentId = generateDocId('parent');
  const path = `parents/${parentId}`;
  try {
    await setDoc(doc(db, 'parents', parentId), {
      parentId,
      familyUid,
      familyName: clampString(familyName, VALIDATION_LIMITS.FULL_NAME_MAX),
      assignedPartnerUid: '',
      assignedPartnerName: '',
      name: clampString(input.name, VALIDATION_LIMITS.FULL_NAME_MAX),
      age: Math.min(120, Math.max(50, Number(input.age) || 65)),
      city: clampString(input.city || 'Bengaluru', VALIDATION_LIMITS.CITY_MAX),
      address: clampString(input.address, VALIDATION_LIMITS.ADDRESS_MAX),
      preferredHospital: clampString(input.preferredHospital || '', VALIDATION_LIMITS.HOSPITAL_MAX),
      chronicConditions: (input.chronicConditions || []).slice(0, 15).map((c) => c.trim().slice(0, 80)),
      medicalNotes: clampString(input.medicalNotes || '', VALIDATION_LIMITS.MEDICAL_NOTES_MAX),
      medications: (input.medications || []).slice(0, 30).map((m) => ({
        name: clampString(m.name, 100),
        dosage: clampString(m.dosage, 60),
        frequency: clampString(m.frequency, 60),
      })),
      emergencyContact: clampString(input.emergencyContact, VALIDATION_LIMITS.EMERGENCY_CONTACT_MAX),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return parentId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateParentProfile(
  parentId: string,
  input: Partial<
    Pick<
      ParentProfile,
      | 'name'
      | 'age'
      | 'city'
      | 'address'
      | 'preferredHospital'
      | 'chronicConditions'
      | 'medicalNotes'
      | 'medications'
      | 'emergencyContact'
    >
  >
): Promise<void> {
  const path = `parents/${parentId}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (input.name !== undefined) payload.name = clampString(input.name, VALIDATION_LIMITS.FULL_NAME_MAX);
    if (input.age !== undefined) payload.age = Math.min(120, Math.max(50, Number(input.age) || 65));
    if (input.city !== undefined) payload.city = clampString(input.city, VALIDATION_LIMITS.CITY_MAX);
    if (input.address !== undefined) payload.address = clampString(input.address, VALIDATION_LIMITS.ADDRESS_MAX);
    if (input.preferredHospital !== undefined)
      payload.preferredHospital = clampString(input.preferredHospital, VALIDATION_LIMITS.HOSPITAL_MAX);
    if (input.chronicConditions !== undefined)
      payload.chronicConditions = input.chronicConditions.slice(0, 15).map((c) => c.trim().slice(0, 80));
    if (input.medicalNotes !== undefined)
      payload.medicalNotes = clampString(input.medicalNotes, VALIDATION_LIMITS.MEDICAL_NOTES_MAX);
    if (input.medications !== undefined)
      payload.medications = input.medications.slice(0, 30).map((m) => ({
        name: clampString(m.name, 100),
        dosage: clampString(m.dosage, 60),
        frequency: clampString(m.frequency, 60),
      }));
    if (input.emergencyContact !== undefined)
      payload.emergencyContact = clampString(input.emergencyContact, VALIDATION_LIMITS.EMERGENCY_CONTACT_MAX);

    await updateDoc(doc(db, 'parents', parentId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteParentProfile(parentId: string): Promise<void> {
  const path = `parents/${parentId}`;
  try {
    await deleteDoc(doc(db, 'parents', parentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminAssignPartnerToParent(
  parentId: string,
  partnerUid: string,
  partnerName: string,
  familyUid: string,
  parentName: string
): Promise<void> {
  const path = `parents/${parentId}`;
  try {
    await updateDoc(doc(db, 'parents', parentId), {
      assignedPartnerUid: partnerUid,
      assignedPartnerName: clampString(partnerName, VALIDATION_LIMITS.FULL_NAME_MAX),
      updatedAt: serverTimestamp(),
    });
    if (partnerUid) {
      await createNotification({
        recipientUid: partnerUid,
        title: 'New Family Assigned',
        message: `You have been assigned as Care Partner for ${parentName}.`,
        link: '/partner',
      });
      await createNotification({
        recipientUid: familyUid,
        title: 'Care Partner Assigned',
        message: `${partnerName} is now your dedicated SaathCare Partner in Bengaluru for ${parentName}.`,
        link: '/parents',
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------
// Visit Reports
// ---------------------------------------------------------
export function subscribeVisitReports(
  uid: string,
  role: UserRole,
  onData: (reports: VisitReport[]) => void
): Unsubscribe {
  const col = collection(db, 'visitReports');
  const q =
    role === 'admin'
      ? query(col, orderBy('createdAt', 'desc'))
      : role === 'partner'
        ? query(col, where('partnerUid', '==', uid), orderBy('createdAt', 'desc'))
        : query(col, where('familyUid', '==', uid), orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as VisitReport));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'visitReports')
  );
}

export async function createVisitReport(input: {
  parentId: string;
  parentName: string;
  familyUid: string;
  partnerUid: string;
  partnerName: string;
  visitDate: string;
  checklist: VisitChecklist;
  notes: string;
  photoUrls: string[];
}): Promise<string> {
  const reportId = generateDocId('report');
  const path = `visitReports/${reportId}`;
  try {
    await setDoc(doc(db, 'visitReports', reportId), {
      reportId,
      parentId: input.parentId,
      parentName: clampString(input.parentName, VALIDATION_LIMITS.FULL_NAME_MAX),
      familyUid: input.familyUid,
      partnerUid: input.partnerUid,
      partnerName: clampString(input.partnerName, VALIDATION_LIMITS.FULL_NAME_MAX),
      visitDate: clampString(input.visitDate, 32),
      checklist: {
        vitalsRecorded: Boolean(input.checklist.vitalsRecorded),
        bpReading: clampString(input.checklist.bpReading, 40),
        sugarReading: clampString(input.checklist.sugarReading, 40),
        mood: clampString(input.checklist.mood, 60),
        medicineCheck: clampString(input.checklist.medicineCheck, 80),
        homeSafety: clampString(input.checklist.homeSafety, 80),
      },
      notes: clampString(input.notes, VALIDATION_LIMITS.REPORT_NOTES_MAX),
      photoUrls: input.photoUrls.slice(0, VALIDATION_LIMITS.MAX_PHOTOS),
      rating: 0,
      familyFeedback: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await createNotification({
      recipientUid: input.familyUid,
      title: `Visit Report Ready for ${input.parentName}`,
      message: `${input.partnerName} completed the home check-in on ${input.visitDate}. View photos & vitals.`,
      link: '/reports',
    });
    return reportId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function rateVisitReport(
  reportId: string,
  rating: number,
  familyFeedback: string
): Promise<void> {
  const path = `visitReports/${reportId}`;
  try {
    await updateDoc(doc(db, 'visitReports', reportId), {
      rating: Math.min(5, Math.max(1, Math.round(rating))),
      familyFeedback: clampString(familyFeedback, VALIDATION_LIMITS.FEEDBACK_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------
// Service Requests & Emergency Triggers
// ---------------------------------------------------------
export function subscribeServiceRequests(
  uid: string,
  role: UserRole,
  onData: (requests: ServiceRequest[]) => void
): Unsubscribe {
  const col = collection(db, 'serviceRequests');
  const q =
    role === 'admin'
      ? query(col, orderBy('createdAt', 'desc'))
      : role === 'partner'
        ? query(col, where('assignedPartnerUid', '==', uid), orderBy('createdAt', 'desc'))
        : query(col, where('familyUid', '==', uid), orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as ServiceRequest));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'serviceRequests')
  );
}

export async function createServiceRequest(input: {
  parentId: string;
  parentName: string;
  familyUid: string;
  assignedPartnerUid?: string;
  assignedPartnerName?: string;
  type: ServiceRequestType;
  title: string;
  details: string;
  preferredDate?: string;
}): Promise<string> {
  const requestId = generateDocId('req');
  const path = `serviceRequests/${requestId}`;
  const hasAssignedPartner = Boolean(input.assignedPartnerUid);
  try {
    await setDoc(doc(db, 'serviceRequests', requestId), {
      requestId,
      parentId: input.parentId,
      parentName: clampString(input.parentName, VALIDATION_LIMITS.FULL_NAME_MAX),
      familyUid: input.familyUid,
      assignedPartnerUid: input.assignedPartnerUid || '',
      assignedPartnerName: clampString(input.assignedPartnerName || '', VALIDATION_LIMITS.FULL_NAME_MAX),
      type: input.type,
      title: clampString(input.title, VALIDATION_LIMITS.REQUEST_TITLE_MAX),
      details: clampString(input.details, VALIDATION_LIMITS.REQUEST_DETAILS_MAX),
      preferredDate: clampString(input.preferredDate || '', 40),
      status: hasAssignedPartner ? 'assigned' : 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (input.assignedPartnerUid) {
      await createNotification({
        recipientUid: input.assignedPartnerUid,
        title:
          input.type === 'emergency'
            ? `URGENT Emergency Alert: ${input.parentName}`
            : `New Service Request: ${input.title}`,
        message: clampString(input.details, 250),
        link: '/partner',
      });
    }
    return requestId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateServiceRequestStatus(
  requestId: string,
  status: ServiceRequestStatus,
  assignedPartnerUid?: string,
  assignedPartnerName?: string,
  notifyFamilyUid?: string,
  title?: string
): Promise<void> {
  const path = `serviceRequests/${requestId}`;
  try {
    const payload: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (assignedPartnerUid !== undefined) {
      payload.assignedPartnerUid = assignedPartnerUid;
      payload.assignedPartnerName = clampString(assignedPartnerName || '', VALIDATION_LIMITS.FULL_NAME_MAX);
    }
    await updateDoc(doc(db, 'serviceRequests', requestId), payload);
    if (notifyFamilyUid) {
      await createNotification({
        recipientUid: notifyFamilyUid,
        title: `Request Update: ${title || 'Care Service'}`,
        message: `Status changed to ${status.replace('_', ' ')}.`,
        link: '/requests',
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteServiceRequest(requestId: string): Promise<void> {
  const path = `serviceRequests/${requestId}`;
  try {
    await deleteDoc(doc(db, 'serviceRequests', requestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------
// Consultations (Public Lead Capture + Admin CRM)
// ---------------------------------------------------------
export async function submitConsultationLead(input: {
  name: string;
  email: string;
  whatsapp: string;
  country: string;
  parentCity: string;
  notes?: string;
}): Promise<string> {
  const consultationId = generateDocId('lead');
  const path = `consultations/${consultationId}`;
  try {
    await setDoc(doc(db, 'consultations', consultationId), {
      consultationId,
      name: clampString(input.name, VALIDATION_LIMITS.FULL_NAME_MAX),
      email: clampString(input.email, VALIDATION_LIMITS.EMAIL_MAX),
      whatsapp: clampString(input.whatsapp, 40),
      country: clampString(input.country, VALIDATION_LIMITS.COUNTRY_MAX),
      parentCity: clampString(input.parentCity || 'Bengaluru', 80),
      notes: clampString(input.notes || '', VALIDATION_LIMITS.CONSULTATION_NOTES_MAX),
      status: 'new',
      createdAt: serverTimestamp(),
    });
    return consultationId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeConsultations(onData: (leads: ConsultationLead[]) => void): Unsubscribe {
  const q = query(collection(db, 'consultations'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as ConsultationLead));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'consultations')
  );
}

export async function updateConsultationStatus(
  consultationId: string,
  status: ConsultationStatus
): Promise<void> {
  const path = `consultations/${consultationId}`;
  try {
    await updateDoc(doc(db, 'consultations', consultationId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------
// Notifications
// ---------------------------------------------------------
export function subscribeNotifications(
  uid: string,
  onData: (notifications: AppNotification[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'notifications'),
    where('recipientUid', '==', uid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as AppNotification));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'notifications')
  );
}

export async function createNotification(input: {
  recipientUid: string;
  title: string;
  message: string;
  link?: string;
}): Promise<void> {
  const notificationId = generateDocId('notif');
  const path = `notifications/${notificationId}`;
  try {
    await setDoc(doc(db, 'notifications', notificationId), {
      notificationId,
      recipientUid: input.recipientUid,
      title: clampString(input.title, 140),
      message: clampString(input.message, 500),
      read: false,
      link: clampString(input.link || '', 200),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  const path = `notifications/${notificationId}`;
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------
// Shared Family Links (Read-only Sibling Portal)
// ---------------------------------------------------------
export function subscribeSharedLinks(
  familyUid: string,
  onData: (links: SharedFamilyLink[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'sharedFamilyLinks'),
    where('familyUid', '==', familyUid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as SharedFamilyLink));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'sharedFamilyLinks')
  );
}

export async function createOrRefreshSharedFamilyLink(
  familyUid: string,
  parent: ParentProfile,
  reports: VisitReport[],
  existingShareId?: string
): Promise<string> {
  const shareId = existingShareId || generateShareToken();
  const path = `sharedFamilyLinks/${shareId}`;
  const recentReports: SharedReportSummary[] = reports
    .filter((r) => r.parentId === parent.parentId)
    .slice(0, 10)
    .map((r) => ({
      visitDate: r.visitDate,
      partnerName: r.partnerName || 'Assigned Care Partner',
      mood: r.checklist.mood,
      medicineCheck: r.checklist.medicineCheck,
      homeSafety: r.checklist.homeSafety,
      notes: r.notes.slice(0, 800),
      photoUrls: (r.photoUrls || []).slice(0, 6),
    }));

  try {
    if (existingShareId) {
      await updateDoc(doc(db, 'sharedFamilyLinks', shareId), {
        parentName: clampString(parent.name, VALIDATION_LIMITS.FULL_NAME_MAX),
        city: clampString(parent.city, VALIDATION_LIMITS.CITY_MAX),
        preferredHospital: clampString(parent.preferredHospital || '', VALIDATION_LIMITS.HOSPITAL_MAX),
        recentReports,
        isActive: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'sharedFamilyLinks', shareId), {
        shareId,
        familyUid,
        parentId: parent.parentId,
        parentName: clampString(parent.name, VALIDATION_LIMITS.FULL_NAME_MAX),
        city: clampString(parent.city, VALIDATION_LIMITS.CITY_MAX),
        preferredHospital: clampString(parent.preferredHospital || '', VALIDATION_LIMITS.HOSPITAL_MAX),
        recentReports,
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return shareId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleSharedLinkStatus(shareId: string, isActive: boolean): Promise<void> {
  const path = `sharedFamilyLinks/${shareId}`;
  try {
    await updateDoc(doc(db, 'sharedFamilyLinks', shareId), {
      isActive,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getSharedFamilyLinkById(shareId: string): Promise<SharedFamilyLink | null> {
  const path = `sharedFamilyLinks/${shareId}`;
  try {
    const snap = await getDoc(doc(db, 'sharedFamilyLinks', shareId));
    return snap.exists() ? (snap.data() as SharedFamilyLink) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}
