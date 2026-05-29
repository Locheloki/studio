'use client';

import { usePathname, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { type DateClickArg } from '@fullcalendar/core';
import { doc } from 'firebase/firestore';

import type { ClinicVisit, UserRole, TriageSeverity } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { BrainCircuit } from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface DailyLogClientProps {
  visits: ClinicVisit[];
  selectedDate: string;
}

export function DailyLogClient({ visits, selectedDate }: DailyLogClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const firestore = useFirestore();
  const { user } = useUser();

  const userRef = useMemoFirebase(() => user && !user.isAnonymous ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: userData } = useDoc<{ role: UserRole }>(userRef);

  const canEdit = userData?.role === 'Admin' || userData?.role === 'Nurse';

  const handleDateClick = (arg: DateClickArg) => {
    router.push(`${pathname}?date=${arg.dateStr}`);
  };

  const updateSeverity = (visitId: string, severity: TriageSeverity) => {
    if (!firestore) return;
    const ref = doc(firestore, 'clinicVisits', visitId);
    updateDocumentNonBlocking(ref, { triageSeverity: severity });
  };

  const displayDate = new Date(selectedDate + 'T00:00:00');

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
    <div className="grid md:grid-cols-3 gap-8 items-start">
      <div className="md:col-span-1">
        <Card>
          <CardContent className="p-2">
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              dateClick={handleDateClick}
              initialDate={selectedDate}
              height="auto"
              headerToolbar={{
                left: 'prev',
                center: 'title',
                right: 'next',
              }}
              dayCellClassNames={(arg) => {
                if (arg.dateStr === selectedDate) {
                  return ['bg-secondary', 'rounded-md'];
                }
                return [];
              }}
              buttonText={{
                today: 'Today',
              }}
              dayHeaderClassNames="text-sm font-medium text-muted-foreground"
              viewClassNames="text-sm"
            />
          </CardContent>
        </Card>
      </div>

      <div className="md:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-xl">
              Visits for {format(displayDate, 'MMMM d, yyyy')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Remarks / AI Brief</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visits.length > 0 ? (
                  visits.map((visit) => (
                    <TableRow key={visit.id}>
                      <TableCell className="font-medium">
                        {visit.studentName}
                      </TableCell>
                      <TableCell>
                        {canEdit ? (
                          <Select 
                            value={visit.triageSeverity || 'Low'} 
                            onValueChange={(v) => updateSeverity(visit.id, v as TriageSeverity)}
                          >
                            <SelectTrigger className="h-8 w-[100px] text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Low">Low</SelectItem>
                              <SelectItem value="Medium">Medium</SelectItem>
                              <SelectItem value="High">High</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <Badge variant={getSeverityVariant(visit.triageSeverity)}>
                            {visit.triageSeverity || 'Low'}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>{visit.reason}</TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1 max-w-xs">
                          <span className="text-sm">{visit.remarks}</span>
                          {visit.aiBrief && (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted p-1 rounded border border-border cursor-help">
                                    <BrainCircuit className="h-3 w-3" />
                                    <span className="truncate italic">{visit.aiBrief}</span>
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p className="max-w-[200px] text-xs">AI Symptom Brief: {visit.aiBrief}</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      No visits recorded for this day.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
