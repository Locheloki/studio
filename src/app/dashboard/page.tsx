'use client';
import type { Program, YearLevel, Gender, VisitReason } from '@/lib/types';
import { RecordsClient } from '@/components/records-client';
import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, startAt, endAt, getDocs, collectionGroup } from 'firebase/firestore';
import type { Student, ClinicVisit } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

export default function RecordsPage() {
  const firestore = useFirestore();
  const searchParams = useSearchParams();

  const queryString = searchParams.get('query') || '';
  const program = searchParams.get('program') as Program | null;
  const yearLevel = searchParams.get('yearLevel') as YearLevel | null;
  const gender = searchParams.get('gender') as Gender | null;
  const reason = searchParams.get('reason') as VisitReason | null;

  const studentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    
    // If filtering by reason, we must query clinicVisits.
    // Otherwise, we query students.
    const isReasonFilterActive = reason && reason !== 'all';
    let q = query(collection(firestore, isReasonFilterActive ? 'clinicVisits' : 'students'));

    if (program && program !== 'all') {
      q = query(q, where('program', '==', program));
    }
    if (yearLevel && yearLevel !== 'all') {
      q = query(q, where('yearLevel', '==', yearLevel));
    }
    if (gender && gender !== 'all') {
      q = query(q, where('gender', '==', gender));
    }
    if (isReasonFilterActive) {
      q = query(q, where('reason', '==', reason));
    }

    if(queryString){
        const nameField = isReasonFilterActive ? 'studentName' : 'name';
        q = query(q, orderBy(nameField), startAt(queryString), endAt(queryString + '\uf8ff'));
    }

    return q;
  }, [firestore, program, yearLevel, gender, reason, queryString]);

  const { data: queryResults, isLoading, error } = useCollection(studentsQuery);
  
  const students = useMemo(() => {
    const isReasonFilterActive = reason && reason !== 'all';
    if (!queryResults) return [];

    if (isReasonFilterActive) {
      // Results are ClinicVisit[], we need to transform them to Student[] and deduplicate
      const studentMap = new Map<string, Student & {id: string}>();
      (queryResults as ClinicVisit[]).forEach(visit => {
        if (!studentMap.has(visit.studentId)) {
          studentMap.set(visit.studentId, {
            id: visit.studentDocId, // use studentDocId for linking to detail page
            studentId: visit.studentId,
            name: visit.studentName,
            program: visit.program,
            yearLevel: visit.yearLevel,
            gender: visit.gender,
            avatarUrl: '', // Not available in visit, but needed for RecordsClient
          });
        }
      });
      return Array.from(studentMap.values());
    }
    
    // If not filtering by reason, results are already Student[]
    return queryResults as (Student & {id: string})[];
  }, [queryResults, reason]);


  return (
    <div className="p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Student Records
        </h1>
        <p className="text-muted-foreground mt-1">
          Search, filter, and manage student medical records.
        </p>
      </header>
       {isLoading && 
        <div className="space-y-6">
            <Card className="p-4"><Skeleton className="h-10 w-full" /></Card>
            <Card className="p-4">
                <Skeleton className="h-12 w-full mb-2" />
                <Skeleton className="h-16 w-full mb-2" />
                <Skeleton className="h-16 w-full" />
            </Card>
        </div>
       }
       {error && <p className="text-destructive-foreground">Error: {error.message}</p>}
      {!isLoading && !error && <RecordsClient students={students || []} />}
    </div>
  );
}
