
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { format } from 'date-fns';
import type { ClinicVisit } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Users, ArrowRight, UserCheck } from 'lucide-react';
import { updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function QueuePage() {
  const firestore = useFirestore();
  const today = format(new Date(), 'yyyy-MM-dd');

  const queueQuery = useMemoFirebase(() => 
    firestore ? query(
        collection(firestore, 'clinicVisits'), 
        where('date', '==', today),
        where('status', '==', 'Pending'),
        orderBy('queueNumber', 'asc')
    ) : null, [firestore, today]
  );

  const { data: queue, isLoading } = useCollection<ClinicVisit>(queueQuery);

  const handleServe = (visitId: string) => {
    if (!firestore) return;
    const ref = doc(firestore, 'clinicVisits', visitId);
    updateDocumentNonBlocking(ref, { status: 'Reviewed' });
  };

  const currentPatient = queue?.[0];
  const waitingPatients = queue?.slice(1) || [];

  return (
    <div className="p-4 md:p-8 space-y-8">
      <header>
        <h1 className="text-3xl font-bold font-headline tracking-tight">Live Triage Queue</h1>
        <p className="text-muted-foreground mt-1">Real-time serving status for today's visits.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-primary/20 shadow-xl overflow-hidden">
            <div className="bg-primary p-6 text-primary-foreground">
                <p className="text-xs uppercase tracking-[0.2em] font-bold opacity-80">Now Serving</p>
                {currentPatient ? (
                    <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div className="space-y-1">
                            <h2 className="text-5xl font-headline font-black">{currentPatient.studentName}</h2>
                            <p className="text-lg opacity-90">{currentPatient.studentId} • {currentPatient.program}</p>
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="text-7xl font-black font-headline">#{currentPatient.queueNumber}</span>
                            <Badge className="bg-white text-primary hover:bg-white">{currentPatient.triageSeverity} Urgency</Badge>
                        </div>
                    </div>
                ) : (
                    <div className="mt-4 py-8 text-center opacity-60">
                        <p className="text-2xl font-headline">Waiting for check-ins...</p>
                    </div>
                )}
            </div>
            {currentPatient && (
                <CardContent className="p-6 bg-accent/50 flex items-center justify-between border-t border-primary/10">
                    <div className="space-y-1">
                        <p className="text-xs font-bold text-muted-foreground uppercase">Symptoms Reported</p>
                        <p className="text-sm italic">{currentPatient.remarks || 'No remarks provided'}</p>
                    </div>
                    <button 
                        onClick={() => handleServe(currentPatient.id)}
                        className="bg-primary text-primary-foreground h-12 px-6 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform"
                    >
                        Mark as Seen <UserCheck className="h-5 w-5" />
                    </button>
                </CardContent>
            )}
        </Card>

        <Card className="flex flex-col h-full">
            <CardHeader className="bg-muted/30">
                <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="h-5 w-5" /> Waiting Area
                </CardTitle>
                <CardDescription>{waitingPatients.length} students in queue</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-0 overflow-y-auto max-h-[500px]">
                {isLoading ? (
                    <div className="flex h-32 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin opacity-20" /></div>
                ) : waitingPatients.length ? (
                    <div className="divide-y">
                        {waitingPatients.map(p => (
                            <div key={p.id} className="p-4 flex items-center justify-between hover:bg-accent/30 transition-colors">
                                <div className="space-y-1">
                                    <p className="font-bold text-sm">#{p.queueNumber} - {p.studentName}</p>
                                    <p className="text-[10px] text-muted-foreground">{p.program}</p>
                                </div>
                                <Badge variant="outline" className="text-[10px]">{p.triageSeverity}</Badge>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="py-24 text-center text-muted-foreground">
                        <p className="text-xs italic">Queue is currently empty</p>
                    </div>
                )}
            </CardContent>
        </Card>
      </div>

      <div className="p-4 bg-muted rounded-xl border border-dashed text-center print:hidden">
        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Public View Tip</p>
        <p className="text-xs mt-1">Open this page on a large monitor in the clinic lobby for students to see.</p>
      </div>
    </div>
  );
}
