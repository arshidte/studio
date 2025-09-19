'use server';

import { generateRedesignedRoom, GenerateRedesignedRoomInput } from '@/ai/flows/generate-redesigned-room';
import { refineGeneratedDesign, RefineGeneratedDesignInput } from '@/ai/flows/refine-generated-design';
import { z } from 'zod';

const generateSchema = z.object({
  photoDataUri: z.string().min(1, 'Image is required.'),
  designPreferences: z.string().min(1, 'Design preferences are required.'),
});

export async function handleGenerateDesign(input: GenerateRedesignedRoomInput) {
  const validatedInput = generateSchema.safeParse(input);
  if (!validatedInput.success) {
    return { error: validatedInput.error.errors.map(e => e.message).join(' ') };
  }
  try {
    const result = await generateRedesignedRoom(validatedInput.data);
    return { data: result.redesignedPhotoDataUri };
  } catch (e) {
    console.error(e);
    return { error: 'Failed to generate design. Please try again.' };
  }
}

const refineSchema = z.object({
  initialImageDataUri: z.string().min(1, 'An initial image is required.'),
  refinementInstructions: z.string().min(1, 'Refinement instructions are required.'),
});

export async function handleRefineDesign(input: RefineGeneratedDesignInput) {
  const validatedInput = refineSchema.safeParse(input);
  if (!validatedInput.success) {
    return { error: validatedInput.error.errors.map(e => e.message).join(' ') };
  }
   try {
    const result = await refineGeneratedDesign(validatedInput.data);
    return { data: result.refinedImageDataUri };
  } catch (e) {
    console.error(e);
    return { error: 'Failed to refine design. Please try again.' };
  }
}
