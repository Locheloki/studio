'use server';
/**
 * @fileOverview AI Triage Flow for the CPR | Health Hub.
 * Analyzes student symptoms to provide severity levels and a brief summary for the nurse.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TriageInputSchema = z.object({
  reason: z.string().describe('The main category of the clinic visit.'),
  remarks: z.string().describe('Additional details provided by the student about their condition.'),
});
export type TriageInput = z.infer<typeof TriageInputSchema>;

const TriageOutputSchema = z.object({
  severity: z.enum(['Low', 'Medium', 'High']).describe('The urgency of the medical situation.'),
  brief: z.string().describe('A 1-sentence summary of the condition for a nurse to read.'),
});
export type TriageOutput = z.infer<typeof TriageOutputSchema>;

const triagePrompt = ai.definePrompt({
  name: 'triagePrompt',
  input: { schema: TriageInputSchema },
  output: { schema: TriageOutputSchema },
  prompt: `You are a medical triage assistant in a university clinic.
Based on the student's reported reason and remarks, determine the triage severity (Low, Medium, or High) and provide a very concise one-sentence summary for the nurse.

Reason: {{{reason}}}
Remarks: {{{remarks}}}

Severity Guidelines:
- High: Severe pain, potential fractures, difficulty breathing, high fever with rash, head injuries, fainting.
- Medium: Moderate pain, persistent vomiting, minor sprains, known chronic issues acting up, mild allergies.
- Low: Common cold symptoms, routine checkups, minor scratches, medication requests, follow-ups.`,
});

export async function analyzeSymptoms(input: TriageInput): Promise<TriageOutput> {
  const triageFlow = ai.defineFlow(
    {
      name: 'triageFlow',
      inputSchema: TriageInputSchema,
      outputSchema: TriageOutputSchema,
    },
    async (input) => {
      const { output } = await triagePrompt(input);
      if (!output) {
        return { severity: 'Low', brief: 'Routine visit.' };
      }
      return output;
    }
  );

  return triageFlow(input);
}
