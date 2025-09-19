// src/ai/flows/refine-generated-design.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for refining a generated interior design image based on user instructions.
 *
 * refineGeneratedDesign -  A function that accepts an initial image and refinement instructions, and returns a new refined image.
 * RefineGeneratedDesignInput - The input type for the refineGeneratedDesign function.
 * RefineGeneratedDesignOutput - The return type for the refineGeneratedDesign function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RefineGeneratedDesignInputSchema = z.object({
  initialImageDataUri: z
    .string()
    .describe(
      "The initial generated image of the room, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  refinementInstructions: z
    .string()
    .describe('Natural language instructions for refining the image.'),
});
export type RefineGeneratedDesignInput = z.infer<
  typeof RefineGeneratedDesignInputSchema
>;

const RefineGeneratedDesignOutputSchema = z.object({
  refinedImageDataUri: z
    .string()
    .describe(
      "The refined image of the room, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type RefineGeneratedDesignOutput = z.infer<
  typeof RefineGeneratedDesignOutputSchema
>;

export async function refineGeneratedDesign(
  input: RefineGeneratedDesignInput
): Promise<RefineGeneratedDesignOutput> {
  return refineGeneratedDesignFlow(input);
}

const refineDesignPrompt = ai.definePrompt({
  name: 'refineDesignPrompt',
  input: {schema: RefineGeneratedDesignInputSchema},
  output: {schema: RefineGeneratedDesignOutputSchema},
  prompt: [
    {
      media: {url: '{{initialImageDataUri}}'},
    },
    {
      text: `Refine the provided image according to these instructions: {{{refinementInstructions}}}. The result should be a single image.
      Make the requested interior design changes to the room, taking into account the existing style, colors, furniture and lighting.
      Return ONLY the refined image as a data URI. Do not include any other text or explanation.`,
    },
  ],
  model: 'googleai/gemini-2.5-flash-image-preview',
  config: {
    responseModalities: ['TEXT', 'IMAGE'],
  },
});

const refineGeneratedDesignFlow = ai.defineFlow(
  {
    name: 'refineGeneratedDesignFlow',
    inputSchema: RefineGeneratedDesignInputSchema,
    outputSchema: RefineGeneratedDesignOutputSchema,
  },
  async input => {
    const {media} = await refineDesignPrompt(input);

    return {refinedImageDataUri: media!.url!};
  }
);
