import { config } from 'dotenv';
config();

import '@/ai/flows/refine-generated-design.ts';
import '@/ai/flows/generate-redesigned-room.ts';