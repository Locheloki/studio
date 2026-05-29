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
  deleteDoc,
} from 'firebase/firestore';
import type { ClinicVisit, Student, Program, YearLevel, Gender, VisitReason, Appointment, InventoryItem } from './types';
import { format } from 'date-fns';
import { analyzeSymptoms } from '@/ai/flows/triage-flow';

export async function addClinicVisit(
  db: Firestore,
  visitData: {
    isReturning: boolean;
    studentId: string;
    reason: VisitReason;
    remarks?: string;
    name?: string;
    program?: Program;
    yearLevel?: YearLevel;
    gender?: Gender;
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
  let finalStudentData: any;

  if (querySnapshot.empty) {
    // If they claimed to be returning but weren't found, throw an error
    if (visitData.isReturning) {
      throw new Error("Student ID not found. Please register as a new patient by toggling off 'Returning Patient'.");
    }

    // New patient registration
    const newStudentRef = doc(collection(db, 'students'));
    studentDocId = newStudentRef.id;

    const newStudent: Student = {
      studentId: visitData.studentId,
      name: visitData.name || 'Unknown Patient',
      program: visitData.program || 'BSIT',
      yearLevel: visitData.yearLevel || '1st Year',
      gender: visitData.gender || 'Male',
      address: visitData.address || '',
      contactNumber: visitData.contactNumber || '',
      emergencyContactName: visitData.emergencyContactName || '',
      emergencyContactNumber: visitData.emergencyContactNumber || '',
      lastReason: visitData.reason,
    };
    await setDoc(newStudentRef, newStudent);
    finalStudentData = newStudent;
  } else {
    // Found existing student
    const studentDoc = querySnapshot.docs[0];
    studentDocId = studentDoc.id;
    finalStudentData = studentDoc.data();

    // If they aren't marked as returning, it means they filled the full form; update their records.
    if (!visitData.isReturning) {
      const updates: any = {
        name: visitData.name || finalStudentData.name,
        program: visitData.program || finalStudentData.program,
        yearLevel: visitData.yearLevel || finalStudentData.yearLevel,
        gender: visitData.gender || finalStudentData.gender,
        lastReason: visitData.reason,
        address: visitData.address || finalStudentData.address,
        contactNumber: visitData.contactNumber || finalStudentData.contactNumber,
        emergencyContactName: visitData.emergencyContactName || finalStudentData.emergencyContactName,
        emergencyContactNumber: visitData.emergencyContactNumber || finalStudentData.emergencyContactNumber,
      };
      await updateDoc(studentDoc.ref, updates);
      finalStudentData = { ...finalStudentData, ...updates };
    }
  }

  const today = format(new Date(), 'yyyy-MM-dd');
  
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
    studentName: finalStudentData.name,
    program: finalStudentData.program,
    yearLevel: finalStudentData.yearLevel,
    gender: finalStudentData.gender,
    date: today,
    reason: visitData.reason,
    remarks: visitData.remarks || '',
    status: 'Pending',
    academicYear: '2023-2024',
    triageSeverity: triageResult.severity,
    aiBrief: triageResult.brief,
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
