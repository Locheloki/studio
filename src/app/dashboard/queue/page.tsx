'use client';

import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from '@/firebase';
import { collection, query, where, orderBy, doc } from 'firebase/firestore';
import { format } from 'date-fns';
import type { ClinicVisit, TriageSeverity, UserRole } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Users, ArrowRight, UserCheck, Activity } from 'lucide-react';
import { updateDocumentNonBlocking } from '@/firebase';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function QueuePage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const today = format(new Date(), 'yyyy-MM-dd');

  const userRef = useMemoFirebase(() => user && !user.isAnonymous ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: userData } = useDoc<{ role: UserRole }>(userRef);

  const canEdit = userData?.role === 'Admin' || userData?.role === 'Nurse';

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

  const updateSeverity = (visitId: string, severity: TriageSeverity) => {
    if (!firestore) return;
    const ref = doc(firestore, 'clinicVisits', visitId);
    updateDocumentNonBlocking(ref, { triageSeverity: severity });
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
                            <div className="mt-2 flex flex-col items-end gap-2">
                              {canEdit ? (
                                <div className="flex items-center gap-2 bg-white/10 p-2 rounded-lg backdrop-blur-sm">
                                  <span className="text-[10px] uppercase font-bold opacity-70">Adjust Severity:</span>
                                  <Select 
                                    value={currentPatient.triageSeverity || 'Low'} 
                                    onValueChange={(v) => updateSeverity(currentPatient.id, v as TriageSeverity)}
                                  >
                                    <SelectTrigger className="h-8 w-[120px] bg-white text-primary font-bold border-none">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Low">Low</SelectItem>
                                      <SelectItem value="Medium">Medium</SelectItem>
                                      <SelectItem value="High">High</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              ) : (
                                <Badge className="bg-white text-primary hover:bg-white">{currentPatient.triageSeverity} Urgency</Badge>
                              )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="mt-4 py-8 text-center opacity-60">
                        <p className="text-2xl font-headline">Waiting for check-ins...</p>
                    </div>
                )}
            </div>
            {currentPatient && (
                <CardContent className="p-6 bg-accent/50 flex flex-col md:flex-row items-center justify-between gap-6 border-t border-primary/10">
                    <div className="space-y-1 flex-1">
                        <p className="text-xs font-bold text-muted-foreground uppercase">Symptoms Reported</p>
                        <p className="text-sm italic">"{currentPatient.remarks || 'No remarks provided'}"</p>
                        {currentPatient.aiBrief && (
                          <div className="flex items-center gap-2 text-[11px] text-primary/70 mt-2 font-medium">
                            <BrainCircuit className="h-3.5 w-3.5" />
                            <span>AI Insight: {currentPatient.aiBrief}</span>
                          </div>
                        )}
                    </div>
                    <button 
                        onClick={() => handleServe(currentPatient.id)}
                        className="bg-primary text-primary-foreground h-14 px-8 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform shadow-lg shrink-0 w-full md:w-auto justify-center"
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
                            <div key={p.id} className="p-4 flex items-center justify-between hover:bg-accent/30 transition-colors group">
                                <div className="space-y-1">
                                    <p className="font-bold text-sm">#{p.queueNumber} - {p.studentName}</p>
                                    <p className="text-[10px] text-muted-foreground">{p.program}</p>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                  {canEdit ? (
                                     <Select 
                                      value={p.triageSeverity || 'Low'} 
                                      onValueChange={(v) => updateSeverity(p.id, v as TriageSeverity)}
                                    >
                                      <SelectTrigger className="h-7 w-[90px] text-[10px] font-bold">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="Low">Low</SelectItem>
                                        <SelectItem value="Medium">Medium</SelectItem>
                                        <SelectItem value="High">High</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  ) : (
                                    <Badge variant="outline" className="text-[10px]">{p.triageSeverity}</Badge>
                                  )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="py-24 text-center text-muted-foreground px-4">
                        <p className="text-xs italic">Queue is currently empty. New check-ins from the lobby will appear here in real-time.</p>
                    </div>
                )}
            </CardContent>
        </Card>
      </div>

      <div className="p-4 bg-muted rounded-xl border border-dashed text-center print:hidden">
        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Public View Tip</p>
        <p className="text-xs mt-1">Open this page on a large monitor in the clinic lobby for students to see their status.</p>
      </div>
    </div>
  );
}
