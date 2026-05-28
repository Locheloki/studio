
'use client';

export type UserRole = 'Nurse' | 'Admin' | 'Supervisor';

export type AppUser = {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
};

export type Student = {
  studentId: string;
  name: string;
  program: Program;
  yearLevel: YearLevel;
  gender: Gender | 'Unknown';
  address?: string;
  avatarUrl?: string;
  contactNumber?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string;
  lastReason?: VisitReason;
};

export const visitReasons = [
  'Feeling Sick',
  'Injury',
  'Medication',
  'Consultation',
  'Follow-up',
  'Other',
] as const;
export type VisitReason = (typeof visitReasons)[number];

export type TriageSeverity = 'Low' | 'Medium' | 'High';
export type VisitStatus = 'Pending' | 'Reviewed' | 'Follow-up Required';

export type ClinicVisit = {
  id: string;
  studentDocId: string;
  studentId: string;
  studentName: string;
  program: Program;
  yearLevel: YearLevel;
  gender: Gender;
  date: string;
  reason: VisitReason;
  remarks?: string;
  status: VisitStatus;
  academicYear: string;
  triageSeverity?: TriageSeverity;
  aiBrief?: string;
  queueNumber?: number;
};

export type InventoryItem = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  minThreshold: number;
};

export type AppointmentStatus = 'Scheduled' | 'Completed' | 'Cancelled';

export type Appointment = {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  time: string;
  reason: string;
  status: AppointmentStatus;
};

export type Program = 'BSIT' | 'BSCS' | 'BSCE' | 'BSED' | 'BSN';
export const programs: readonly Program[] = ['BSIT', 'BSCS', 'BSCE', 'BSED', 'BSN'];

export type YearLevel = '1st Year' | '2nd Year' | '3rd Year' | '4th Year';
export const yearLevels: readonly YearLevel[] = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export type Gender = 'Male' | 'Female';
export const genders: readonly Gender[] = ['Male', 'Female'];
