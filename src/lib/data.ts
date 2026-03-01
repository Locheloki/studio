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
  updateDoc,
  setDoc,
} from 'firebase/firestore';
import type { ClinicVisit, Student, Program, YearLevel, Gender, VisitReason } from './types';
import { format } from 'date-fns';
import { analyzeSymptoms } from '@/ai/flows/triage-flow';

export async function addClinicVisit(
  db: Firestore,
  visitData: {
    name: string;
    studentId: string;
    program: Program;
    yearLevel: YearLevel;
    gender: Gender;
    reason: VisitReason;
    remarks?: string;
  }
) {
  const studentsRef = collection(db, 'students');
  const q = query(studentsRef, where('studentId', '==', visitData.studentId));
  const querySnapshot = await getDocs(q);

  let studentDocId: string;

  if (querySnapshot.empty) {
    const newStudentRef = doc(collection(db, 'students'));
    studentDocId = newStudentRef.id;

    const newStudent: Student = {
      studentId: visitData.studentId,
      name: visitData.name,
      program: visitData.program,
      yearLevel: visitData.yearLevel,
      gender: visitData.gender,
      address: '',
      avatarUrl: '',
      contactNumber: '',
      emergencyContactName: '',
      emergencyContactNumber: '',
    };
    await setDoc(newStudentRef, newStudent);
  } else {
    const studentDoc = querySnapshot.docs[0];
    studentDocId = studentDoc.id;
    await updateDoc(studentDoc.ref, {
      name: visitData.name,
      program: visitData.program,
      yearLevel: visitData.yearLevel,
      gender: visitData.gender,
    });
  }

  // AI Triage Analysis
  let triageResult = { severity: 'Low' as const, brief: '' };
  try {
    triageResult = await analyzeSymptoms({
      reason: visitData.reason,
      remarks: visitData.remarks || 'No remarks provided.',
    });
  } catch (err) {
    console.error('AI Triage failed:', err);
  }

  const newVisit: Omit<ClinicVisit, 'id'> = {
    studentDocId: studentDocId,
    studentId: visitData.studentId,
    studentName: visitData.name,
    program: visitData.program,
    yearLevel: visitData.yearLevel,
    gender: visitData.gender,
    date: format(new Date(), 'yyyy-MM-dd'),
    reason: visitData.reason,
    remarks: visitData.remarks || '',
    academicYear: '2023-2024',
    triageSeverity: triageResult.severity,
    aiBrief: triageResult.brief,
  };

  await addDoc(collection(db, 'clinicVisits'), newVisit);
}

export async function updateStudentDetails(db: Firestore, studentDocId: string, data: Partial<Student>) {
    const studentRef = doc(db, 'students', studentDocId);
    await updateDoc(studentRef, data);
}

export async function deleteStudentAndVisits(db: Firestore, studentDocId: string) {
    const studentRef = doc(db, 'students', studentDocId);
    const visitsQuery = query(collection(db, 'clinicVisits'), where('studentDocId', '==', studentDocId));

    const batch = writeBatch(db);

    const visitsSnapshot = await getDocs(visitsQuery);
    visitsSnapshot.forEach(visitDoc => {
        batch.delete(visitDoc.ref);
    });

    batch.delete(studentRef);

    await batch.commit();
}
