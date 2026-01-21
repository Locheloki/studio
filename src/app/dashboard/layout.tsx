'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookText, Users, Stethoscope } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const navigation = [
  { name: 'Records', href: '/dashboard', icon: Users },
  { name: 'Daily Log', href: '/dashboard/daily-log', icon: BookText },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <aside className="w-64 flex-shrink-0 bg-primary text-primary-foreground hidden md:flex flex-col">
        <div className="flex h-16 items-center px-6">
           <Link href="/dashboard" className="flex items-center gap-2 font-headline text-xl font-bold text-primary-foreground">
            <Stethoscope className="h-6 w-6" />
            <span>ClinicFind</span>
          </Link>
        </div>
        <nav className="flex-1 space-y-2 px-4 py-4">
          {navigation.map((item) => (
            <Button
              key={item.name}
              asChild
              variant={pathname === item.href ? 'secondary' : 'ghost'}
              className={cn(
                'w-full justify-start',
                pathname === item.href ? 'bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90' : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-primary-foreground'
              )}
            >
              <Link href={item.href}>
                <item.icon className="mr-3 h-5 w-5" />
                {item.name}
              </Link>
            </Button>
          ))}
        </nav>
      </aside>
      <div className="flex-1 bg-background overflow-auto">
        {children}
      </div>
    </div>
  );
}
