'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

/**
 * Redirects the dashboard root to Medical Records.
 * This is a clean redirect to the primary working system for staff.
 */
export default function DashboardPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/records');
  }, [router]);

  return (
    <div className="h-[60vh] flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-40" />
        <p className="text-sm text-muted-foreground font-headline animate-pulse">
          Opening Medical Records...
        </p>
      </div>
    </div>
  );
}
