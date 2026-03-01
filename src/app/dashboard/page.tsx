'use client';
import type { Program, YearLevel, Gender, VisitReason } from '@/lib/types';
import { RecordsClient } from '@/components/records-client';
import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, startAt, endAt } from 'firebase/firestore';
import type { Student, ClinicVisit } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { DashboardStats } from '@/components/dashboard-stats';

export default function RecordsPage() {
  const firestore = useFirestore();
  const searchParams = useSearchParams();

  const queryString = searchParams.get('query') || '';
  const program = searchParams.get('program') as Program | null;
  const yearLevel = searchParams.get('yearLevel') as YearLevel | null;
  const gender = searchParams.get('gender') as Gender | null;
  const reason = searchParams.get('reason') as VisitReason | null;

  // 1. Fetch Students for the directory
  const studentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    let q = query(collection(firestore, 'students'));

    if (program && program !== 'all') q = query(q, where('program', '==', program));
    if (yearLevel && yearLevel !== 'all') q = query(q, where('yearLevel', '==', yearLevel));
    if (gender && gender !== 'all') q = query(q, where('gender', '==', gender));
    
    if (queryString) {
      q = query(q, orderBy('name'), startAt(queryString), endAt(queryString + '\uf8ff'));
    }

    return q;
  }, [firestore, program, yearLevel, gender, queryString]);

  // 2. Fetch all visits for the stats component
  const allVisitsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'clinicVisits'));
  }, [firestore]);

  const { data: students, isLoading: isLoadingStudents, error: studentsError } = useCollection<Student>(studentsQuery);
  const { data: allVisits, isLoading: isLoadingVisits } = useCollection<ClinicVisit>(allVisitsQuery);

  const isLoading = isLoadingStudents || isLoadingVisits;

  return (
    <div className="p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight text-primary">
          Clinic Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage medical records and monitor health trends.
        </p>
      </header>

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Skeleton className="h-[300px] w-full" />
            <Skeleton className="h-[300px] w-full" />
          </div>
          <Card className="p-4"><Skeleton className="h-10 w-full" /></Card>
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <>
          <DashboardStats visits={allVisits || []} />
          {studentsError && <p className="text-destructive">Error: {studentsError.message}</p>}
          <RecordsClient students={(students as (Student & { id: string })[]) || []} />
        </>
      )}
    </div>
  );
}
