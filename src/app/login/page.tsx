'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useAuth, useUser, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (user && !user.isAnonymous) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const adminEmail = 'admin@clinic.com';
    const adminPassword = 'admin123';

    try {
      let userCredential;
      try {
        // 1. Attempt to sign in
        userCredential = await signInWithEmailAndPassword(auth, adminEmail, adminPassword);
      } catch (err: any) {
        // 2. If user doesn't exist, create them
        if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found') {
          userCredential = await createUserWithEmailAndPassword(auth, adminEmail, adminPassword);
        } else {
          throw err;
        }
      }

      // 3. CRITICAL: Ensure the Firestore user document exists with the correct role
      // This fixes the "Missing or insufficient permissions" error on the dashboard
      if (userCredential?.user) {
        await setDoc(doc(firestore, 'users', userCredential.user.uid), {
          email: adminEmail,
          name: 'System Admin',
          role: 'Admin'
        }, { merge: true });
      }

      router.push('/dashboard');
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: err.message || 'Please check your connection and try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-8 md:py-12">
      <div className="mx-auto w-full max-w-sm">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="font-headline text-2xl">Staff Access</CardTitle>
            <CardDescription>Click the button below to enter the Hub as Admin.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2 opacity-50 pointer-events-none">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value="admin@clinic.com"
                  readOnly
                />
              </div>
              <div className="space-y-2 opacity-50 pointer-events-none">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value="admin123"
                  readOnly
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Login as Admin
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
