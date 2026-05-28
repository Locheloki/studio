
'use client';

import { useState, useEffect } from 'react';
import { StudentEntryForm } from '@/components/student-entry-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useFirestore, useCollection, useMemoFirebase, useUser, useAuth } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { format } from 'date-fns';
import { Calendar, Bell } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { Appointment } from '@/lib/types';
import { signOut } from 'firebase/auth';

export default function Home() {
  const [studentId, setStudentId] = useState<string | null>(null);
  const firestore = useFirestore();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();

  // Automatic logout for staff when visiting the public student form
  useEffect(() => {
    if (!isUserLoading && user && !user.isAnonymous) {
      signOut(auth);
    }
  }, [user, isUserLoading, auth]);

  const today = format(new Date(), 'yyyy-MM-dd');
  const appointmentsQuery = useMemoFirebase(() => 
    firestore && studentId ? query(
      collection(firestore, 'appointments'), 
      where('studentId', '==', studentId),
      where('date', '==', today),
      where('status', '==', 'Scheduled')
    ) : null, [firestore, studentId, today]
  );

  const { data: appointments } = useCollection<Appointment>(appointmentsQuery);

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="mx-auto max-w-2xl space-y-6">
        {appointments && appointments.length > 0 && (
          <Alert className="bg-primary text-primary-foreground border-none animate-in slide-in-from-top duration-500">
            <Bell className="h-4 w-4" />
            <AlertTitle className="font-headline">Upcoming Appointment!</AlertTitle>
            <AlertDescription>
              You have {appointments.length} appointment(s) scheduled for today. Please proceed to the triage desk after signing in.
            </AlertDescription>
          </Alert>
        )}

        <Card className="shadow-2xl">
          <CardHeader className="text-center border-b pb-8">
            <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
               <Calendar className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="font-headline text-3xl">Clinic Visit Log</CardTitle>
            <CardDescription>Please fill out this form upon your arrival.</CardDescription>
          </CardHeader>
          <CardContent className="pt-8">
            <StudentEntryForm onIdChange={setStudentId} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
