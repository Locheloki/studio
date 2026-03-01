'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BookText, Users, Calendar, LogOut, ShieldCheck, AlertCircle } from 'lucide-react';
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
  { name: 'Records', href: '/dashboard', icon: Users },
  { name: 'Appointments', href: '/dashboard/appointments', icon: Calendar },
  { name: 'Daily Log', href: '/dashboard/daily-log', icon: BookText },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: userData, isLoading: isRoleLoading, error: roleError } = useDoc<{ role: UserRole, name: string }>(userRef);

  useEffect(() => {
    if (!isUserLoading && (!user || user.isAnonymous)) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/');
  };

  if (isUserLoading || isRoleLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <ShieldCheck className="h-12 w-12 text-primary animate-pulse" />
          <p className="text-sm font-headline font-medium animate-pulse">Authenticating Hub Access...</p>
        </div>
      </div>
    );
  }

  // Handle case where user is logged in but profile doc is missing or access is denied
  if (!userData && !isRoleLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background p-4">
        <div className="max-w-md text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <h2 className="text-xl font-bold font-headline">Access Denied</h2>
          <p className="text-muted-foreground">
            We couldn't verify your staff permissions. Please try logging in again to refresh your credentials.
          </p>
          <Button onClick={handleLogout} className="w-full">
            Return to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <div className="bg-primary/5 border-b px-8 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="bg-background font-headline text-[10px] uppercase tracking-wider">
            {userData?.role || 'Staff'} Access
          </Badge>
          <span className="text-xs text-muted-foreground font-medium">| {userData?.name || user?.email}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={handleLogout} className="text-xs h-8">
          <LogOut className="mr-2 h-3 w-3" /> Logout
        </Button>
      </div>

      <main className="pb-24">{children}</main>

      <div className="fixed bottom-4 inset-x-0 z-40 flex justify-center">
        <nav className="flex items-center justify-center h-16 px-6 bg-primary text-primary-foreground rounded-full shadow-lg border border-primary-foreground/10">
          <TooltipProvider delayDuration={0}>
            <div className="flex items-center justify-around gap-8">
              {navigation.map((item) => {
                const isActive = pathname === item.href || (item.href === '/dashboard' && pathname.startsWith('/dashboard/records'));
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
                    <TooltipContent side="top"><p>{item.name}</p></TooltipContent>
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
