import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const illustration = z.enum(['toronto', 'studio', 'pen', 'mail', 'train', 'airplane', 'station', 'light']);

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    illustration,
    title: z.string(),
    summary: z.string(),
    relatedNote: z.string(),
    role: z.string(),
    status: z.string(),
    stack: z.array(z.string()),
    tags: z.array(z.string()),
    order: z.number(),
    image: z.string(),
    imageAlt: z.string(),
    imageWidth: z.number().int().positive(),
    imageHeight: z.number().int().positive(),
    links: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
  }),
});
const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: z.object({
    illustration,
    title: z.string(),
    summary: z.string(),
    topics: z.array(z.string()),
    image: z.string(),
    imageAlt: z.string(),
    imageWidth: z.number().int().positive(),
    imageHeight: z.number().int().positive(),
    order: z.number(),
  }),
});
export const collections = { projects, notes };
