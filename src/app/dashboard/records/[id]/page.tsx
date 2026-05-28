'use client';
import { useEffect, useMemo, use } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { doc, collection, query, where } from 'firebase/firestore';
import { format } from 'date-fns';

import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { updateStudentDetails } from '@/lib/data';
import type { Student, ClinicVisit } from '@/lib/types';

import { ArrowLeft, Loader2, BrainCircuit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

const ProfileSchema = z.object({
  contactNumber: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactNumber: z.string().optional(),
  address: z.string().optional(),
});
type ProfileFormData = z.infer<typeof ProfileSchema>;

function StudentProfileForm({ student, studentDocId }: { student: Student & { id: string }, studentDocId: string }) {
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      contactNumber: '',
      emergencyContactName: '',
      emergencyContactNumber: '',
      address: '',
    },
  });

  useEffect(() => {
    if (student) {
      form.reset({
        contactNumber: student.contactNumber || '',
        emergencyContactName: student.emergencyContactName || '',
        emergencyContactNumber: student.emergencyContactNumber || '',
        address: student.address || '',
      });
    }
  }, [student, form.reset]);

  const onSubmit = async (data: ProfileFormData) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database not available.' });
      return;
    }
    try {
      await updateStudentDetails(firestore, studentDocId, data);
      toast({ title: 'Success', description: 'Student details updated successfully.' });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.message || 'An unexpected error occurred.',
      });
    }
  };

  const { isSubmitting } = form.formState;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="contactNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Contact Number</FormLabel>
              <FormControl><Input placeholder="Student's phone number" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Address</FormLabel>
              <FormControl><Textarea placeholder="Student's full address" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <CardTitle className="text-lg pt-4">Emergency Contact</CardTitle>
        <FormField
          control={form.control}
          name="emergencyContactName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl><Input placeholder="e.g., Jane Doe" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="emergencyContactNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Number</FormLabel>
              <FormControl><Input placeholder="Emergency contact's number" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Changes
        </Button>
      </form>
    </Form>
  );
}


export default function StudentDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const studentDocId = resolvedParams.id;
  const firestore = useFirestore();

  const studentRef = useMemoFirebase(
    () => (firestore && studentDocId ? doc(firestore, 'students', studentDocId) : null),
    [firestore, studentDocId]
  );
  const { data: student, isLoading: isLoadingStudent, error: studentError } = useDoc<Student>(studentRef);

  const visitsQuery = useMemoFirebase(
    () => (firestore && studentDocId ? query(collection(firestore, 'clinicVisits'), where('studentDocId', '==', studentDocId)) : null),
    [firestore, studentDocId]
  );
  const { data: visits, isLoading: isLoadingVisits, error: visitsError } = useCollection<ClinicVisit>(visitsQuery);

  const sortedVisits = useMemo(() => {
    return visits ? [...visits].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()) : [];
  }, [visits]);
  
  const isLoading = isLoadingStudent || isLoadingVisits;
  const error = studentError || visitsError;

  const getSeverityVariant = (severity?: string) => {
    switch (severity) {
      case 'High':
        return 'destructive';
      case 'Medium':
        return 'default';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="icon">
          <Link href="/dashboard/records">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
            {isLoadingStudent ? <Skeleton className="h-8 w-48" /> : (
                <h1 className="text-3xl font-bold font-headline tracking-tight">
                    {student?.name || 'Student Profile'}
                </h1>
            )}
        </div>
      </div>
      
      {isLoading && (
         <div className="grid gap-8 md:grid-cols-3">
            <div className="md:col-span-1 space-y-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
            <div className="md:col-span-2">
                <Skeleton className="h-80 w-full" />
            </div>
        </div>
      )}

      {error && (
        <Card className="border-destructive/20 bg-destructive/5">
            <CardHeader>
                <CardTitle className="text-destructive">Access Restricted</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm">You do not have permission to view this clinical record. Please ensure you are logged in as staff.</p>
                <p className="text-[10px] text-muted-foreground mt-2">{error.message}</p>
            </CardContent>
        </Card>
      )}

      {!isLoading && !error && student && (
        <div className="grid gap-8 md:grid-cols-3 items-start">
          <div className="md:col-span-1 space-y-6">
             <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                            <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                             <CardTitle>{student.name}</CardTitle>
                             <CardDescription>{student.studentId}</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Program:</span>
                        <Badge variant="secondary">{student.program}</Badge>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Year Level:</span>
                        <span>{student.yearLevel}</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Gender:</span>
                        <span>{student.gender}</span>
                    </div>
                </CardContent>
             </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>Update the student's contact details.</CardDescription>
                </CardHeader>
                <CardContent>
                    <StudentProfileForm student={student} studentDocId={studentDocId} />
                </CardContent>
             </Card>
          </div>

          <div className="md:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Clinic Visit History</CardTitle>
                    <CardDescription>Total Visits: {sortedVisits.length}</CardDescription>
                </CardHeader>
                <CardContent>
                     <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead className="font-bold">Date</TableHead>
                            <TableHead className="font-bold">Reason</TableHead>
                            <TableHead className="font-bold">AI Triage</TableHead>
                            <TableHead className="font-bold">Remarks</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedVisits.length > 0 ? (
                            sortedVisits.map((visit) => (
                                <TableRow key={visit.id}>
                                <TableCell className="font-medium">
                                    {format(new Date(visit.date), 'MMMM d, yyyy')}
                                </TableCell>
                                <TableCell>{visit.reason}</TableCell>
                                <TableCell>
                                  <div className="flex flex-col gap-1">
                                    <Badge variant={getSeverityVariant(visit.triageSeverity)} className="w-fit">
                                      {visit.triageSeverity || 'Low'}
                                    </Badge>
                                    {visit.aiBrief && (
                                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground bg-muted p-1 rounded">
                                        <BrainCircuit className="h-3 w-3" />
                                        <span>{visit.aiBrief}</span>
                                      </div>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>{visit.remarks}</TableCell>
                                </TableRow>
                            ))
                            ) : (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">
                                No visit history found.
                                </TableCell>
                            </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
          </div>
        </div>
      )}

      {!isLoading && !student && (
           <Card>
            <CardHeader>
                <CardTitle className="text-destructive">Student Not Found</CardTitle>
            </CardHeader>
            <CardContent>
                <p>No student record was found for the provided ID. It may have been deleted.</p>
                 <Button asChild variant="link" className="px-0">
                    <Link href="/dashboard/records">Return to Records</Link>
                </Button>
            </CardContent>
        </Card>
      )}
    </div>
  );
}