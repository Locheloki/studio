'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookText, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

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
    <div className="relative min-h-[calc(100vh-4rem)]">
      <main className="pb-16">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t bg-primary">
        <TooltipProvider delayDuration={0}>
          <div className="mx-auto flex h-16 max-w-md items-center justify-around">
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
                        'flex h-full w-full items-center justify-center transition-colors',
                        isActive
                          ? 'text-primary-foreground'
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
  );
}
