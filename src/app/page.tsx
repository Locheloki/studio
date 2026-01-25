'use client';
import { StudentEntryForm } from '@/components/student-entry-form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="mx-auto max-w-2xl">
        <Card className="shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="font-headline text-3xl">
              Clinic Visit Log
            </CardTitle>
            <CardDescription>
              Please fill out this form upon your arrival.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StudentEntryForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
