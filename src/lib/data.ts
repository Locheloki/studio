'use client';
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  Firestore,
} from 'firebase/firestore';
import type { ClinicVisit, Student, Program, YearLevel } from './types';
import { format } from 'date-fns';
import { PlaceHolderImages } from './placeholder-images';

const avatar =
  PlaceHolderImages.find((img) => img.id === 'student-avatar')?.imageUrl || '';

export async function addClinicVisit(
  db: Firestore,
  visitData: {
    name: string;
    studentId: string;
    program: Program;
    yearLevel: YearLevel;
    reason: string;
  }
) {
  const studentsRef = collection(db, 'students');
  const q = query(studentsRef, where('studentId', '==', visitData.studentId));
  const querySnapshot = await getDocs(q);

  let studentDocId: string;

  if (querySnapshot.empty) {
    const newStudent: Omit<Student, 'id'> = {
      studentId: visitData.studentId,
      name: visitData.name,
      program: visitData.program,
      yearLevel: visitData.yearLevel,
      gender: 'Unknown', 
      avatarUrl: avatar,
    };
    const newStudentRef = await addDoc(studentsRef, newStudent);
    studentDocId = newStudentRef.id;
  } else {
    studentDocId = querySnapshot.docs[0].id;
  }

  const newVisit: Omit<ClinicVisit, 'id'> = {
    studentDocId: studentDocId,
    studentId: visitData.studentId,
    studentName: visitData.name,
    date: format(new Date(), 'yyyy-MM-dd'),
    reason: visitData.reason,
    academicYear: '2023-2024',
  };

  await addDoc(collection(db, 'clinicVisits'), newVisit);
}
