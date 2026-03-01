'use client';
import { use } from 'react';
import type { Program, YearLevel, Gender, VisitReason } from '@/lib/types';
import { RecordsClient } from '@/components/records-client';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, startAt, endAt } from 'firebase/firestore';
import type { Student } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

export default function RecordsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const resolvedSearchParams = use(searchParams);
  const firestore = useFirestore();

  const queryString = (resolvedSearchParams.query as string) || '';
  const program = resolvedSearchParams.program as Program | null;
  const yearLevel = resolvedSearchParams.yearLevel as YearLevel | null;
  const gender = resolvedSearchParams.gender as Gender | null;
  const reason = resolvedSearchParams.reason as VisitReason | null;

  // Fetch Students for the directory
  const studentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    let q = query(collection(firestore, 'students'));

    if (program && program !== 'all') q = query(q, where('program', '==', program));
    if (yearLevel && yearLevel !== 'all') q = query(q, where('yearLevel', '==', yearLevel));
    if (gender && gender !== 'all') q = query(q, where('gender', '==', gender));
    if (reason && reason !== 'all') q = query(q, where('lastReason', '==', reason));
    
    if (queryString) {
      q = query(q, orderBy('name'), startAt(queryString), endAt(queryString + '\uf8ff'));
    }

    return q;
  }, [firestore, program, yearLevel, gender, reason, queryString]);

  const { data: students, isLoading, error: studentsError } = useCollection<Student>(studentsQuery);

  return (
    <div className="p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight text-primary">
          Clinic Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage medical records and student history.
        </p>
      </header>

      {isLoading ? (
        <div className="space-y-6">
          <Card className="p-4"><Skeleton className="h-12 w-full" /></Card>
          <Skeleton className="h-96 w-full" />
        </div>
      ) : (
        <>
          {studentsError && <p className="text-destructive">Error: {studentsError.message}</p>}
          <RecordsClient students={(students as (Student & { id: string })[]) || []} />
        </>
      )}
    </div>
  );
}
