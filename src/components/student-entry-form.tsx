
'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { addClinicVisit } from '@/lib/data';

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
} from '@/components/ui/form';
import { programs, yearLevels, genders, visitReasons } from '@/lib/types';
import { Loader2, Phone, MapPin, UserPlus } from 'lucide-react';
import {
  useFirestore,
  useAuth,
  useUser,
} from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { Separator } from './ui/separator';

const VisitSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  studentId: z.string().min(5, 'Student ID must be at least 5 characters.'),
  program: z.enum(programs, {
    errorMap: () => ({ message: 'Please select a program.' }),
  }),
  yearLevel: z.enum(yearLevels, {
    errorMap: () => ({ message: 'Please select a year level.' }),
  }),
  gender: z.enum(genders, {
    errorMap: () => ({ message: 'Please select a gender.' }),
  }),
  reason: z.enum(visitReasons, {
    errorMap: () => ({ message: 'Please select a reason for your visit.' }),
  }),
  remarks: z.string().optional(),
  contactNumber: z.string().min(7, 'Contact number is required.'),
  address: z.string().min(5, 'Address is required.'),
  emergencyContactName: z.string().min(2, 'Emergency contact name is required.'),
  emergencyContactNumber: z.string().min(7, 'Emergency contact number is required.'),
});

type VisitFormData = z.infer<typeof VisitSchema>;

export function StudentEntryForm({ onIdChange }: { onIdChange?: (id: string) => void }) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (!isUserLoading && user === null) {
      initiateAnonymousSignIn(auth);
    }
  }, [auth, user, isUserLoading]);

  const form = useForm<VisitFormData>({
    resolver: zodResolver(VisitSchema),
    defaultValues: {
      name: '',
      studentId: '',
      program: undefined,
      yearLevel: undefined,
      gender: undefined,
      reason: undefined,
      remarks: '',
      contactNumber: '',
      address: '',
      emergencyContactName: '',
      emergencyContactNumber: '',
    },
  });

  const { watch } = form;
  const currentId = watch('studentId');

  useEffect(() => {
    if (currentId && currentId.length >= 5) {
      onIdChange?.(currentId);
    } else {
      onIdChange?.('');
    }
  }, [currentId, onIdChange]);

  const onSubmit = async (data: VisitFormData) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database unavailable.' });
      return;
    }
    try {
      await addClinicVisit(firestore, data);
      toast({ title: 'Success!', description: 'Your clinic visit has been successfully logged.' });
      form.reset();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to log your visit.' });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-4">
          <h3 className="font-headline font-bold text-lg flex items-center gap-2">
            Personal Information
          </h3>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="studentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Student ID</FormLabel>
                  <FormControl><Input placeholder="2024-0001" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl>
                    <SelectContent>{genders.map((g) => (<SelectItem key={g} value={g}>{g}</SelectItem>))}</SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="program"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Program</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select program" /></SelectTrigger></FormControl>
                    <SelectContent>{programs.map((p) => (<SelectItem key={p} value={p}>{p}</SelectItem>))}</SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="yearLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Year Level</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select year level" /></SelectTrigger></FormControl>
                    <SelectContent>{yearLevels.map((y) => (<SelectItem key={y} value={y}>{y}</SelectItem>))}</SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <Separator />

        <div className="space-y-4">
          <h3 className="font-headline font-bold text-lg flex items-center gap-2">
            Contact & Address
          </h3>
          <FormField
            control={form.control}
            name="contactNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2"><Phone className="h-3 w-3" /> Phone Number</FormLabel>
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
                <FormLabel className="flex items-center gap-2"><MapPin className="h-3 w-3" /> Home Address</FormLabel>
                <FormControl><Textarea placeholder="Brgy. 123, Dagupan City, Pangasinan" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Separator />

        <div className="space-y-4">
          <h3 className="font-headline font-bold text-lg flex items-center gap-2">
            Emergency Contact
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="emergencyContactName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2"><UserPlus className="h-3 w-3" /> Contact Person</FormLabel>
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
                  <FormLabel className="flex items-center gap-2"><Phone className="h-3 w-3" /> Contact Number</FormLabel>
                  <FormControl><Input placeholder="0912 345 6789" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <Separator />

        <div className="space-y-4">
          <h3 className="font-headline font-bold text-lg">Visit Details</h3>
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
                <FormControl><Textarea placeholder="How are you feeling? Any specific symptoms..." {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" disabled={form.formState.isSubmitting} className="w-full h-12 text-lg">
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
          Log My Visit
        </Button>
      </form>
    </Form>
  );
}
