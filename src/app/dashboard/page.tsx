'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

/**
 * Redirects the dashboard root to Records.
 * Cleaned up broken imports.
 */
export default function DashboardPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/records');
  }, [router]);

  return (
    <div className="h-[60vh] flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-40" />
        <p className="text-sm text-muted-foreground font-headline animate-pulse">Entering Records System...</p>
      </div>
    </div>
  );
}
