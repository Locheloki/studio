"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Stethoscope, ArrowLeft, LayoutDashboard } from 'lucide-react';

export function Header() {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith('/dashboard');

  return (
    <header className="bg-background/80 backdrop-blur-sm border-b sticky top-0 z-40">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2 font-headline text-xl font-bold text-primary">
          <Stethoscope className="h-6 w-6" />
          <span>CPR | Health Hub</span>
        </Link>
        
        <nav>
          {isDashboard ? (
            <Button asChild variant="outline" size="sm">
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Student Form
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm">
              <Link href="/dashboard">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Staff Dashboard
              </Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
