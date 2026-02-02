'use client';

import { usePathname, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { type DateClickArg } from '@fullcalendar/core';

import type { ClinicVisit } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface DailyLogClientProps {
  visits: ClinicVisit[];
  selectedDate: string;
}

export function DailyLogClient({ visits, selectedDate }: DailyLogClientProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleDateClick = (arg: DateClickArg) => {
    router.push(`${pathname}?date=${arg.dateStr}`);
  };

  // To avoid timezone issues when displaying the date, parse it as UTC.
  const displayDate = new Date(selectedDate + 'T00:00:00');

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
                  <TableHead>Reason for Visit</TableHead>
                  <TableHead>Remarks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visits.length > 0 ? (
                  visits.map((visit) => (
                    <TableRow key={visit.id}>
                      <TableCell className="font-medium">
                        {visit.studentName}
                      </TableCell>
                      <TableCell>{visit.reason}</TableCell>
                      <TableCell>{visit.remarks}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="h-24 text-center">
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
