'use client';

import { useMemo, use } from 'react';
import { collection, query, where } from 'firebase/firestore';
import { format } from 'date-fns';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { DailyLogClient } from '@/components/daily-log-client';
import { ClinicVisit } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function DailyLogPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const resolvedSearchParams = use(searchParams);
  const firestore = useFirestore();
  const dateParam = resolvedSearchParams.date;
  const selectedDate = (typeof dateParam === 'string' ? dateParam : undefined) || format(new Date(), 'yyyy-MM-dd');

  const visitsQuery = useMemoFirebase(
    () =>
      firestore
        ? query(
            collection(firestore, 'clinicVisits'),
            where('date', '==', selectedDate)
          )
        : null,
    [firestore, selectedDate]
  );

  const {
    data: visits,
    isLoading,
    error,
  } = useCollection<ClinicVisit>(visitsQuery);
  
  const sortedVisits = useMemo(() => {
    return visits ? [...visits].sort((a,b) => a.studentName.localeCompare(b.studentName)) : [];
  }, [visits]);

  return (
    <div className="p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Daily Clinic Log
        </h1>
        <p className="text-muted-foreground mt-1">
          View all student visits for a specific day.
        </p>
      </header>
      {isLoading && (
         <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
                <Card>
                    <CardContent className="p-0">
                        <Skeleton className="h-[290px] w-full" />
                    </CardContent>
                </Card>
            </div>
            <div className="md:col-span-2">
                <Card>
                    <Skeleton className="h-12 w-full rounded-b-none" />
                    <div className="p-4">
                        <Skeleton className="h-8 w-full mb-2" />
                        <Skeleton className="h-8 w-full" />
                    </div>
                </Card>
            </div>
        </div>
      )}
      {error && (
        <div className="p-4 bg-destructive/10 text-destructive rounded-lg border border-destructive/20">
          <p className="font-bold">Access Denied or Connection Error</p>
          <p className="text-sm">{error.message}</p>
        </div>
      )}
      {!isLoading && !error && (
        <DailyLogClient visits={sortedVisits || []} selectedDate={selectedDate} />
      )}
    </div>
  );
}