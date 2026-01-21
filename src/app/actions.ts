'use server';

import { z } from 'zod';
import { programs, yearLevels } from '@/lib/types';
import { addClinicVisit } from '@/lib/data';

const VisitSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  studentId: z.string().min(5, "Student ID must be at least 5 characters."),
  program: z.enum(programs, { errorMap: () => ({ message: "Please select a program."}) }),
  yearLevel: z.enum(yearLevels, { errorMap: () => ({ message: "Please select a year level."}) }),
  reason: z.string().min(10, "Please provide a detailed reason for your visit (min. 10 characters)."),
});

export type State = {
  errors?: {
    name?: string[];
    studentId?: string[];
    program?: string[];
    yearLevel?: string[];
    reason?: string[];
  };
  message?: string | null;
  success?: boolean;
};


export async function submitClinicVisit(prevState: State, formData: FormData): Promise<State> {
  const validatedFields = VisitSchema.safeParse({
    name: formData.get('name'),
    studentId: formData.get('studentId'),
    program: formData.get('program'),
    yearLevel: formData.get('yearLevel'),
    reason: formData.get('reason'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Failed to submit. Please check the fields.',
      success: false,
    };
  }
  
  try {
    await addClinicVisit({
      studentName: validatedFields.data.name,
      studentId: validatedFields.data.studentId,
      reason: validatedFields.data.reason,
    });
    return { message: 'Your clinic visit has been successfully logged.', success: true };
  } catch (error) {
    return { message: 'Database Error: Failed to log visit.', success: false };
  }
}
