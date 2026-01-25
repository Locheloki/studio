'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { type DateClickArg } from '@fullcalendar/core';
import { Calendar as CalendarIcon } from 'lucide-react';

import type { ClinicVisit } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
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
  const [isCalendarOpen, setCalendarOpen] = useState(false);

  const handleDateClick = (arg: DateClickArg) => {
    router.push(`${pathname}?date=${arg.dateStr}`);
    setCalendarOpen(false); // Close popover
  };

  // To avoid timezone issues when displaying the date, parse it as UTC.
  const displayDate = new Date(selectedDate + 'T00:00:00');

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <CardTitle className="font-headline text-xl">
            Visits for {format(displayDate, 'MMMM d, yyyy')}
          </CardTitle>
          <Popover open={isCalendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                variant={'outline'}
                className={cn(
                  'w-full sm:w-[240px] justify-start text-left font-normal'
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                <span>Change Date</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2">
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
            </PopoverContent>
          </Popover>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Reason for Visit</TableHead>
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
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={2} className="h-24 text-center">
                    No visits recorded for this day.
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
