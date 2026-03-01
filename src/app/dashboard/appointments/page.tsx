
'use client';

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { format } from 'date-fns';
import { scheduleAppointment } from '@/lib/data';
import type { Appointment, AppointmentStatus } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Calendar, Plus, Clock, Search, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function AppointmentsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const appointmentsQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, 'appointments'), orderBy('date', 'desc')) : null, [firestore]
  );
  const { data: appointments, isLoading } = useCollection<Appointment>(appointmentsQuery);

  const [formData, setFormData] = useState({
    studentId: '',
    studentName: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '09:00',
    reason: ''
  });

  const handleCreate = async () => {
    if (!firestore) return;
    setLoading(true);
    try {
      await scheduleAppointment(firestore, {
        ...formData,
        status: 'Scheduled'
      });
      toast({ title: 'Success', description: 'Appointment scheduled.' });
      setIsDialogOpen(false);
      setFormData({ studentId: '', studentName: '', date: format(new Date(), 'yyyy-MM-dd'), time: '09:00', reason: '' });
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to schedule.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">Appointments</h1>
          <p className="text-muted-foreground mt-1">Manage follow-ups and scheduled visits.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="font-medium"><Plus className="mr-2 h-4 w-4" /> Schedule New</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Schedule Appointment</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="sid">Student ID</Label>
                <Input id="sid" value={formData.studentId} onChange={e => setFormData(p => ({...p, studentId: e.target.value}))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="sname">Student Name</Label>
                <Input id="sname" value={formData.studentName} onChange={e => setFormData(p => ({...p, studentName: e.target.value}))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Date</Label>
                  <Input type="date" value={formData.date} onChange={e => setFormData(p => ({...p, date: e.target.value}))} />
                </div>
                <div className="grid gap-2">
                  <Label>Time</Label>
                  <Input type="time" value={formData.time} onChange={e => setFormData(p => ({...p, time: e.target.value}))} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Reason</Label>
                <Input value={formData.reason} onChange={e => setFormData(p => ({...p, reason: e.target.value}))} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={loading}>{loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8"><Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" /></TableCell></TableRow>
              ) : appointments?.length ? (
                appointments.map(app => (
                  <TableRow key={app.id}>
                    <TableCell>
                      <div className="font-medium text-sm">{app.studentName}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">{app.studentId}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-xs">
                        <Calendar className="h-3 w-3" /> {format(new Date(app.date), 'MMM d, yyyy')}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <Clock className="h-3 w-3" /> {app.time}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs">{app.reason}</TableCell>
                    <TableCell><Badge variant={app.status === 'Scheduled' ? 'default' : 'secondary'} className="text-[10px]">{app.status}</Badge></TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><TableCell colSpan={4} className="text-center py-12 text-muted-foreground">No appointments scheduled.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
