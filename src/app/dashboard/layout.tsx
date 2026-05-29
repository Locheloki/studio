'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BookText, Users, Calendar, Package, AlertCircle, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { UserRole } from '@/lib/types';
import { useEffect } from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { signOut } from 'firebase/auth';

const navigation = [
  { name: 'Records', href: '/dashboard/records', icon: Users },
  { name: 'Appointments', href: '/dashboard/appointments', icon: Calendar },
  { name: 'Daily Log', href: '/dashboard/daily-log', icon: BookText },
  { name: 'Inventory', href: '/dashboard/inventory', icon: Package },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userRef = useMemoFirebase(() => user && !user.isAnonymous ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: userData, isLoading: isRoleLoading } = useDoc<{ role: UserRole, name: string }>(userRef);

  useEffect(() => {
    if (!isUserLoading && (!user || user.isAnonymous)) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  if (isUserLoading || (user && !user.isAnonymous && isRoleLoading)) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <ShieldCheck className="h-12 w-12 text-primary animate-pulse" />
          <p className="text-sm font-headline font-medium animate-pulse">Verifying Staff Credentials...</p>
        </div>
      </div>
    );
  }

  if (user && !user.isAnonymous && !userData && !isRoleLoading && user.email !== 'admin@clinic.com') {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background p-4">
        <div className="max-w-md text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <h2 className="text-xl font-bold font-headline text-primary">Access Authorization Required</h2>
          <p className="text-muted-foreground text-sm">
            Authenticated as <strong>{user.email}</strong>, but your staff profile is not active at Universidad de Dagupan.
          </p>
          <div className="flex flex-col gap-2">
            <Button onClick={() => window.location.reload()} variant="outline">Retry Access</Button>
            <Button onClick={handleLogout} variant="ghost" className="text-destructive">Sign Out</Button>
          </div>
        </div>
      </div>
    );
  }

  if (!user || user.isAnonymous) return null;

  return (
    <div className="relative min-h-screen">
      <div className="bg-muted/50 border-b px-4 md:px-8 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="bg-background font-headline text-[10px] uppercase tracking-wider text-primary border-primary/20">
            {userData?.role || (user.email === 'admin@clinic.com' ? 'Admin' : 'Staff')} Access
          </Badge>
          <span className="hidden sm:inline text-xs text-muted-foreground font-medium truncate max-w-[150px]">
            | {userData?.name || user?.email}
          </span>
        </div>
      </div>

      <main className="pb-24">{children}</main>

      <div className="fixed bottom-4 inset-x-0 z-40 flex justify-center print:hidden pointer-events-none">
        <nav className="flex items-center justify-center h-16 px-6 bg-primary text-primary-foreground rounded-full shadow-2xl border border-white/10 mx-4 max-w-2xl overflow-x-auto scrollbar-hide pointer-events-auto">
          <TooltipProvider delayDuration={0}>
            <div className="flex items-center justify-around gap-4 md:gap-8 min-w-max">
              {navigation.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                return (
                  <Tooltip key={item.name}>
                    <TooltipTrigger asChild>
                      <Link
                        href={item.href}
                        className={cn(
                          'flex h-12 w-12 items-center justify-center rounded-full transition-all duration-200',
                          isActive
                            ? 'bg-white/10 text-white scale-110 shadow-inner'
                            : 'text-white/60 hover:text-white hover:bg-white/5'
                        )}
                      >
                        <item.icon className="h-6 w-6" />
                        <span className="sr-only">{item.name}</span>
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="top"><p className="text-xs">{item.name}</p></TooltipContent>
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