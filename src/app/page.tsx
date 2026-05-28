'use client';

import { useState, useEffect } from 'react';
import { StudentEntryForm } from '@/components/student-entry-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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

  // Force logout of staff if they visit the public entry form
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
          <Alert className="bg-primary/20 text-primary border-primary/30 animate-in slide-in-from-top duration-500">
            <Bell className="h-4 w-4" />
            <AlertTitle className="font-headline font-bold">Upcoming Appointment!</AlertTitle>
            <AlertDescription>
              You have {appointments.length} appointment(s) scheduled for today. Please proceed to the triage desk after signing in.
            </AlertDescription>
          </Alert>
        )}

        <Card className="shadow-2xl border-primary/10 bg-card/50 backdrop-blur-xl">
          <CardHeader className="text-center border-b border-white/5 pb-8">
            <div className="mx-auto bg-primary/10 w-20 h-20 rounded-2xl flex items-center justify-center mb-4 border border-primary/20 rotate-3">
               <Calendar className="h-10 w-10 text-primary -rotate-3" />
            </div>
            <CardTitle className="font-headline text-3xl font-black tracking-tight">Clinic Visit Log</CardTitle>
            <CardDescription className="text-muted-foreground/80">University of Dagupan Health Hub</CardDescription>
          </CardHeader>
          <CardContent className="pt-8">
            <StudentEntryForm onIdChange={setStudentId} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
