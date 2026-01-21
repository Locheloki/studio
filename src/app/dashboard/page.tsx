import type { Program, YearLevel, Gender } from "@/lib/types";
import { getStudents } from "@/lib/data";
import { RecordsClient } from "@/components/records-client";

export const dynamic = 'force-dynamic';

export default async function RecordsPage({
  searchParams,
}: {
  searchParams?: {
    query?: string;
    program?: Program;
    yearLevel?: YearLevel;
    gender?: Gender;
    page?: string;
  };
}) {
  const query = searchParams?.query || '';
  const program = searchParams?.program;
  const yearLevel = searchParams?.yearLevel;
  const gender = searchParams?.gender;

  const students = await getStudents({ query, program, yearLevel, gender });

  return (
    <div className="p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">Student Records</h1>
        <p className="text-muted-foreground mt-1">Search, filter, and manage student medical records.</p>
      </header>
      <RecordsClient students={students} />
    </div>
  );
}
