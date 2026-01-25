'use client';
import { notFound, useParams } from 'next/navigation';
import { format } from 'date-fns';
import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where } from 'firebase/firestore';
import { useEffect, useMemo } from 'react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Student, ClinicVisit, programs, yearLevels, genders } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { updateStudentDetails } from '@/lib/data';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const StudentDetailsSchema = z.object({
  id: z.string(),
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  studentId: z.string().min(5, 'Student ID must be at least 5 characters.'),
  program: z.enum(programs),
  yearLevel: z.enum(yearLevels),
  gender: z.enum([...genders, 'Unknown'] as const),
  contactNumber: z.string().optional().default(''),
  emergencyContactName: z.string().optional().default(''),
  emergencyContactNumber: z.string().optional().default(''),
});

type StudentDetailsFormData = z.infer<typeof StudentDetailsSchema>;


export default function StudentDetailsPage() {
  const firestore = useFirestore();
  const params = useParams();
  const studentId = params.id as string;
  const { toast } = useToast();

  const studentRef = useMemoFirebase(() => (firestore && studentId ? doc(firestore, 'students', studentId) : null), [firestore, studentId]);
  const { data: student, isLoading: studentLoading, error: studentError } = useDoc<Student>(studentRef);
  
  const visitsQuery = useMemoFirebase(
    () => (firestore && studentId ? query(collection(firestore, 'clinicVisits'), where('studentDocId', '==', studentId)) : null),
    [firestore, studentId]
  );
  const { data: visits, isLoading: visitsLoading, error: visitsError } = useCollection<ClinicVisit>(visitsQuery);

  const form = useForm<StudentDetailsFormData>({
    resolver: zodResolver(StudentDetailsSchema),
    defaultValues: {
      id: '',
      name: '',
      studentId: '',
      contactNumber: '',
      emergencyContactName: '',
      emergencyContactNumber: '',
    },
  });

  useEffect(() => {
    if (student) {
      form.reset({
        id: student.id,
        name: student.name,
        studentId: student.studentId,
        program: student.program,
        yearLevel: student.yearLevel,
        gender: student.gender,
        contactNumber: student.contactNumber || '',
        emergencyContactName: student.emergencyContactName || '',
        emergencyContactNumber: student.emergencyContactNumber || '',
      });
    }
  }, [student, form]);

  const {
    handleSubmit,
    formState: { isSubmitting, isDirty },
  } = form;

  const onSubmit = async (data: StudentDetailsFormData) => {
    if (!firestore || !studentId) return;
    try {
      await updateStudentDetails(firestore, studentId, data);
      toast({
        title: 'Success!',
        description: 'Student details have been updated.',
      });
      form.reset(data, { keepValues: true }); // Resets dirty state but keeps new values
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: 'Failed to update student details.',
      });
    }
  };
  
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
          Student Medical Profile
        </h1>
      </div>

       <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">
                Personal & Academic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col md:flex-row items-start gap-6">
                <Avatar className="h-24 w-24 border-2 border-primary">
                  <AvatarImage src={student.avatarUrl} alt={student.name} />
                  <AvatarFallback className="text-3xl">
                    {student.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="studentId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Student ID</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="program"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Program</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {programs.map((p) => (
                            <SelectItem key={p} value={p}>
                              {p}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="yearLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Year Level</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {yearLevels.map((y) => (
                            <SelectItem key={y} value={y}>
                              {y}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gender</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {[...genders, 'Unknown'].map((g) => (
                            <SelectItem key={g} value={g}>
                              {g}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField
                control={form.control}
                name="contactNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Number</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 09123456789" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="emergencyContactName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Emergency Contact Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Jane Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="emergencyContactNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Emergency Contact Number</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 09123456789" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Button
            type="submit"
            disabled={!isDirty || isSubmitting}
            className="w-full md:w-auto"
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </form>
      </Form>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Visit Analytics</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
           <div>
            <p className="text-sm font-medium text-muted-foreground">Total Visits</p>
            <p>{String(visitStats.totalVisits)}</p>
          </div>
           <div>
            <p className="text-sm font-medium text-muted-foreground">Most Common Reason</p>
            <p>{visitStats.mostCommonReason}</p>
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
