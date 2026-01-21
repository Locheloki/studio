import { notFound } from 'next/navigation';
import { getStudentById, getVisitsForStudent } from '@/lib/data';
import { format } from 'date-fns';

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

export default async function StudentDetailsPage({ params }: { params: { id: string } }) {
  const student = await getStudentById(params.id);
  
  if (!student) {
    notFound();
  }

  const visits = await getVisitsForStudent(student.id);

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="icon">
            <Link href="/dashboard"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline tracking-tight">Student Medical History</h1>
      </div>

      <Card>
        <CardContent className="p-6 flex flex-col md:flex-row items-start gap-6">
            <Avatar className="h-24 w-24 border-2 border-primary">
              <AvatarImage src={student.avatarUrl} alt={student.name} data-ai-hint="person portrait" />
              <AvatarFallback className="text-3xl">{student.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 flex-1">
              <InfoItem label="Name" value={student.name} />
              <InfoItem label="Student ID" value={student.studentId} className="font-mono"/>
              <InfoItem label="Gender" value={student.gender} />
              <InfoItem label="Program">
                <Badge variant="secondary">{student.program}</Badge>
              </InfoItem>
              <InfoItem label="Year Level" value={student.yearLevel} />
            </div>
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
              {visits.length > 0 ? (
                visits.map((visit) => (
                  <TableRow key={visit.id}>
                    <TableCell>{format(new Date(visit.date), 'MMMM d, yyyy')}</TableCell>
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

function InfoItem({ label, value, children, className }: { label: string; value?: string, children?: React.ReactNode, className?: string}) {
  return (
    <div>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      {value && <p className={className}>{value}</p>}
      {children}
    </div>
  )
}
