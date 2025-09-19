'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating a redesigned image of a room based on user input.
 *
 * - generateRedesignedRoom - A function that takes an image of a room and design preferences as input and returns a redesigned image of the room.
 * - GenerateRedesignedRoomInput - The input type for the generateRedesignedRoom function.
 * - GenerateRedesignedRoomOutput - The return type for the generateRedesignedRoom function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRedesignedRoomInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the room to redesign, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  designPreferences: z.string().describe('The design preferences for the room.'),
});
export type GenerateRedesignedRoomInput = z.infer<typeof GenerateRedesignedRoomInputSchema>;

const GenerateRedesignedRoomOutputSchema = z.object({
  redesignedPhotoDataUri: z
    .string()
    .describe(
      'A redesigned photo of the room, as a data URI that includes a MIME type and uses Base64 encoding.'
    ),
});
export type GenerateRedesignedRoomOutput = z.infer<typeof GenerateRedesignedRoomOutputSchema>;

export async function generateRedesignedRoom(
  input: GenerateRedesignedRoomInput
): Promise<GenerateRedesignedRoomOutput> {
  return generateRedesignedRoomFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateRedesignedRoomPrompt',
  input: {schema: GenerateRedesignedRoomInputSchema},
  output: {schema: GenerateRedesignedRoomOutputSchema},
  prompt: `You are an AI interior designer. Please generate a redesigned image of the room based on the user's design preferences.

Original Room Photo: {{media url=photoDataUri}}

Design Preferences: {{{designPreferences}}}

Please provide the redesigned image as a data URI.
`,
});

const generateRedesignedRoomFlow = ai.defineFlow(
  {
    name: 'generateRedesignedRoomFlow',
    inputSchema: GenerateRedesignedRoomInputSchema,
    outputSchema: GenerateRedesignedRoomOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.5-flash-image-preview',
      prompt: [
        {media: {url: input.photoDataUri}},
        {text: `Redesign this room according to the following design preferences: ${input.designPreferences}`},
      ],
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    return {redesignedPhotoDataUri: media!.url!};
  }
);
