import {genkit, Plugin} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {config} from 'dotenv';

config({ path: '.env.local' });

const plugins: Plugin[] = [googleAI()];

export const ai = genkit({
  plugins,
  model: 'googleai/gemini-2.5-flash',
});
