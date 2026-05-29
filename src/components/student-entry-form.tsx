'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { addClinicVisit } from '@/lib/data';
import { collection, query, where, getDocs } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import { programs, yearLevels, genders, visitReasons } from '@/lib/types';
import { Loader2, Phone, MapPin, UserPlus, UserCheck, ArrowRight, RotateCcw } from 'lucide-react';
import {
  useFirestore,
  useAuth,
  useUser,
} from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';

const VisitSchema = z.object({
  studentId: z.string().min(5, 'Student ID must be at least 5 characters.'),
  reason: z.enum(visitReasons, {
    errorMap: () => ({ message: 'Please select a reason for your visit.' }),
  }),
  remarks: z.string().optional(),
  isReturning: z.boolean().default(false),
  name: z.string().optional(),
  program: z.enum(programs).optional(),
  yearLevel: z.enum(yearLevels).optional(),
  gender: z.enum(genders).optional(),
  contactNumber: z.string().optional(),
  address: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactNumber: z.string().optional(),
}).superRefine((data, ctx) => {
  if (!data.isReturning) {
    if (!data.name || data.name.length < 2) {
      ctx.addIssue({ code: 'custom', message: 'Name is required.', path: ['name'] });
    }
    if (!data.program) {
      ctx.addIssue({ code: 'custom', message: 'Please select a program.', path: ['program'] });
    }
    if (!data.yearLevel) {
      ctx.addIssue({ code: 'custom', message: 'Please select a year level.', path: ['yearLevel'] });
    }
    if (!data.gender) {
      ctx.addIssue({ code: 'custom', message: 'Please select a gender.', path: ['gender'] });
    }
    if (!data.contactNumber || data.contactNumber.length < 7) {
      ctx.addIssue({ code: 'custom', message: 'Contact number is required.', path: ['contactNumber'] });
    }
    if (!data.address || data.address.length < 5) {
      ctx.addIssue({ code: 'custom', message: 'Address is required.', path: ['address'] });
    }
    if (!data.emergencyContactName || data.emergencyContactName.length < 2) {
      ctx.addIssue({ code: 'custom', message: 'Emergency contact name is required.', path: ['emergencyContactName'] });
    }
    if (!data.emergencyContactNumber || data.emergencyContactNumber.length < 7) {
      ctx.addIssue({ code: 'custom', message: 'Emergency contact number is required.', path: ['emergencyContactNumber'] });
    }
  }
});

type VisitFormData = z.infer<typeof VisitSchema>;

type VerificationState = 'idle' | 'checking' | 'verified' | 'new';

