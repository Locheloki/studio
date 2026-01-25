'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BookText, Users, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useEffect } from 'react';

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
  const router = useRouter();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (!isUserLoading && (!user || user.isAnonymous)) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user || user.isAnonymous) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <main className="pb-24">{children}</main>

      <div className="fixed bottom-4 inset-x-0 z-40 flex justify-center">
        <nav className="flex items-center justify-center h-16 px-6 bg-primary text-primary-foreground rounded-full shadow-lg border border-primary-foreground/10">
          <TooltipProvider delayDuration={0}>
            <div className="flex items-center justify-around gap-8">
              {navigation.map((item) => {
                const isActive =
                  (item.href === '/dashboard' &&
                    (pathname === '/dashboard' ||
                      pathname.startsWith('/dashboard/records'))) ||
                  (item.href !== '/dashboard' && pathname.startsWith(item.href));

                return (
                  <Tooltip key={item.name}>
                    <TooltipTrigger asChild>
                      <Link
                        href={item.href}
                        className={cn(
                          'flex h-12 w-12 items-center justify-center rounded-full transition-colors',
                          isActive
                            ? 'bg-primary-foreground/10 text-primary-foreground'
                            : 'text-primary-foreground/60 hover:text-primary-foreground'
                        )}
                      >
                        <item.icon className="h-6 w-6" />
                        <span className="sr-only">{item.name}</span>
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      <p>{item.name}</p>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </TooltipProvider>
        </nav>
      </div>
    </div>
  );
}
