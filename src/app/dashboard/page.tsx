'use client';
import type { Program, YearLevel, Gender } from '@/lib/types';
import { RecordsClient } from '@/components/records-client';
import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, startAt, endAt } from 'firebase/firestore';
import type { Student } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

export default function RecordsPage() {
  const firestore = useFirestore();
  const searchParams = useSearchParams();

  const queryString = searchParams.get('query') || '';
  const program = searchParams.get('program') as Program | null;
  const yearLevel = searchParams.get('yearLevel') as YearLevel | null;
  const gender = searchParams.get('gender') as Gender | null;

  const studentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    let q = query(collection(firestore, 'students'));
    
    if (program && program !== 'all') {
      q = query(q, where('program', '==', program));
    }
    if (yearLevel && yearLevel !== 'all') {
      q = query(q, where('yearLevel', '==', yearLevel));
    }
    if (gender && gender !== 'all') {
      q = query(q, where('gender', '==', gender));
    }
    if(queryString){
        q = query(q, orderBy('name'), startAt(queryString), endAt(queryString + '\uf8ff'));
    }

    return q;
  }, [firestore, program, yearLevel, gender, queryString]);

  const { data: students, isLoading, error } = useCollection<Student>(studentsQuery);
  
  const filteredStudents = useMemo(() => {
    if (!students || !queryString) return students;
    const lowerCaseQuery = queryString.toLowerCase();
    return students.filter(s =>
      s.name.toLowerCase().includes(lowerCaseQuery) ||
      s.studentId.toLowerCase().includes(lowerCaseQuery)
    );
  }, [students, queryString]);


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
      {!isLoading && !error && <RecordsClient students={filteredStudents || []} />}
    </div>
  );
}
