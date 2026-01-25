'use client';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function StudentDetailsPage() {
  const params = useParams();
  const studentDocId = params.id as string;

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="icon">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Student Profile
        </h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Routing Diagnostic</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p>
            If you are seeing this page, it means the URL and routing are now
            working correctly.
          </p>
          <p>
            The ID for the requested student is:{' '}
            <span className="font-mono bg-muted p-1 rounded-md">
              {studentDocId}
            </span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
