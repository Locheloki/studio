
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BookText, Users, Calendar, LogOut, ShieldCheck, AlertCircle, Home } from 'lucide-react';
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

  const userRef = useMemoFirebase(() => user && !user.isAnonymous ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: userData, isLoading: isRoleLoading } = useDoc<{ role: UserRole, name: string }>(userRef);

  useEffect(() => {
    // Only redirect if we are SURE the user is not staff and loading is complete
    if (!isUserLoading && (!user || user.isAnonymous)) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const handleExitToHome = async () => {
    await signOut(auth);
    router.push('/');
  };

  // While Auth or Role is loading, show a professional loading screen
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

  // Handle case where user is logged in but profile doc is missing after loading finished
  if (user && !user.isAnonymous && !userData && !isRoleLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background p-4">
        <div className="max-w-md text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <h2 className="text-xl font-bold font-headline">Access Authorization Required</h2>
          <p className="text-muted-foreground text-sm">
            Authenticated as <strong>{user.email}</strong>, but your staff profile is not active in the database.
          </p>
          <div className="flex flex-col gap-2">
            <Button onClick={() => window.location.reload()} variant="outline">Retry Access</Button>
            <Button onClick={handleLogout} variant="ghost" className="text-destructive">Sign Out</Button>
          </div>
        </div>
      </div>
    );
  }

  // Final guard: if definitely not staff, return nothing while useEffect handles redirect
  if (!user || user.isAnonymous) {
    return null;
  }

  return (
    <div className="relative min-h-screen">
      <div className="bg-primary/5 border-b px-4 md:px-8 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="bg-background font-headline text-[10px] uppercase tracking-wider">
            {userData?.role || 'Staff'} Access
          </Badge>
          <span className="hidden sm:inline text-xs text-muted-foreground font-medium truncate max-w-[150px]">
            | {userData?.name || user?.email}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleExitToHome} className="text-xs h-8">
            <Home className="mr-2 h-3 w-3" /> Student Form & Logout
          </Button>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-xs h-8 text-destructive hover:text-destructive hover:bg-destructive/10">
            <LogOut className="mr-2 h-3 w-3" /> Logout
          </Button>
        </div>
      </div>

      <main className="pb-24">{children}</main>

      <div className="fixed bottom-4 inset-x-0 z-40 flex justify-center">
        <nav className="flex items-center justify-center h-16 px-6 bg-primary text-primary-foreground rounded-full shadow-lg border border-primary-foreground/10 mx-4">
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
