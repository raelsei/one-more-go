import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parts } from './parts.js';

export const collections = {
  mechanics: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/mechanics' }),
    schema: z.object({ name: z.string(), line: z.string(), sees: z.string(), words: z.string(), evidence: z.enum(['Strong', 'Medium', 'Craft', 'Mixed']), part: z.enum(Object.keys(parts)) }),
  }),
  sections: defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/sections' }), schema: z.object({ title: z.string(), sees: z.string().optional() }) }),
};
