import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'user' | 'partner' | 'admin';

export type SubscriptionPlan = 'none' | 'essential' | 'couple' | 'hospital_addon';
export type SubscriptionStatus = 'inactive' | 'active' | 'paused';

export interface SubscriptionInfo {
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  monthlyFeeInr: number;
  addons: string[];
}

export interface UserPreferences {
  emailNotifications: boolean;
  whatsappAlerts: boolean;
  theme: 'light' | 'dark';
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  photoURL?: string;
  phone?: string;
  country?: string;
  timezone?: string;
  role: UserRole;
  isActive: boolean;
  subscription?: SubscriptionInfo;
  preferences?: UserPreferences;
  createdAt?: Timestamp;
  lastLoginAt?: Timestamp;
}

export interface MedicationItem {
  name: string;
  dosage: string;
  frequency: string;
}

export interface ParentProfile {
  parentId: string;
  familyUid: string;
  familyName?: string;
  assignedPartnerUid?: string;
  assignedPartnerName?: string;
  name: string;
  age: number;
  city: string;
  address: string;
  preferredHospital?: string;
  chronicConditions?: string[];
  medicalNotes?: string;
  medications?: MedicationItem[];
  emergencyContact: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface VisitChecklist {
  vitalsRecorded: boolean;
  bpReading: string;
  sugarReading: string;
  mood: string;
  medicineCheck: string;
  homeSafety: string;
}

export interface VisitReport {
  reportId: string;
  parentId: string;
  parentName?: string;
  familyUid: string;
  partnerUid: string;
  partnerName?: string;
  visitDate: string;
  checklist: VisitChecklist;
  notes: string;
  photoUrls: string[];
  rating: number;
  familyFeedback?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type ServiceRequestType = 'doctor_escort' | 'medicine_delivery' | 'errand' | 'emergency';
export type ServiceRequestStatus = 'pending' | 'assigned' | 'in_progress' | 'completed';

export interface ServiceRequest {
  requestId: string;
  parentId: string;
  parentName?: string;
  familyUid: string;
  assignedPartnerUid?: string;
  assignedPartnerName?: string;
  type: ServiceRequestType;
  title: string;
  details: string;
  preferredDate?: string;
  status: ServiceRequestStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type ConsultationStatus = 'new' | 'scheduled' | 'converted' | 'archived';

export interface ConsultationLead {
  consultationId: string;
  name: string;
  email: string;
  whatsapp: string;
  country: string;
  parentCity: string;
  notes?: string;
  status: ConsultationStatus;
  createdAt?: Timestamp;
}

export interface AppNotification {
  notificationId: string;
  recipientUid: string;
  title: string;
  message: string;
  read: boolean;
  link?: string;
  createdAt?: Timestamp;
}

export interface SharedReportSummary {
  visitDate: string;
  partnerName: string;
  mood: string;
  medicineCheck: string;
  homeSafety: string;
  notes: string;
  photoUrls: string[];
}

export interface SharedFamilyLink {
  shareId: string;
  familyUid: string;
  parentId: string;
  parentName: string;
  city?: string;
  preferredHospital?: string;
  recentReports: SharedReportSummary[];
  isActive: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export const VALIDATION_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ID_MAX: 128,
  FULL_NAME_MAX: 100,
  EMAIL_MAX: 160,
  PHONE_MAX: 32,
  COUNTRY_MAX: 80,
  TIMEZONE_MAX: 80,
  CITY_MAX: 60,
  ADDRESS_MAX: 300,
  HOSPITAL_MAX: 150,
  MEDICAL_NOTES_MAX: 1000,
  EMERGENCY_CONTACT_MAX: 160,
  REPORT_NOTES_MAX: 2000,
  FEEDBACK_MAX: 1000,
  REQUEST_TITLE_MAX: 140,
  REQUEST_DETAILS_MAX: 1500,
  CONSULTATION_NOTES_MAX: 1000,
  MAX_PHOTOS: 6,
  MAX_IMAGE_BYTES: 5 * 1024 * 1024,
} as const;

export const BOOTSTRAPPED_ADMIN_EMAIL = 'kaushal.0251mba753@dgu.ac.in';
