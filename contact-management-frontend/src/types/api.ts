export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface FieldErrorDetail {
  field: string;
  message: string;
}

/** Shape of every error body returned by the Spring Boot backend. */
export interface ApiErrorBody {
  timestamp: string;
  status: number;
  error: string;
  code: string;
  message: string;
  path: string;
  fieldErrors: FieldErrorDetail[];
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

/* ── Dashboard ──────────────────────────────── */

export interface RecentContact {
  id: number;
  firstName: string;
  lastName: string;
  company: string | null;
  primaryEmail: string | null;
  primaryPhone: string | null;
  createdAt: string;
}

export interface DashboardSummary {
  totalContacts: number;
  contactsThisMonth: number;
  contactsThisWeek: number;
  recentContacts: RecentContact[];
}

/* ── Contacts ────────────────────────────────── */

export type EmailLabel = 'WORK' | 'PERSONAL' | 'OTHER';
export type PhoneLabel = 'WORK' | 'HOME' | 'PERSONAL' | 'MOBILE' | 'OTHER';

export interface ContactEmail {
  id?: number;
  email: string;
  label: EmailLabel;
  isPrimary: boolean;
}

export interface ContactPhone {
  id?: number;
  phoneNumber: string;
  label: PhoneLabel;
  isPrimary: boolean;
}

export interface ContactSummary {
  id: number;
  firstName: string;
  lastName: string;
  title: string | null;
  company: string | null;
  primaryEmail: string | null;
  primaryPhone: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContactDetail {
  id: number;
  firstName: string;
  lastName: string;
  title: string | null;
  company: string | null;
  jobPosition: string | null;
  notes: string | null;
  avatarUrl: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  postalCode: string | null;
  birthday: string | null;
  emails: ContactEmail[];
  phoneNumbers: ContactPhone[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateContactPayload {
  firstName: string;
  lastName: string;
  title?: string | null;
  company?: string | null;
  jobPosition?: string | null;
  notes?: string | null;
  avatarUrl?: string | null;
  website?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  postalCode?: string | null;
  birthday?: string | null;
  emails: { email: string; label: EmailLabel; isPrimary: boolean }[];
  phoneNumbers: { phoneNumber: string; label: PhoneLabel; isPrimary: boolean }[];
}

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
