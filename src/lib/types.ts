export type Student = {
  id: string;
  studentId: string;
  name: string;
  program: Program;
  yearLevel: YearLevel;
  gender: Gender;
  avatarUrl: string;
};

export type ClinicVisit = {
  id: string;
  studentId: string;
  studentName: string;
  date: string; // ISO date string
  reason: string;
  academicYear: string;
};

export type Program = 'BSIT' | 'BSCS' | 'BSCE' | 'BSED' | 'BSN';
export const programs: Program[] = ['BSIT', 'BSCS', 'BSCE', 'BSED', 'BSN'];

export type YearLevel = '1st Year' | '2nd Year' | '3rd Year' | '4th Year';
export const yearLevels: YearLevel[] = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export type Gender = 'Male' | 'Female';
export const genders: Gender[] = ['Male', 'Female'];
