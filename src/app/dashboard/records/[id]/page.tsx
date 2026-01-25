'use client';
import { notFound, useParams } from 'next/navigation';
import { format } from 'date-fns';
import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where } from 'firebase/firestore';
import { useMemo } from 'react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Student, ClinicVisit } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';


export default function StudentDetailsPage() {
  const firestore = useFirestore();
  const params = useParams();
  const studentId = params.id as string;

  const studentRef = useMemoFirebase(() => (firestore && studentId ? doc(firestore, 'students', studentId) : null), [firestore, studentId]);
  const { data: student, isLoading: studentLoading, error: studentError } = useDoc<Student>(studentRef);
  
  const visitsQuery = useMemoFirebase(
    () => (firestore && studentId ? query(collection(firestore, 'clinicVisits'), where('studentDocId', '==', studentId)) : null),
    [firestore, studentId]
  );
  const { data: visits, isLoading: visitsLoading, error: visitsError } = useCollection<ClinicVisit>(visitsQuery);
  
  const sortedVisits = useMemo(() => {
    return visits ? [...visits].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()) : [];
  }, [visits]);

  const visitStats = useMemo(() => {
    if (!visits || visits.length === 0) {
      return {
        totalVisits: 0,
        mostCommonReason: 'N/A',
      };
    }

    const reasonCounts = visits.reduce((acc, visit) => {
      acc[visit.reason] = (acc[visit.reason] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const mostCommonReason = Object.entries(reasonCounts).reduce(
      (a, b) => (b[1] > a[1] ? b : a),
      ['', 0]
    )[0];

    return {
      totalVisits: visits.length,
      mostCommonReason: mostCommonReason || 'N/A',
    };
  }, [visits]);


  if (studentLoading || visitsLoading) {
    return (
        <div className="p-4 md:p-8 space-y-8">
             <div className="flex items-center gap-4">
                <Skeleton className="h-10 w-10" />
                <Skeleton className="h-8 w-1/2" />
            </div>
            <Card><CardContent className="p-6"><Skeleton className="h-24 w-full" /></CardContent></Card>
            <Card><CardHeader><Skeleton className="h-8 w-1/4" /></CardHeader><CardContent><Skeleton className="h-32 w-full" /></CardContent></Card>
        </div>
    )
  }

  if (studentError || visitsError) {
    return <p className="p-8 text-destructive">Error loading data.</p>;
  }

  if (!student) {
    notFound();
  }

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="icon">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Student Medical History
        </h1>
      </div>

      <Card>
        <CardContent className="p-6 flex flex-col md:flex-row items-start gap-6">
          <Avatar className="h-24 w-24 border-2 border-primary">
            <AvatarImage
              src={student.avatarUrl}
              alt={student.name}
            />
            <AvatarFallback className="text-3xl">
              {student.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 flex-1">
            <InfoItem label="Name" value={student.name} />
            <InfoItem
              label="Student ID"
              value={student.studentId}
              className="font-mono"
            />
            <InfoItem label="Gender" value={student.gender} />
            <InfoItem label="Program">
              <Badge variant="secondary">{student.program}</Badge>
            </InfoItem>
            <InfoItem label="Year Level" value={String(student.yearLevel)} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Visit Analytics</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InfoItem label="Total Visits" value={String(visitStats.totalVisits)} />
          <InfoItem label="Most Common Reason" value={visitStats.mostCommonReason} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Visit History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Reason for Visit</TableHead>
                <TableHead>Academic Year</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedVisits.length > 0 ? (
                sortedVisits.map((visit) => (
                  <TableRow key={visit.id}>
                    <TableCell>
                      {format(new Date(visit.date), 'MMMM d, yyyy')}
                    </TableCell>
                    <TableCell>{visit.reason}</TableCell>
                    <TableCell>{visit.academicYear}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center">
                    No visit history found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function InfoItem({
  label,
  value,
  children,
  className,
}: {
  label: string;
  value?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      {value && <p className={className}>{value}</p>}
      {children}
    </div>
  );
}
