"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Stethoscope, LogOut } from 'lucide-react';
import { useAuth, useUser } from '@/firebase';
import { signOut } from 'firebase/auth';

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const { user } = useUser();

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <header className="bg-background/80 backdrop-blur-sm border-b sticky top-0 z-40">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2 font-headline text-xl font-bold text-primary">
          <Stethoscope className="h-6 w-6" />
          <span>CPR | Health Hub</span>
        </Link>
        
        {user && !user.isAnonymous ? (
           <div className="flex items-center gap-4">
              <Button asChild variant="outline">
                <Link href="/">Student Form</Link>
              </Button>
              <Button variant="ghost" onClick={handleLogout} title="Logout">
                <LogOut className="h-5 w-5" />
                <span className="sr-only">Logout</span>
              </Button>
            </div>
        ) : (
          pathname !== '/login' && (
            <Button asChild>
              <Link href="/login">Staff Login</Link>
            </Button>
          )
        )}
      </div>
    </header>
  );
}
