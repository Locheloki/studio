'use client';
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  Firestore,
  doc,
  writeBatch,
} from 'firebase/firestore';
import type { ClinicVisit, Student, Program, YearLevel, Gender } from './types';
import { format } from 'date-fns';

export async function addClinicVisit(
  db: Firestore,
  visitData: {
    name: string;
    studentId: string;
    program: Program;
    yearLevel: YearLevel;
    gender: Gender;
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
      gender: visitData.gender,
      avatarUrl: '',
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


export async function deleteStudentAndVisits(db: Firestore, studentId: string) {
    const studentRef = doc(db, 'students', studentId);
    const visitsQuery = query(collection(db, 'clinicVisits'), where('studentDocId', '==', studentId));

    const batch = writeBatch(db);

    const visitsSnapshot = await getDocs(visitsQuery);
    visitsSnapshot.forEach(doc => {
        batch.delete(doc.ref);
    });

    batch.delete(studentRef);

    await batch.commit();
}
