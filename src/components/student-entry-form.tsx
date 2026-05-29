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
  FormDescription,
} from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { programs, yearLevels, genders, visitReasons } from '@/lib/types';
import { Loader2, Phone, MapPin, UserPlus, UserCheck } from 'lucide-react';
import {
  useFirestore,
  useAuth,
  useUser,
} from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { Separator } from './ui/separator';

const VisitSchema = z.object({
  studentId: z.string().min(5, 'Student ID must be at least 5 characters.'),
  reason: z.enum(visitReasons, {
    errorMap: () => ({ message: 'Please select a reason for your visit.' }),
  }),
  remarks: z.string().optional(),
  isReturning: z.boolean().default(false),
  // These fields are only required if isReturning is false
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

  const { watch } = form;
  const currentId = watch('studentId');
  const isReturning = watch('isReturning');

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
      // Cast data to expected type for addClinicVisit as Zod refine handles the logic but not the TS type perfectly
      await addClinicVisit(firestore, data as any);
      toast({ title: 'Success!', description: 'Your clinic visit has been successfully logged.' });
      form.reset({
        ...form.getValues(),
        remarks: '',
        reason: undefined,
      });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message || 'Failed to log your visit.' });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex items-center justify-between p-4 bg-primary/5 rounded-xl border border-primary/10">
          <div className="space-y-0.5">
            <FormLabel className="text-base font-bold flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-primary" />
              Returning Patient?
            </FormLabel>
            <FormDescription className="text-xs">
              Only provide your Student ID if you have a clinical record.
            </FormDescription>
          </div>
          <FormField
            control={form.control}
            name="isReturning"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={(val) => {
                      field.onChange(val);
                      if (val) {
                        // Clear optional fields when switching to returning mode
                        form.clearErrors();
                      }
                    }}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-4">
          <h3 className="font-headline font-bold text-lg flex items-center gap-2">
            Student Identification
          </h3>
          <FormField
            control={form.control}
            name="studentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Student ID Number</FormLabel>
                <FormControl><Input placeholder="2024-0001" {...field} /></FormControl>
                <FormDescription className="text-[10px]">Your official university ID number.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {!isReturning && (
          <div className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
            <Separator />
            <div className="space-y-4">
              <h3 className="font-headline font-bold text-lg">Personal Information</h3>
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
              </div>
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
          </div>
        )}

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
          {isReturning ? 'Verify & Log Visit' : 'Register & Log My Visit'}
        </Button>
      </form>
    </Form>
  );
}
