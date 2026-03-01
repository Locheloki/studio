'use client';
export type Student = {
  studentId: string;
  name: string;
  program: Program;
  yearLevel: YearLevel;
  gender: Gender | 'Unknown';
  address?: string;
  avatarUrl: string;
  contactNumber?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string;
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

export type ClinicVisit = {
  id: string;
  studentDocId: string;
  studentId: string;
  studentName: string;
  program: Program;
  yearLevel: YearLevel;
  gender: Gender;
  date: string; // ISO date string (yyyy-MM-dd)
  reason: VisitReason;
  remarks?: string;
  academicYear: string;
  triageSeverity?: TriageSeverity;
  aiBrief?: string;
};

export type Program = 'BSIT' | 'BSCS' | 'BSCE' | 'BSED' | 'BSN';
export const programs: readonly Program[] = ['BSIT', 'BSCS', 'BSCE', 'BSED', 'BSN'];

export type YearLevel = '1st Year' | '2nd Year' | '3rd Year' | '4th Year';
export const yearLevels: readonly YearLevel[] = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export type Gender = 'Male' | 'Female';
export const genders: readonly Gender[] = ['Male', 'Female'];
