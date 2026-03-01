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
  const [email, setEmail] = useState('admin@clinic.com');
  const [password, setPassword] = useState('admin123');
  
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

    try {
      let userCredential;
      try {
        // 1. Attempt to sign in with the provided credentials
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      } catch (err: any) {
        // 2. If it's the admin account and it doesn't exist yet, create it automatically
        if (email === 'admin@clinic.com' && (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-email' || err.code === 'auth/wrong-password')) {
          userCredential = await createUserWithEmailAndPassword(auth, email, password);
        } else {
          throw err;
        }
      }

      // 3. Ensure the Firestore user document exists with the Admin role
      // This write will now succeed because of the updated security rules
      if (userCredential?.user) {
        await setDoc(doc(firestore, 'users', userCredential.user.uid), {
          email: email,
          name: email === 'admin@clinic.com' ? 'System Admin' : 'Staff Member',
          role: email === 'admin@clinic.com' ? 'Admin' : 'Nurse'
        }, { merge: true });
      }

      router.push('/dashboard');
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: err.message || 'Please check your credentials and try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-8 md:py-12">
      <div className="mx-auto w-full max-w-sm">
        <Card className="shadow-lg border-2">
          <CardHeader className="text-center">
            <CardTitle className="font-headline text-2xl">Staff Access</CardTitle>
            <CardDescription>Enter your credentials to access the Hub.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@clinic.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full h-11" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {email === 'admin@clinic.com' ? 'Login as Admin' : 'Sign In'}
              </Button>
            </form>
            <div className="mt-4 p-3 bg-muted rounded-lg text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold mb-1">Testing Credentials</p>
              <p className="text-xs font-mono">admin@clinic.com</p>
              <p className="text-xs font-mono">admin123</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}