'use client';

import { useEffect, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { useForm, type FieldPath } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { submitClinicVisit, type State } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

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
import { programs, yearLevels } from '@/lib/types';
import { Loader2 } from 'lucide-react';

const VisitSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  studentId: z.string().min(5, "Student ID must be at least 5 characters."),
  program: z.enum(programs, { errorMap: () => ({ message: "Please select a program."}) }),
  yearLevel: z.enum(yearLevels, { errorMap: () => ({ message: "Please select a year level."}) }),
  reason: z.string().min(10, "Please provide a detailed reason for your visit (min. 10 characters)."),
});

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Submit Visit
    </Button>
  );
}

export function StudentEntryForm() {
  const { toast } = useToast();
  const initialState: State = { message: null, errors: {}, success: false };
  const [state, dispatch] = useActionState(submitClinicVisit, initialState);

  const form = useForm<z.infer<typeof VisitSchema>>({
    resolver: zodResolver(VisitSchema),
    defaultValues: {
      name: '',
      studentId: '',
      program: undefined,
      yearLevel: undefined,
      reason: '',
    },
  });
  
  const { reset, setError } = form;

  useEffect(() => {
    if (state.success) {
      toast({
        title: "Success!",
        description: state.message,
      });
      reset();
    } else if (state.message) {
       toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: state.message,
      });
       if (state.errors) {
        Object.keys(state.errors).forEach((key) => {
            const field = key as FieldPath<z.infer<typeof VisitSchema>>;
            const message = state.errors?.[field as keyof State['errors']]?.join(' ');
            if (message) {
            setError(field, { type: 'server', message });
            }
        });
       }
    }
  }, [state, toast, reset, setError]);


  return (
    <Form {...form}>
      <form action={dispatch} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="studentId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Student ID</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 2023-0001" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="program"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Program</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your program" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {programs.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
                <input type="hidden" name={field.name} value={field.value || ''} />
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
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your year level" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                     {yearLevels.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}
                  </SelectContent>
                </Select>
                <input type="hidden" name={field.name} value={field.value || ''} />
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reason for Visit</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Describe your symptoms or reason for visit..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <SubmitButton />
      </form>
    </Form>
  );
}
