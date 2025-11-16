'use server';
/**
 * @fileOverview A flow to look up medical terminology using an external AI model.
 *
 * - lookupTerminology - A function that takes a search term and returns terminology details.
 * - TerminologyLookupInput - The input type for the lookupTerminology function.
 * - TerminologyLookupOutput - The return type for the lookupTerminology function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TerminologyLookupInputSchema = z.object({
  term: z.string().describe('The medical term to look up.'),
});
export type TerminologyLookupInput = z.infer<
  typeof TerminologyLookupInputSchema
>;

const TerminologyLookupOutputSchema = z.object({
  id: z.string().describe('A unique identifier for the term.'),
  namasteCode: z.string().describe('The NAMASTE code for the term.'),
  namasteTerm: z.string().describe('The NAMASTE standardized term.'),
  system: z
    .enum(['Ayurveda', 'Siddha', 'Unani', 'ICD-11', 'NAMASTE'])
    .describe('The terminology system the code belongs to.'),
  whoAyurvedaTerm: z
    .string()
    .describe('The WHO standardized international terminology for Ayurveda.'),
  icd11TmCode: z.string().describe('The ICD-11 TM2 code.'),
  icd11TmTerm: z.string().describe('The term for the ICD-11 TM2 code.'),
  icd11BiomedicineCode: z
    .string()
    .optional()
    .describe('The ICD-11 Biomedicine code.'),
  icd11BiomedicineTerm: z
    .string()
    .optional()
    .describe('The term for the ICD-11 Biomedicine code.'),
  description: z.string().describe('A detailed description of the term, including its significance, typical presentation, and context within its medical system.'),
  symptoms: z.array(z.string()).optional().describe('A list of common symptoms.'),
});

export type TerminologyLookupOutput = z.infer<
  typeof TerminologyLookupOutputSchema
>;

export async function lookupTerminology(
  input: TerminologyLookupInput
): Promise<TerminologyLookupOutput> {
  return lookupTerminologyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'lookupTerminologyPrompt',
  input: { schema: TerminologyLookupInputSchema },
  output: { schema: TerminologyLookupOutputSchema },
  prompt: `You are a medical terminology expert specializing in AYUSH systems and modern medicine. A user is searching for the term "{{term}}". 

Provide a detailed and comprehensive entry for this term. Your response should be thorough and informative.

- If the term maps to multiple systems (e.g., NAMASTE, ICD-11, Ayurveda), provide the most relevant mappings.
- Generate a unique ID for this entry.
- The 'system' should be determined based on the code's prefix if possible (e.g., 'AS-' for Ayurveda), otherwise default to 'ICD-11' or 'NAMASTE' as appropriate.
- For the 'description', provide a detailed explanation of the term. Include its meaning, clinical significance, typical presentation, and how it is understood within its primary medical system.
- Provide a list of common symptoms associated with the condition.`,
});

const lookupTerminologyFlow = ai.defineFlow(
  {
    name: 'lookupTerminologyFlow',
    inputSchema: TerminologyLookupInputSchema,
    outputSchema: TerminologyLookupOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to get a valid response from the AI model.');
    }
    return output;
  }
);