export function StudentEntryForm({ onIdChange }: { onIdChange?: (id: string) => void }) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();

  const [verification, setVerification] = useState<VerificationState>('idle');
  const [foundStudentName, setFoundStudentName] = useState<string | null>(null);

  useEffect(() => {
    if (!isUserLoading && user === null) {
      initiateAnonymousSignIn(auth);
    }
  }, [auth, user, isUserLoading]);

  const form = useForm<VisitFormData>({
    resolver: zodResolver(VisitSchema),
    defaultValues: {
      studentId: '',
      reason: undefined,
      remarks: '',
      isReturning: false,
      name: '',
      program: undefined,
      yearLevel: undefined,
      gender: undefined,
      contactNumber: '',
      address: '',
      emergencyContactName: '',
      emergencyContactNumber: '',
    },
  });

  const studentId = form.watch('studentId');

  const handleVerify = async () => {
    if (!firestore || !studentId || studentId.length < 5) {
      form.trigger('studentId');
      return;
    }

    setVerification('checking');
    try {
      const q = query(collection(firestore, 'students'), where('studentId', '==', studentId));
      const snap = await getDocs(q);

      if (!snap.empty) {
        const student = snap.docs[0].data();
        setFoundStudentName(student.name);
        form.setValue('isReturning', true);
        setVerification('verified');
        onIdChange?.(studentId);
      } else {
        setFoundStudentName(null);
        form.setValue('isReturning', false);
        setVerification('new');
        onIdChange?.(studentId);
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not verify ID.' });
      setVerification('idle');
    }
  };

  const handleReset = () => {
    setVerification('idle');
    setFoundStudentName(null);
    form.reset({
      studentId: '',
      isReturning: false,
      reason: undefined,
      remarks: '',
    });
    onIdChange?.('');
  };

  const onSubmit = async (data: VisitFormData) => {
    if (!firestore) return;
    try {
      await addClinicVisit(firestore, data as any);
      toast({ title: 'Success!', description: 'Clinic visit logged.' });
      handleReset();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message || 'Failed to log visit.' });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        
        {verification === 'idle' || verification === 'checking' ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="space-y-2">
              <FormLabel className="text-lg font-bold">Please Enter Your Student ID</FormLabel>
              <FormField
                control={form.control}
                name="studentId"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input 
                        placeholder="e.g., 2024-0001" 
                        className="h-14 text-xl font-mono text-center tracking-widest border-2 focus-visible:ring-primary"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button 
              type="button" 
              onClick={handleVerify} 
              disabled={verification === 'checking'}
              className="w-full h-14 text-lg font-bold"
            >
              {verification === 'checking' ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <ArrowRight className="mr-2 h-5 w-5" />}
              Continue
            </Button>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between bg-primary/5 p-4 rounded-xl border border-primary/10">
              <div className="flex items-center gap-3">
                <div className="bg-primary/20 p-2 rounded-full">
                  <UserCheck className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Patient ID</p>
                  <p className="font-mono font-bold text-lg">{studentId}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleReset} className="text-muted-foreground hover:text-primary">
                <RotateCcw className="h-4 w-4 mr-2" /> Change
              </Button>
            </div>

            {verification === 'verified' ? (
              <div className="bg-green-500/10 border border-green-500/20 p-6 rounded-xl text-center space-y-2">
                <Badge variant="outline" className="bg-white text-green-600 border-green-200">Returning Patient</Badge>
                <h3 className="text-2xl font-headline font-black text-primary">Welcome back, {foundStudentName}!</h3>
                <p className="text-sm text-muted-foreground">We've found your record. Please let us know why you're visiting today.</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-amber-500/10 border border-amber-500/20 p-6 rounded-xl text-center space-y-2">
                  <Badge variant="outline" className="bg-white text-amber-600 border-amber-200">New Patient</Badge>
                  <h3 className="text-2xl font-headline font-black text-primary">New Patient Registration</h3>
                  <p className="text-sm text-muted-foreground">No record found for this ID. Please fill out your profile below to register.</p>
                </div>

                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl><Input placeholder="Juan Dela Cruz" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="gender"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Gender</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Gender" /></SelectTrigger></FormControl>
                            <SelectContent>{genders.map((g) => (<SelectItem key={g} value={g}>{g}</SelectItem>))}</SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="program"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Program</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Program" /></SelectTrigger></FormControl>
                            <SelectContent>{programs.map((p) => (<SelectItem key={p} value={p}>{p}</SelectItem>))}</SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="yearLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Year Level</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Year Level" /></SelectTrigger></FormControl>
                          <SelectContent>{yearLevels.map((y) => (<SelectItem key={y} value={y}>{y}</SelectItem>))}</SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Separator />
                  
                  <div className="space-y-4">
                    <h4 className="font-bold flex items-center gap-2"><Phone className="h-4 w-4" /> Contact Details</h4>
                    <FormField
                      control={form.control}
                      name="contactNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl><Input placeholder="0912 345 6789" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Home Address</FormLabel>
                          <FormControl><Textarea placeholder="Brgy. 123, Dagupan City" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h4 className="font-bold flex items-center gap-2"><UserPlus className="h-4 w-4" /> Emergency Contact</h4>
                    <FormField
                      control={form.control}
                      name="emergencyContactName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Person</FormLabel>
                          <FormControl><Input placeholder="Name of parent/guardian" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="emergencyContactNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Number</FormLabel>
                          <FormControl><Input placeholder="0912 345 6789" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>
            )}

            <Separator />

            <div className="space-y-4">
              <h4 className="font-bold text-lg">Visit Information</h4>
              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reason for Visit</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select reason" /></SelectTrigger></FormControl>
                      <SelectContent>{visitReasons.map((r) => (<SelectItem key={r} value={r}>{r}</SelectItem>))}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="remarks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Remarks (Optional)</FormLabel>
                    <FormControl><Textarea placeholder="Briefly describe what you're feeling..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" disabled={form.formState.isSubmitting} className="w-full h-14 text-xl font-black">
              {form.formState.isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <UserCheck className="mr-2 h-5 w-5" />}
              {verification === 'verified' ? 'Verify & Log Visit' : 'Complete Registration'}
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
}
