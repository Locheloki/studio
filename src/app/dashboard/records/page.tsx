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

  const queryParam = resolvedSearchParams.query;
  const programParam = resolvedSearchParams.program;
  const yearLevelParam = resolvedSearchParams.yearLevel;
  const genderParam = resolvedSearchParams.gender;
  const reasonParam = resolvedSearchParams.reason;

  const queryString = (typeof queryParam === 'string' ? queryParam : '');
  const program = (typeof programParam === 'string' ? programParam : null) as Program | null;
  const yearLevel = (typeof yearLevelParam === 'string' ? yearLevelParam : null) as YearLevel | null;
  const gender = (typeof genderParam === 'string' ? genderParam : null) as Gender | null;
  const reason = (typeof reasonParam === 'string' ? reasonParam : null) as VisitReason | null;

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
          Medical Records
        </h1>
        <p className="text-muted-foreground mt-1">
          Master student registry and visit history.
        </p>
      </header>

      {isLoading ? (
        <div className="space-y-6">
          <Card className="p-4"><Skeleton className="h-12 w-full" /></Card>
          <Skeleton className="h-96 w-full" />
        </div>
      ) : (
        <>
          {studentsError && (
            <div className="p-4 mb-6 bg-destructive/10 text-destructive rounded-lg border border-destructive/20">
              <p className="font-bold">Permission Error</p>
              <p className="text-sm">{studentsError.message}</p>
            </div>
          )}
          <RecordsClient students={(students as (Student & { id: string })[]) || []} />
        </>
      )}
    </div>
  );
}