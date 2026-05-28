"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Stethoscope, ArrowLeft, LayoutDashboard, LogOut, User as UserIcon, Loader2 } from 'lucide-react';
import { useUser, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { ThemeToggle } from '@/components/theme-toggle';

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  
  const isDashboard = pathname.startsWith('/dashboard');
  const isStaff = user && !user.isAnonymous;

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const handleExitDashboard = async () => {
    if (isStaff) {
      await signOut(auth);
    }
    router.push('/');
  };

  return (
    <header className="bg-background/80 backdrop-blur-sm border-b sticky top-0 z-40">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link 
          href="/" 
          onClick={(e) => {
            if (isDashboard && isStaff) {
              e.preventDefault();
              handleExitDashboard();
            }
          }}
          className="flex items-center gap-2 font-headline text-xl font-bold text-primary"
        >
          <Stethoscope className="h-6 w-6" />
          <span className="hidden xs:inline">CPR | Health Hub</span>
        </Link>
        
        <nav className="flex items-center gap-2">
          {isUserLoading ? (
            <div className="flex items-center gap-2 px-3 py-1 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" />
              <span className="hidden md:inline">Synchronizing session...</span>
            </div>
          ) : (
            <>
              {isStaff && (
                <div className="hidden md:flex items-center gap-2 mr-2 px-3 py-1 bg-secondary/50 rounded-full border text-[10px] font-medium text-muted-foreground max-w-[150px]">
                  <UserIcon className="h-3 w-3 shrink-0" />
                  <span className="truncate">{user.email}</span>
                </div>
              )}

              <ThemeToggle />

              {isDashboard ? (
                <Button variant="outline" size="sm" className="h-8" onClick={handleExitDashboard}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">Exit Hub</span>
                  <span className="sm:hidden">Exit</span>
                </Button>
              ) : (
                <>
                  {isStaff ? (
                    <div className="flex items-center gap-2">
                      <Button asChild size="sm" className="h-8">
                        <Link href="/dashboard">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          Dashboard
                        </Link>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={handleLogout} className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10">
                        <LogOut className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <Button asChild size="sm" className="h-8">
                      <Link href="/dashboard">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        Staff Access
                      </Link>
                    </Button>
                  )}
                </>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
