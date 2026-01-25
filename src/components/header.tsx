"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Stethoscope } from 'lucide-react';

export function Header() {
  const pathname = usePathname();

  return (
    <header className="bg-background/80 backdrop-blur-sm border-b sticky top-0 z-40">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2 font-headline text-xl font-bold text-primary">
          <Stethoscope className="h-6 w-6" />
          <span>CPR | Health Hub</span>
        </Link>
        
        {pathname.startsWith('/dashboard') ? (
            <Button asChild variant="outline">
              <Link href="/">Student Form</Link>
            </Button>
        ) : (
          <Button asChild>
            <Link href="/dashboard">Staff Dashboard</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
