import { getVisitsByDate } from '@/lib/data';
import { format } from 'date-fns';
import { DailyLogClient } from '@/components/daily-log-client';

export const dynamic = 'force-dynamic';

export default async function DailyLogPage({
  searchParams,
}: {
  searchParams?: {
    date?: string;
  };
}) {
  const selectedDate = searchParams?.date || format(new Date(), 'yyyy-MM-dd');
  const visits = await getVisitsByDate(selectedDate);
  
  return (
    <div className="p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">Daily Clinic Log</h1>
        <p className="text-muted-foreground mt-1">View all student visits for a specific day.</p>
      </header>
      <DailyLogClient visits={visits} selectedDate={selectedDate} />
    </div>
  );
}
