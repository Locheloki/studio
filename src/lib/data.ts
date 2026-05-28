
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
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import type { ClinicVisit, Student, Program, YearLevel, Gender, VisitReason, Appointment, InventoryItem } from './types';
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
    contactNumber?: string;
    address?: string;
    emergencyContactName?: string;
    emergencyContactNumber?: string;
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
      address: visitData.address || '',
      contactNumber: visitData.contactNumber || '',
      emergencyContactName: visitData.emergencyContactName || '',
      emergencyContactNumber: visitData.emergencyContactNumber || '',
      lastReason: visitData.reason,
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
      lastReason: visitData.reason,
      address: visitData.address || '',
      contactNumber: visitData.contactNumber || '',
      emergencyContactName: visitData.emergencyContactName || '',
      emergencyContactNumber: visitData.emergencyContactNumber || '',
    });
  }

  // Get next queue number for today
  const today = format(new Date(), 'yyyy-MM-dd');
  const queueQuery = query(collection(db, 'clinicVisits'), where('date', '==', today), orderBy('queueNumber', 'desc'), limit(1));
  const queueSnap = await getDocs(queueQuery);
  let queueNumber = 1;
  if (!queueSnap.empty) {
    queueNumber = (queueSnap.docs[0].data().queueNumber || 0) + 1;
  }

  let triageResult = { severity: 'Low' as const, brief: 'Analyzing...' };
  try {
    triageResult = await analyzeSymptoms({
      reason: visitData.reason,
      remarks: visitData.remarks || 'No specific remarks provided.',
    });
  } catch (err) {
    triageResult = { severity: 'Low', brief: 'Triage unavailable.' };
  }

  const newVisit: Omit<ClinicVisit, 'id'> = {
    studentDocId: studentDocId,
    studentId: visitData.studentId,
    studentName: visitData.name,
    program: visitData.program,
    yearLevel: visitData.yearLevel,
    gender: visitData.gender,
    date: today,
    reason: visitData.reason,
    remarks: visitData.remarks || '',
    status: 'Pending',
    academicYear: '2023-2024',
    triageSeverity: triageResult.severity,
    aiBrief: triageResult.brief,
    queueNumber,
  };

  await addDoc(collection(db, 'clinicVisits'), newVisit);
}

export async function bulkUpdateStudents(db: Firestore, studentIds: string[], updates: Partial<Student>) {
  const batch = writeBatch(db);
  studentIds.forEach(id => {
    const ref = doc(db, 'students', id);
    batch.update(ref, updates);
  });
  await batch.commit();
}

export async function bulkDeleteStudents(db: Firestore, studentIds: string[]) {
  const batch = writeBatch(db);
  for (const studentDocId of studentIds) {
    const studentRef = doc(db, 'students', studentDocId);
    const visitsQuery = query(collection(db, 'clinicVisits'), where('studentDocId', '==', studentDocId));
    const visitsSnapshot = await getDocs(visitsQuery);
    visitsSnapshot.forEach(visitDoc => batch.delete(visitDoc.ref));
    batch.delete(studentRef);
  }
  await batch.commit();
}

export async function addInventoryItem(db: Firestore, item: Omit<InventoryItem, 'id'>) {
  await addDoc(collection(db, 'inventory'), item);
}

export async function updateInventoryItem(db: Firestore, id: string, updates: Partial<InventoryItem>) {
  const ref = doc(db, 'inventory', id);
  await updateDoc(ref, updates);
}

export async function deleteInventoryItem(db: Firestore, id: string) {
  await deleteDoc(doc(db, 'inventory', id));
}

export async function scheduleAppointment(db: Firestore, appointment: Omit<Appointment, 'id'>) {
  await addDoc(collection(db, 'appointments'), appointment);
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
  visitsSnapshot.forEach(visitDoc => batch.delete(visitDoc.ref));
  batch.delete(studentRef);
  await batch.commit();
}
