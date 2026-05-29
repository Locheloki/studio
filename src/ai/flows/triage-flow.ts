'use server';
/**
 * @fileOverview AI Triage Flow for the Universidad de Dagupan Health Hub.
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
  prompt: `You are a medical triage assistant for Universidad de Dagupan. 
Your goal is to evaluate student reports and determine medical urgency.

Input:
Reason: {{{reason}}}
Remarks: {{{remarks}}}

Severity Assessment Guidelines:
- HIGH: 
  * Any mention of "Fracture", "Broken bone", "Dislocation", or severe physical trauma.
  * Chest pain, difficulty breathing, or shortness of breath.
  * Head injuries with confusion, loss of consciousness, or dizziness.
  * Heavy bleeding that won't stop.
  * High fever (>39°C) or suspected infectious rash.
  * Fainting or seizure.

- MEDIUM:
  * Persistent vomiting or diarrhea.
  * Moderate pain (sprains, strains, deep cuts needing stitches).
  * Flare-ups of known chronic conditions (e.g., Asthma without distress).
  * Mild allergic reactions without airway swelling.
  * Moderate fever/flu symptoms.

- LOW:
  * Routine follow-ups or checkups.
  * Medication requests or vitamin refills.
  * Minor scratches, bruises, or small cuts.
  * Common cold symptoms (cough, mild sore throat).
  * Medical certificate requests for non-urgent absences.

OUTPUT INSTRUCTIONS:
1. Assign the appropriate severity based strictly on the guidelines.
2. Provide a professional, concise 1-sentence summary for the nurse.
3. If the remarks contain keywords like "fracture", "broken", or "cannot move limb", ALWAYS set severity to HIGH.`,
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
