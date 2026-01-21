import { subDays, format } from 'date-fns';
import type { Student, ClinicVisit, Program, YearLevel, Gender } from './types';
import { PlaceHolderImages } from './placeholder-images';

const avatar = PlaceHolderImages.find(img => img.id === 'student-avatar')?.imageUrl || '';

const students: Student[] = [
  { id: '1', studentId: '2023-0001', name: 'John Doe', program: 'BSIT', yearLevel: '3rd Year', gender: 'Male', avatarUrl: avatar },
  { id: '2', studentId: '2022-0102', name: 'Jane Smith', program: 'BSN', yearLevel: '4th Year', gender: 'Female', avatarUrl: avatar },
  { id: '3', studentId: '2024-0203', name: 'Peter Jones', program: 'BSCS', yearLevel: '1st Year', gender: 'Male', avatarUrl: avatar },
  { id: '4', studentId: '2023-0304', name: 'Mary Johnson', program: 'BSED', yearLevel: '2nd Year', gender: 'Female', avatarUrl: avatar },
  { id: '5', studentId: '2022-0405', name: 'Chris Lee', program: 'BSCE', yearLevel: '4th Year', gender: 'Male', avatarUrl: avatar },
  { id: '6', studentId: '2023-0506', name: 'Patricia Williams', program: 'BSIT', yearLevel: '3rd Year', gender: 'Female', avatarUrl: avatar },
];

const visits: ClinicVisit[] = [
  { id: 'v1', studentId: '1', studentName: 'John Doe', date: format(subDays(new Date(), 2), 'yyyy-MM-dd'), reason: 'Headache and fever.', academicYear: '2023-2024' },
  { id: 'v2', studentId: '2', studentName: 'Jane Smith', date: format(subDays(new Date(), 2), 'yyyy-MM-dd'), reason: 'Annual medical checkup.', academicYear: '2023-2024' },
  { id: 'v3', studentId: '4', studentName: 'Mary Johnson', date: format(subDays(new Date(), 1), 'yyyy-MM-dd'), reason: 'Stomach ache.', academicYear: '2023-2024' },
  { id: 'v4', studentId: '1', studentName: 'John Doe', date: format(subDays(new Date(), 10), 'yyyy-MM-dd'), reason: 'Follow-up checkup.', academicYear: '2023-2024' },
  { id: 'v5', studentId: '5', studentName: 'Chris Lee', date: format(new Date(), 'yyyy-MM-dd'), reason: 'Minor injury from sports.', academicYear: '2023-2024' },
  { id: 'v6', studentId: '3', studentName: 'Peter Jones', date: format(new Date(), 'yyyy-MM-dd'), reason: 'Cold and cough symptoms.', academicYear: '2023-2024' },
];

// Simulate API latency
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export async function getStudents(filters?: {
  query?: string;
  program?: Program;
  yearLevel?: YearLevel;
  gender?: Gender;
}): Promise<Student[]> {
  await delay(200);
  let filteredStudents = students;

  if (filters?.query) {
    const lowerCaseQuery = filters.query.toLowerCase();
    filteredStudents = filteredStudents.filter(s =>
      s.name.toLowerCase().includes(lowerCaseQuery) ||
      s.studentId.toLowerCase().includes(lowerCaseQuery)
    );
  }
  if (filters?.program) {
    filteredStudents = filteredStudents.filter(s => s.program === filters.program);
  }
  if (filters?.yearLevel) {
    filteredStudents = filteredStudents.filter(s => s.yearLevel === filters.yearLevel);
  }
  if (filters?.gender) {
    filteredStudents = filteredStudents.filter(s => s.gender === filters.gender);
  }

  return filteredStudents;
}

export async function getStudentById(id: string): Promise<Student | undefined> {
  await delay(200);
  return students.find(s => s.id === id);
}

export async function getVisitsForStudent(studentId: string): Promise<ClinicVisit[]> {
  await delay(200);
  return visits.filter(v => v.studentId === studentId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getVisitsByDate(date: string): Promise<ClinicVisit[]> {
  await delay(200);
  return visits.filter(v => v.date === date).sort((a,b) => a.studentName.localeCompare(b.studentName));
}

// Mock function for adding a visit. In a real app, this would write to Firestore.
let nextVisitId = visits.length + 1;
export async function addClinicVisit(visitData: Omit<ClinicVisit, 'id' | 'date' | 'academicYear'>) {
    await delay(500);
    const newVisit: ClinicVisit = {
        ...visitData,
        id: `v${nextVisitId++}`,
        date: format(new Date(), 'yyyy-MM-dd'),
        academicYear: '2023-2024',
    };
    visits.push(newVisit);
    console.log("Added new visit: ", newVisit);
    return newVisit;
}
