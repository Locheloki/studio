
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, limit, orderBy } from 'firebase/firestore';
import { type ClinicVisit } from '@/lib/types';
import { DashboardStats } from '@/components/dashboard-stats';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Printer, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function DashboardOverviewPage() {
  const firestore = useFirestore();

  const visitsQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, 'clinicVisits'), orderBy('date', 'desc'), limit(100)) : null, [firestore]
  );
  const { data: visits, isLoading } = useCollection<ClinicVisit>(visitsQuery);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-4 md:p-8 space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight text-primary">
            Health Hub Analytics
          </h1>
          <p className="text-muted-foreground mt-1">
            Overview of clinical trends and visit metrics.
          </p>
        </div>
        <Button variant="outline" onClick={handlePrint} className="print:hidden">
          <Printer className="mr-2 h-4 w-4" /> Generate Report
        </Button>
      </header>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : visits ? (
        <>
          <DashboardStats visits={visits} />
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
             <Card className="lg:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="text-lg">Recent Clinical Activity</CardTitle>
                        <CardDescription>Latest student check-ins and triage results.</CardDescription>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/dashboard/records">View All <ArrowRight className="ml-2 h-4 w-4" /></Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {visits.slice(0, 5).map((visit) => (
                            <div key={visit.id} className="flex items-center justify-between p-3 border rounded-lg bg-card">
                                <div className="space-y-1">
                                    <p className="text-sm font-bold">{visit.studentName}</p>
                                    <div className="flex items-center gap-2">
                                        <Badge variant="secondary" className="text-[10px]">{visit.reason}</Badge>
                                        <span className="text-[10px] text-muted-foreground">{visit.date}</span>
                                    </div>
                                </div>
                                <Badge variant={visit.triageSeverity === 'High' ? 'destructive' : 'default'} className="text-[10px]">
                                    {visit.triageSeverity || 'Low'}
                                </Badge>
                            </div>
                        ))}
                    </div>
                </CardContent>
             </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Health Status</CardTitle>
                    <CardDescription>Clinical availability summary.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="p-4 rounded-xl bg-primary text-primary-foreground">
                        <p className="text-xs uppercase tracking-widest font-bold opacity-70">Clinic Status</p>
                        <h3 className="text-2xl font-headline font-bold mt-1">Fully Operational</h3>
                        <p className="text-[10px] mt-2 opacity-80">All services available. Staff on duty: Nurse, Doctor (On Call).</p>
                    </div>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground">Total Visits Today</span>
                            <span className="font-bold">{visits.filter(v => v.date === new Date().toISOString().split('T')[0]).length}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground">Average Daily Load</span>
                            <span className="font-bold">12 Students</span>
                        </div>
                    </div>
                </CardContent>
             </Card>
          </div>
        </>
      ) : (
        <Card className="p-12 text-center text-muted-foreground italic">
            No data available to generate clinical analytics.
        </Card>
      )}
    </div>
  );
}
